import { expect, test } from "@playwright/test";

for (const width of [390, 1440]) {
  test(`follows the source-to-browser story at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    const story = page.getByRole("region", {
      name: "From your editor to the browser.",
    });
    await expect(story).toBeVisible();
    await story.scrollIntoViewIfNeeded();
    const illustration = story.getByRole("img");
    await expect(illustration).toBeVisible();
    expect(
      await illustration.evaluate(async (image: HTMLImageElement) => {
        await image.decode();
        return image.naturalWidth;
      }),
    ).toBeGreaterThan(0);
    await expect(story.getByRole("listitem")).toHaveCount(3);
    for (const number of await story.locator("li > span").all()) {
      expect(
        await number.evaluate((element) => {
          const range = document.createRange();
          range.selectNodeContents(element);
          return range.getClientRects().length;
        }),
      ).toBe(1);
    }
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    await story.getByRole("link", { name: "Explore the architecture" }).click();
    await expect(page).toHaveURL("/architecture");
    await expect(page.locator("main h1")).toHaveText(
      "How a click updates the DOM.",
    );
    await page.goBack();
    await expect(page.getByRole("button", { name: "Clicks: 0" })).toBeVisible();
    await page.getByRole("button", { name: "Clicks: 0" }).click();
    await expect(page.getByRole("button", { name: "Clicks: 1" })).toBeVisible();
  });
}

test("keeps the visual story still and readable with reduced motion", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const story = page.getByRole("region", {
    name: "From your editor to the browser.",
  });
  await story.scrollIntoViewIfNeeded();
  await expect(story.getByRole("heading", { level: 2 })).toBeVisible();
  expect(
    await story
      .locator("img")
      .evaluate((image) => getComputedStyle(image).animationName),
  ).toBe("none");
});
