# Release verification

React 19.3.1, React DOM 19.3.1, Vite 8.4.4 and TypeScript 5.7.3. Versions and lockfile are pinned. Browser integration tests use Playwright 1.55.1.

Local verification:
- TypeScript type check: passed.
- Vite production build: passed.
- Chromium browser integration tests: 7 passed.
- Dependency audit: 0 reported vulnerabilities at verification time.
- Mobile color selection UI inspected at 390 px, with no page horizontal overflow.

The form was tested with a synthetic submission endpoint response; Google Drive storage remains the existing server. Production must be smoke-tested against that endpoint after switching the GitHub Pages deployment. No real invitation key is present in source or build.
