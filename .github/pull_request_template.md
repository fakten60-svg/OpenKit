## Summary

<!-- What does this pull request change, and why? -->

## Type of change

- [ ] Bug fix
- [ ] New tool or feature
- [ ] Documentation
- [ ] Refactor or performance
- [ ] Chore or CI

## Related issues

<!-- Example: Closes #123 -->

## What changed

<!-- List the main changes. -->

-

## How to test

<!-- Give exact steps so a reviewer can check the change. -->

1.
2.
3.

## Checklist

- [ ] `npm run lint` passes.
- [ ] `npm run typecheck` passes.
- [ ] `npm test` passes.
- [ ] `npm run build` passes.
- [ ] `npm run test:e2e` passes against the production build, or the change does not touch a flow covered by `e2e/`.
- [ ] I tested the changed behavior in a browser (development or production build).
- [ ] New tool logic has unit tests, and the tool is registered in `src/lib/tools.ts` and `src/components/tools/tool-loader.tsx` (if adding a tool).
- [ ] Tools still run fully in the browser, with no new network calls, accounts, uploads, or tracking.
- [ ] UI changes use accessible controls with labels, keyboard focus, and clear error and empty states.
- [ ] I checked the change in light and dark themes and at a mobile width.
- [ ] I added screenshots or a short recording for visual changes.
- [ ] I read `CONTRIBUTING.md` and agree to follow `CODE_OF_CONDUCT.md`.
