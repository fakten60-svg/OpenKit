import { test, expect } from "@playwright/test";
import { openApp } from "./helpers";

test.describe("Home page", () => {
  test("shows the toolkit and all 20 tool cards", async ({ page }) => {
    await openApp(page, "/");

    await expect(page).toHaveTitle(/DevKit — 20 free developer tools/);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Less busywork");
    await expect(page.locator("#tool-grid a.tool-card")).toHaveCount(20);
    await expect(page.locator("#tool-grid")).toContainText("Diff Checker");
    await expect(page.locator("#tool-grid")).toContainText("Color Converter");
  });

  test("filters tools by search and category, and supports the slash shortcut", async ({ page }) => {
    await openApp(page, "/");

    const search = page.locator("#tool-search");
    const cards = page.locator("#tool-grid a.tool-card");

    await search.fill("diff");
    await expect(cards).toHaveCount(1);
    await expect(page.locator("#tool-grid")).toContainText("Diff Checker");
    await expect(page.locator('#tools p[role="status"]')).toContainText("Showing 1 tool");

    await page.getByRole("button", { name: "Clear search" }).click();
    await expect(search).toHaveValue("");
    await expect(cards).toHaveCount(20);

    const categoryGroup = page.getByRole("group", { name: "Filter tools by category" });
    await categoryGroup.getByRole("button", { name: /^Text & code/ }).click();
    await expect(cards).toHaveCount(8);
    await expect(page.locator("#tool-grid")).toContainText("Diff Checker");
    await expect(page.locator("#tool-grid")).not.toContainText("JSON Formatter");

    await categoryGroup.getByRole("button", { name: /^All tools/ }).click();
    await expect(cards).toHaveCount(20);

    await page.getByRole("heading", { level: 1 }).click();
    await page.keyboard.press("/");
    await expect(search).toBeFocused();

    await search.fill("no-such-tool");
    await expect(page.getByRole("heading", { name: "No tools match your search" })).toBeVisible();
    await expect(cards).toHaveCount(0);

    await page.getByRole("button", { name: "Clear filters" }).click();
    await expect(search).toBeFocused();
    await expect(search).toHaveValue("");
    await expect(cards).toHaveCount(20);

    await search.fill("json");
    await expect(cards.first()).toBeVisible();
    await search.press("Escape");
    await expect(search).toHaveValue("");
    await expect(cards).toHaveCount(20);
  });
});
