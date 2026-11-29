/** Receives a readable JSON acknowledgement; never treats an opaque response as success. */
export function createSheetsSubmitter(endpoint, fetchImpl = globalThis.fetch.bind(globalThis)) {
  if (!/^https:\/\/script\.google\.com\/macros\/s\/[a-zA-Z0-9_-]+\/exec$/.test(endpoint)) {
    throw new Error('Invalid contact endpoint');
  }
  const pending = new Map();
  return async function submit(payload) {
    const fingerprint = JSON.stringify(payload);
    const existing = pending.get(fingerprint);
    const requestId = existing && Date.now() - existing.created < 3600000 ? existing.id : crypto.randomUUID();
    pending.set(fingerprint, { id: requestId, created: existing?.created || Date.now() });
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 45000);
    try {
      const response = await fetchImpl(endpoint, {
        method: 'POST',
        // A simple POST avoids the unsupported Apps Script OPTIONS preflight.
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ ...payload, requestId }),
        credentials: 'omit', redirect: 'follow', signal: controller.signal,
      });
      if (!response.ok || response.type === 'opaque') throw new Error('Contact service unavailable');
      const result = await response.json();
      if (result.ok !== true) throw new Error('Contact request not saved');
      pending.delete(fingerprint);
    } finally { clearTimeout(timeout); }
  };
}

/** Compatibility bridge for the existing published React bundle. Activate only after live tests. */
export function installSheetsTransport(endpoint, target = window) {
  const originalFetch = target.fetch.bind(target);
  const submit = createSheetsSubmitter(endpoint, originalFetch);
  const oldEndpoint = 'https://vgdwofduvgawzkhannld.supabase.co/functions/v1/acteo-forms';
  target.fetch = async (input, options = {}) => {
    const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
    if (url !== oldEndpoint) return originalFetch(input, options);
    const request = input instanceof Request ? input : null;
    if ((options.method || request?.method || 'GET').toUpperCase() !== 'POST') throw new Error('Unsupported contact request');
    const raw = options.body ?? (request ? await request.clone().text() : '');
    const payload = JSON.parse(String(raw));
    if (payload.type !== 'contact') throw new Error('Unsupported form');
    await submit(payload);
    return new Response(JSON.stringify({ ok: true }), { status: 200, headers: { 'Content-Type': 'application/json' } });
  };
  return () => { target.fetch = originalFetch; };
}
