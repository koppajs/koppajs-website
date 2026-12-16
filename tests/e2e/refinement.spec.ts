import { expect, test } from "@playwright/test";

for (const width of [390, 1440]) {
  test(`navigates the learning page by keyboard shortcuts at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/learn");
    const shortcuts = page.getByRole("navigation", {
      name: "Get started sections",
    });
    for (const [label, heading, hash] of [
      ["Starters", "Choose a starter", "starter-heading"],
      ["All topics", "Explore by topic", "topics-heading"],
    ]) {
      const link = shortcuts.getByRole("link", { name: label, exact: true });
      await link.focus();
      await page.keyboard.press("Enter");
      await expect(page).toHaveURL(`/learn#${hash}`);
      const target = page.getByRole("heading", { name: heading, exact: true });
      await expect(target).toBeInViewport({ ratio: 1 });
      await expect(target).toBeFocused();
      expect((await target.boundingBox())!.y).toBeGreaterThanOrEqual(64);
    }
    await shortcuts.getByRole("link", { name: "Setup", exact: true }).click();
    await expect(page).toHaveURL("/learn#setup");
    await page
      .getByRole("navigation", { name: "Learning path" })
      .getByRole("link", { name: /Open installation/ })
      .click();
    await expect(page).toHaveURL("/docs/getting-started/installation");
    await expect(page.locator("main h1")).toBeVisible();
  });
}

test("distinguishes screenshot destinations before opening a new tab", async ({
  page,
}) => {
  await page.goto("/learn");
  for (const name of ["Minimal", "Router"]) {
    const shot = page.getByRole("link", {
      name: `Open ${name} desktop screenshot (new tab)`,
      exact: true,
    });
    await expect(shot).toHaveAttribute("target", "_blank");
    await expect(shot).toHaveAttribute(
      "href",
      `/visuals/${name.toLowerCase()}-1200.webp`,
    );
  }
  await page
    .getByRole("link", { name: "Build the counter", exact: true })
    .click();
  await expect(
    page.getByRole("link", {
      name: "Open Minimal result screenshot (new tab)",
      exact: true,
    }),
  ).toHaveAttribute("href", "/visuals/minimal-result-1200.webp");
});

test("serves crawl entry points and factual structured data", async ({
  page,
  request,
}) => {
  const robots = await request.get("/robots.txt");
  expect(robots.ok()).toBe(true);
  expect(await robots.text()).toContain(
    "Sitemap: https://koppajs.org/sitemap.xml",
  );
  const sitemap = await request.get("/sitemap.xml");
  expect(sitemap.ok()).toBe(true);
  const xml = await sitemap.text();
  expect(xml).toContain(
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  );
  await page.goto("/");
  const urls = await page.evaluate((source) => {
    const document = new DOMParser().parseFromString(source, "application/xml");
    if (document.querySelector("parsererror"))
      throw new Error("Invalid sitemap");
    return [...document.querySelectorAll("loc")].map(
      (node) => node.textContent!,
    );
  }, xml);
  expect(urls).toHaveLength(9);
  expect(new Set(urls).size).toBe(urls.length);
  for (const url of urls) {
    const target = new URL(url);
    expect(target.origin).toBe("https://koppajs.org");
    await page.goto(target.pathname);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      "href",
      url,
    );
    await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
  }
  const data = JSON.parse(
    (await page.locator('script[type="application/ld+json"]').textContent())!,
  );
  expect(data).toEqual({
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "KoppaJS",
    url: "https://koppajs.org/",
  });
  await expect(page.locator('meta[property="og:image:alt"]')).toHaveAttribute(
    "content",
    "KoppaJS logo",
  );
});

test("explains the JavaScript requirement without leaving an empty page", async ({
  browser,
}) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("/");
  await expect(page.locator("noscript p")).toBeVisible();
  await expect(page.locator("noscript p")).toContainText(
    "Enable JavaScript to browse the guides",
  );
  await expect(
    page.getByRole("link", { name: "the KoppaJS repositories on GitHub" }),
  ).toHaveAttribute("href", "https://github.com/koppajs");
  await context.close();
});

test("opens learning fragments directly and restores the reading position on Back", async ({
  page,
}) => {
  await page.goto("/learn#starter-heading");
  const heading = page.getByRole("heading", {
    name: "Choose a starter",
    exact: true,
  });
  await expect(heading).toBeInViewport({ ratio: 1 });
  await page.reload();
  await expect(heading).toBeInViewport({ ratio: 1 });
  await expect(heading).toBeFocused();
  // Allow the router's next-paint scroll restoration to finish before reading.
  await page.evaluate(
    () =>
      new Promise<void>((resolve) => {
        requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
      }),
  );
  await page.evaluate(() => window.scrollBy(0, 150));
  const readingPosition = await page.evaluate(() => window.scrollY);
  await page.locator(".site-header__docs").click();
  await expect(page).toHaveURL("/docs/overview");
  await page.goBack();
  await expect(page).toHaveURL("/learn#starter-heading");
  await expect
    .poll(() => page.evaluate(() => window.scrollY))
    .toBeCloseTo(readingPosition, 0);
});
