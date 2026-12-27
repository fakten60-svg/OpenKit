import { test, expect } from "@playwright/test";
import { openApp } from "./helpers";

test.describe("Command palette", () => {
  test("opens with Ctrl+K, searches, and opens the selected tool", async ({ page }) => {
    await openApp(page, "/");

    await page.keyboard.press("Control+k");
    const dialog = page.getByRole("dialog", { name: "Search DevKit tools" });
    const input = dialog.getByRole("combobox", { name: "Search tools" });

    await expect(dialog).toBeVisible();
    await expect(input).toBeFocused();
    await expect(dialog.getByRole("option")).toHaveCount(20);

    await input.fill("color");
    const firstOption = dialog.getByRole("option").first();
    await expect(firstOption).toContainText("Color Converter");
    await expect(firstOption).toHaveAttribute("aria-selected", "true");

    await input.press("Enter");
    await expect(page).toHaveURL(/\/tools\/color-converter$/);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Color Converter");
    await expect(page.locator("#color-input")).toHaveValue("#127a55");
  });

  test("moves the active option with arrow keys and shows the empty state", async ({ page }) => {
    await openApp(page, "/");

    await page.keyboard.press("Control+k");
    const dialog = page.getByRole("dialog", { name: "Search DevKit tools" });
    const input = dialog.getByRole("combobox", { name: "Search tools" });
    const options = dialog.getByRole("option");

    await expect(input).toBeFocused();
    await expect(options).toHaveCount(20);
    await expect(options.nth(0)).toHaveAttribute("aria-selected", "true");

    await input.press("ArrowDown");
    await expect(options.nth(1)).toHaveAttribute("aria-selected", "true");
    await expect(options.nth(0)).toHaveAttribute("aria-selected", "false");

    await input.press("ArrowUp");
    await expect(options.nth(0)).toHaveAttribute("aria-selected", "true");

    await input.fill("zzzz-no-match");
    await expect(dialog.getByText(/No tools match/)).toBeVisible();
    await expect(options).toHaveCount(0);

    await dialog.getByRole("button", { name: "Clear search" }).click();
    await expect(input).toHaveValue("");
    await expect(input).toBeFocused();
    await expect(options).toHaveCount(20);
  });

  test("closes with Escape, returns focus, and toggles with Ctrl+K", async ({ page }) => {
    await openApp(page, "/");

    const trigger = page.locator('header button[aria-label="Search tools"]:visible');
    await expect(trigger).toHaveCount(1);
    await trigger.click();

    const dialog = page.getByRole("dialog", { name: "Search DevKit tools" });
    const input = dialog.getByRole("combobox", { name: "Search tools" });
    await expect(dialog).toBeVisible();
    await expect(input).toBeFocused();

    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(trigger).toBeFocused();

    await page.keyboard.press("Control+k");
    await expect(dialog).toBeVisible();
    await page.keyboard.press("Control+k");
    await expect(dialog).toBeHidden();
  });
});
