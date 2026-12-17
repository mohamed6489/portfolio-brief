# Media Buyer Portfolio Brief — React + TypeScript

A responsive Arabic-first portfolio intake form. This is a migration of the original static HTML form to a maintainable React application, while retaining the existing Google Apps Script API and database (Google Sheets + Drive).

## Run locally

Requires Node.js 22+ and npm.

```bash
npm ci
npm run dev
```

For the production build and integrated browser tests:

```bash
npm run build
npx playwright install chromium --only-shell
npm test
```

The output is in `dist/`. `npm run preview` previews the build; it is not a production server.

## Architecture

- `src/schema.ts`: 5-step declarative form schema, conditions, repeatable brand/case fields, submission labels.
- `src/App.tsx`: controlled form state, navigation, validation, status and review.
- `src/components/`: reusable React inputs, file uploads and previews, visual color palette, step navigation and review.
- `src/draft.ts`: version-compatible local draft data; never stores the access key or files.
- `src/uploads.ts`: allowed file validation and per-file/group/overall size limits.
- `src/api.ts`: typed transport to the existing Apps Script deployment, upload serialization, response validation, and appropriate error handling.
- `tests/brief.spec.ts`: browser integration tests, including a mocked API, responsive behavior, form conditions, upload validation, color selection, and invite-link validation.
- `.github/workflows/ci-pages.yml`: type-checks, builds and runs tests before deployment.

## Brand color preferences

Step 4, after the website goal question: **Brand Color** and **Text Color** with accessible selectable swatches, custom color picker, optional clear action, and a live preview that chooses a contrasting sample background. Values are stored as hex codes in the submission:
- `brand_primary_color`
- `brand_text_color`

## Existing backend

The production app defaults to the already deployed Apps Script web-app endpoint. The frontend does not contain the invitation key. A URL with a valid `#key=…` fragment populates access in memory and hides manual access input; the server still validates the key. A public URL without a key retains the manual code fallback. Do not commit/share a real invite code publicly. The server's script properties and private Drive folder remain unchanged. The endpoint can optionally be configured with `VITE_APPS_SCRIPT_URL`.

A submission posts JSON as `text/plain;charset=UTF-8` to preserve the existing API contract, including `access`, `consent`, answer IDs, human-readable labels, and Base64-encoded uploads. The app only shows success after receiving `{ok:true,id:...}`. It deliberately does not retry uncertain submissions automatically (to reduce accidental duplicates).

## Production migration — safe release

1. Keep the current live HTML deployment until the React source is committed and tested on a migration branch.
2. Open a pull request against `main` and wait for Verify.
3. From repository Settings → Pages, switch source to **GitHub Actions** as part of the release. Merge the verified migration. The workflow creates the production build, runs browser tests, then publishes only `dist/`.
4. Open the existing private invitation URL. Submit a clearly marked dummy record (with a small test image and sample colors) and verify the actual Google Sheet and private Drive folder.
5. If the new release fails production smoke testing, revert to the previous deployment rather than deleting submitted data.

The existing `mohamed6489.github.io/portfolio-brief/` URL and invitation fragment format are retained. No server code or submission access key is included in this repository.

## Data protection & limitations

- The private link is a bearer invitation; anyone with the link can submit. Share it only with intended recipients. It does not provide individual identity verification or read access.
- Draft answers are saved on the respondent's own browser for convenience. Attachments are kept in browser memory and must be re-selected after refreshing.
- Upload allowance: 10 MB per file, 10 files per group, 20 MB total. The server remains authoritative. Customer evidence must be anonymized and permissioned.
- Automated tests intercept the API with synthetic responses. The actual Google endpoint needs a final post-deployment smoke test.
