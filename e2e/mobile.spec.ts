import { test, expect, type Page } from "@playwright/test";
import { openApp } from "./helpers";

async function expectNoHorizontalOverflow(page: Page) {
  const sizes = await page.evaluate(() => ({
    viewport: window.innerWidth,
    document: document.documentElement.scrollWidth,
  }));
  expect(sizes.document).toBeLessThanOrEqual(sizes.viewport);
}

test.describe("Mobile layout", () => {
  test("home shows the tool directory and opens a tool without horizontal overflow", async ({ page }) => {
    await openApp(page, "/");

    await expect(page.getByRole("heading", { level: 1 })).toContainText("Less busywork");
    await expect(page.locator("#tool-grid a.tool-card")).toHaveCount(20);
    await expect(page.locator('header button[aria-label="Search tools"]:visible')).toHaveCount(1);
    await expectNoHorizontalOverflow(page);

    const search = page.locator("#tool-search");
    await search.scrollIntoViewIfNeeded();
    await expect(search).toBeVisible();

    const categoryGroup = page.getByRole("group", { name: "Filter tools by category" });
    await categoryGroup.getByRole("button", { name: /^Text & code/ }).tap();
    await expect(page.locator("#tool-grid a.tool-card")).toHaveCount(8);

    await categoryGroup.getByRole("button", { name: /^All tools/ }).tap();
    await expect(page.locator("#tool-grid a.tool-card")).toHaveCount(20);

    const diffCard = page.locator("#tool-grid a.tool-card").filter({ hasText: "Diff Checker" });
    await diffCard.tap();
    await expect(page).toHaveURL(/\/tools\/diff-checker$/);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Diff Checker");
    await expect(page.getByLabel("Original text")).toBeVisible();
    await expect(page.getByLabel("Changed text")).toBeVisible();
    await expectNoHorizontalOverflow(page);
  });

  test("mobile search button opens the command palette and navigates to a tool", async ({ page }) => {
    await openApp(page, "/tools/json-formatter");

    await expect(page.getByLabel("JSON input")).toBeVisible();
    await page.locator('header button[aria-label="Search tools"]:visible').tap();

    const dialog = page.getByRole("dialog", { name: "Search DevKit tools" });
    const input = dialog.getByRole("combobox", { name: "Search tools" });
    await expect(dialog).toBeVisible();
    await expect(input).toBeFocused();

    await input.fill("hash");
    await expect(dialog.getByRole("option").first()).toContainText("Hash Generator");
    await input.press("Enter");

    await expect(page).toHaveURL(/\/tools\/hash-generator$/);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Hash Generator");
    await page.getByLabel("Text to hash").fill("mobile");
    await expect(page.getByText("Hashing as UTF-8 bytes")).toBeVisible();
    await expectNoHorizontalOverflow(page);
  });

  test("mobile QR generator renders its preview and download action", async ({ page }) => {
    await openApp(page, "/tools/qr-code-generator");

    await expect(page.getByRole("heading", { level: 1 })).toContainText("QR Code Generator");
    await expect(page.locator('img[alt^="QR code for"]')).toBeVisible();
    await expect(page.getByRole("button", { name: "Download PNG" })).toBeEnabled();
    await expectNoHorizontalOverflow(page);
  });
});
