import { test, expect } from "@playwright/test";

const CH3 = "/blog/ai-learning/foundations-of-modern-ai-systems/tokens-and-context-windows-the-pm-version/";
const MEMO = "/blog/ai-learning/model-landscape-capabilities-economics/the-model-selection-memo-the-pm-version/";

test("13 mobile curriculum drawer: open, pick another chapter, drawer closes", async ({ page }) => {
  await page.goto(CH3);
  const btn = page.getByRole("button", { name: "☰ Curriculum" });
  await btn.click();
  const drawer = page.getByRole("dialog", { name: "Curriculum" });
  await expect(drawer).toBeVisible();
  await expect(drawer.locator('.k-ch[aria-current="page"]')).toBeInViewport();
  await drawer.locator('button[data-mod="model-landscape-capabilities-economics"]').click();
  await drawer.locator(`a[href="${MEMO}"]`).click();
  await expect(page).toHaveURL(MEMO);
  await expect(page.getByRole("dialog")).toBeHidden();
});

test("14 mobile on-this-page drawer: heading visible below sticky bars", async ({ page }) => {
  await page.goto(CH3);
  await page.getByRole("button", { name: "On this page" }).click();
  const drawer = page.getByRole("dialog", { name: "On this page" });
  await drawer.locator('a[href="#context-rot"]').click();
  await expect(drawer).toBeHidden();
  await expect.poll(() => page.evaluate(() => {
    const h = document.querySelector("#context-rot h2").getBoundingClientRect();
    return h.top >= document.querySelector(".k-mbar").getBoundingClientRect().bottom - 1 && h.top < innerHeight;
  })).toBe(true);
  await expect(page).toHaveURL(/#context-rot$/);
  await expect(page.getByRole("button", { name: "On this page" })).toBeFocused();
});

for (const [w, h] of [[390, 844], [360, 800], [844, 390], [768, 1024]]) {
  test(`no horizontal overflow at ${w}x${h}`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: h });
    for (const url of ["/blog/", "/blog/ai-learning/", CH3]) {
      await page.goto(url);
      await page.waitForLoadState("networkidle");
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), url).toBeLessThanOrEqual(0);
    }
  });
}

test("mobile search opens full-screen and opens a result", async ({ page }) => {
  await page.goto("/blog/");
  await page.getByRole("button", { name: /Search the blog/ }).click();
  await page.keyboard.type("temperature");
  await page.locator(".k-results a").first().click();
  await expect(page).toHaveURL(/temperature-top-p-and-sampling/);
});
