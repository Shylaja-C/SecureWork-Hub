# Security and privacy

## Never commit confidential information

This repository is public and intended for a synthetic demo. Never commit:

- Cloudflare Tunnel credential JSON, `cert.pem`, private keys, API tokens, or service-token values.
- `.env`, `.dev.vars`, passwords, recovery codes, session cookies, or private keys.
- Real employee or customer records, personal email addresses, private notes, internal hostnames, production URLs, or company documents.
- Production exports, real audit logs, screenshots containing personal information, or confidential configuration.

Use placeholders in tracked configuration. Store actual secrets in Cloudflare Worker secrets or approved secret stores. If a credential is ever committed, revoke/rotate it immediately and review repository history; deleting it from the latest commit is not sufficient.

## Deployed security controls

- A separate Cloudflare Access application protects the development hostname and uses an explicit approved-identity allow policy.
- The Worker validates the `Cf-Access-Jwt-Assertion` signature using the Access JWKS endpoint and checks issuer, audience, expiry, and not-before.
- The Worker hashes the authenticated JWT subject with SHA-256 and scopes every note query and mutation to that owner key.
- SQL statements use D1 prepared statements and bound values.
- Write requests require a same-origin request and JSON content type; title/body sizes and enumerated fields are validated.
- The D1 schema has per-owner indexes and a minimal audit-event table. Audit events avoid storing raw email addresses.
- Responses include restrictive browser security headers and disable caching of user data.

## Important limitations

- Classification labels are descriptive only; they do not enforce separate access tiers.
- Notes are isolated by signed-in identity, not shared between team members. There is no role-based admin or delegated sharing.
- Tasks, announcements, and theme preference remain synthetic/local browser data; do not enter confidential information in those sections.
- This prototype does not yet implement automated backups, retention/deletion schedules, formal disaster recovery, file uploads, end-to-end encryption, or organisation-specific compliance controls.
- D1 and Cloudflare Access do not remove the need for an organisation security and data-protection review before handling regulated or highly sensitive information.

## If you find a leak

1. Revoke or rotate the exposed credential immediately.
2. Remove the secret from the repository and its history using an approved repository cleanup process.
3. Review Cloudflare and application audit logs for unexpected use.
4. Report the incident through your organisation's security process.
