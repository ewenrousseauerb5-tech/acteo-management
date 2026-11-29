import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { createSheetsSubmitter, installSheetsTransport } from '../public/contact-transport-v1.js';
const endpoint = 'https://script.google.com/macros/s/test-deployment/exec';
const payload = {type:'contact',name:'Test Acteo',email:'test@example.com',service:'Formation',message:'Test de migration uniquement.',website:''};
const id = '12345678-1234-1234-1234-123456789abc';
function backend({key='test-key'}={}) {
  const rows = [['headers']]; const props = new Map(key ? [['RESEND_API_KEY',key]] : []); const cache = new Map();
  let failAt = 0; let calls = []; let sent = new Map();
  const sheet = {
    getLastRow:()=>rows.length,
    appendRow:r=>rows.push([...r]),
    getRange:(row,col,height=1,width=1)=>({
      getValues:()=>rows.slice(row-1,row-1+height).map(r=>r.slice(col-1,col-1+width)),
      setValue:v=>{rows[row-1][col-1]=v;},
      createTextFinder:value=>({matchEntireCell:()=>({findNext:()=>{const i=rows.findIndex((r,i)=>i>0&&r[0]===value);return i<0?null:{getRow:()=>i+1};}})}),
    }),
  };
  const context = vm.createContext({console,
    PropertiesService:{getScriptProperties:()=>({getProperty:k=>props.get(k),setProperty:(k,v)=>props.set(k,v)})},
    SpreadsheetApp:{openById:()=>({getSheetByName:()=>sheet}),flush:()=>{}},
    LockService:{getScriptLock:()=>({tryLock:()=>true,releaseLock:()=>{}})},
    CacheService:{getScriptCache:()=>({get:k=>cache.get(k),put:(k,v)=>cache.set(k,v)})},
    Utilities:{DigestAlgorithm:{SHA_256:'SHA'},computeDigest:(_,s)=>s,base64EncodeWebSafe:s=>s,formatDate:()=> '2026-11-29'},
    ContentService:{MimeType:{JSON:'json'},createTextOutput:s=>({setMimeType:()=>JSON.parse(s)})},
    UrlFetchApp:{fetch:(url,opts)=>{
      calls.push(opts); const call=calls.length;
      if(call===failAt)return {getResponseCode:()=>503,getContentText:()=>'{"error":"temporary"}'};
      const k=opts.headers['Idempotency-Key']; if(!sent.has(k))sent.set(k,'receipt-'+sent.size);
      return {getResponseCode:()=>200,getContentText:()=>JSON.stringify({id:sent.get(k)})};
    }},
  });
  props.set('SPREADSHEET_ID','test-sheet');
  vm.runInContext(fs.readFileSync(new URL('../google-apps-script/Code.gs',import.meta.url),'utf8'),context);
  return {context,rows,props,calls,sent,setFailure:n=>failAt=n,post:p=>context.doPost({postData:{contents:JSON.stringify({...payload,requestId:id,...p})}})};
}
test('saves one row and sends both original Acteo messages',()=>{
 const b=backend(); assert.equal(b.post().ok,true); assert.equal(b.rows.length,2); assert.equal(b.calls.length,2);
 const messages=b.calls.map(c=>JSON.parse(c.payload));
 assert.equal(messages[0].to[0],'d.bessot@acteomanagement.com'); assert.equal(messages[1].to[0],payload.email);
 assert.equal(messages[1].subject,'Nous avons bien reçu votre demande'); assert.match(messages[1].html,/ACTEO MANAGEMENT/);
 assert.ok(b.rows[1][7]); assert.ok(b.rows[1][8]);
});
test('same request is idempotent; conflicting UUID is rejected',()=>{
 const b=backend(); b.post(); b.post(); assert.equal(b.rows.length,2); assert.equal(b.calls.length,2);
 assert.equal(b.post({message:'Different message with reused identifier'}).ok,false);
});
test('partial Resend failure keeps saved row and retries only missing email',()=>{
 const b=backend(); b.setFailure(2); assert.equal(b.post().ok,true); assert.ok(b.rows[1][7]); assert.equal(b.rows[1][8],'');
 b.context.retryPendingEmails(); assert.ok(b.rows[1][8]); assert.equal(b.sent.size,2); assert.equal(b.calls.length,3);
 assert.equal(b.calls[1].headers['Idempotency-Key'],b.calls[2].headers['Idempotency-Key']);
});
test('invalid input, honeypot, absent secret and rate limits do not save contacts',()=>{
 const b=backend(); assert.equal(b.post({email:'invalid'}).ok,false); assert.equal(b.post({website:'spam'}).ok,true); assert.equal(b.rows.length,1);
 assert.equal(backend({key:''}).post().ok,false);
 b.props.set('COUNT_2026-11-29','50'); assert.equal(b.post().ok,false); assert.equal(b.rows.length,1);
});
test('spreadsheet formulas are escaped and email HTML remains escaped',()=>{
 const b=backend(); assert.equal(b.post({name:'=1+1',message:'<script>alert(1)</script>'}).ok,true);
 assert.equal(b.rows[1][2],"'=1+1"); const mail=JSON.parse(b.calls[0].payload); assert.match(mail.html,/&lt;script&gt;/); assert.doesNotMatch(mail.html,/<script>/);
});
test('old pending emails stop retrying before idempotency expires',()=>{
 const b=backend(); b.setFailure(1); b.post(); b.rows[1][1]=new Date(Date.now()-25*3600000);
 b.context.deliverContactEmails(2); assert.equal(b.calls.length,1); assert.match(b.rows[1][6],/manuellement/);
});
test('transport retains UUID after a network failure and requires explicit success',async()=>{
 const calls=[]; let fail=true;
 const submit=createSheetsSubmitter(endpoint,async(url,options)=>{calls.push(options);if(fail){fail=false;throw Error('network');}return new Response('{"ok":true}');});
 await assert.rejects(submit(payload)); await submit(payload);
 assert.equal(JSON.parse(calls[0].body).requestId,JSON.parse(calls[1].body).requestId);
 assert.equal(calls[1].headers['Content-Type'],'text/plain;charset=utf-8');
 await assert.rejects(createSheetsSubmitter(endpoint,async()=>new Response('{"ok":false}'))(payload));
 await assert.rejects(createSheetsSubmitter(endpoint,async()=>({ok:true,type:'opaque'}))(payload));
});
test('legacy bridge intercepts only the contact endpoint, without fallback on failure',async()=>{
 let calls=[];const target={fetch:async(url,opts)=>{calls.push(url);return new Response('{"ok":true}');}};
 installSheetsTransport(endpoint,target);
 await target.fetch('https://other.example/');
 await target.fetch('https://vgdwofduvgawzkhannld.supabase.co/functions/v1/acteo-forms',{method:'POST',body:JSON.stringify(payload)});
 assert.deepEqual(calls,['https://other.example/',endpoint]);
 await assert.rejects(target.fetch('https://vgdwofduvgawzkhannld.supabase.co/functions/v1/acteo-forms',{method:'POST',body:'{"type":"newsletter"}'}));
});
