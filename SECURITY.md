# Security Policy

DevKit is a client-side web app. It has no backend, no accounts, and no database. Security reports are still welcome, especially for the browser-side code, dependency issues, and anything that contradicts the privacy claims in this repository.

## Supported versions

| Version | Supported |
| --- | --- |
| `main` branch (latest) | Yes |
| Latest tagged release (`1.1.x`) | Yes |
| `1.0.x` | No, please upgrade |

## Report a vulnerability

Please do not open a public issue with exploit details, tokens, or personal data.

1. Use GitHub private vulnerability reporting on the repository's **Security** tab if it is available.
2. If private reporting is not enabled, open a short issue that asks the maintainers for a private channel. Do not include the details in that issue.

Include:

- A description of the problem and the affected page, tool, or file.
- Steps to reproduce, or a small proof of concept that uses test data only.
- The browser and operating system version, when relevant.
- The impact you expect.

Never send real secrets, API keys, passwords, or private tokens. This is a small volunteer project, so responses are best effort. There is no guaranteed response time or bug bounty.

## Scope

In scope:

- Cross-site scripting, HTML injection, or sanitizer bypasses in rendered tool output, especially the Markdown preview.
- Unintended network requests that send user input off the device.
- Code execution or data leaks through clipboard, downloads, URLs, regex, or file handling.
- Vulnerable dependencies reachable from the app.
- Missing or misleading privacy and security documentation.

Out of scope:

- **JWT signatures are not verified.** The JWT Decoder only decodes tokens, and the interface warns about this. Do not report this as a vulnerability unless the app falsely claims verification.
- **MD5 and SHA-1 are legacy hashes.** The Hash Generator labels them as legacy. They are not safe for passwords or signatures.
- Reports about the behavior of third-party hosting providers or browser extensions.
- Denial of service caused only by processing large inputs on the user's own device. Input limits exist for HTML formatting and line diffing.
- Findings that require a compromised device, browser, or operating system.

## Security model

### What the app does

- Tool input is processed in browser memory. There are no API routes and no server-side tool handlers.
- The Markdown preview renders raw HTML only after it is sanitized with DOMPurify (`src/lib/tool-logic/markdown.ts`).
- Tool output is rendered through React text nodes. The Markdown preview is the only place that uses `dangerouslySetInnerHTML`, and it receives sanitized HTML only.
- No analytics, advertising, cookies, tracking pixels, or third-party scripts are included.
- The theme preference is stored in `localStorage` under the key `theme`.
- `next.config.ts` sets `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, and `Permissions-Policy` headers on all routes.
- External links point to the project's GitHub repository and open with `rel="noreferrer"`.

### What the app does not do

- It does not verify JWT signatures or validate JWTs for authorization.
- It does not provide a Content-Security-Policy header by default. Hosting providers may add one. A strict CSP can be added at the hosting layer or in `next.config.ts` after testing Next.js inline scripts.
- It does not protect data from browser extensions, other scripts running in the same page, or someone with access to the device.
- It does not encrypt anything.

### Limits you should know about

- The Markdown decoder and preview support GitHub-flavored Markdown. Raw HTML is sanitized, not trusted. Links in previews are clickable and can lead to external sites.
- The HTML Entity Decoder recognizes a curated list of common named entities plus numeric references. Unknown entity names are left unchanged. Invalid numeric references become the Unicode replacement character.
- The Diff Checker accepts up to 2,000 lines per side. HTML Formatter accepts up to 500,000 characters.
- QR codes are generated locally as PNG data URLs. Test every code before printing or publishing it.
- The Regex Tester runs patterns with JavaScript's `RegExp` engine in your browser. A pattern that causes heavy backtracking can freeze the tab; the tool stops after 500 matches but cannot interrupt a single slow match.

## Dependencies

Dependencies are locked in `package-lock.json`. The repository uses `npm overrides` to pin patched versions of `minimatch`, `glob`, and `editorconfig` used only by the HTML formatter's build-time dependency tree. Run these commands to review the project:

```bash
npm audit
npm run lint
npm run typecheck
npm test
npm run build
```

At the time of the 1.1.1 release, `npm audit` reported zero known vulnerabilities. That result can change as new advisories are published. Dependabot is configured to open update pull requests.

## Reporting privacy concerns

If you find a request that sends tool input or personal data away from the browser, treat it as a security issue and report it privately as described above.

## Disclosure

Please give the maintainers a reasonable chance to fix a confirmed issue before public disclosure. Once a fix is released, credit can be added to the release notes if you want it.
