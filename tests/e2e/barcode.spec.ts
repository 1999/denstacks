import { test, expect } from "@playwright/test";

test("barcode scan button is hidden in navbar on desktop", async ({ page }) => {
  await page.goto("/");

  // Default viewport is desktop-sized
  const scanButton = page.getByTitle("Scan barcode");
  await expect(scanButton).toBeHidden();
});

test.describe("Mobile", () => {
  test.beforeEach(async ({ page }) => {
    // Set viewport to mobile size (below lg breakpoint of 1024px)
    await page.setViewportSize({ width: 390, height: 844 });
  });

  test("barcode scan button is visible in navbar on mobile", async ({ page }) => {
    await page.goto("/");

    const scanButton = page.getByTitle("Scan barcode");
    await expect(scanButton).toBeVisible();
  });

  test("clicking barcode scan button opens scanner overlay", async ({ page }) => {
    await page.goto("/");

    const scanButton = page.getByTitle("Scan barcode");
    await scanButton.click();

    // The scanner overlay should be visible
    await expect(page.getByText("Point your camera at a book's barcode")).toBeVisible();

    // Close button should be visible
    const closeButton = page.getByRole("button", { name: "Close scanner" });
    await expect(closeButton).toBeVisible();

    // Clicking close button should close overlay
    await closeButton.click();
    await expect(page.getByText("Point your camera at a book's barcode")).not.toBeVisible();
  });
});
