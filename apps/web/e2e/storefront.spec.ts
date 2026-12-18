import { test, expect } from "@playwright/test";

test("blue and orange storefront and product discovery render on a narrow viewport", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await expect(page.getByRole("heading", { name: /good finds\. better everyday/i })).toBeVisible();
  await expect(page.getByRole("link", { name: /shop the collection/i })).toBeVisible();
  await page.goto("/products");
  await expect(page.getByRole("heading", { name: /shop all products/i })).toBeVisible();
  await expect(page.getByRole("button", { name: /filters/i })).toBeVisible();
});

test("product detail adds the selected item to the shopping bag", async ({ page }) => {
  await page.goto("/product/studio-wireless-headphones");
  await page.waitForLoadState("networkidle");
  await expect(page.getByRole("heading", { name: "Studio Wireless Headphones" })).toBeVisible();
  await page.getByRole("button", { name: /add to bag/i }).click();
  await expect.poll(async () => page.evaluate(() => {
    const raw = localStorage.getItem("supernova-cart");
    return raw ? JSON.parse(raw).state?.items?.length ?? 0 : 0;
  })).toBe(1);
  await page.getByRole("link", { name: /view bag/i }).click();
  await expect(page.getByRole("heading", { name: /your shopping bag/i })).toBeVisible();
  await expect(page.getByText("Studio Wireless Headphones")).toBeVisible();
  await expect(page.getByText("₹3,499")).toBeVisible();
});

test("search results filter the seeded catalogue", async ({ page }) => {
  await page.goto("/products?q=watch");
  await expect(page.getByText("Everyday Smart Watch")).toBeVisible();
  await expect(page.getByText("Ceramic Table Lamp")).toHaveCount(0);
});

test("wishlist and quick view controls work on touch-sized product cards", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/products");
  await page.waitForLoadState("networkidle");
  await page.getByRole("button", { name: "Add to wishlist" }).first().click();
  await expect.poll(async () => page.evaluate(() => {
    const raw = localStorage.getItem("supernova-wishlist");
    return raw ? JSON.parse(raw).state?.items?.length ?? 0 : 0;
  })).toBe(1);
  const quickView = page.getByRole("button", { name: /quick view/i }).first();
  await expect(quickView).toBeVisible();
  await quickView.click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.getByRole("button", { name: "Close quick view" }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

test("signup sends a registration request and takes the user to account", async ({ page }) => {
  await page.route("**/auth/refresh", (route) => route.fulfill({ status: 401, contentType: "application/json", body: JSON.stringify({ success: false }) }));
  await page.route("**/auth/register", (route) => route.fulfill({
    status: 201,
    contentType: "application/json",
    body: JSON.stringify({
      success: true,
      data: {
        accessToken: "test-access-token",
        user: { id: "c123456789012345678901234", name: "Sample Customer", email: "sample@example.com", role: "USER" }
      }
    })
  }));
  await page.goto("/signup");
  await expect(page.locator('form[data-hydrated="true"]')).toBeVisible();
  await page.getByLabel("Your name").fill("Sample Customer");
  await page.getByLabel("Email address").fill("sample@example.com");
  await page.getByLabel("Password").fill("StrongPassword123!");
  const registration = page.waitForResponse((response) => response.url().endsWith("/auth/register") && response.request().method() === "POST");
  await page.getByRole("button", { name: /create account/i }).click();
  const response = await registration;
  expect(response.ok()).toBeTruthy();
  await expect(page).toHaveURL(/\/account$/);
});
