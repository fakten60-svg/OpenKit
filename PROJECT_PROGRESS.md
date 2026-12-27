# Project Progress

**Last updated:** 2026-12-27
**Repository:** https://github.com/fakten60-svg/OpenKit
**Default branch:** `main`
**Current release:** 1.1.0 (20 tools); code is pushed to `main`, GitHub release not yet created

This file is a handoff record for maintainers and for any later automated session. It states what is verified and what is still open.

## Current status

| Check | Result | Notes |
| --- | --- | --- |
| Lint (`npm run lint`) | Pass | ESLint 10 flat config with `eslint-config-next` (Core Web Vitals + TypeScript). No rules disabled. ESLint loads the TypeScript 6.0.2 API through the `typescript` alias (`@typescript/typescript6`). |
| Typecheck (`npm run typecheck`) | Pass | `tsc --noEmit` with TypeScript 7.1.2 (`@typescript/native`), strict TypeScript. |
| Unit tests (`npm test`) | Pass | 20 test files, 148 tests. |
| End-to-end tests (`npm run test:e2e`) | Pass | 87 Playwright tests in Chromium, Firefox, and WebKit (desktop plus 390 × 844 mobile projects for each browser) passed locally in CI mode on 2026-12-27 (87 passed in 4.0m, no retries). Covers home search, category filters, the live JSON demo, command palette, all 20 tools, and mobile layout. |
| Playwright E2E in CI | Pass | CI run [52107417304](https://github.com/fakten60-svg/OpenKit/actions/runs/52107417304) on commit `8e8e333` passed. Install Playwright browsers (Chromium, Firefox, and WebKit) and Run end-to-end tests both succeeded; report upload is skipped on success. |
| Production build (`npm run build`) | Pass | 26 static pages generated: home, 20 tool pages, icon, robots.txt, sitemap.xml, and the not-found route. |
| Dependency audit (`npm audit`) | Pass | 0 known vulnerabilities. Safe transitive overrides are in `package.json`. |
| Browser verification | Pass | All 20 tools were exercised manually in a browser against the production build, including error and empty states. The automated Playwright suite now covers all 20 tools plus home search, the live JSON demo, command palette, focus return, downloads, sanitization, and mobile overflow at 390 px in Chromium, Firefox, and WebKit. The 2026-12-27 design refresh was reviewed on screenshots in light and dark mode at 1440 px and 390 px, including tool pages and the command palette. |
| Production server | Running locally | `http://127.0.0.1:3000` serves the current `.next` build in this workspace only. This is not a public URL. |
| GitHub push and CI | Pass | Dependency-update commit `8e8e333` is on `main`; CI run [52107417304](https://github.com/fakten60-svg/OpenKit/actions/runs/52107417304) passed lint, typecheck, unit tests, build, and Playwright E2E in Chromium, Firefox, and WebKit with the updated actions. A follow-up docs commit records this result. |
| Dependabot pull requests | 0 open | PRs #1–#5 merged: `actions/setup-node` 7, `actions/checkout` 7, `@types/node` 26.6.12, ESLint 10.17.0, and TypeScript 7.1.2. TypeScript 7 runs `tsc`; ESLint uses the TypeScript 6 API through npm aliases (`@typescript/native` for `tsc` 7.1.2, `typescript` for `@typescript/typescript6` 6.0.2). CI run [52107417304](https://github.com/fakten60-svg/OpenKit/actions/runs/52107417304) passed after the merges. |
| Public deployment | **Not done** | No hosting credentials are available in the workspace. |
| GitHub release | **Not created** | No GitHub API token or `gh` CLI is available in the workspace. The owner must create `v1.1.0` now that the code is pushed and CI is green. |

## Completed

- **Audit:** reviewed all 15 original tools, shared components, tests, configuration, CI, license, security headers, accessibility, and responsive behavior.
- **Tooling:** added ESLint 9 with Next.js rules, `lint`, `lint:fix`, and `check` scripts, and fixed React Compiler and hook lint findings in real code rather than suppressing rules.
- **Security:** removed all npm advisories through reviewed `overrides`; added `SECURITY.md`; confirmed local-only processing and no tracking; verified Markdown sanitization with DOMPurify; kept the JWT signature warning and legacy-hash labels.
- **Five new tools (20 total), each with logic modules, unit tests, UI, copy actions, and empty or error states:**
  - Text Case Converter (`text-case-converter`)
  - Diff Checker (`diff-checker`)
  - Color Converter (`color-converter`)
  - HTML Entity Encoder / Decoder (`html-entity-encoder-decoder`)
  - Unix Permissions Converter (`unix-permissions-converter`)
- **Product polish:** tool counts derive from the catalog; search index and tests cover all 20 tools; the sample JSON, live hero JSON demo, command palette, related tools, footer, sitemap, and robots metadata match the current catalog.
- **Refactors:** derived copy-button feedback; `useSyncExternalStore` for theme mount and platform shortcut; stable command-palette shortcut handling with focus return; derived Markdown HTML; QR result keyed to its request; timestamp and UUID initialization moved out of render effects; removed the unused `urlSafe` parameter from Base64 decoding.
- **Documentation and community files:** rewrote `README.md`; added `CHANGELOG.md`, `SECURITY.md`, `OPEN_SOURCE_READINESS.md`, `docs/DEPLOYMENT.md`, `docs/launch-drafts.md`, `.env.example`, and `.github/dependabot.yml`; updated `CONTRIBUTING.md`, issue templates, pull request template, and CI workflow.
- **SEO metadata routes:** `src/app/robots.ts` and `src/app/sitemap.ts` use `NEXT_PUBLIC_SITE_URL`. The sitemap lists 1 + 20 URLs when the variable is set and is intentionally empty when it is unset.
- **Version:** bumped to 1.1.0, description updated, lockfile synced.
- **Release push:** commit `379515a` pushed to `main` on 2026-12-26; remote `refs/heads/main` matched locally; GitHub Actions CI (lint, typecheck, tests, build) passed in run 52027986673.
- **Screenshots:** all 12 documentation screenshots were recaptured from the refreshed production build on 2026-12-27 (light and dark home, full-page home, four tool pages, command palette, and three mobile views) and reviewed.
- **Playwright E2E:** added `playwright.config.ts`, `e2e/` specs and helpers, the `test:e2e` script, Playwright 1.66 dev dependency, CI browser install and E2E step, report artifacts on failure, and documentation updates. The suite was extended to all 20 tools, to Firefox and WebKit desktop and mobile viewport projects, and to the live JSON Formatter demo in the home hero (87 tests). Verified 87 tests pass locally in CI mode with Chromium, Firefox, and WebKit on 2026-12-27 (4.0m, no retries); the earlier 84-test suite passed in GitHub Actions runs 52090520453 and 52107417304.
- **Dependency updates:** merged Dependabot PRs #1–#5 (`actions/checkout` 7, `actions/setup-node` 7, `@types/node` 26.6.12, ESLint 10.17.0, TypeScript 7.1.2). TypeScript 7 runs `tsc`; ESLint loads the TypeScript 6 API through npm aliases (`typescript` → `@typescript/typescript6` 6.0.2, `@typescript/native` → `typescript@7.1.2`). Raised the Node.js minimum to 20.19 for ESLint 10. CI run 52107417304 passed.
- **Hydration fix:** replaced environment-dependent `Intl.Segmenter` word counting with one explicit Unicode word pattern. This fixes a React hydration mismatch in Markdown Preview (server and browser counted different words in the sample). Added a regression unit test.
- **Design refresh (2026-12-27):** replaced the Geist fonts with self-hosted IBM Plex Sans and IBM Plex Mono (Fontsource), moved the palette to cobalt blue with cool neutrals, and rebuilt the home page around a factual hero with a live JSON Formatter demo, a ruled two-column tool index, and a plain privacy section. Removed card-grid, numbered-step, uppercase-eyebrow, glow, grid-background, and entrance-animation patterns across the site; restyled tool pages, related tools, tips, command palette, footer, and 404 page. Removed unused components (`hero-art.tsx`, `why-devkit.tsx`) and CSS, and added Playwright output folders to the ESLint ignore list.

## Remaining tasks and external blockers

1. **Public deployment (blocked on credentials).**
   - Credentials checked and absent: `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID`, `NETLIFY_AUTH_TOKEN`, `CLOUDFLARE_API_TOKEN`, `GITHUB_TOKEN`, `GH_TOKEN`. The `vercel` and `gh` CLIs are not installed.
   - Follow `docs/DEPLOYMENT.md`. Set `NEXT_PUBLIC_SITE_URL` in the host before the production build.
   - After deployment, verify every item in the post-deployment checklist, then add the verified URL to `README.md`, `docs/DEPLOYMENT.md`, and `src/lib/site.ts` if desired.
2. **GitHub maintenance (owner action, no API token in workspace).**
   - Create release `v1.1.0` with notes from `CHANGELOG.md`; the code is pushed and CI is green.
   - Add repository topics for discoverability and a homepage URL after deployment. The description is already set.
   - Enable GitHub private vulnerability reporting, as described in `SECURITY.md`, and add branch protection for `main` if desired.
3. **Claude for Open Source (blocked by eligibility, not code).**
   - Current conclusion: **not eligible**. The owner's GitHub account was created on 2026-09-19, so it does not meet the two-year general requirement until about 2028-09-19. No Maintainer Track threshold is met, and the project does not yet meet the discretionary Ecosystem Impact bar.
   - See `OPEN_SOURCE_READINESS.md` for official criteria, evidence, and realistic paths. Do not submit while general requirements are unmet, and do not inflate metrics.
4. **Launch communication (needs owner approval).**
   - Drafts are in `docs/launch-drafts.md`. Nothing has been posted or sent.
5. **Optional follow-up development.**
   - Add a real public URL and Open Graph preview image once the domain is known.
   - Publish reusable logic as packages only if there is genuine external demand.

## Known problems and limits

- No unresolved build, lint, typecheck, test, or browser-verified product bugs are known.
- `sitemap.xml` is empty unless `NEXT_PUBLIC_SITE_URL` is set at build time. This is documented in `docs/DEPLOYMENT.md`.
- The JWT Decoder does not verify signatures. MD5 and SHA-1 are legacy hashes. The HTML Entity Decoder covers numeric references and a curated set of common named entities; unknown names stay unchanged. These limits are documented in the README and in the tools.
- No Content-Security-Policy header is set by default. `SECURITY.md` explains the tradeoff and how to add one at the proxy.
- The CI workflow runs lint, typecheck, unit tests, production build, and Playwright E2E tests in Chromium, Firefox, and WebKit. E2E covers all 20 tools, the home search, the command palette, and the mobile viewport.
- Playwright E2E tests need a production build first. `npm run check` does not include E2E; run `npm run build` and then `npm run test:e2e`.
- No code coverage threshold is enforced.

## Exact commands to continue

```bash
npm ci
npm run check          # lint, typecheck, unit tests, production build
npm run test:e2e       # Playwright tests; requires the build from `npm run build`
npx playwright install chromium firefox webkit   # first run on a new machine
npm run dev            # local development on http://localhost:3000
npm run build && npm run start -- --hostname 0.0.0.0 --port 3000
npm audit
```

Production build with canonical URLs enabled:

```bash
NEXT_PUBLIC_SITE_URL=https://your-domain.example npm run build
NEXT_PUBLIC_SITE_URL=https://your-domain.example npm run start -- --hostname 0.0.0.0 --port 3000
```

Useful file locations:

- Tool catalog: `src/lib/tools.ts`
- Tool logic and unit tests: `src/lib/tool-logic/`
- Tool UIs: `src/components/tools/`
- Playwright tests and config: `e2e/`, `playwright.config.ts`
- Deployment steps: `docs/DEPLOYMENT.md`
- Claude for Open Source analysis: `OPEN_SOURCE_READINESS.md`
- Release notes: `CHANGELOG.md`
- Launch drafts: `docs/launch-drafts.md`

## Next immediate steps

1. Create the `v1.1.0` GitHub release from `CHANGELOG.md`.
2. Deploy with the owner's hosting account and set `NEXT_PUBLIC_SITE_URL`.
3. Verify the public URL with the deployment checklist, then record it in the docs and post the launch drafts only where community rules allow and after owner approval.
