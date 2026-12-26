<div align="center">
  <img src="src/app/icon.svg" width="56" height="56" alt="DevKit logo" />
  <h1>DevKit</h1>
  <p><strong>15 free developer tools that run in your browser. No sign-up, no uploads, no limits.</strong></p>
  <p>
    <a href="https://github.com/fakten60-svg/OpenKit/actions/workflows/ci.yml"><img src="https://github.com/fakten60-svg/OpenKit/actions/workflows/ci.yml/badge.svg" alt="CI status" /></a>
    <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-127a55.svg" alt="MIT License" /></a>
    <img src="https://img.shields.io/badge/Next.js-16.5-black?logo=nextdotjs&logoColor=white" alt="Next.js 16.5" />
    <img src="https://img.shields.io/badge/React-19-149eca?logo=react&logoColor=white" alt="React 19" />
    <img src="https://img.shields.io/badge/TypeScript-5.9-3178c6?logo=typescript&logoColor=white" alt="TypeScript 5.9" />
    <img src="https://img.shields.io/badge/Tailwind_CSS-4.3-06b6d4?logo=tailwindcss&logoColor=white" alt="Tailwind CSS 4.3" />
  </p>
</div>

DevKit is a fast, private, open-source toolkit for everyday developer tasks. It gives you 15 focused tools in one clean workspace: format and validate JSON, generate UUIDs and QR codes, encode and decode text, test regular expressions, preview Markdown, format HTML, minify CSS and JavaScript, inspect JWTs, convert timestamps, count words, and hash text.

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

- **15 working tools** — every tool does real work in the browser. There are no mock buttons or placeholders.
- **Private by design** — input stays on your device. There is no backend, no account system, no upload endpoint, and no analytics.
- **Live feedback** — most tools update as you type. Every tool has clear empty states, validation, and human-readable error messages.
- **Copy and download** — copy results with one click, and download formatted or minified files where it helps.
- **Light and dark themes** — follows your system preference on first visit and remembers your choice locally.
- **Fast search** — filter tools by name, description, or keyword on the home page, or press `Cmd/Ctrl + K` anywhere for the command palette.
- **Responsive and accessible** — works on phones, tablets, and desktops. Includes keyboard shortcuts, visible focus rings, ARIA live regions, labels, and reduced-motion support.
- **Static and fast** — the home page and all 15 tool pages are statically generated. Tool interfaces are code-split with `next/dynamic`.
- **Tested** — the core logic has 103 Vitest unit tests across 15 test files. TypeScript runs in strict mode.
- **Open source** — released under the MIT License. Contributions are welcome.

## Tools

| Tool | Category | What it does | Route |
| --- | --- | --- | --- |
| **JSON Formatter** | Data | Format JSON with 2 spaces, 4 spaces, or tabs. Sort keys, minify, copy, or download. Shows syntax errors with line and column. | `/tools/json-formatter` |
| **JSON Validator** | Data | Validate JSON syntax and see an error location, or inspect structure stats such as type, keys, items, depth, and size. | `/tools/json-validator` |
| **UUID Generator** | Generate | Create 1–100 RFC 4122 version 4 UUIDs with secure browser randomness. Optional uppercase letters and no hyphens. | `/tools/uuid-generator` |
| **Base64 Encoder / Decoder** | Encode & hash | Encode UTF-8 text to Base64 or decode it back, including emoji. Supports URL-safe Base64. | `/tools/base64-encoder-decoder` |
| **QR Code Generator** | Generate | Create a QR code from any text or URL. Choose size, error correction, colors, and quiet zone, then download a PNG. | `/tools/qr-code-generator` |
| **Regex Tester** | Text & code | Test JavaScript regular expressions with live highlighting, flags, capture groups, named groups, match positions, and copyable JSON results. | `/tools/regex-tester` |
| **Markdown Preview** | Text & code | Write GitHub-flavored Markdown and see a live preview. Raw HTML is sanitized before display, and the rendered HTML can be copied. | `/tools/markdown-preview` |
| **HTML Formatter** | Text & code | Beautify messy HTML with two spaces, four spaces, or tabs. Keeps inline tags and script or style contents intact. | `/tools/html-formatter` |
| **CSS Minifier** | Text & code | Compress CSS with CSSO. Removes comments and extra whitespace, shortens safe values, and reports bytes saved. Optional rule optimization. | `/tools/css-minifier` |
| **JavaScript Minifier** | Text & code | Shrink modern JavaScript with Terser in your browser. Options for compression, name mangling, and ES modules. Reports syntax errors. | `/tools/javascript-minifier` |
| **JWT Decoder** | Data | Decode a JSON Web Token to read its header, payload, and time claims. The signature is **not** verified. | `/tools/jwt-decoder` |
| **Timestamp Converter** | Data | Convert Unix timestamps in seconds or milliseconds to local time, UTC, ISO 8601, and relative time — or convert a local date to Unix time. | `/tools/timestamp-converter` |
| **URL Encoder / Decoder** | Encode & hash | Percent-encode or decode text. Use component mode for query values or full URL mode to keep reserved characters. | `/tools/url-encoder-decoder` |
| **Word Counter** | Text & code | Count words, characters, sentences, paragraphs, and lines live. Shows reading time, speaking time, and top keywords. | `/tools/word-counter` |
| **Hash Generator** | Encode & hash | Generate MD5, SHA-1, SHA-256, SHA-384, SHA-512, and SHA3-256 hashes from UTF-8 text. Optional uppercase hex. | `/tools/hash-generator` |

## Tech stack

| Area | Choices |
| --- | --- |
| Framework | [Next.js 16.5](https://nextjs.org) (App Router, Turbopack), React 19.3, TypeScript 5.9 |
| Styling | Tailwind CSS 4.3 with a custom design system in `src/app/globals.css` |
| UI and icons | [Lucide](https://lucide.dev) icons, Geist Sans and Geist Mono fonts, `next-themes` for light and dark mode |
| Tool libraries | `marked` + `isomorphic-dompurify` (Markdown), `qrcode` (QR codes), `js-beautify` (HTML), `csso` (CSS), `terser` (JavaScript), `@noble/hashes` (hashing) |
| Testing | [Vitest](https://vitest.dev) 5.1 |
| CI | GitHub Actions (typecheck, tests, production build on Node 22) |

All tool libraries run on the client. No server API routes are used.

## Getting started

### Prerequisites

- **Node.js** 20.9 or newer. Node 22 LTS is recommended and pinned in `.nvmrc`.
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
| `npm run typecheck` | Run the TypeScript compiler in check-only mode (`tsc --noEmit`). |
| `npm test` | Run the Vitest unit tests once. |
| `npm run test:watch` | Run Vitest in watch mode while developing. |

## Usage

1. **Find a tool.** Search the directory on the home page, pick a category, or press `/` to jump to the search field. You can also press `Cmd + K` on macOS or `Ctrl + K` on Windows and Linux to open the command palette from any page.
2. **Work in the page.** Each tool page has its own controls, sample data, clear button, and error messages. Most tools update live as you type. The JavaScript Minifier runs when you press **Minify** or change an option.
3. **Take the result.** Use **Copy** buttons for individual values or full results. JSON Formatter, HTML Formatter, CSS Minifier, JavaScript Minifier, and QR Code Generator also offer downloads.
4. **Switch themes.** Use the sun or moon button in the header. The first visit follows your system setting, and the choice is saved in your browser.

### Keyboard shortcuts

| Shortcut | Where | Action |
| --- | --- | --- |
| `Cmd/Ctrl + K` | Any page | Open or close the command palette. |
| `Arrow Up` / `Arrow Down` | Command palette | Move between results. |
| `Enter` | Command palette | Open the selected tool. |
| `Esc` | Command palette | Close it. |
| `/` | Home page | Focus the tool search field. |
| `Esc` | Home search field | Clear the search text. |

### Notes and limits

- **Your data stays local.** Tool input is processed in browser memory and is not sent to a server. There are no cookies or analytics in the app.
- **JWT Decoder does not verify signatures.** It only decodes the header, payload, and time claims. Do not use decoded values for access control until your server verifies the token.
- **MD5 and SHA-1 are legacy hashes.** Do not use them for passwords, signatures, or security decisions. Use SHA-256 or stronger.
- **Markdown preview is sanitized.** Raw HTML is cleaned with DOMPurify before it reaches the preview; scripts and event handlers are removed.
- **Input limits:** HTML Formatter accepts up to 500,000 characters, UUID Generator creates 1–100 values at once, and Regex Tester stops after 500 matches to keep the page responsive.
- **No network calls for tool data.** Everything needed for the tools is bundled with the app.

## Testing and quality checks

```bash
npm run typecheck
npm test
npm run build
```

- `npm run typecheck` verifies strict TypeScript types.
- `npm test` runs **15 test files with 103 tests** covering JSON formatting and validation, UUIDs, Base64, QR options, regex, Markdown sanitization, HTML, CSS, JavaScript minification, JWT decoding, timestamps, URL encoding, word counts, hashing, and tool search.
- `npm run build` verifies the production bundle and static generation of the home page and all 15 tool pages.

The GitHub Actions workflow in [`.github/workflows/ci.yml`](.github/workflows/ci.yml) runs these three checks on every push to `main` and on pull requests.

## Project structure

```text
.
├── .github/
│   ├── ISSUE_TEMPLATE/
│   ├── pull_request_template.md
│   └── workflows/ci.yml
├── docs/screenshots/
├── src/
│   ├── app/
│   │   ├── globals.css          # Theme tokens, design system, animations
│   │   ├── icon.svg
│   │   ├── layout.tsx           # Metadata, fonts, header, footer, command palette
│   │   ├── not-found.tsx
│   │   ├── page.tsx             # Home page
│   │   └── tools/[slug]/page.tsx # Static tool page shell
│   ├── components/
│   │   ├── home/                # Hero, hero art, tool directory, why DevKit
│   │   ├── tools/               # 15 tool interfaces and shared tool-page sections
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
├── CODE_OF_CONDUCT.md
├── CONTRIBUTING.md
├── LICENSE
├── next.config.ts
├── package.json
├── package-lock.json
├── tsconfig.json
└── vitest.config.mts
```

The main pattern is simple: UI lives in `src/components/tools/`, catalog metadata lives in `src/lib/tools.ts`, and pure logic lives in `src/lib/tool-logic/` with unit tests next to it.

## Contributing

Contributions of all sizes are welcome: bug reports, documentation fixes, design improvements, new tools, and test coverage.

- Read [CONTRIBUTING.md](CONTRIBUTING.md) for setup steps, coding conventions, and the checklist for adding a new tool.
- Follow the [Code of Conduct](CODE_OF_CONDUCT.md) in all project spaces.
- Use the [issue templates](https://github.com/fakten60-svg/OpenKit/issues/new/choose) to report a bug, request a feature, or suggest a new tool.
- Open a pull request using the repository's [pull request template](.github/pull_request_template.md).

Please keep the project's core promises: tools run in the browser, no tracking or accounts, clear error handling, and accessible interfaces.

## Deployment

DevKit builds to static pages plus client bundles and serves through a standard Next.js server.

```bash
npm run build
npm run start
```

Deploy it to any host that supports Next.js 16 (for example, Vercel) or to any Node.js server. If you set the optional `NEXT_PUBLIC_SITE_URL` environment variable to your public URL, pages include absolute Open Graph URLs.

The GitHub Actions workflow in this repository only checks code quality. It does not deploy the app.

## License

DevKit is free and open source under the [MIT License](LICENSE). Copyright © 2026 DevKit contributors.
