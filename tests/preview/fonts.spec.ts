import { expect, test } from "@playwright/test";

for (const path of ["/", "/architecture"]) {
  test(`keeps hero typography stable when fonts arrive late on ${path}`, async ({
    page,
  }) => {
    let releaseFonts!: () => void;
    const fontsReleased = new Promise<void>((resolve) => {
      releaseFonts = resolve;
    });
    await page.route(/\.woff2?(\?|$)/, async (route) => {
      await fontsReleased;
      await route.continue();
    });

    try {
      await page.goto(path, { waitUntil: "domcontentloaded" });
      const heading = page.locator("h1");
      await expect(heading).toBeVisible();
      // Let the optional font's short initial block period expire.
      await page.waitForTimeout(300);
      const measure = () =>
        heading.evaluate((element) => {
          const range = document.createRange();
          range.selectNodeContents(element);
          const bounds = range.getBoundingClientRect();
          return { width: bounds.width, height: bounds.height };
        });
      const before = await measure();
      releaseFonts();
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(100);
      expect(await measure()).toEqual(before);
      await expect(page.locator('link[rel="preload"][as="font"]')).toHaveCount(
        3,
      );
    } finally {
      releaseFonts();
    }
  });
}
