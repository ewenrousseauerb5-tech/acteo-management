# Acteo contact — Google Sheets & Resend

Live since 2026-11-29: https://landing.acteomanagement.com/#contact

The contact form saves to a private Google Sheet and sends the original team notification and customer confirmation with Resend. It no longer depends on Supabase. Historical Supabase data has not been deleted.


Administrative links and private spreadsheet identifiers are kept out of this public README. Access the project and contact sheet through the owner’s Google Drive.

## Verified

The initial browser test saved one row. After the real Resend key was configured, both queued emails received separate Resend acceptance IDs. A second test through the actual HTTPS landing form saved row 3, received both Resend acceptance IDs, cleared the fields and displayed the success message. Inbox delivery was not independently checked. Eight local tests and a Vite production build passed.

## Deployment

`Code.gs` contains the deployable service and preserved original email HTML. Web app version 1 executes as the owner, accepts anonymous submissions and exposes no stored contacts. Script properties contain `SPREADSHEET_ID`, `RESEND_API_KEY`, `RESEND_FROM` and `CONTACT_TO`. Keep the real API key only in script properties; never replace it with masking dots or commit it to source.

`public/contact-transport-v1.js` implements acknowledged submission with a UUID and text/plain POST to avoid unsupported CORS preflight. `App.tsx` calls it directly for future source builds. The existing gh-pages bundle is connected through `contact-sheets-v1.js`, loaded before that bundle. The compatibility bridge intercepts only the exact legacy form URL and sends contacts to Google; it never falls back to Supabase. Unrelated requests are unchanged. The disabled newsletter is not enabled by this migration.

Publish only the clean standalone assets and HTML when maintaining this legacy gh-pages build. Do not upload the unrelated compiled dashboard credential. The original Supabase function and data remain for historical preservation and can be retired separately without affecting new form submissions.

## Reliability and limits

- Requests are durably saved before email attempts. Successful JSON acknowledgement means the contact was recorded.
- Email receipt columns are independent. The owner-authorized trigger `retryPendingEmails` runs every ten minutes and retries only missing receipts.
- Resend idempotency keys prevent duplicate mail after interrupted receipt writes. Automatic retries stop at 23 hours, before the 24-hour deduplication window expires. Check manually when a missing receipt is older.
- Invalid input is rejected; spreadsheet formulas are escaped; honeypot, one-minute per-email cooldown and 50 new requests per UTC day limit misuse.
- A UUID is retained in the page after a failed request so a manual retry does not create another row.
- Browser errors and opaque responses never produce false success.
- Apps Script and Resend quotas still apply.

To update deployed backend code, save the editor, create a new version of the existing deployment and keep the endpoint URL stable. Updating script properties does not require redeploying. `checkResendConfiguration` is a private editor diagnostic that prints only validity booleans, never the key.
