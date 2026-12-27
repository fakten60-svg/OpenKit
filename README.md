<div align="center">
  <img src="src/app/icon.svg" width="56" height="56" alt="DevKit logo" />
  <h1>DevKit</h1>
  <p><strong>20 free developer tools that run in your browser. No sign-up, no uploads, no limits.</strong></p>
  <p>
    <a href="https://github.com/fakten60-svg/OpenKit/actions/workflows/ci.yml"><img src="https://github.com/fakten60-svg/OpenKit/actions/workflows/ci.yml/badge.svg" alt="CI status" /></a>
    <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-127a55.svg" alt="MIT License" /></a>
    <img src="https://img.shields.io/badge/Next.js-16.5-black?logo=nextdotjs&logoColor=white" alt="Next.js 16.5" />
    <img src="https://img.shields.io/badge/React-19-149eca?logo=react&logoColor=white" alt="React 19" />
    <img src="https://img.shields.io/badge/TypeScript-7.1-3178c6?logo=typescript&logoColor=white" alt="TypeScript 7.1" />
    <img src="https://img.shields.io/badge/Tailwind_CSS-4.3-06b6d4?logo=tailwindcss&logoColor=white" alt="Tailwind CSS 4.3" />
  </p>
</div>

DevKit is a fast, private, open-source toolkit for everyday developer tasks. It gives you 20 focused tools in one clean workspace: format and validate JSON, generate UUIDs and QR codes, encode and decode text, test regular expressions, preview Markdown, format HTML, minify CSS and JavaScript, inspect JWTs, convert timestamps and colors, compare texts, convert text case and Unix permissions, count words, and hash text.

Every tool runs locally in your browser. There are no accounts, no uploads, no tracking, and no limits. The project lives in the [OpenKit](https://github.com/fakten60-svg/OpenKit) repository.

## Screenshots

### Home page

| Light | Dark |
| --- | --- |
| ![DevKit home page in light mode](docs/screenshots/home-light.png) | ![DevKit home page in dark mode](docs/screenshots/home-dark.png) |

### Tool pages

| JSON Formatter | JWT Decoder (dark) |
| --- | --- |
| ![JSON Formatter tool page](docs/screenshots/tool-json-formatter.png) | ![JWT Decoder tool page in dark mode](docs/screenshots/tool-jwt-decoder-dark.png) |
| Color Converter | Diff Checker (dark) |
| ![Color Converter tool page](docs/screenshots/tool-color-converter.png) | ![Diff Checker tool page in dark mode](docs/screenshots/tool-diff-checker-dark.png) |

### Command palette

![Command palette searching for JSON tools](docs/screenshots/command-palette.png)

### Mobile layout

| Home | Tool directory | Tool page |
| --- | --- | --- |
| ![DevKit home page on mobile](docs/screenshots/mobile-home.png) | ![Tool directory on mobile](docs/screenshots/mobile-tools.png) | ![JSON Formatter on mobile](docs/screenshots/mobile-tool.png) |

<details>
<summary>Full-page home screenshots</summary>

![Full DevKit home page in light mode](docs/screenshots/home-light-full.png)

![Full DevKit home page in dark mode](docs/screenshots/home-dark-full.png)

</details>

## Features

- **20 working tools** — every tool does real work in the browser. There are no mock buttons or placeholders.
- **Private by design** — input stays on your device. There is no backend, no account system, no upload endpoint, no analytics, and no third-party scripts.
- **Live feedback** — most tools update as you type. Every tool has clear empty states, validation, and human-readable error messages.
- **Copy and download** — copy results with one click, and download formatted, minified, diff, or QR files where it helps.
- **Light and dark themes** — follows your system preference on first visit and remembers your choice locally.
- **Fast search** — filter tools by name, description, or keyword on the home page, or press `Cmd/Ctrl + K` anywhere for the command palette.
- **Responsive and accessible** — works on phones, tablets, and desktops. Includes keyboard shortcuts, visible focus rings, ARIA live regions, labels, reduced-motion support, and focus restoration when the command palette closes.
- **Static and fast** — the home page and all 20 tool pages are statically generated. Tool interfaces are code-split with `next/dynamic`.
- **Tested and linted** — the core logic has 148 Vitest unit tests across 20 test files. Playwright covers all 20 tool flows, the home search, the command palette, and the mobile layout in Chromium, Firefox, and WebKit. TypeScript runs in strict mode, and ESLint checks Next.js Core Web Vitals and TypeScript rules.
- **Open source** — released under the MIT License. Contributions are welcome.

## Tools

| Tool | Category | What it does | Route |
| --- | --- | --- | --- |
| **JSON Formatter** | Data | Format JSON with 2 spaces, 4 spaces, or tabs. Sort keys, minify, copy, or download. Shows syntax errors with line and column. | `/tools/json-formatter` |
| **JSON Validator** | Data | Validate JSON syntax and see an error location, or inspect structure stats such as type, keys, items, depth, and size. | `/tools/json-validator` |
| **UUID Generator** | Generate | Create 1–100 RFC 4122 version 4 UUIDs with secure browser randomness. Optional uppercase letters and no hyphens. | `/tools/uuid-generator` |
| **Base64 Encoder / Decoder** | Encode & hash | Encode UTF-8 text to Base64 or decode it back, including emoji. Supports URL-safe Base64 output and accepts standard and URL-safe input. | `/tools/base64-encoder-decoder` |
| **QR Code Generator** | Generate | Create a QR code from any text or URL. Choose size, error correction, colors, and quiet zone, then download a PNG. | `/tools/qr-code-generator` |
| **Regex Tester** | Text & code | Test JavaScript regular expressions with live highlighting, flags, capture groups, named groups, match positions, and copyable JSON results. Stops after 500 matches. | `/tools/regex-tester` |
| **Markdown Preview** | Text & code | Write GitHub-flavored Markdown and see a live preview. Raw HTML is sanitized with DOMPurify before display, and the rendered HTML can be copied. | `/tools/markdown-preview` |
| **HTML Formatter** | Text & code | Beautify messy HTML with two spaces, four spaces, or tabs. Keeps inline tags and script or style contents intact. Accepts up to 500,000 characters. | `/tools/html-formatter` |
| **CSS Minifier** | Text & code | Compress CSS with CSSO. Removes comments and extra whitespace, shortens safe values, and reports bytes saved. Optional rule optimization. | `/tools/css-minifier` |
| **JavaScript Minifier** | Text & code | Shrink modern JavaScript with Terser in your browser. Options for compression, name mangling, and ES modules. Reports syntax errors. | `/tools/javascript-minifier` |
| **JWT Decoder** | Data | Decode a JSON Web Token to read its header, payload, and time claims. The signature is **not** verified. | `/tools/jwt-decoder` |
| **Timestamp Converter** | Data | Convert Unix timestamps in seconds or milliseconds to local time, UTC, ISO 8601, and relative time — or convert a local date to Unix time. | `/tools/timestamp-converter` |
| **Color Converter** | Data | Parse HEX, RGB(A), and HSL(A) colors and show HEX, RGB, HSL, and HSV values. Check WCAG contrast against white and black. | `/tools/color-converter` |
| **URL Encoder / Decoder** | Encode & hash | Percent-encode or decode text. Use component mode for query values or full URL mode to keep reserved characters. | `/tools/url-encoder-decoder` |
| **Word Counter** | Text & code | Count words, characters, sentences, paragraphs, and lines live. Shows reading time, speaking time, and top keywords. | `/tools/word-counter` |
| **Text Case Converter** | Text & code | Convert text to camelCase, PascalCase, snake_case, kebab-case, CONSTANT_CASE, Title Case, Sentence case, lower case, or UPPER CASE. | `/tools/text-case-converter` |
| **Diff Checker** | Text & code | Compare two texts line by line, see added and removed lines with line numbers, and copy or download a unified diff. Accepts up to 2,000 lines per side. | `/tools/diff-checker` |
| **Hash Generator** | Encode & hash | Generate MD5, SHA-1, SHA-256, SHA-384, SHA-512, and SHA3-256 hashes from UTF-8 text. Optional uppercase hex. | `/tools/hash-generator` |
| **HTML Entity Encoder / Decoder** | Encode & hash | Encode special characters with basic, named, or numeric HTML entities, and decode named and numeric entities back to text. | `/tools/html-entity-encoder-decoder` |
| **Unix Permissions Converter** | Encode & hash | Convert between octal chmod modes such as 755 or 4755 and symbolic forms such as rwxr-xr-x or rwsr-xr-x. Shows special bits and a chmod command. | `/tools/unix-permissions-converter` |

## Privacy and security

- **Local processing.** Tool input is handled in browser memory. The app has no API routes, no server-side tool handlers, no accounts, and no database.
- **No tracking.** The app includes no analytics, advertising, cookies, tracking pixels, or third-party scripts. The only browser storage is `localStorage` under the key `theme` for your light or dark choice.
- **No network calls for tool data.** Everything the tools need is bundled with the app. The page loads its own static assets from the host, and external links point to the project's GitHub repository.
- **Careful rendering.** React escapes tool output. The Markdown preview sanitizes raw HTML with DOMPurify before rendering it; it is the only place that uses `dangerouslySetInnerHTML`.
- **Honest limits.** The JWT Decoder does not verify signatures. MD5 and SHA-1 are labeled as legacy hashes. The HTML Entity Decoder handles numeric references and a curated set of common named entities; unknown names stay unchanged. See [Notes and limits](#notes-and-limits).
- **Security headers.** `next.config.ts` sets `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, and `Permissions-Policy` headers. A Content-Security-Policy is not set by default; see [SECURITY.md](SECURITY.md) for details and hosting options.
- **Dependency checks.** `npm audit` reported zero known vulnerabilities at the 1.1.1 release. Dependabot keeps dependencies and GitHub Actions up to date.

Please report security issues privately as described in [SECURITY.md](SECURITY.md). Do not include secrets or personal data in public issues.

## Tech stack

| Area | Choices |
| --- | --- |
| Framework | [Next.js 16.5](https://nextjs.org) (App Router, Turbopack), React 19.3, TypeScript 7.1 (`tsc` 7.1.2) |
| Styling | Tailwind CSS 4.3 with a custom design system in `src/app/globals.css` |
| UI and icons | [Lucide](https://lucide.dev) icons, Geist Sans and Geist Mono fonts, `next-themes` for light and dark mode |
| Tool libraries | `marked` + `isomorphic-dompurify` (Markdown), `qrcode` (QR codes), `js-beautify` (HTML), `csso` (CSS), `terser` (JavaScript), `@noble/hashes` (hashing) |
| Quality | ESLint 10 with `eslint-config-next`, strict TypeScript, [Vitest](https://vitest.dev) 5.1, [Playwright](https://playwright.dev) 1.66 |
| CI | GitHub Actions (lint, typecheck, unit tests, production build, and Playwright E2E on Node 22) |

All tool libraries run on the client. No server API routes are used. Newer tools such as Diff Checker, Text Case Converter, Color Converter, Unix Permissions Converter, and HTML Entity Encoder / Decoder are written as dependency-free TypeScript modules.

## Getting started

### Prerequisites

- **Node.js** 20.19 or newer. Node 22 LTS is recommended and pinned in `.nvmrc`.
- **npm** 10 or newer.

### Run locally

```bash
git clone https://github.com/fakten60-svg/OpenKit.git
cd OpenKit
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

To run the exact dependency versions from the lockfile instead, use `npm ci`.

### Production build

```bash
npm run build
npm run start
```

The production server starts on [http://localhost:3000](http://localhost:3000) by default.

### Available scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the development server with hot reload. |
| `npm run build` | Create the optimized production build and statically generate all pages. |
| `npm run start` | Serve the production build. |
| `npm run lint` | Run ESLint with the Next.js Core Web Vitals and TypeScript rules. |
| `npm run lint:fix` | Run ESLint and apply safe automatic fixes. |
| `npm run typecheck` | Run the TypeScript compiler in check-only mode (`tsc --noEmit`). |
| `npm test` | Run the Vitest unit tests once. |
| `npm run test:watch` | Run Vitest in watch mode while developing. |
| `npm run test:e2e` | Run the Playwright browser tests against the production build on port 3100. Run `npm run build` first. |
| `npm run check` | Run lint, typecheck, unit tests, and production build in order. |

### Environment variables

No environment variables are required to run or build the app. For deployment, `NEXT_PUBLIC_SITE_URL` sets the public base URL used for absolute Open Graph URLs, `sitemap.xml`, and the sitemap reference in `robots.txt`. See [`.env.example`](.env.example) and [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md).

## Usage

1. **Find a tool.** Search the directory on the home page, pick a category, or press `/` to jump to the search field. You can also press `Cmd + K` on macOS or `Ctrl + K` on Windows and Linux to open the command palette from any page.
2. **Work in the page.** Each tool page has its own controls, sample data where useful, clear button, and error messages. Most tools update live as you type. The JavaScript Minifier runs when you press **Minify** or change an option.
3. **Take the result.** Use **Copy** buttons for individual values or full results. JSON Formatter, HTML Formatter, CSS Minifier, JavaScript Minifier, Diff Checker, and QR Code Generator also offer downloads.
4. **Switch themes.** Use the sun or moon button in the header. The first visit follows your system setting, and the choice is saved in your browser.

### Keyboard shortcuts

| Shortcut | Where | Action |
| --- | --- | --- |
| `Cmd/Ctrl + K` | Any page | Open or close the command palette. |
| `Arrow Up` / `Arrow Down` | Command palette | Move between results. |
| `Enter` | Command palette | Open the selected tool. |
| `Esc` | Command palette | Close it and return focus. |
| `/` | Home page | Focus the tool search field. |
| `Esc` | Home search field | Clear the search text. |

### Notes and limits

- **Your data stays local.** Tool input is processed in browser memory and is not sent to a server. Browser extensions or other scripts on the page are outside the app's control.
- **JWT Decoder does not verify signatures.** It only decodes the header, payload, and time claims. Do not use decoded values for access control until your server verifies the token.
- **MD5 and SHA-1 are legacy hashes.** Do not use them for passwords, signatures, or security decisions. Use SHA-256 or stronger.
- **Markdown preview is sanitized.** Raw HTML is cleaned with DOMPurify before it reaches the preview; scripts and event handlers are removed. Links in Markdown previews can open external sites.
- **Input limits:** HTML Formatter accepts up to 500,000 characters, Diff Checker accepts up to 2,000 lines per side, UUID Generator creates 1–100 values at once, and Regex Tester stops after 500 matches to keep the page responsive. A single slow regex can still freeze the tab.
- **Diff Checker normalizes line endings.** CRLF and lone CR become LF, and one trailing newline is ignored.
- **Color Converter contrast.** Alpha is blended over white or black before measuring contrast. WCAG 2.1 targets are 4.5:1 for normal text (AA), 7:1 for normal text (AAA), 3:1 for large text (AA), and 4.5:1 for large text (AAA).
- **HTML entities are curated.** The decoder recognizes decimal and hexadecimal numeric references plus a curated list of common named entities. Unknown names are left unchanged. Invalid numeric references become the replacement character (U+FFFD). The encoder offers basic, named, and numeric modes.
- **Unix permissions.** Octal input accepts 3 or 4 digits (0–7). Symbolic input accepts 9 characters such as `rwxr-xr-x`, with an optional leading file type character. Special bits appear as `s`/`S` and `t`/`T`.
- **Text case conversion.** `camelCase`, `PascalCase`, `snake_case`, `kebab-case`, `CONSTANT_CASE`, `Title Case`, and `Sentence case` split text into words and replace separators. `lower case` and `UPPER CASE` keep punctuation as written.
- **QR codes.** Test every QR code before printing or publishing it, especially with custom colors or low contrast.

## Testing and quality checks

```bash
npm run lint
npm run typecheck
npm test
npm run build
npx playwright install chromium firefox webkit   # first time on a new machine
npm run test:e2e
```

- `npm run lint` runs ESLint 10 with the Next.js Core Web Vitals and TypeScript rules.
- `npm run typecheck` runs `tsc --noEmit` with TypeScript 7.1.2 and strict types. `eslint-config-next` 16.5 does not support TypeScript 7 yet, so `typescript` is aliased to `@typescript/typescript6` for the TypeScript 6 API that ESLint loads, and TypeScript 7 is installed as `@typescript/native` (the `tsc` binary).
- `npm test` runs **20 test files with 148 tests** covering JSON formatting and validation, UUIDs, Base64, QR options, regex, Markdown sanitization, HTML formatting, CSS and JavaScript minification, JWT decoding, timestamps, URL encoding, word counts, hashing, text case conversion, line diffing, color parsing and contrast math, Unix permissions, HTML entities, and tool search.
- `npm run build` verifies the production bundle and static generation of the home page, all 20 tool pages, and metadata routes.
- `npm run test:e2e` runs **84 Playwright tests** (28 per browser) in Chromium, Firefox, and WebKit against the production build. It starts the server on `http://127.0.0.1:3100` automatically, after `npm run build`. Each browser has a desktop project and a 390 × 844 mobile viewport project. The tests cover the home search and category filters, command palette keyboard and focus behavior, all 20 tools, and the mobile layout. Downloads, validation errors, empty states, and Markdown sanitization are checked. On Linux, use `npx playwright install --with-deps chromium firefox webkit` if the browsers cannot start because system libraries are missing. WebKit is Playwright's build of the Safari engine.

The GitHub Actions workflow in [`.github/workflows/ci.yml`](.github/workflows/ci.yml) runs lint, typecheck, the unit tests, the production build, and the Playwright E2E tests on every push to `main` and on pull requests. CI installs Chromium, Firefox, and WebKit with system dependencies before the E2E step and uploads the Playwright report and test results when a run fails.

## Deployment

The repository includes deployment notes for Vercel and for any Node.js server in [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md).

- **Current status:** the app is not deployed yet from this repository's development environment, and there is no public URL.
- **Vercel:** import the repository, keep the detected Next.js settings (Node 22, `npm ci`, `npm run build`), and set `NEXT_PUBLIC_SITE_URL` to the public URL.
- **Node server:** run `npm ci && npm run build`, then `npm run start` behind an HTTPS reverse proxy.
- **Environment variables:** `NEXT_PUBLIC_SITE_URL` is recommended in production. No secrets are required. `NEXT_ALLOWED_DEV_ORIGINS` is development-only.

The GitHub Actions workflow only checks code quality. It does not deploy the app.

## Release notes and roadmap

- See [CHANGELOG.md](CHANGELOG.md) for the 1.1.1 release notes (white light theme, Playwright end-to-end tests, dependency updates, hydration fix), the 1.1.0 release notes (five new tools, ESLint, security fixes, documentation), and the 1.0.0 initial release.
- See [OPEN_SOURCE_READINESS.md](OPEN_SOURCE_READINESS.md) for a factual assessment against the Claude for Open Source program.
- See [PROJECT_PROGRESS.md](PROJECT_PROGRESS.md) for the latest audit, verification results, and remaining work.
- Launch post drafts live in [docs/launch-drafts.md](docs/launch-drafts.md). They are unpublished drafts for the maintainer to review.

## Project structure

```text
.
├── .github/
│   ├── ISSUE_TEMPLATE/
│   ├── dependabot.yml
│   ├── pull_request_template.md
│   └── workflows/ci.yml
├── docs/
│   ├── DEPLOYMENT.md
│   ├── launch-drafts.md
│   └── screenshots/
├── e2e/
│   ├── command-palette.spec.ts
│   ├── helpers.ts
│   ├── home.spec.ts
│   ├── mobile.spec.ts
│   └── tools.spec.ts
├── src/
│   ├── app/
│   │   ├── globals.css          # Theme tokens, design system, animations
│   │   ├── icon.svg
│   │   ├── layout.tsx           # Metadata, fonts, header, footer, command palette
│   │   ├── not-found.tsx
│   │   ├── page.tsx             # Home page
│   │   ├── robots.ts
│   │   ├── sitemap.ts
│   │   └── tools/[slug]/page.tsx # Static tool page shell
│   ├── components/
│   │   ├── home/                # Hero, hero art, tool directory, why DevKit
│   │   ├── tools/               # 20 tool interfaces and shared tool-page sections
│   │   ├── ui/                  # Button, segmented control, select, switch
│   │   ├── command-palette.tsx
│   │   ├── copy-button.tsx
│   │   ├── site-header.tsx
│   │   ├── site-footer.tsx
│   │   └── ...
│   ├── lib/
│   │   ├── tool-logic/          # Pure tool functions with co-located *.test.ts files
│   │   ├── search.ts            # Tool search and scoring
│   │   ├── search.test.ts
│   │   ├── site.ts              # Site name, links, metadata constants
│   │   ├── tools.ts             # Tool catalog: names, categories, tips, keywords
│   │   └── utils.ts             # Class merging, formatting, clipboard, downloads
│   └── types/                   # Local type declarations
├── CHANGELOG.md
├── CODE_OF_CONDUCT.md
├── CONTRIBUTING.md
├── LICENSE
├── OPEN_SOURCE_READINESS.md
├── PROJECT_PROGRESS.md
├── SECURITY.md
├── eslint.config.mjs
├── next.config.ts
├── package.json
├── package-lock.json
├── playwright.config.ts
├── tsconfig.json
└── vitest.config.mts
```

The main pattern is simple: UI lives in `src/components/tools/`, catalog metadata lives in `src/lib/tools.ts`, and pure logic lives in `src/lib/tool-logic/` with unit tests next to it.

## Contributing

Contributions of all sizes are welcome: bug reports, documentation fixes, design improvements, new tools, and test coverage.

- Read [CONTRIBUTING.md](CONTRIBUTING.md) for setup steps, coding conventions, and the checklist for adding a new tool.
- Follow the [Code of Conduct](CODE_OF_CONDUCT.md) in all project spaces.
- Use the [issue templates](https://github.com/fakten60-svg/OpenKit/issues/new/choose) to report a bug, request a feature, or suggest a new tool.
- Report security issues privately as described in [SECURITY.md](SECURITY.md).
- Open a pull request using the repository's [pull request template](.github/pull_request_template.md).

Please keep the project's core promises: tools run in the browser, no tracking or accounts, clear error handling, and accessible interfaces.

## License

DevKit is free and open source under the [MIT License](LICENSE). Copyright © 2026 DevKit contributors.
