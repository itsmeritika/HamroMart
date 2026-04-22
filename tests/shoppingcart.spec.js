import { test, expect } from "@playwright/test";

test("Cart validation", async ({ page }) => {
  test.slow();

  await page.goto("https://mart-uat.hamrostack.com/");

  await page
    .locator(
      "//div[@id='productgridcomponent']//div[@class='grid-layout svelte-l0bug1']//a[1]"
    )
    .click();

  const productNameLocator = page.locator(
    "xpath=/html/body/div/main/div[1]/div[3]/main/div[1]/main/div[2]/div/div[2]/div[1]/div[1]"
  );

  const productPriceLocator = page.locator(
    "xpath=/html/body/div/main/div[1]/div[3]/main/div[1]/main/div[2]/div/div[2]/div[1]/div[2]/h2"
  );

  const productName = await productNameLocator.textContent();

  const productPriceRaw = await productPriceLocator.textContent();
  const productPrice = Number(
    productPriceRaw.replace(/^Rs\.?\s*/, "").replace(",", "").trim()
  );

  await page.getByRole("button", { name: "Add to cart" }).click();
  await expect(page.locator("text=Product added to cart")).toBeVisible();

  await page.locator('a[href="/cart"]').first().click();

  await expect(page).toHaveURL(/cart/);
  await expect(page.locator("text=My Cart")).toBeVisible();

  

  const checkbox1 = page.locator(
    "//html/body/div/main/div/div[3]/div/div/div[1]/div[3]/div[2]/div[1]/input"
  );

  await checkbox1.click();
  await checkbox1.click();

  await expect(page.locator(`text=${productName}`)).toBeVisible();

  const subtotalLocator = page.locator(
    "xpath=/html/body/div/main/div/div[3]/div/div/div[2]/div[2]/div[1]/p[2]"
  );

  const shippingLocator = page.locator(
    "xpath=/html/body/div/main/div/div[3]/div/div/div[2]/div[2]/div[2]/p[2]"
  );

  const totalLocator = page.locator(
    "xpath=/html/body/div/main/div/div[3]/div/div/div[2]/div[2]/div[3]/p[2]"
  );

  const quantityLocator = page.locator(
    "//p[@class='px-2 font-GilroyMedium false']"
  );

  const plusBtn = page.getByRole("button", { name: "+" }).first();
  const minusBtn = page.locator("//button[.='-']");
  const badge = page.locator(".coupon-count.svelte-1skedrb");

  const getNumber = async (locator) => {
    const text = await locator.textContent();
    return Number(text.replace("Rs.", "").replace(",", "").trim());
  };

  await expect(subtotalLocator).toBeVisible();
  await expect(shippingLocator).toBeVisible();

  await page.waitForTimeout(500);

  let quantity = Number((await quantityLocator.textContent())?.trim());
  let subtotal = await getNumber(subtotalLocator);
  let shipping = await getNumber(shippingLocator);
  let total = await getNumber(totalLocator);

  expect.soft(subtotal).toBe(productPrice * quantity);
  expect.soft(total).toBeCloseTo(subtotal + shipping, 1);

  await plusBtn.click();
  await expect(quantityLocator).toHaveText("2");
  await expect(badge).toHaveText("2");

  await page.waitForTimeout(500);

  let newQuantity = Number(await quantityLocator.textContent());
  let newSubtotal = await getNumber(subtotalLocator);
  let newShipping = await getNumber(shippingLocator);
  let newTotal = await getNumber(totalLocator);

  expect.soft(newQuantity).toBe(quantity + 1);
  expect.soft(newSubtotal).toBe(productPrice * newQuantity);

  if (newSubtotal < 1000) {
    expect.soft(newShipping).toBe(80);
  } else {
    expect.soft(newShipping).toBe(0);
  }

  expect.soft(newTotal).toBeCloseTo(newSubtotal + newShipping, 1);

  await minusBtn.click();
  await expect(quantityLocator).toHaveText("1");
  await expect(badge).toHaveText("1");

  await page.waitForTimeout(500);

  let finalQuantity = Number(await quantityLocator.textContent());
  let finalSubtotal = await getNumber(subtotalLocator);
  let finalShipping = await getNumber(shippingLocator);
  let finalTotal = await getNumber(totalLocator);

  expect.soft(finalQuantity).toBe(quantity);
  expect.soft(finalSubtotal).toBe(productPrice * finalQuantity);

  if (finalSubtotal < 1000) {
    expect.soft(finalShipping).toBe(80);
  } else {
    expect.soft(finalShipping).toBe(0);
  }

  expect.soft(finalTotal).toBeCloseTo(finalSubtotal + finalShipping, 1);

  await page.locator("//button[normalize-space()='Remove Items']").click();
  await page.locator("//button[normalize-space()='Yes']").click();

  const emptyCartMessage = page.locator("text=No items found in cart!");
  const emptyCartSubMessage = page.locator(
    "text=Please continue shopping to add items to cart"
  );

  await expect(emptyCartMessage).toBeVisible();
  await expect(emptyCartSubMessage).toBeVisible();
});