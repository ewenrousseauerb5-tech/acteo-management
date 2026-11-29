# Acteo contact migration — staging

Project: https://script.google.com/home/projects/1Qbk-BDFXtKhEbPu0QBiVB0nwo5EdtbSe8Hhv0UFpnrXSPLnAky6DbGsE/edit

Status (2026-11-29): Google authorization completed; setup executed successfully and private sheet created. Resend secret, deployment and live tests pending. Production still uses Supabase. The logged-in Resend account ewenrousseauerb5@gmail.com has no domains; waiting for the Acteo sending account.

Private contact sheet: https://docs.google.com/spreadsheets/d/1n7Ae1HDpyQu-U8q2hhdJ4W9j3FXa9kTOpNQMolh7oI4/edit

`Code.gs` is the deployable service, including the original Acteo email HTML and subjects. `backend.js` is the service portion; regenerate Code.gs rather than appending it twice.

## Activate

1. Authorize the Apps Script project for Sheets, external HTTP requests and the retry trigger. Run `setup` once: it creates a private `Acteo — Demandes de contact` spreadsheet and a ten-minute retry trigger. Note the spreadsheet URL in its execution log.
2. Set `RESEND_API_KEY` in **Project settings → Script properties**, never in source or frontend code. Optional `RESEND_FROM` and `CONTACT_TO` should match the current Supabase configuration. Defaults are `Acteo Management <d.bessot@acteomanagement.com>` and `d.bessot@acteomanagement.com`.
3. Deploy a web app executing as the owner, accessible to anonymous visitors. This makes only the write endpoint public; the spreadsheet stays private. Record its `/exec` URL.
4. Test a valid submission in a browser from the landing origin using `createSheetsSubmitter`; verify one row, both Resend receipts and delivered events. Use explicitly labelled test data and an authorized test recipient. Confirm retries with the same request ID do not add rows or send duplicate emails. Confirm rejected requests never show success.
5. Wire `installSheetsTransport(verifiedEndpoint)` in a small module loaded before the existing published bundle. This intercepts only the old contact endpoint. In App.tsx, replace the old submitForm function with the same `createSheetsSubmitter(verifiedEndpoint)` so future builds use Sheets directly.
6. Publish the standalone module, transport and HTML change to `gh-pages`; publish the source change to `main`. Do not upload the legacy compiled bundle (it contains an unrelated client-side dashboard credential).
7. Test the real form on HTTPS: successful save, both emails, form reset and no calls to Supabase. Keep Supabase and its existing data until all checks pass. No automatic fallback after cutover: ambiguous network failures must not generate duplicate requests in two systems.
8. After verification, remove Supabase from the form path. Do not permanently delete its project or historical contact data without a separate explicit decision and backup.

## Behaviour

- Each submission has a UUID; retries within the same page retain it after a failed request.
- Rows are saved before sending emails; a successful response means the request is durably stored.
- Each email receipt is stored separately; pending messages retry every ten minutes.
- Stable Resend idempotency keys protect against an interrupted receipt write. Automatic retries stop at 23 hours, before Resend's 24-hour idempotency window expires.
- Input validation, spreadsheet formula escaping, honeypot, per-email cooldown and a 50-submission daily ceiling limit misuse. These limits can be adjusted for actual traffic.
- The browser requires readable `{ok:true}` JSON; `no-cors` opaque responses are never accepted as success.

Google Apps Script has service quotas; this implementation avoids Supabase's inactivity pause but is not an unlimited service.

## Live staging check — 2026-11-29

Deployed version 1: https://script.google.com/macros/s/AKfycbwAsGyfA4AlT9fZG8hsGNp2mczYm4-ZCL8ja973HKW1n9MzNEKTRgr7HK7GVm5D0h2Y/exec

Browser POST from localhost received readable `{ok:true}`; test contact saved to row 2. Both email receipts absent. Private `checkResendConfiguration` execution confirmed `keyPresent:true`, `keyFormatValid:false`, `maskedPlaceholderOnly:true`: the saved key consists only of literal bullet characters. Replace this placeholder with the real API key using the authorized Resend computer. No real key was read or exposed. Retry existing queued test instead of adding another row. Public landing remains unchanged on Supabase.
