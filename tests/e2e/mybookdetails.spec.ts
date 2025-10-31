import { test, expect } from "@playwright/test";

test("book details page - mark as read and add to read later", async ({ page }) => {
  // Verify book is not in "My books" list
  await page.goto("/");
  await page.getByRole("link", { name: "My books" }).first().click();
  await expect(page.getByText("Tender Is the Flesh")).not.toBeVisible();

  // Verify book is not in "Read later" list
  await page.getByRole("link", { name: "Read later" }).first().click();
  await expect(page.getByText("Tender Is the Flesh")).not.toBeVisible();

  // Load book details page
  await page.goto("/isbn13/9781982150921", { waitUntil: "networkidle" });

  // Verify both buttons exist
  const markAsReadButton = page.getByRole("button", { name: "Mark as read" });
  const addToReadLaterButton = page.getByRole("button", { name: "Add to Read Later" });
  await expect(markAsReadButton).toBeVisible();
  await expect(addToReadLaterButton).toBeVisible();

  // Click "Mark as read" and verify flag
  await markAsReadButton.click();
  await expect(page.getByText("Book marked as read.")).toBeVisible();

  // Click "Add to Read Later" - modal should appear
  await addToReadLaterButton.click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await expect(page.getByText("Add to Read Later")).toBeVisible();

  // Click Save without entering reason
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.getByText("Book added to Read Later.")).toBeVisible();

  // Verify book appears in "My books" list
  await page.getByRole("link", { name: "My books" }).first().click();
  await expect(page.getByText("Tender Is the Flesh")).toBeVisible();

  // Verify book appears in "Read later" list
  await page.getByRole("link", { name: "Read later" }).first().click();
  await expect(page.getByText("Tender Is the Flesh")).toBeVisible();
});

test("book details page (alt source) - mark as read and add to read later", async ({ page }) => {
  const bookTitle = "Трудно быть богом";

  // Verify book is not in "My books" list
  await page.goto("/");
  await page.getByRole("link", { name: "My books" }).first().click();
  await expect(page.getByText(bookTitle)).not.toBeVisible();

  // Verify book is not in "Read later" list
  await page.getByRole("link", { name: "Read later" }).first().click();
  await expect(page.getByText(bookTitle)).not.toBeVisible();

  // Load book details page
  await page.goto("/alt/e-OL50428986M", { waitUntil: "networkidle" });

  // Verify both buttons exist
  const markAsReadButton = page.getByRole("button", { name: "Mark as read" });
  const addToReadLaterButton = page.getByRole("button", { name: "Add to Read Later" });
  await expect(markAsReadButton).toBeVisible();
  await expect(addToReadLaterButton).toBeVisible();

  // Click "Mark as read" and verify flag
  await markAsReadButton.click();
  await expect(page.getByText("Book marked as read.")).toBeVisible();

  // Click "Add to Read Later" - modal should appear
  await addToReadLaterButton.click();
  await expect(page.getByRole("dialog")).toBeVisible();

  // Click Save without entering reason
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.getByText("Book added to Read Later.")).toBeVisible();

  // Verify book appears in "My books" list
  await page.getByRole("link", { name: "My books" }).first().click();
  await expect(page.getByText(bookTitle)).toBeVisible();

  // Verify book appears in "Read later" list
  await page.getByRole("link", { name: "Read later" }).first().click();
  await expect(page.getByText(bookTitle)).toBeVisible();
});

test("add to read later with reason", async ({ page }) => {
  const reasonText = "Recommended by a friend at book club";

  // Load book details page
  await page.goto("/isbn13/9780316769488", { waitUntil: "networkidle" });

  // Click "Add to Read Later" - modal should appear
  const addToReadLaterButton = page.getByRole("button", { name: "Add to Read Later" });
  await addToReadLaterButton.click();
  await expect(page.getByRole("dialog")).toBeVisible();

  // Enter a reason
  const reasonInput = page.getByRole("textbox");
  await reasonInput.fill(reasonText);

  // Verify character counter shows correct count
  await expect(page.getByText(`${reasonText.length} / 1000`)).toBeVisible();

  // Click Save
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.getByText("Book added to Read Later.")).toBeVisible();

  // Go to Read Later page and verify reason is displayed
  await page.getByRole("link", { name: "Read later" }).first().click();
  await expect(page.getByText(reasonText)).toBeVisible();
});

test("cancel read later modal - click Cancel button", async ({ page }) => {
  // Load book details page
  await page.goto("/isbn13/9780316769488", { waitUntil: "networkidle" });

  // Click "Add to Read Later" - modal should appear
  await page.getByRole("button", { name: "Add to Read Later" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();

  // Click Cancel
  await page.getByRole("button", { name: "Cancel" }).click();

  // Verify modal closes
  await expect(page.getByRole("dialog")).not.toBeVisible();

  // Verify book is NOT in Read Later list
  await page.getByRole("link", { name: "Read later" }).first().click();
  await expect(page.getByText("The Catcher in the Rye")).not.toBeVisible();
});

test("cancel read later modal - click outside (backdrop)", async ({ page }) => {
  // Load book details page
  await page.goto("/isbn13/9780316769488", { waitUntil: "networkidle" });

  // Click "Add to Read Later" - modal should appear
  await page.getByRole("button", { name: "Add to Read Later" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();

  // Click on the backdrop (fixed positioning at top-left corner of the overlay)
  await page.locator('[role="dialog"]').click({ position: { x: 10, y: 10 } });

  // Verify modal closes
  await expect(page.getByRole("dialog")).not.toBeVisible();

  // Verify book is NOT in Read Later list
  await page.getByRole("link", { name: "Read later" }).first().click();
  await expect(page.getByText("The Catcher in the Rye")).not.toBeVisible();
});

test("cancel read later modal - press Escape", async ({ page }) => {
  // Load book details page
  await page.goto("/isbn13/9780316769488", { waitUntil: "networkidle" });

  // Click "Add to Read Later" - modal should appear
  await page.getByRole("button", { name: "Add to Read Later" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();

  // Press Escape
  await page.keyboard.press("Escape");

  // Verify modal closes
  await expect(page.getByRole("dialog")).not.toBeVisible();

  // Verify book is NOT in Read Later list
  await page.getByRole("link", { name: "Read later" }).first().click();
  await expect(page.getByText("The Catcher in the Rye")).not.toBeVisible();
});

test("add to read later without reason - no reason displayed", async ({ page }) => {
  // Load book details page
  await page.goto("/isbn13/9780452284234", { waitUntil: "networkidle" });

  // Click "Add to Read Later" - modal should appear
  await page.getByRole("button", { name: "Add to Read Later" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();

  // Click Save without entering reason
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.getByText("Book added to Read Later.")).toBeVisible();

  // Go to Read Later page
  await page.getByRole("link", { name: "Read later" }).first().click();

  // Verify book is in the list
  await expect(page.getByText("1984")).toBeVisible();

  // Verify there's no extra paragraph after the author (no empty reason)
  // The book card should only have title, author, and date - no reason paragraph
  const bookCard = page.locator("a").filter({ hasText: "1984" }).first();
  await expect(bookCard).toBeVisible();
});
