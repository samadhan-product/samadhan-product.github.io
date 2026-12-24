import { test, expect } from "@playwright/test";

const A = "/blog/ai-learning/";
const M1 = A + "foundations-of-modern-ai-systems/";
const M2 = A + "model-landscape-capabilities-economics/";
const P1 = M1 + "illustrated-transformer-attention-intuition/";
const P2 = M1 + "from-transformers-to-llms-the-pm-version/";
const P3 = M1 + "tokens-and-context-windows-the-pm-version/";
const P11 = M1 + "hallucinations-knowledge-cutoffs-and-model-limitations-the-pm-version/";
const P12 = M2 + "model-families-and-the-competitive-landscape-the-pm-version/";
const MEMO = M2 + "the-model-selection-memo-the-pm-version/";

const ready = (page) => page.locator(".k-save").first().waitFor();
const headingClear = (page, sel) =>
  page.evaluate((s) => {
    const h = document.querySelector(s).getBoundingClientRect();
    const covers = [...document.querySelectorAll(".site-nav, .k-mbar")].map((e) => e.getBoundingClientRect()).filter((r) => r.height);
    return h.top >= Math.max(...covers.map((r) => r.bottom)) - 1 && h.top < innerHeight;
  }, sel);

test("01 first-time reader: blog → AI Learning → Start learning opens part 1", async ({ page }) => {
  await page.goto("/blog/");
  await page.locator('main a[href="/blog/ai-learning/"]').first().click();
  await expect(page.locator(".k-order-item")).toHaveCount(17);
  await expect(page.locator(".k-order-title").first()).toHaveAttribute("href", P1);
  await page.getByRole("link", { name: "Start learning" }).click();
  await expect(page).toHaveURL(P1);
  await expect(page.locator(".cg-pill")).toContainText("AI Learning · Part 1");
});

test("02 casual reader: search a concept and open the matching section directly", async ({ page }) => {
  await page.goto("/blog/");
  await page.keyboard.press("Control+k");
  await page.keyboard.type("context rot");
  await expect(page.locator(".k-results a").first().locator(".k-res-sec")).toContainText("Context Rot");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/-the-pm-version\/#context-rot$/);
  await expect.poll(() => headingClear(page, "#context-rot h2")).toBe(true);
});

test("search: exact title, tag, unpublished topic, empty and junk queries", async ({ page }) => {
  await page.goto("/blog/");
  await page.waitForFunction(() => window.__knowledgeApi);
  const res = (q) => page.evaluate((x) => window.__knowledgeApi.search(x).then((r) => r.map((h) => h.item.title)), q);
  expect((await res("Tokens and Context Windows — The PM Version"))[0]).toBe("Tokens and Context Windows — The PM Version");
  expect(await res("Model Selection")).toContain("Choosing Between GPT, Claude, Gemini, and Llama — The PM Version");
  expect(await res("model context protocol server")).toEqual([]);
  expect(await res("")).toEqual([]);
  expect(await res("zzqx%%")).toEqual([]);
});

test("03 sequential: Next opens the right post with matching labels", async ({ page }) => {
  await page.goto(P2);
  await page.locator("#next a.cg-btn.primary").click();
  await expect(page).toHaveURL(P3);
  await expect(page).toHaveTitle(/Tokens and Context Windows/);
  await expect(page.locator("h1")).toHaveText("Tokens and Context Windows — The PM Version");
  await expect(page.locator(".cg-pill")).toContainText("AI Learning · Part 3");
  await expect(page.locator(".cg-breadcrumbs .current")).toHaveText("Tokens and Context Windows — The PM Version");
});

test("04 series boundary: part 11 → part 12; last post shows planned topic without a link", async ({ page }) => {
  await page.goto(P11);
  await page.locator(`#next a.cg-btn.primary[href="${P12}"]`).click();
  await expect(page).toHaveURL(P12);
  await page.goto(MEMO);
  await expect(page.locator("#next").getByText("Coming Soon")).toBeVisible();
  expect(await page.locator('#next a[href*="prompt-engineering"]').count()).toBe(0);
});

test("05 tags: a post's tag link opens the blog filtered to that tag", async ({ page }) => {
  await page.goto(P12);
  await page.locator(".cg-article-hero .k-tags a", { hasText: "Model Selection" }).click();
  await expect(page).toHaveURL(/\/blog\/\?topic=Model\+Selection#library$/);
  await expect(page.locator(".k-count")).toHaveText("4 posts");
  await expect(page.locator('.k-topics [data-tag="Model Selection"]')).toHaveAttribute("aria-pressed", "true");
});

test("06 subsection: TOC click lands the heading below the sticky nav", async ({ page }) => {
  await page.goto(P3);
  await ready(page);
  await page.locator('.cg-article-sidebar .cg-toc-link[href="#context-rot"]').click();
  await expect.poll(() => headingClear(page, "#context-rot h2")).toBe(true);
  await expect(page).toHaveURL(/#context-rot$/);
});

test("07 resume reading survives a new browser context", async ({ browser }) => {
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  await page.goto(P3);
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
  await expect(p2).toHaveURL(P3 + "#context-engineering");
  await expect.poll(() => headingClear(p2, "#context-engineering h2")).toBe(true);
  await ctx2.close();
});

test("08 save for later persists and appears in Saved", async ({ page }) => {
  await page.goto(P3);
  await ready(page);
  await page.locator(".k-save").first().click();
  await expect(page.locator(".k-save").first()).toHaveAttribute("aria-pressed", "true");
  await page.reload();
  await expect(page.locator(".k-save").first()).toHaveAttribute("aria-pressed", "true");
  await page.goto("/blog/#saved");
  await expect(page.locator("#saved .k-mini").first()).toContainText("Tokens and Context Windows");
  await page.locator("#saved [data-unsave]").click();
  await expect(page.locator("#saved")).toContainText("Nothing saved yet");
});

test("09 finishing a post makes Continue suggest the next part", async ({ page }) => {
  await page.goto(P3);
  await ready(page);
  await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
  await page.waitForTimeout(700);
  await page.goto("/blog/");
  await expect(page.locator("#continue .k-continue-card")).toContainText("Part 4");
  await expect(page.locator("#continue .k-continue-card")).toContainText("Next after");
  await page.goto(A);
  await expect(page.locator(".cg-hero-actions .cg-btn.primary")).toHaveText("Next: Part 4");
});

test("10 back navigation restores tag filters and scroll position", async ({ page }) => {
  await page.goto("/blog/");
  await page.locator('.k-topics [data-tag="Model Selection"]').click();
  await page.locator('.k-topics [data-tag="AI Economics"]').click();
  await expect(page.locator(".k-count")).toHaveText("1 post");
  await page.locator('.k-active [data-tag="AI Economics"]').click();
  await expect(page.locator(".k-count")).toHaveText("4 posts");
  await page.evaluate(() => scrollTo(0, 700));
  await page.waitForTimeout(200);
  const y = await page.evaluate(() => scrollY);
  await page.locator(".k-list a").last().click();
  await page.waitForURL(/the-pm-version/);
  await page.goBack();
  await expect(page.locator(".k-count")).toHaveText("4 posts");
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(y - 60);
  await page.goBack();
  await expect(page.locator(".k-count")).toHaveText("1 post");
  await page.goBack();
  await page.goBack();
  await expect(page.locator(".k-count")).toHaveText("17 posts");
});

test("filters: empty state, remove one, clear all", async ({ page }) => {
  await page.goto("/blog/?topic=Multimodal&topic=AI+Economics#library");
  await expect(page.locator("#library .k-empty")).toContainText("No posts match");
  await page.locator('.k-active [data-tag="AI Economics"]').click();
  await expect(page.locator(".k-count")).toHaveText("1 post");
  await page.locator('.k-active [data-clear="all"]').click();
  await expect(page.locator(".k-count")).toHaveText("17 posts");
  await expect(page).toHaveURL(/\/blog\/#library$/);
});

test("11 direct URL in a clean context: flat breadcrumbs, tags, related posts, prev/next", async ({ browser }) => {
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  await page.goto(P12);
  await ready(page);
  await expect(page.locator(".cg-breadcrumbs a")).toHaveText(["Home", "Blog"]);
  await expect(page.locator(".cg-article-hero .k-tags a")).toHaveText(["Model Selection"]);
  await expect(page.locator(".k-related a").first()).toContainText("Choosing Between GPT");
  await expect(page.locator(`#next a[href="${P11}"]`).first()).toBeVisible();
  await expect(page.locator("body")).not.toContainText("Back to module");
  await ctx.close();
});

test("12 section deep link opens at the heading", async ({ page }) => {
  await page.goto(P3 + "#context-engineering");
  await expect.poll(() => headingClear(page, "#context-engineering h2")).toBe(true);
});

test("old module URLs land on the AI Learning reading list", async ({ page }) => {
  await page.goto(M1);
  await expect(page).toHaveURL(A);
  await page.goto(M2);
  await expect(page).toHaveURL(A);
  await page.goto("/ai-learning/transformer-architecture-pm-version/");
  await expect(page).toHaveURL(A);
});

test("15 planned topic URL explains status instead of a blank page", async ({ page }) => {
  const r = await page.goto(A + "retrieval-augmented-generation/");
  expect(r.status()).toBe(404);
  await expect(page.locator("h1")).toHaveText("Retrieval-Augmented Generation (RAG)");
  await expect(page.getByText("hasn't been published")).toBeVisible();
  await expect(page.getByRole("link", { name: "See what's coming" })).toHaveAttribute("href", A + "#coming-next");
});

test("16 invalid URL offers recovery", async ({ page }) => {
  await page.goto(A + "not-a-real-post/");
  await expect(page.locator("h1")).toHaveText("This page doesn't exist");
  await expect(page.getByRole("link", { name: "Browse the blog" })).toBeVisible();
  await expect(page.locator("#nf-q")).toHaveValue("not a real post");
});

test("17 keyboard only: skip link, search, open, save, dismiss", async ({ page }) => {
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
  await page.locator(".k-save").first().focus();
  await page.keyboard.press("Space");
  await expect(page.locator(".k-save").first()).toHaveAttribute("aria-pressed", "true");
  await page.keyboard.press("Control+k");
  await expect(page.locator(".k-search")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator(".k-search")).toBeHidden();
});

test("18 rapid post switching leaves no stale state", async ({ page }) => {
  for (const url of [P1, P2, P3, P12, P2]) page.goto(url).catch(() => {});
  await page.waitForTimeout(150);
  await page.goto(MEMO);
  await ready(page);
  await expect(page.locator(".cg-breadcrumbs .current")).toHaveText("The Model Selection Memo — The PM Version");
  await expect(page.locator(".k-actions")).toHaveCount(2);
  await expect(page.locator(".k-mbar")).toHaveCount(1);
});

test("19 storage blocked: pages stay readable and navigable", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "localStorage", { get() { throw new DOMException("blocked", "SecurityError"); } });
  });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(P3);
  await ready(page);
  await page.locator(".k-save").first().click();
  await expect(page.locator(".k-save").first()).toHaveAttribute("aria-pressed", "true");
  await page.goto("/blog/");
  await expect(page.locator("#saved .k-note")).toContainText("blocking storage");
  await expect(page.locator(".k-count")).toHaveText("17 posts");
  expect(errors.filter((e) => !/localStorage|blocked/.test(e))).toEqual([]);
});

test("20 tag and order changes in the data flow into the hub", async ({ page }) => {
  await page.route("**/assets/data/knowledge.json", async (route) => {
    const res = await route.fetch();
    const d = await res.json();
    const post = d.items.find((i) => i.url.endsWith("tokens-and-context-windows-the-pm-version/"));
    post.tags = ["Fixture Tag"];
    post.part = 99;
    await route.fulfill({ response: res, json: d });
  });
  await page.goto("/blog/");
  await expect(page.locator('.k-topics [data-tag="Fixture Tag"]')).toContainText("1");
  await page.locator('.k-topics [data-tag="Fixture Tag"]').click();
  await expect(page.locator(".k-count")).toHaveText("1 post");
  await page.locator('.k-active [data-clear="all"]').click();
  await expect(page.locator(".k-list .k-card-title").first()).toHaveText("Tokens and Context Windows — The PM Version");
});

test("regression: case study, service page, homepage, insights and legacy redirects still work", async ({ page }) => {
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  for (const url of ["/", "/case-studies/", "/case-studies/ai-led-pre-auth-automation/", "/services/ai-product-strategy/", "/insights/", "/work-with-me/"]) {
    const r = await page.goto(url);
    expect(r.status(), url).toBe(200);
  }
  await page.goto("/posts/transformer-explained/");
  await expect(page).toHaveURL(P1);
  await page.goto("/ai-learning/");
  await expect(page).toHaveURL(A);
  expect(errors).toEqual([]);
});
