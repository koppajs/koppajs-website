import { expect, test } from "@playwright/test";

for (const width of [390, 768, 1440]) {
  test(`presents an editorial product journey at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 960 });
    await page.goto("/");
    const hero = page.locator(".home-hero");
    const demo = hero.getByRole("region", { name: "Live component example" });
    await expect(demo).toBeVisible();
    const bounds = await demo.boundingBox();
    if (width >= 800) expect(bounds!.width).toBeGreaterThan(width * 0.75);
    const story = page.locator(".home-story");
    const packages = page.locator(".home-foundations");
    expect((await story.boundingBox())!.y).toBeLessThan(
      (await packages.boundingBox())!.y,
    );
    await page.getByRole("button", { name: "Clicks: 0" }).click();
    await expect(page.getByRole("button", { name: "Clicks: 1" })).toBeVisible();
    await hero.getByRole("link", { name: "Get Started", exact: true }).click();
    await expect(page).toHaveURL("/learn");
    await expect(page.locator(".site-learn__step")).toHaveCount(3);
    for (const step of await page.locator(".site-learn__step").all()) {
      expect((await step.boundingBox())!.height).toBeLessThan(210);
    }
    const starters = page.locator(".starter-preview");
    await expect(starters).toHaveCount(2);
    if (width >= 800) {
      const first = starters.first();
      const image = await first.locator(".starter-shot").boundingBox();
      const caption = await first.locator("figcaption").boundingBox();
      expect(image!.x + image!.width).toBeLessThanOrEqual(caption!.x);
    }
    await page.getByRole("link", { name: "Open installation" }).click();
    await expect(page).toHaveURL("/docs/getting-started/installation");
    await expect(page.locator("main h1")).toBeVisible();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
  });
}

test("keeps Learn topic titles on one line beside their arrows", async ({
  page,
}) => {
  await page.goto("/learn#topics-heading");
  const topics = page.locator(".site-learn__nav-link");
  await expect(topics.first()).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  for (const width of [1440, 800, 320]) {
    await page.setViewportSize({ width, height: 960 });
    const wrapped = await topics.evaluateAll((links) => {
      const label = document.createRange();
      return links.flatMap((link) => {
        label.selectNodeContents(link.firstChild!);
        return label.getClientRects().length === 1 ? [] : [link.textContent];
      });
    });
    expect(wrapped, `Wrapped topics at ${width}px`).toEqual([]);
  }
});

for (const [path, title, row] of [
  ["/learn", "#topics-heading", ".site-learn__nav-group"],
  ["/ecosystem", ".site-page__section-header", ".site-entries article"],
]) {
  test(`keeps sticky headings clear of the directory on ${path}`, async ({
    page,
  }) => {
    await page.goto(path);
    const heading = page.locator(title).first();
    const entry = page.locator(row).first();
    await expect(entry).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    await entry.evaluate((element) =>
      element.scrollIntoView({ block: "start", behavior: "instant" }),
    );
    await expect(heading).toBeInViewport({ ratio: 1 });
    await expect(entry).toBeInViewport({ ratio: 1 });
    const label = (await heading.boundingBox())!;
    const item = (await entry.boundingBox())!;
    expect(label.x + label.width).toBeLessThanOrEqual(item.x);
    const header = (await page.locator(".site-header").boundingBox())!;
    expect(label.y).toBeGreaterThanOrEqual(header.height);
    expect(item.y).toBeGreaterThanOrEqual(header.height);
  });
}

for (const [width, height] of [
  [581, 844],
  [1440, 800],
]) {
  test(`keeps the stack, actions and live control together at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height });
    await page.goto("/");
    const stack = page.locator(".home-hero__stack");
    await stack.evaluate((image: HTMLImageElement) => image.decode());
    await page.evaluate(() => document.fonts.ready);
    const actions = page.locator(".home-hero__actions a");
    const first = (await actions.first().boundingBox())!;
    const second = (await actions.last().boundingBox())!;
    expect(first.y).toBe(second.y);
    const button = page.getByRole("button", { name: "Clicks: 0" });
    await expect(button).toBeVisible();
    const bounds = (await button.boundingBox())!;
    expect(bounds.y + bounds.height).toBeLessThanOrEqual(height);
  });
}
