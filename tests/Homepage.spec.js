import { test, expect } from "@playwright/test";

test("Hamro mart automation - Homepage UI validation", async ({ page }) => {
  await page.goto("https://mart-uat.hamrostack.com/", {
    waitUntil: "domcontentloaded",
  });
  await page.waitForTimeout(3000);

  await expect(page).toHaveURL("https://mart-uat.hamrostack.com/");
  await expect.soft(page).toHaveTitle(/Hamro Mart/);

  const logo = page.locator('img[src="/images/svg/logo.svg"]');
  const searchBox = page.locator(
    '#search-browser input[placeholder="Search products here..."]',
  );
  const cartIcon = page.locator('a[href="/cart"]').first();
  await page.locator('a[href="/cart"]').first().click();

  await expect(page.locator("text=No items found in cart!")).toBeVisible();

  await page.locator('img[src="/images/svg/logo.svg"]').click();

  await expect.soft(logo).toBeVisible();

  await expect.soft(searchBox).toBeVisible();
  await expect.soft(searchBox).toBeEditable();
  await expect.soft(searchBox).toBeEnabled();
  await expect
    .soft(searchBox)
    .toHaveAttribute("placeholder", "Search products here...");
  await expect.soft(cartIcon).toBeVisible();

  const products = page.locator(
    '[id^="productgridcomponent"] .product-card:visible'
  );

  const count = await products.count();
  console.log("Visible products:", count);

  for (let i = 0; i < count; i++) {
    const product = products.nth(i);

    const wishlistIcon = product.locator("button:has(svg)");

    await expect.soft(wishlistIcon).toBeVisible();
  }
});
