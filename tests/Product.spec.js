import { test, expect } from "@playwright/test";

test("Product details page - Add to cart validation flow", async ({ page }) => {
  await page.goto("https://mart-uat.hamrostack.com/");

  await page.locator("//div[@id='productgridcomponent']//a[2]").click();

  const productNameLocator = page.locator("(//div[@class='text-xl md:text-2xl font-GilroyBold flex items-center justify-between px-[2px]'])[1]");
  const productPriceLocator = page.locator("xpath=/html/body/div/main/div[1]/div[3]/main/div[1]/main/div[2]/div/div[2]/div[1]/div[2]/h2");
  const shareIcon = page.locator("//button[@class='flex flex-col items-end pl-1']//*[name()='svg']");
  const wishlistIcon = page.locator("//button[@class='hover:text-primary']//*[name()='svg']");

  await expect.soft(productNameLocator).toBeVisible();
  await expect.soft(productPriceLocator).toBeVisible();
  await expect(page.locator("text=Product Details")).toBeVisible();
  await expect.soft(shareIcon).toBeVisible();
  await expect.soft(wishlistIcon).toBeVisible();

  const productName = (await productNameLocator.textContent())?.trim();
  const productPriceRaw = (await productPriceLocator.textContent())?.trim();
  const cleanPrice = (productPriceRaw || "").replace(/[^0-9.]/g, "");
  await page.getByRole("button", { name: "Add to cart" }).click();

  const successMessage = page.locator("text=Product added to cart");
  await expect(successMessage).toBeVisible();
  const cartCount = page.locator(".coupon-count.svelte-1skedrb");

  await expect(cartCount).toBeVisible();
  await expect(cartCount).toHaveText("1");

  page.productName = productName;
  page.productPrice = cleanPrice;
  console.log(productName);
  console.log(cleanPrice);
});
