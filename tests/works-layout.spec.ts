import { expect, test } from "@playwright/test";

test("the catalogue fits artwork and opens details at the top", async ({ page, isMobile }) => {
  await page.goto("/ru/works");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await expect(page.locator("body")).toHaveCSS("background-color", "rgb(255, 255, 255)");
  const grid = page.locator(".archive-grid");
  const mounts = grid.locator(".archive-grid__mount");
  await expect(mounts.first()).toBeInViewport();
  await expect(mounts.first().locator("img")).toHaveCSS("object-fit", "contain");

  const first = (await mounts.nth(0).boundingBox())!;
  const second = (await mounts.nth(1).boundingBox())!;
  expect(Math.abs(first.width - first.height)).toBeLessThan(1);
  if (isMobile) {
    expect(second.x).toBe(first.x);
    expect(second.y).toBeGreaterThan(first.y);
  } else {
    expect(second.y).toBe(first.y);
    expect(second.x).toBeGreaterThan(first.x);
  }

  const artwork = grid.getByRole("link").nth(4);
  await artwork.scrollIntoViewIfNeeded();
  expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
  await artwork.click();
  await expect(page.locator(".artwork-page")).toBeVisible();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeLessThan(2);
  await expect(page.locator(".artwork-page .site-header")).toBeInViewport();
});
