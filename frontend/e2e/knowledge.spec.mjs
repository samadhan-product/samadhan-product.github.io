import { test, expect } from "@playwright/test";

const M1 = "/blog/ai-learning/foundations-of-modern-ai-systems/";
const M2 = "/blog/ai-learning/model-landscape-capabilities-economics/";
const CH1 = M1 + "illustrated-transformer-attention-intuition/";
const CH2 = M1 + "from-transformers-to-llms-the-pm-version/";
const CH3 = M1 + "tokens-and-context-windows-the-pm-version/";
const CH11 = M1 + "hallucinations-knowledge-cutoffs-and-model-limitations-the-pm-version/";
const M2C1 = M2 + "model-families-and-the-competitive-landscape-the-pm-version/";
const MEMO = M2 + "the-model-selection-memo-the-pm-version/";

const ready = (page) => page.locator(".k-curr").first().waitFor();
const headingClear = (page, sel) =>
  page.evaluate((s) => {
    const h = document.querySelector(s).getBoundingClientRect();
    const covers = [...document.querySelectorAll(".site-nav, .k-mbar")].map((e) => e.getBoundingClientRect()).filter((r) => r.height);
    const bottom = Math.max(...covers.map((r) => r.bottom));
    return h.top >= bottom - 1 && h.top < innerHeight;
  }, sel);

test("01 first-time learner: blog → series → Start learning opens chapter 01", async ({ page }) => {
  await page.goto("/blog/");
  await page.locator('#library a[href="/blog/ai-learning/"]').first().click();
  await page.getByRole("link", { name: "Start learning" }).click();
  await expect(page).toHaveURL(CH1);
  await expect(page.locator("h1")).toContainText("Attention Intuition");
});

test("02 casual reader: search a concept and open the matching section directly", async ({ page }) => {
  await page.goto("/blog/");
  await page.keyboard.press("Control+k");
  await page.keyboard.type("context rot");
  const first = page.locator(".k-results a").first();
  await expect(first.locator(".k-res-sec")).toContainText("Context Rot");
  await expect(page.locator(".k-results")).toContainText("Long Context Window Tradeoffs");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/-the-pm-version\/#context-rot$/);
  await expect.poll(() => headingClear(page, `[id="${new URL(page.url()).hash.slice(1)}"] h2`)).toBe(true);
});

test("search: exact chapter title, module name, unpublished topic, empty query", async ({ page }) => {
  await page.goto("/blog/");
  const res = (q) => page.evaluate((x) => window.__knowledgeApi.search(x).then((r) => r.map((h) => h.item.title)), q);
  await page.waitForFunction(() => window.__knowledgeApi);
  expect((await res("Tokens and Context Windows — The PM Version"))[0]).toBe("Tokens and Context Windows — The PM Version");
  expect((await res("Model Landscape, Capabilities & Economics"))[0]).toBe("Model Landscape, Capabilities & Economics");
  expect(await res("model context protocol server")).toEqual([]);
  expect(await res("")).toEqual([]);
  expect(await res("zzqx%%")).toEqual([]);
});

test("03 sequential: Next opens the right chapter with matching state", async ({ page }) => {
  await page.goto(CH2);
  await ready(page);
  await page.locator("#next a.cg-btn.primary").click();
  await expect(page).toHaveURL(CH3);
  await expect(page).toHaveTitle(/Tokens and Context Windows/);
  await expect(page.locator('.cg-article-sidebar .k-ch[aria-current="page"]')).toContainText("Tokens and Context Windows");
  await expect(page.locator(".cg-breadcrumbs .current")).toHaveText("Chapter 03");
  await expect(page.locator(".cg-toc-link").first()).toHaveAttribute("href", "#intro");
});

test("04 cross-module: last chapter of module 01 → first chapter of module 02; last published → planned notice", async ({ page }) => {
  await page.goto(CH11);
  await page.locator(`#next a[href="${M2C1}"]`).first().click();
  await expect(page).toHaveURL(M2C1);
  await page.goto(MEMO);
  const next = page.locator("#next").getByText("Coming Soon");
  await expect(next).toBeVisible();
  expect(await page.locator('#next a[href*="prompt-engineering"]').count()).toBe(0);
});

test("05 arbitrary chapter: expand another module in the sidebar and open a chapter", async ({ page }) => {
  await page.goto(CH3);
  await ready(page);
  const mod = page.locator('.cg-article-sidebar button[data-mod="model-landscape-capabilities-economics"]');
  await expect(mod).toHaveAttribute("aria-expanded", "false");
  await mod.click();
  await expect(mod).toHaveAttribute("aria-expanded", "true");
  await page.locator(`.cg-article-sidebar a[href="${MEMO}"]`).click();
  await expect(page).toHaveURL(MEMO);
  await expect(page.locator('.cg-article-sidebar .k-ch[aria-current="page"]')).toContainText("Model Selection Memo");
});

test("06 subsection: TOC click lands the heading below the sticky nav", async ({ page }) => {
  await page.goto(CH3);
  await ready(page);
  await page.locator('.cg-article-sidebar .cg-toc-link[href="#context-rot"]').click();
  await expect.poll(() => headingClear(page, "#context-rot h2")).toBe(true);
  await expect(page).toHaveURL(/#context-rot$/);
});

test("07 resume reading survives a new browser context", async ({ browser }) => {
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  await page.goto(CH3);
  await ready(page);
  await page.locator("#context-engineering").scrollIntoViewIfNeeded();
  await page.waitForTimeout(700);
  await page.goto("/blog/");
  const state = await ctx.storageState();
  await ctx.close();
  const ctx2 = await browser.newContext({ storageState: state });
  const p2 = await ctx2.newPage();
  await p2.goto("/blog/");
  await p2.locator("#continue .k-continue-card").click();
  await expect(p2).toHaveURL(CH3 + "#context-engineering");
  await expect.poll(() => headingClear(p2, "#context-engineering h2")).toBe(true);
  await ctx2.close();
});

test("08 bookmark persists and appears in Saved", async ({ page }) => {
  await page.goto(CH3);
  await ready(page);
  const save = page.locator(".k-save").first();
  await save.click();
  await expect(save).toHaveAttribute("aria-pressed", "true");
  await page.reload();
  await expect(page.locator(".k-save").first()).toHaveAttribute("aria-pressed", "true");
  await page.goto("/blog/#saved");
  await expect(page.locator("#saved .k-mini").first()).toContainText("Tokens and Context Windows");
  await page.locator("#saved [data-unsave]").click();
  await expect(page.locator("#saved")).toContainText("Nothing saved yet");
});

test("09 completion persists and updates module + series progress", async ({ page }) => {
  await page.goto(CH3);
  await ready(page);
  await page.locator(".k-done").first().click();
  await page.reload();
  await ready(page);
  await expect(page.locator(".k-done").first()).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".cg-article-sidebar .k-curr-progress")).toContainText("1 of 17 chapters complete");
  await expect(page.locator('.cg-article-sidebar button[data-mod="foundations-of-modern-ai-systems"] .k-mod-count')).toHaveText("1/11");
  await page.goto(M1);
  await expect(page.locator(".k-progress-line")).toContainText("1 of 11 chapters complete");
  await page.goto("/blog/ai-learning/");
  await expect(page.locator(".k-progress-line")).toContainText("1 of 17 published chapters complete");
  await page.goto(CH3);
  await page.locator(".k-done").first().click();
  await expect(page.locator(".k-done").first()).toHaveAttribute("aria-pressed", "false");
});

test("10 back navigation restores filters and scroll position", async ({ page }) => {
  await page.goto("/blog/");
  await page.locator('.k-topics [data-topic="Model Selection"]').click();
  await page.locator('.k-types [data-type="chapter"]').click();
  await expect(page).toHaveURL(/topic=Model\+Selection/);
  await expect(page.locator(".k-count")).toHaveText("4 results");
  await page.evaluate(() => scrollTo(0, 700));
  await page.waitForTimeout(200);
  const y = await page.evaluate(() => scrollY);
  await page.locator(".k-list a").last().click();
  await page.waitForURL(/the-pm-version/);
  await page.goBack();
  await expect(page.locator(".k-count")).toHaveText("4 results");
  await expect(page.locator('.k-topics [data-topic="Model Selection"]')).toHaveAttribute("aria-pressed", "true");
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(y - 60);
  await page.goBack();
  await expect(page.locator(".k-count")).toHaveText("6 results");
  await page.goBack();
  await expect(page.locator(".k-count")).toHaveText("20 results");
});

test("filters: multiple topics, remove one, clear all, empty state", async ({ page }) => {
  await page.goto("/blog/?type=chapter&topic=Multimodal&topic=AI+Economics#library");
  await expect(page.locator("#library .k-empty")).toContainText("Nothing matches");
  await page.locator('.k-active [data-topic="AI Economics"]').click();
  await expect(page.locator(".k-count")).not.toHaveText("0 results");
  await page.locator('.k-active [data-clear="all"]').click();
  await expect(page.locator(".k-count")).toHaveText("20 results");
  await expect(page).toHaveURL(/\/blog\/#library$/);
});

test("11 direct URL in a clean context initialises everything", async ({ browser }) => {
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  await page.goto(M2C1);
  await ready(page);
  await expect(page.locator(".cg-breadcrumbs a")).toHaveText(["Home", "Blog", "AI Learning", "Model Landscape, Capabilities & Economics"]);
  await expect(page.locator('.cg-article-sidebar button[data-mod="model-landscape-capabilities-economics"]')).toHaveAttribute("aria-expanded", "true");
  await expect(page.locator('.cg-article-sidebar .k-ch[aria-current="page"]')).toContainText("Model Families");
  await expect(page.locator(`#next a[href="${CH11}"]`).first()).toBeVisible();
  await ctx.close();
});

test("12 section deep link opens at the heading", async ({ page }) => {
  await page.goto(CH3 + "#context-engineering");
  await ready(page);
  await expect.poll(() => headingClear(page, "#context-engineering h2")).toBe(true);
});

test("15 planned module URL explains status instead of a blank page", async ({ page }) => {
  const r = await page.goto("/blog/ai-learning/retrieval-augmented-generation/");
  expect(r.status()).toBe(404);
  await expect(page.locator("h1")).toHaveText("Module 05: Retrieval-Augmented Generation (RAG)");
  await expect(page.getByText("hasn't been published")).toBeVisible();
  await expect(page.getByRole("link", { name: "See the curriculum" })).toHaveAttribute("href", "/blog/ai-learning/#modules");
});

test("16 invalid URL offers recovery", async ({ page }) => {
  await page.goto("/blog/ai-learning/not-a-real-chapter/");
  await expect(page.locator("h1")).toHaveText("This page doesn't exist");
  await expect(page.getByRole("link", { name: "Browse the blog" })).toBeVisible();
  await expect(page.locator("#nf-q")).toHaveValue("not a real chapter");
});

test("17 keyboard only: search, open, navigate curriculum, bookmark", async ({ page }) => {
  await page.goto("/blog/");
  await page.keyboard.press("Tab");
  await expect(page.locator(".k-skip")).toBeFocused();
  await page.keyboard.press("Control+k");
  await page.keyboard.type("benchmarks");
  await expect(page.locator('.k-results [aria-selected="true"]')).toContainText("Benchmarks");
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("ArrowUp");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/benchmarks-what-pms-should/);
  await ready(page);
  const mod = page.locator('.cg-article-sidebar button[data-mod="foundations-of-modern-ai-systems"]');
  await mod.focus();
  await page.keyboard.press("Enter");
  await expect(mod).toHaveAttribute("aria-expanded", "true");
  await page.locator(".k-save").first().focus();
  await page.keyboard.press("Space");
  await expect(page.locator(".k-save").first()).toHaveAttribute("aria-pressed", "true");
  await page.keyboard.press("Control+k");
  await expect(page.locator(".k-search")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator(".k-search")).toBeHidden();
});

test("18 rapid chapter switching leaves no stale state", async ({ page }) => {
  for (const url of [CH1, CH2, CH3, M2C1, CH2]) page.goto(url).catch(() => {});
  await page.waitForTimeout(150);
  await page.goto(MEMO);
  await ready(page);
  await expect(page.locator(".cg-article-sidebar .k-ch[aria-current='page']")).toHaveCount(1);
  await expect(page.locator(".cg-article-sidebar .k-ch[aria-current='page']")).toContainText("Model Selection Memo");
  await expect(page.locator(".k-actions")).toHaveCount(2);
});

test("19 storage blocked: pages stay readable and navigable", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "localStorage", { get() { throw new DOMException("blocked", "SecurityError"); } });
  });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(CH3);
  await ready(page);
  await page.locator(".k-save").first().click();
  await expect(page.locator(".k-save").first()).toHaveAttribute("aria-pressed", "true");
  await page.goto("/blog/");
  await expect(page.locator("#saved .k-note")).toContainText("blocking storage");
  await expect(page.locator(".k-count")).toHaveText("20 results");
  expect(errors.filter((e) => !/localStorage|blocked/.test(e))).toEqual([]);
});

test("20 curriculum fixture change flows into counts, order and progress", async ({ page }) => {
  await page.route("**/assets/data/knowledge.json", async (route) => {
    const res = await route.fetch();
    const d = await res.json();
    const m1 = d.series[0].modules[0];
    m1.chapters = [m1.chapters[2], m1.chapters[0]];
    await route.fulfill({ response: res, json: d });
  });
  await page.addInitScript((id) => localStorage.setItem("k:done", JSON.stringify({ [id]: 1 })), "ai-learning/foundations-of-modern-ai-systems/tokens-and-context-windows-the-pm-version");
  await page.goto(CH1);
  await ready(page);
  const m = page.locator('.cg-article-sidebar button[data-mod="foundations-of-modern-ai-systems"]');
  await expect(m.locator(".k-mod-count")).toHaveText("1/2");
  await expect(page.locator(".cg-article-sidebar .k-curr-progress")).toContainText("1 of 8 chapters complete");
  await expect(page.locator(".cg-article-sidebar #side-foundations-of-modern-ai-systems .k-ch-title").first()).toContainText("Tokens and Context Windows");
});

test("regression: case study, service page, homepage and legacy redirects still work", async ({ page }) => {
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  for (const url of ["/", "/case-studies/", "/case-studies/ai-led-pre-auth-automation/", "/services/ai-product-strategy/", "/insights/", "/work-with-me/"]) {
    const r = await page.goto(url);
    expect(r.status(), url).toBe(200);
  }
  await page.goto("/posts/transformer-explained/");
  await expect(page).toHaveURL(CH1);
  await page.goto("/ai-learning/");
  await expect(page).toHaveURL("/blog/ai-learning/");
  expect(errors).toEqual([]);
});
