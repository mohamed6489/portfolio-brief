# Project guidance for coding agents

## Purpose and stack
This is an Arabic-first, RTL media buyer portfolio brief built with React, TypeScript and Vite. The app is static; Google Apps Script is the existing submission API and writes private Google Sheets and Drive data.

## Working rules
- Keep the five-step form, Arabic-first experience, accessible controls, responsive dark visual system, and optional brand/text colors.
- Preserve the existing Apps Script submission contract, stable answer IDs, invite-link behavior, draft compatibility, and attachment limits unless a coordinated migration is explicitly requested.
- Never embed an actual invitation key, Google credentials, OAuth tokens, response content, client evidence, or private Drive/Sheet URLs in this public repository. The API deployment URL is public configuration, not an access key.
- Keep React components reusable and form definitions declarative. Avoid rendering untrusted HTML or adding unnecessary dependencies.
- Keep the invitation key in memory; never add it to browser storage, analytics, logs, or the repository.
- Do not modify live Google data or backend settings without explicit authorization.

## Verification
Run:
- npm ci
- npm run build
- npx playwright install chromium --only-shell
- npm test

The integration tests use synthetic answers and mocked API responses. Do not send genuine personal or client data in tests. Use the deployment workflow for GitHub Pages; deploy only after passing checks, and verify the existing live link with a clearly labelled dummy submission when authorized. Do not force-push or make unrequested destructive changes.
