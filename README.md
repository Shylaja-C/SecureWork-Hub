# SecureWork Hub

A static, responsive organisation workspace prototype with a Cloudflare Zero Trust access concept and an enhanced private-notes interface.

> **Demo only:** this repository contains synthetic sample content. Do not enter or commit real company-confidential information. Notes and activity data are stored in the current browser's `localStorage`; they are not encrypted or shared between employees.

## Run locally

From this repository root:

```bash
python3 -m http.server 8080 --directory app
```

Open `http://localhost:8080`.

When the Cloudflare Access identity endpoint is unavailable (for example, on localhost), the app uses a clearly marked demo identity. When deployed behind Access, it attempts to read `/cdn-cgi/access/get-identity` for display.

## Included features

- Dashboard, announcements, task board, team directory, and document list with synthetic demo data.
- Private notes: create/edit, categories, visual classification labels, search, filters, sorting, pin/favourite, archive, trash, restore, and permanent delete.
- Responsive layout, light/dark theme, idle-session warning, and basic browser-side activity display.
- Cloudflare Tunnel configuration template with placeholders only.

## Security boundaries

- Cloudflare Access protects entry only when the hostname is correctly configured behind an Access application and policy.
- Configure approved identities, deny-by-default access, and MFA in Cloudflare Access. Do not rely on this frontend to authenticate users.
- Frontend role checks are not security controls. This demo intentionally does not grant admin privileges in browser code.
- Notes, tasks, and audit events are browser-local `localStorage` data. Classification labels are visual only. There is no backend authorization, encryption-at-rest, central database, secure team sharing, or tamper-resistant audit trail.
- Do not store real confidential company data in this prototype.

See [SECURITY.md](SECURITY.md) before contributing or deploying.

## Cloudflare Tunnel template

`cloudflared-config.example.yml` is a template only. Replace the hostname and local service for a separate staging environment. Keep actual Tunnel credentials, `cert.pem`, account identifiers, and production hostnames out of Git.

## Safe development and deployment

1. Keep the currently deployed production Cloudflare project unchanged.
2. Develop on a separate Git branch and use a separate staging hostname/project.
3. Configure Cloudflare Access for staging with explicit allow policies and MFA.
4. For real multi-user notes, add a Cloudflare Worker/API and a database such as D1. Enforce identity and per-record permissions server-side on every request.
5. Add backend audit events, backup/restore, retention, and secure file handling before production use.
6. Test approved and rejected identities, logout, mobile layout, and failure cases.
7. Review staging behaviour before any production promotion.

**No production Cloudflare deployment is performed by this repository setup.**
