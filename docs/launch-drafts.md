# Launch Drafts and Outreach Ideas

**Status: drafts only.** Nothing here has been posted, scheduled, or sent. Review every draft, adjust it to the facts at launch time, and follow each community's rules before posting. Do not ask for upvotes, reviews, or stars. Do not invent users, downloads, or testimonials.

## Before you post

1. Deploy the site and verify it is publicly reachable. Put the real URL in the drafts where marked.
2. Set `NEXT_PUBLIC_SITE_URL` to the final URL and redeploy, so Open Graph tags and `sitemap.xml` are correct.
3. Confirm CI is green on `main` and create a `v1.1.0` release with the notes from `CHANGELOG.md`.
4. Add relevant GitHub repository topics such as `developer-tools`, `nextjs`, `typescript`, `privacy`, `open-source`, `browser-tools`.
5. Enable GitHub private vulnerability reporting in the repository Security settings if available.
6. Re-read `SECURITY.md` and the README limits so every claim you make matches the implementation.
7. Take fresh screenshots after visual changes.

## Short description

DevKit is a free, open-source set of 20 developer tools that run entirely in your browser. Format JSON, compare text, decode JWTs, test regex, generate UUIDs and QR codes, convert colors and Unix permissions, and more. No accounts, no uploads, no tracking, MIT licensed.

## Show HN draft

**Title:** Show HN: DevKit – 20 privacy-first developer tools that run in your browser

**Body:**

Hi HN,

I built DevKit, an open-source (MIT) collection of 20 everyday developer tools that run locally in the browser: JSON formatting and validation, UUID and QR generation, Base64, URL and HTML entity encoding, regex testing, Markdown preview, HTML formatting, CSS and JavaScript minification, JWT decoding, timestamps, word counting, hashing, line diffs, text case conversion, color conversion with contrast checks, Unix permission conversion, and more.

All tool logic runs in the page. There is no backend, no account, and no analytics. The app is built with Next.js, React, TypeScript, and Tailwind CSS, and the tool logic has unit tests. The Markdown preview sanitizes raw HTML with DOMPurify, and the JWT tool decodes tokens without verifying signatures.

A few limits are documented in the README and in the app, such as the 2,000-line diff limit and the fact that MD5/SHA-1 are legacy hashes.

Repository: https://github.com/fakten60-svg/OpenKit
Live app: `<add verified public URL before posting>`

I would like feedback on missing tools, accessibility, and edge cases where a browser tool can be more useful. Issues and pull requests are welcome.

## Reddit draft (check each community's rules first)

**Title:** I built a free, MIT-licensed browser toolkit with 20 developer tools and no sign-up

**Body:**

I made DevKit, an open-source set of 20 small developer tools. Everything processes input locally in the browser, and there is no backend or tracking.

Tools include JSON Formatter / Validator, Base64 and URL encoders, HTML entity encoder / decoder, Regex Tester, Markdown Preview, HTML Formatter, CSS and JavaScript Minifiers, JWT Decoder, Timestamp Converter, Word Counter, Hash Generator, QR and UUID generators, Diff Checker, Text Case Converter, Color Converter with WCAG contrast checks, and Unix Permissions Converter.

It is built with Next.js, React, TypeScript, and Tailwind CSS. Code and docs: https://github.com/fakten60-svg/OpenKit

I am happy to hear which tools you use most and what is missing. Please check the README for known limits, such as JWT signatures not being verified.

**Community notes:**

- Read each subreddit's self-promotion rules before posting. Some allow project posts only from regular participants or on specific days. Ask moderators first if unsure.
- Do not post the same text to many subreddits at once. Adapt it to the community.
- Useful communities to consider: r/webdev, r/opensource, r/selfhosted (only if self-hosting docs are ready), r/javascript, and r/SideProject. Check rules and relevance first.

## dev.to or Hashnode article outline

**Title:** Building a privacy-first developer toolkit that runs entirely in the browser

1. The problem: small conversions and formatting tasks often start with "paste your secret here" sites.
2. Design goals: local processing, no accounts, clear error states, keyboard access, light and dark themes.
3. Architecture: Next.js App Router with static tool pages; pure TypeScript modules in `src/lib/tool-logic/` with co-located tests; lazy-loaded tool interfaces.
4. Safety choices: sanitizing Markdown with DOMPurify, not verifying JWTs and saying so, labeling legacy hashes, documenting limits.
5. Testing and CI: ESLint, TypeScript, Vitest, production build in GitHub Actions.
6. Lessons learned: input limits for client-side algorithms, dependency advisories in build tooling, accessibility details such as returning focus from a modal.
7. How to contribute and where to find the code.

## Short social post draft

> DevKit is a free, MIT-licensed set of 20 developer tools that run in your browser. No sign-up, no uploads, no analytics. JSON, regex, JWTs, QR codes, hashes, diffs, colors, Unix permissions, and more. Source: https://github.com/fakten60-svg/OpenKit

Add the live URL only after deployment is verified.

## Launch follow-up checklist

- [ ] Reply to questions honestly and note real limits.
- [ ] Turn useful bug reports into issues with clear reproduction steps.
- [ ] Label issues that are good for first-time contributors only when they are real and scoped.
- [ ] Track feedback in one document or a pinned issue instead of DMs.
- [ ] Do not buy or trade stars, downloads, reviews, or contributors.
