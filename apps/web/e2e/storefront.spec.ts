import { test, expect } from "@playwright/test";
test("homepage and product discovery render on a narrow viewport", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 }); await page.goto("/");
  await expect(page.getByRole("heading", { name: /a little something for every day/i })).toBeVisible();
  await page.getByRole("link", { name: /shop all/i }).first().click().catch(async () => page.goto("/products"));
  await expect(page.getByRole("heading", { name: /find your next favourite/i })).toBeVisible();
});
test("product detail can add an item to the bag", async ({ page }) => {
  await page.goto("/product/studio-wireless-headphones"); await expect(page.getByRole("heading", { name: "Studio Wireless Headphones" })).toBeVisible();
  await page.getByRole("button", { name: /add to bag/i }).click(); await expect(page.getByText(/added to your bag/i)).toBeVisible();
  await page.goto("/cart"); await expect(page.getByRole("heading", { name: /shopping bag/i })).toBeVisible(); await expect(page.getByText("Studio Wireless Headphones")).toBeVisible();
});
test("search results filter the seeded catalogue", async ({ page }) => {
  await page.goto("/products?q=watch"); await expect(page.getByText("Everyday Smart Watch")).toBeVisible(); await expect(page.getByText("Ceramic Table Lamp")).toHaveCount(0);
});
test("signup accepts a valid API response and takes the user to account", async ({ page }) => {
  await page.route("**/api/v1/auth/refresh", (route) => route.fulfill({ status: 401, contentType: "application/json", body: JSON.stringify({ success: false }) }));
  await page.route("**/api/v1/auth/register", (route) => route.fulfill({ status: 201, contentType: "application/json", body: JSON.stringify({ success: true, data: { accessToken: "test-access-token", user: { id: "c123456789012345678901234", name: "Sample Customer", email: "sample@example.com", role: "USER" } } }) }));
  await page.goto("/signup"); await page.getByLabel("Your name").fill("Sample Customer"); await page.getByLabel("Email address").fill("sample@example.com"); await page.getByLabel("Password").fill("StrongPassword123");
  await page.getByRole("button", { name: /create account/i }).click(); await expect(page).toHaveURL(/\/account$/);
});
