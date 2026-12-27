# Changelog

All notable changes to DevKit are documented in this file.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project uses [Semantic Versioning](https://semver.org/).

## [Unreleased]

### Added

- Playwright 1.66 end-to-end tests in `e2e/` for the home search and category filters, command palette keyboard and focus behavior, all 20 tool flows, and a 390 × 844 mobile layout. Downloads, validation errors, empty states, error alerts, and Markdown sanitization are checked in Chromium, Firefox, and WebKit.
- `npm run test:e2e` and `playwright.config.ts`. The tests run against the production build on port 3100, with desktop and mobile viewport projects for Chromium, Firefox, and WebKit (87 tests total).
- A live JSON Formatter demo in the home hero. It uses the same `formatJson` logic as the tool and is covered by a Playwright test.
- CI now installs Chromium, Firefox, and WebKit with system dependencies, runs the end-to-end tests after the production build, and uploads the Playwright report and test results when a run fails.

### Changed

- Refreshed the visual design to remove generic template patterns. IBM Plex Sans and IBM Plex Mono (self-hosted through Fontsource) replace Geist, a cobalt palette replaces the green and cream theme, and the tool list is a ruled two-column index instead of a grid of cards. The home hero shows a live JSON Formatter demo built on the real tool logic instead of static code art. Removed background grids, blur glows, floating cards, entrance animations, and uppercase section labels across the home page, tool pages, command palette, footer, and 404 page. Documentation screenshots were recaptured.
- Replaced the `geist` package with `@fontsource-variable/ibm-plex-sans` and `@fontsource/ibm-plex-mono`.
- Updated dependencies through Dependabot pull requests: `@types/node` 26.6.12, ESLint 10.17.0, TypeScript 7.1.2, `actions/checkout` 7, and `actions/setup-node` 7.
- `npm run typecheck` now runs TypeScript 7.1.2. `eslint-config-next` 16.5.3 does not support TypeScript 7 yet, so `typescript` is aliased to `@typescript/typescript6` 6.0.2 for the TypeScript 6 API that ESLint loads, and TypeScript 7 is installed as `@typescript/native` (the `tsc` binary).
- Raised the Node.js requirement to 20.19 or newer for ESLint 10. Node 22 LTS remains recommended.

### Fixed

- `eslint.config.mjs` now ignores Playwright output folders (`test-results/`, `playwright-report/`, `blob-report/`) so local test artifacts do not add lint noise.
- Word counting now uses one explicit Unicode word pattern on the server and in the browser. `Intl.Segmenter` returned different counts in Node and Chromium, which caused a React hydration mismatch in the Markdown Preview sample. Word Counter and Markdown Preview now show the same counts on the server and after hydration.
- Added a unit test for deterministic word counting (20 test files, 148 tests).

## [1.1.0] - 2026-12-26

### Added

- **Diff Checker** (`/tools/diff-checker`): compare two texts line by line, see added and removed lines with line numbers, and copy or download a unified diff.
- **Text Case Converter** (`/tools/text-case-converter`): convert text between camelCase, PascalCase, snake_case, kebab-case, CONSTANT_CASE, Title Case, Sentence case, lower case, and UPPER CASE.
- **Color Converter** (`/tools/color-converter`): parse HEX, RGB(A), and HSL(A) colors, show HEX, RGB, HSL, and HSV values, and check WCAG contrast against white and black.
- **Unix Permissions Converter** (`/tools/unix-permissions-converter`): convert between octal chmod modes and symbolic `rwxr-xr-x` permissions, including setuid, setgid, and sticky bits.
- **HTML Entity Encoder / Decoder** (`/tools/html-entity-encoder-decoder`): encode special characters with basic, named, or numeric entities, and decode named and numeric entities back to text.
- Pure logic modules with unit tests for every new tool.
- ESLint 9 with `eslint-config-next` (Core Web Vitals and TypeScript rules), `npm run lint`, `npm run lint:fix`, and a lint step in CI.
- `SECURITY.md`, `CHANGELOG.md`, `OPEN_SOURCE_READINESS.md`, `PROJECT_PROGRESS.md`, `docs/DEPLOYMENT.md`, and `docs/launch-drafts.md`.
- `.env.example`, Dependabot configuration, `robots.txt` and `sitemap.xml` metadata routes.
- Security policy link in the site footer.

### Changed

- Tool counts in the interface, metadata, and documentation are now derived from the tool catalog or updated to 20 tools.
- Reworked several React components so they follow the React Compiler lint rules without disabling rules: derived copy feedback, client platform detection through `useSyncExternalStore`, asynchronous QR generation keyed by input, and memoized Markdown rendering.
- Added focus restoration when the command palette closes and closed it on browser back/forward navigation.
- Clarified `decodeBase64` by removing its unused second parameter.
- The base64 decoder continues to accept both standard and URL-safe input.

### Security

- Resolved four moderate npm advisories from the HTML formatter's transitive dependencies by pinning patched `minimatch`, `glob`, and `editorconfig` versions with `npm overrides`.
- `npm audit` now reports zero known vulnerabilities.
- Documented the security model, limits, and out-of-scope reports in `SECURITY.md`.

### Testing

- 20 test files, 147 tests (up from 15 files and 103 tests).
- Verified lint, typecheck, unit tests, production build, and browser behavior of the new tools.

## [1.0.0] - 2026-12-26

### Added

- Initial public release of DevKit with 15 browser-based tools: JSON Formatter, JSON Validator, UUID Generator, Base64 Encoder / Decoder, QR Code Generator, Regex Tester, Markdown Preview, HTML Formatter, CSS Minifier, JavaScript Minifier, JWT Decoder, Timestamp Converter, URL Encoder / Decoder, Word Counter, and Hash Generator.
- Light and dark themes, searchable tool directory, command palette, copy buttons, downloads where useful, validation, and empty states.
- MIT License, README with screenshots, CONTRIBUTING.md, CODE_OF_CONDUCT.md, issue templates, pull request template, and GitHub Actions CI.
- 103 unit tests across 15 test files.
