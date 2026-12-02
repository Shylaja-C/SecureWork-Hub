# Security and privacy

## Never commit confidential information

This repository is intended for a public, synthetic demo. Do not commit:

- Cloudflare Tunnel credential JSON files, `cert.pem`, private keys, or account tokens.
- `.env` / `.dev.vars` files, API keys, passwords, recovery codes, or session cookies.
- Real employee names, personal email addresses, internal hostnames, private URLs, customer data, or company documents.
- Real notes, audit exports, screenshots, or production configuration.

Use placeholders such as `app.example.com` and environment-specific secrets stored in Cloudflare/GitHub secret settings. If a credential is ever committed, deleting it from the latest commit is not enough: revoke/rotate it immediately and review repository history.

## Prototype security limits

- Cloudflare Access should protect the application at the edge. Configure allow/deny policies and MFA in the Cloudflare dashboard.
- The browser app reads the Access identity endpoint for display. Browser JavaScript is not a trusted authorization boundary.
- Administrator roles and per-note permissions must be checked by a trusted backend/Cloudflare Worker on every request. This static prototype intentionally grants no admin role in frontend code.
- Notes, tasks, and audit events in this prototype use browser `localStorage`. They are not encrypted, centrally backed up, or shared securely between employees.
- Classification labels are informational only; they do not enforce access restrictions.

Do not use this prototype to store real confidential or regulated information until server-side authentication, authorization, secure storage, audit logging, backups, and retention controls have been implemented and tested.

## If you find a leak

1. Revoke or rotate the exposed credential immediately.
2. Remove the secret from the repository and its history using an approved repository cleanup process.
3. Check Cloudflare and application audit logs for unexpected use.
4. Report the incident through your organisation's security process.
