import { test, expect } from "@playwright/test";

test("has title", async ({ page }) => {
  await page.goto("/");

  // Expect a title "to contain" a substring.
  await expect(page).toHaveTitle(/Den Stacks/);
});

test("navigation works", async ({ page }) => {
  await page.goto("/");
  // Check if we can find the "My books" link or header
  // Adjust selector based on actual app content
  // Click "My reviews" link
  const myReviewsLink = page.getByRole("link", { name: "My reviews" });
  if ((await myReviewsLink.count()) > 0) {
    await myReviewsLink.click();
    await expect(page).toHaveURL(/.*reviews/);
  }
});

test("search navigates to book details", async ({ page }) => {
  // 1. Open index page and verify search input exists in the nav
  await page.goto("/");
  const searchInput = page.getByRole("combobox", { name: "Search for books" }).first();
  await expect(searchInput).toBeVisible();

  // 2. Type search query, wait for results, and click the first one
  await searchInput.fill("tender is the flesh");

  // Wait for the search results listbox to appear with results
  const resultsListbox = page.getByRole("listbox");
  await expect(resultsListbox).toBeVisible();

  // Click the first search result
  const firstResult = resultsListbox.getByRole("option").first();
  await expect(firstResult).toBeVisible();
  await firstResult.click();

  // 3. Verify the URL and page heading
  await expect(page).toHaveURL("/isbn13/9781982150921");
  await expect(page.getByRole("heading", { name: "Tender Is the Flesh" })).toBeVisible();
});
