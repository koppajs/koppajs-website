import { expect, test, type Page } from "@playwright/test";

async function expectVisual(page: Page, name: string, mobileSize = "600") {
  const image = page.locator(`img[src="/visuals/${name}-600.webp"]`);
  await expect(image).toBeVisible();
  await expect(image).toHaveAttribute("alt", /\S/);
  await image.scrollIntoViewIfNeeded();
  const { source, aspectError, overflow } = await image.evaluate(
    async (img: HTMLImageElement) => {
      await img.decode();
      return {
        source: new URL(img.currentSrc).pathname,
        aspectError: Math.abs(
          img.height - (img.width * img.naturalHeight) / img.naturalWidth,
        ),
        overflow: document.documentElement.scrollWidth > innerWidth,
      };
    },
  );
  const size = page.viewportSize()!.width === 390 ? mobileSize : "1200";
  expect(source).toBe(`/visuals/${name}-${size}.webp`);
  expect(aspectError).toBeLessThan(2);
  expect(overflow).toBe(false);
}

for (const width of [390, 1440]) {
  test.describe(`page visuals at ${width}px`, () => {
    test.use({
      viewport: { width, height: width === 390 ? 844 : 960 },
      deviceScaleFactor: width === 390 ? 1 : 2,
    });

    test("shows the starter choice and a way back from a missing route", async ({
      page,
    }) => {
      await page.goto("/missing-route");
      await expectVisual(page, "route-gap");
      await page.getByRole("link", { name: "Go to homepage" }).click();
      const field = page.locator(".home-hero__art");
      const url = await field.evaluate(
        (art) => getComputedStyle(art, "::before").backgroundImage,
      );
      const background = `/visuals/signal-field-${width === 390 ? 768 : 1536}.webp`;
      expect(url).toContain(background);
      await expect
        .poll(() =>
          page.evaluate(
            (path) =>
              performance.getEntriesByName(new URL(path, location.href).href)
                .length,
            background,
          ),
        )
        .toBeGreaterThan(0);
      await page
        .getByRole("main")
        .getByRole("link", { name: "Get Started" })
        .click();
      const fork = page.locator(".site-learn__masthead img");
      await expect(fork).toBeVisible();
      await page.evaluate(() => document.fonts.ready);
      const lines = await page
        .locator("#setup")
        .evaluate((heading) =>
          Math.round(
            heading.getBoundingClientRect().height /
              parseFloat(getComputedStyle(heading).lineHeight),
          ),
        );
      expect(lines).toBe(2);
      await expect(fork).toHaveAttribute("alt", /Minimal.*Router/);
      const src = await fork.evaluate(async (img: HTMLImageElement) => {
        await img.decode();
        return new URL(img.currentSrc).pathname;
      });
      expect(src).toBe(
        `/visuals/starter-fork-${width === 390 ? 480 : 960}.webp`,
      );
    });

    test("lets two instances of the same source update independently", async ({
      page,
    }) => {
      await page.goto("/architecture");
      const graph = page.getByRole("figure", { name: "demo-counter.kpa" });
      const buttons = graph.getByRole("button");
      await expect(buttons).toHaveText(["Clicks: 0", "Clicks: 0"]);
      await buttons.first().click();
      await buttons.first().press("Enter");
      await expect(buttons).toHaveText(["Clicks: 2", "Clicks: 0"]);
      await buttons.last().press("Space");
      await expect(buttons).toHaveText(["Clicks: 2", "Clicks: 1"]);
      await expect(buttons.last()).toBeFocused();
    });

    test("distinguishes the optional router from shared starter packages", async ({
      page,
    }) => {
      await page.goto("/ecosystem");
      const comparison = page.getByRole("table", { name: "Starter packages" });
      await expect(comparison.getByRole("rowheader")).toHaveText([
        "Vite plugin",
        "Core",
        "Router",
      ]);
      await expect(comparison.getByRole("cell")).toHaveText([
        "Included",
        "Included",
        "Included",
        "Included",
        "Not included",
        "Included",
      ]);
    });

    test("loads a distinct illustration for each product page", async ({
      page,
    }) => {
      for (const [path, name] of [
        ["/architecture/", "source-to-screen"],
        ["/ecosystem", "package-kit"],
        ["/about", "trace-state"],
        ["/support", "contribution"],
      ]) {
        await page.goto(path);
        await expectVisual(page, name);
      }
    });

    test("connects each starter with its result and clears it on return", async ({
      page,
    }) => {
      await page.goto("/learn");
      for (const [name, path] of [
        ["minimal", "/docs/getting-started/first-component"],
        ["router", "/docs/routing"],
      ]) {
        await expectVisual(page, name, "narrow");
        const shot = page.locator(
          `.starter-shot[href="/visuals/${name}-1200.webp"]`,
        );
        const opened = page.waitForEvent("popup");
        await shot.click();
        const full = await opened;
        await expect(full).toHaveURL(`/visuals/${name}-1200.webp`);
        await expect(full.locator("img")).toHaveJSProperty(
          "naturalWidth",
          1200,
        );
        await full.close();
        await page
          .locator(`.starter-comparison a[data-route="${path}"]`)
          .click();
        await expect(page).toHaveURL(path);
        await expectVisual(page, `${name}-result`, "narrow");
        await page.goBack();
        await expect(page.locator(".starter-comparison")).toBeVisible();
        await expect(page.locator("starter-result img")).toHaveCount(0);
      }
    });
  });
}

test("releases starter picture templates after repeated navigation", async ({
  page,
  browserName,
}) => {
  test.skip(browserName !== "chromium", "DOM counters require Chromium CDP");
  const session = await page.context().newCDPSession(page);
  const countNodes = async () => {
    await session.send("HeapProfiler.collectGarbage");
    return (await session.send("Memory.getDOMCounters")).nodes;
  };
  const visit = async () => {
    await page.locator('.home-hero__actions a[href="/learn"]').click();
    await page.locator('.starter-comparison a[href="/docs/routing"]').click();
    await expect(page.locator(".starter-result img")).toBeVisible();
    await page.locator("site-header .brand-mark").click();
    await expect(page.locator(".home-hero__title")).toBeVisible();
    await expect(page.locator(".starter-result")).toHaveCount(0);
  };

  await page.goto("/");
  await visit();
  await visit();
  const baseline = await countNodes();
  for (let i = 0; i < 6; i++) await visit();
  // Allow transient browser bookkeeping, but not even one extra Learn tree.
  expect((await countNodes()) - baseline).toBeLessThan(200);
});
