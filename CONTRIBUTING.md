# Contributing to DevKit

Thank you for helping improve DevKit. Contributions of every size are welcome: bug reports, documentation fixes, design improvements, tests, and new tools.

By taking part in this project, you agree to follow the [Code of Conduct](CODE_OF_CONDUCT.md).

## Ways to contribute

- **Report a bug.** Open an issue with the [bug report form](https://github.com/fakten60-svg/OpenKit/issues/new/choose). Include steps to reproduce, what you expected, and what happened.
- **Suggest a feature or a new tool.** Use the [feature request form](https://github.com/fakten60-svg/OpenKit/issues/new/choose) or the new tool form.
- **Report a security issue privately.** Follow [SECURITY.md](SECURITY.md) instead of opening a public issue with exploit details or secrets.
- **Improve the docs.** Clear examples, screenshots, and corrections are valuable.
- **Send a pull request.** Fix an open issue or propose a focused improvement. For large changes, open an issue first so the approach can be discussed.

## Development setup

Requirements:

- Node.js 20.19 or newer (Node 22 LTS is recommended and pinned in `.nvmrc`)
- npm 10 or newer

```bash
git clone https://github.com/fakten60-svg/OpenKit.git
cd OpenKit
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Before opening a pull request, run:

```bash
npm run lint
npm run typecheck
npm test
npm run build
npx playwright install chromium firefox webkit   # first time on a new machine
npm run test:e2e
```

All checks must pass. GitHub Actions runs lint, typecheck, unit tests, the production build, and the Playwright end-to-end tests in Chromium, Firefox, and WebKit on pushes to `main` and on pull requests. CI installs Chromium, Firefox, and WebKit with `--with-deps` before running `npm run test:e2e`. You can run `npm run check` for lint, typecheck, unit tests, and build; run `npm run test:e2e` after the build. On Linux, use `npx playwright install --with-deps chromium firefox webkit` if the browsers cannot start because system libraries are missing.

## Project conventions

### Keep tools local and private

- Every tool must work fully in the browser.
- Do not add a backend, account system, upload endpoint, analytics, or tracking.
- Do not send tool input to a third-party service. New dependencies must work in the browser without external requests for user data.
- Do not log user input to the console.

### Separate logic from the interface

- Put pure tool logic in `src/lib/tool-logic/<tool>.ts` and co-located tests in `src/lib/tool-logic/<tool>.test.ts`.
- Put the tool interface in `src/components/tools/<slug>.tsx`.
- Keep tool pages statically generated. Tool interfaces are loaded through `src/components/tools/tool-loader.tsx` with `next/dynamic`.
- Use the existing design primitives in `src/components/ui/` and the CSS tokens in `src/app/globals.css` before adding new styles.

### User experience and accessibility

- Show clear empty, loading, success, and error states. Errors must explain what went wrong and, where possible, how to fix it.
- Use real `<label>` elements or `aria-label` attributes for inputs. Keep controls usable with a keyboard.
- Preserve visible focus styles and respect reduced-motion preferences.
- Test changes in both light and dark themes and at mobile widths (around 390 px) as well as desktop widths.
- Add or update Playwright coverage in `e2e/` when you change a tool flow, the command palette, home search, or the mobile layout.
- Do not use fake buttons or placeholder actions. If a control is visible, it must work.
- Prefer concrete sample data and clear, short interface text.

### Code style

- Write TypeScript with strict types. Avoid `any` and unnecessary type assertions.
- Follow the existing formatting in the repository: double quotes, 2-space indentation, and trailing commas in multi-line structures.
- Run `npm run lint` and fix every warning or error. Do not disable lint rules to silence a problem; fix the cause or explain why a rule must change in the pull request.
- Keep components small and focused. Use comments only where the code cannot explain itself.
- Do not commit generated output such as `.next/`, `node_modules/`, or `*.tsbuildinfo`.
- Do not include secrets, tokens, or personal data in code, tests, screenshots, or issues.

## Adding a new tool

DevKit currently ships 20 tools. Counts in the interface, metadata, and docs are driven by the catalog or updated with it. Adding a tool takes a few connected steps:

1. **Add pure logic and tests.** Create `src/lib/tool-logic/<tool>.ts` with exported functions and error types. Add `src/lib/tool-logic/<tool>.test.ts` covering normal cases, edge cases, and invalid input.
2. **Add catalog metadata.** Add an entry to `tools` in `src/lib/tools.ts` with `slug`, `name`, `tagline`, `description`, `category`, `icon`, `keywords`, and `tips`. Search, category counts, related tools, and page metadata read from this catalog.
3. **Build the interface.** Create `src/components/tools/<slug>.tsx` and export it as the default component. Reuse `CopyButton`, `Button`, `Switch`, `Segmented`, `Select`, and the panel/code-area classes where they fit.
4. **Register the tool.** Add a lazy import for the slug in `src/components/tools/tool-loader.tsx`. If you need a new icon, add it to `ToolIconName` in `src/lib/tools.ts` and map it in `src/components/tools/tool-icons.tsx`.
5. **Check the details.** Make sure the tool has validation, error handling, copy or download actions where useful, and works on mobile and in both themes. Test realistic, unusual, and invalid input.
6. **Update the docs.** Add the tool to the table in `README.md` and to the test counts there. Update `CHANGELOG.md` under the next release. If a tool is replaced or removed, update all references.
7. **Run the checks.** Run `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`, and `npm run test:e2e` (after installing Chromium, Firefox, and WebKit), then try the tool in a browser with the development server. Add an end-to-end test for the tool in `e2e/tools.spec.ts` to keep all tools covered.

New tools should fit one of the existing categories (`data`, `encode`, `generate`, `text`) or explain why a new category is needed.

## Pull request process

- Keep each pull request focused on one change. Small pull requests are easier to review and faster to merge.
- Describe what changed and why. Link related issues with `Closes #123` where applicable.
- Include steps to test the change.
- Add screenshots or a short recording for visual changes.
- Complete the pull request checklist.
- Make sure all CI checks pass. A maintainer may ask for changes before merging.

Thank you for helping make DevKit better.
