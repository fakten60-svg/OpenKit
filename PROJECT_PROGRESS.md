# Project Progress

**Last updated:** 2026-12-26
**Repository:** https://github.com/fakten60-svg/OpenKit
**Default branch:** `main`
**Release in progress:** 1.1.0 (20 tools)

This file is a handoff record for maintainers and for any later automated session. It states what is verified and what is still open.

## Current status

| Check | Result | Notes |
| --- | --- | --- |
| Lint (`npm run lint`) | Pass | ESLint 9 flat config with `eslint-config-next` (Core Web Vitals + TypeScript). No rules disabled. |
| Typecheck (`npm run typecheck`) | Pass | `tsc --noEmit`, strict TypeScript. |
| Unit tests (`npm test`) | Pass | 20 test files, 147 tests. |
| Production build (`npm run build`) | Pass | 26 static pages generated: home, 20 tool pages, icon, robots.txt, sitemap.xml, and the not-found route. |
| Dependency audit (`npm audit`) | Pass | 0 known vulnerabilities. Safe transitive overrides are in `package.json`. |
| Browser verification | Pass | All 20 tools were exercised in a real browser against the production build, including error and empty states that apply. Home search, command palette, focus return, theme toggle and persistence, downloads, copying, and mobile overflow at 390 px were checked. |
| Production server | Running locally | `http://127.0.0.1:3000` serves the current `.next` build in this workspace only. This is not a public URL. |
| Public deployment | **Not done** | No hosting credentials are available in the workspace. |
| GitHub release | **Not created** | No GitHub API token or `gh` CLI is available in the workspace. The owner must create `v1.1.0` after the push. |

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
- **Product polish:** tool counts derive from the catalog; search index and tests cover all 20 tools; the sample JSON, hero art, command palette, related tools, footer, sitemap, and robots metadata match the current catalog.
- **Refactors:** derived copy-button feedback; `useSyncExternalStore` for theme mount and platform shortcut; stable command-palette shortcut handling with focus return; derived Markdown HTML; QR result keyed to its request; timestamp and UUID initialization moved out of render effects; removed the unused `urlSafe` parameter from Base64 decoding.
- **Documentation and community files:** rewrote `README.md`; added `CHANGELOG.md`, `SECURITY.md`, `OPEN_SOURCE_READINESS.md`, `docs/DEPLOYMENT.md`, `docs/launch-drafts.md`, `.env.example`, and `.github/dependabot.yml`; updated `CONTRIBUTING.md`, issue templates, pull request template, and CI workflow.
- **SEO metadata routes:** `src/app/robots.ts` and `src/app/sitemap.ts` use `NEXT_PUBLIC_SITE_URL`. The sitemap lists 1 + 20 URLs when the variable is set and is intentionally empty when it is unset.
- **Version:** bumped to 1.1.0, description updated, lockfile synced.
- **Screenshots:** all 10 existing screenshots plus 2 new tool screenshots were recaptured from the current production build and reviewed.

## Remaining tasks and external blockers

1. **Public deployment (blocked on credentials).**
   - Credentials checked and absent: `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID`, `NETLIFY_AUTH_TOKEN`, `CLOUDFLARE_API_TOKEN`, `GITHUB_TOKEN`, `GH_TOKEN`. The `vercel` and `gh` CLIs are not installed.
   - Follow `docs/DEPLOYMENT.md`. Set `NEXT_PUBLIC_SITE_URL` in the host before the production build.
   - After deployment, verify every item in the post-deployment checklist, then add the verified URL to `README.md`, `docs/DEPLOYMENT.md`, and `src/lib/site.ts` if desired.
2. **GitHub maintenance (owner action, no API token in workspace).**
   - Create release `v1.1.0` with notes from `CHANGELOG.md` after the push and green CI.
   - Add a repository description and topics for discoverability.
   - Enable GitHub private vulnerability reporting, as described in `SECURITY.md`, and add branch protection for `main` if desired.
3. **Claude for Open Source (blocked by eligibility, not code).**
   - Current conclusion: **not eligible**. The owner's GitHub account was created on 2026-09-19, so it does not meet the two-year general requirement until about 2028-09-19. No Maintainer Track threshold is met, and the project does not yet meet the discretionary Ecosystem Impact bar.
   - See `OPEN_SOURCE_READINESS.md` for official criteria, evidence, and realistic paths. Do not submit while general requirements are unmet, and do not inflate metrics.
4. **Launch communication (needs owner approval).**
   - Drafts are in `docs/launch-drafts.md`. Nothing has been posted or sent.
5. **Optional follow-up development.**
   - Add end-to-end browser tests (for example Playwright) to CI for the critical flows that were verified manually.
   - Add a real public URL and Open Graph preview image once the domain is known.
   - Publish reusable logic as packages only if there is genuine external demand.

## Known problems and limits

- No unresolved build, lint, typecheck, test, or browser-verified product bugs are known.
- `sitemap.xml` is empty unless `NEXT_PUBLIC_SITE_URL` is set at build time. This is documented in `docs/DEPLOYMENT.md`.
- The JWT Decoder does not verify signatures. MD5 and SHA-1 are legacy hashes. The HTML Entity Decoder covers numeric references and a curated set of common named entities; unknown names stay unchanged. These limits are documented in the README and in the tools.
- No Content-Security-Policy header is set by default. `SECURITY.md` explains the tradeoff and how to add one at the proxy.
- The CI workflow runs lint, typecheck, tests, and build. It does not run browser tests.
- No code coverage threshold is enforced.

## Exact commands to continue

```bash
npm ci
npm run check          # lint, typecheck, unit tests, production build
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
- Deployment steps: `docs/DEPLOYMENT.md`
- Claude for Open Source analysis: `OPEN_SOURCE_READINESS.md`
- Release notes: `CHANGELOG.md`
- Launch drafts: `docs/launch-drafts.md`

## Next immediate steps

1. Commit and push the 1.1.0 work to `main`, then confirm GitHub Actions is green for that commit.
2. Create the `v1.1.0` GitHub release and deploy with the owner's hosting account.
3. Set `NEXT_PUBLIC_SITE_URL`, verify the public URL with the deployment checklist, and post the launch drafts only where community rules allow and after owner approval.
