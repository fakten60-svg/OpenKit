import { expect, type Page } from "@playwright/test";

/**
 * Opens an app route and waits until React has hydrated the page.
 * The theme toggle shows "Toggle color theme" on the server and before
 * hydration. It changes to "Switch to dark mode" or "Switch to light mode"
 * after hydration, so it is a reliable readiness signal for the whole tree.
 */
export async function openApp(page: Page, path: string) {
  await page.goto(path);
  // Tool pages stream a loading skeleton before the client component is ready.
  await expect(page.locator('[aria-label="Loading tool"]')).toHaveCount(0);
  await expect(page.locator('header button[title="Toggle color theme"]')).toHaveCount(0);
  await expect(
    page.locator(
      'header button[title="Switch to dark mode"], header button[title="Switch to light mode"]',
    ),
  ).toBeVisible();
  // Lazy tool components hydrate after the header. Wait until React has
  // attached its props to the visible controls (ignore HTML rendered inside
  // the Markdown preview, which React does not hydrate).
  await page.waitForFunction(
    () => {
      const controls = Array.from(
        document.querySelectorAll<HTMLElement>("main textarea, main input"),
      ).filter((element) => !element.closest(".markdown-body"));
      return (
        controls.length > 0 &&
        controls.every((element) =>
          Object.keys(element).some(
            (key) => key.startsWith("__reactProps$") || key.startsWith("__reactFiber$"),
          ),
        )
      );
    },
    null,
    { timeout: 15_000 },
  );
}
