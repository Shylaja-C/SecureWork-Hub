# SecureWork Hub

A responsive organisation workspace prototype protected by Cloudflare Zero Trust.

## Development deployment

- App: https://securework-hub-dev-api.shylajac524.workers.dev
- Git branch: `development/securework-hub`
- Runtime: Cloudflare Worker
- Database: dedicated Cloudflare D1 database in APAC
- Access: separate Cloudflare Access application with the existing approved-identity allowlist

The current production website, production Workers, production D1 database, and production Access application were not changed by this development deployment.

## Features

- Dashboard, sample announcements, task board, and synthetic team directory.
- Private notes with create/edit, categories, classification labels, search, sorting, pin/favourite, archive, trash, restore, and permanent delete.
- Responsive layout and light/dark theme.
- Notes are stored in D1 and scoped server-side to a SHA-256 hash of the authenticated Cloudflare Access subject.
- Audit events record note actions without storing the user's email address.
- The Worker verifies the Cloudflare Access JWT signature, issuer, audience, and expiry before serving the app or API.
- Same-origin write checks, bounded input sizes, prepared SQL statements, and security response headers.

## Local static preview

The app is deployed as a single Worker that serves the files in `app/` and exposes the API under `/api`. The deployed Worker bundles the current `app/index.html`, `app/style.css`, and `app/app.js` contents into `worker/worker.js`. When editing frontend files, regenerate the embedded copies in `worker/worker.js` before deploying a new Worker version.

A static local preview can be started with:

```bash
python3 -m http.server 8080 --directory app
```

The private notes API requires a valid Cloudflare Access JWT and therefore does not operate from the static local preview.

## Security boundaries and limitations

- Cloudflare Access is the edge identity gate; the Worker independently validates the signed Access JWT.
- D1 ownership is enforced using a one-way hash of the JWT subject. A user can only list or mutate records owned by that identity.
- Classification labels are descriptive only; they do not enforce data-handling policy or grant access to other users.
- Tasks, announcements, and theme preference are sample browser-local data. Do not store confidential information in them.
- The current app does not provide shared team notes, role-based administration, file attachments, end-to-end encryption, automated backup/restore, retention controls, or a formal incident-response process.
- Do not store regulated or highly sensitive company information until the organisation has reviewed its data classification, retention, backup, and compliance requirements.

See [SECURITY.md](SECURITY.md) before contributing.
See [worker/schema.sql](worker/schema.sql) for the D1 schema and [worker/wrangler.example.jsonc](worker/wrangler.example.jsonc) for a placeholder-only config example.
