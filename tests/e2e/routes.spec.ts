import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";

const expectLayout = async (page: Page) => {
  await expect(page.getByRole("main")).toHaveCount(1);
  await expect(page.locator("main h1")).toHaveCount(1);
  await page.evaluate(() => document.fonts.ready);
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(page.viewportSize()!.width);
};

test("shows product links, working component source and project destinations", async ({
  page,
}) => {
  await page.goto("/");
  await expectLayout(page);
  await expect(page.locator('link[rel="icon"]')).toHaveAttribute(
    "href",
    "/koppajs-logo-icon.png",
  );
  await expect(page.locator(".brand-mark__logo").first()).toBeVisible();
  await expect(page.locator("main h1")).toHaveText("Reactive UI. Native DOM.");
  await expect(
    page.getByRole("region", { name: "Live component example" }),
  ).toBeVisible();
  await expect(
    page
      .locator(".home-hero__actions")
      .getByRole("link", { name: "Get Started" }),
  ).toBeInViewport();
  await expect(
    page.getByRole("link", { name: "Read the Docs" }),
  ).toHaveAttribute("href", /\/docs(\/overview)?$/);
  await expect(
    page.locator("main").getByRole("link", { name: "View KoppaJS on GitHub" }),
  ).toHaveAttribute("href", "https://github.com/koppajs");
  const features = page.locator(".home-feature-card");
  await expect(features).toHaveCount(4);
  await expect(features.locator("svg")).toHaveCount(4);
  expect(
    await features.evaluateAll((links) =>
      links.map((a) => a.getAttribute("href")),
    ),
  ).toEqual([
    "/docs/core-concepts/reactivity",
    "/docs/core-concepts/components",
    "/docs/tooling",
    "/docs/packages",
  ]);
  await expect(page.getByRole("link", { name: "Showcase" })).toHaveCount(0);
  for (const name of ["Legal Notice", "Privacy"]) {
    await expect(
      page.getByRole("contentinfo").getByRole("link", { name }),
    ).toBeVisible();
  }
  const counter = page.locator("demo-counter button");
  await expect(counter).toHaveText(/Clicks:\s*0/);
  await counter.click();
  await counter.press("Enter");
  await expect(counter).toHaveText(/Clicks:\s*2/);
  expect(await page.locator(".home-demo code").textContent()).toBe(
    readFileSync("src/components/demo-counter.kpa", "utf8").trim(),
  );
  await page.getByRole("link", { name: "Build your first component" }).click();
  await expect(page).toHaveURL(/\/docs\/getting-started\/first-component$/);
  await expect(page.locator(".docs-page h1")).toContainText(
    "Your first component",
  );
});

test("copies the project command, the live example and documentation code", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/");
  for (const selector of [
    ".install-command",
    ".home-demo",
    ".docs-page .koppa-code-block",
  ]) {
    if (selector.startsWith(".docs-page"))
      await page.goto("/docs/getting-started/installation");
    const block = page.locator(selector).first();
    const command = await block.locator("code").textContent();
    expect(command).toBeTruthy();
    if (selector === ".install-command")
      expect(command).toBe("npm create koppajs my-app");
    await block.getByRole("button", { name: "Copy" }).click();
    await expect(block.getByRole("button", { name: "Copied" })).toBeVisible();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
      command,
    );
  }
});

test("retains selectable setup text if copy is unavailable", async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", { value: undefined });
    document.execCommand = () => false;
  });
  await page.goto("/learn");
  const copy = page.locator(".install-command button");
  await copy.click();
  await expect(copy).toHaveText("Unavailable");
  await expect(page.locator(".install-command code")).toHaveText(
    "npm create koppajs my-app",
  );
  await expect(copy).toHaveText("Copy");
});

for (const width of [390, 1440]) {
  test(`gets to installation and the first component at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 960 });
    await page.goto("/");
    await page
      .locator(".home-hero")
      .getByRole("link", { name: "Get Started" })
      .click();
    await expect(page).toHaveURL(/\/learn$/);
    await expect(page.locator("main h1")).toHaveText(
      "Build your first KoppaJS app.",
    );
    await expectLayout(page);
    const path = page.getByRole("navigation", { name: "Learning path" });
    expect(
      await path
        .getByRole("link")
        .evaluateAll((links) => links.map((link) => link.getAttribute("href"))),
    ).toEqual([
      "/docs/getting-started/installation",
      "/docs/getting-started/first-component",
      "/docs/examples",
    ]);
    const installation = path.getByRole("link", { name: /Open installation/ });
    await expect(installation).toBeInViewport({ ratio: 1 });
    await installation.click();
    await expect(page).toHaveURL(/\/docs\/getting-started\/installation$/);
    await expectLayout(page);
    await expect(page.locator("main h1")).toBeInViewport({ ratio: 1 });
    const topics = page.getByRole("button", { name: "Documentation topics" });
    const navigation = page.getByLabel("Documentation navigation");
    if (width === 390) {
      await expect(navigation).toBeHidden();
      await topics.click();
      await expect(topics).toHaveAttribute("aria-expanded", "true");
    } else {
      await expect(topics).toBeHidden();
    }
    await expect(navigation).toBeVisible();
    await navigation.getByRole("link", { name: "First Component" }).click();
    await expect(page).toHaveURL(/\/docs\/getting-started\/first-component$/);
    await expect(page.locator("main h1")).toContainText("Your first component");
    if (width === 390) await expect(navigation).toBeHidden();
    await expectLayout(page);
  });
}

test("navigates the shell, documentation body links and sidebar", async ({
  page,
}) => {
  await page.goto("/");
  const navigation = page.getByLabel("Primary navigation");
  for (const [label, path, heading] of [
    ["Architecture", "/architecture", "How a click updates the DOM."],
    ["Ecosystem", "/ecosystem", "Which packages do you need?"],
    ["About", "/about", "Why KoppaJS?"],
    ["Support", "/support", "Get help or contribute."],
  ]) {
    const link = navigation.getByRole("link", { name: label, exact: true });
    await link.click();
    await expect(page).toHaveURL(path);
    await expect(page.locator("main h1")).toHaveText(heading);
    await expect(link).toHaveAttribute("aria-current", "page");
  }
  await page.locator(".site-header__docs").click();
  await expect(page).toHaveURL(/\/docs\/overview$/);
  await expect(page.locator(".docs-page h1")).toHaveText(
    "Understand how KoppaJS works before you wire an app.",
  );
  const articleLinks = page.locator("a[data-doc-path]");
  await expect(articleLinks.first()).toHaveAttribute("href", /^\/docs\//);
  await expect(page.locator("a[data-doc-path]:not([data-route])")).toHaveCount(
    0,
  );
  await page
    .locator(".docs-page__body")
    .getByRole("link", { name: "Installation and setup" })
    .click();
  await expect(page).toHaveURL(/\/docs\/getting-started\/installation$/);
  await page
    .getByLabel("Documentation navigation")
    .getByRole("link", { name: "Getting Started" })
    .click();
  await expect(page).toHaveURL(/\/docs\/getting-started$/);
  await expect(page.locator(".docs-page h1")).toHaveText(
    "From an empty directory to a readable application shell.",
  );
});

test("keeps not-found recovery and footer legal routes reachable", async ({
  page,
}) => {
  await page.goto("/missing-route");
  await expect(page.locator("main h1")).toHaveText("Page not found.");
  await page.getByRole("link", { name: "Go to homepage" }).click();
  await expect(page).toHaveURL("/");
  for (const [name, path] of [
    ["Legal Notice", "/impressum"],
    ["Privacy", "/datenschutz"],
  ]) {
    await page.getByRole("contentinfo").getByRole("link", { name }).click();
    await expect(page).toHaveURL(path);
    await expect(page.locator("main h1")).toHaveText(/\S/);
  }
});

test("keeps the header and hero actions unclipped across breakpoints", async ({
  page,
}) => {
  await page.goto("/");
  for (const width of [
    320, 360, 375, 390, 540, 768, 799, 800, 960, 961, 1000, 1024, 1101, 1120,
    1680,
  ]) {
    await page.setViewportSize({ width, height: 844 });
    await expectLayout(page);
    const preview = page.getByRole("button", { name: "Clicks: 0" });
    await expect(preview).toBeInViewport({ ratio: 1 });
    const source = page.locator(".home-demo pre");
    expect(
      await source.evaluate((el) => el.scrollWidth <= el.clientWidth),
    ).toBe(true);
    if (width < 800) {
      expect((await preview.boundingBox())!.y).toBeLessThan(
        (await source.boundingBox())!.y,
      );
    }
    const toggle = page.locator(".site-header__menu-toggle");
    await expect(toggle).toBeVisible({ visible: width < 800 });
    await expect(page.locator(".site-nav")).toBeVisible({
      visible: width >= 800,
    });
    const header = page.locator(".site-header__bar");
    const items = await header
      .locator("a:visible,button:visible")
      .evaluateAll((els) =>
        els.map((el) => el.getBoundingClientRect().toJSON()),
      );
    for (const [i, item] of items.entries()) {
      expect(item.x).toBeGreaterThanOrEqual(i ? items[i - 1].right : 0);
      expect(item.right).toBeLessThanOrEqual(width);
      expect(
        Math.abs(item.y + item.height / 2 - items[0].y - items[0].height / 2),
      ).toBeLessThan(2);
    }
    const actions = page.locator(".home-hero__actions").first();
    await expect(actions).toBeInViewport({ ratio: 1 });
    expect(await actions.evaluate((el) => el.clientHeight)).toBeLessThan(60);
  }
});

test("mobile navigation handles keyboard, route changes and resizing", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const toggle = page.getByRole("button", { name: "Open navigation menu" });
  const menu = page.getByRole("dialog", { name: "Mobile navigation" });
  await toggle.click();
  await expect(
    menu.getByRole("button", { name: "Close navigation menu" }),
  ).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(menu).toBeHidden();
  await expect(toggle).toBeFocused();
  await toggle.click();
  await menu.getByRole("link", { name: "Get Started" }).click();
  await expect(page).toHaveURL("/learn");
  await expect(menu).toBeHidden();
  await toggle.click();
  await expect(menu.getByRole("link", { name: "Get Started" })).toHaveAttribute(
    "aria-current",
    "page",
  );
  await page.setViewportSize({ width: 1024, height: 844 });
  await expect(menu).toBeHidden();
  await expect(page.locator(".site-nav")).toBeVisible();
});

test("continues from installation by keyboard without expanding the mobile index", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/docs/getting-started/installation/");
  const next = page.getByRole("link", { name: "Next: First component" });
  await expect(next).toBeVisible();
  await expect(page.getByLabel("Documentation navigation")).toBeHidden();
  await next.focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL("/docs/getting-started/first-component");
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "Your first component",
  );
  await expect(next).toBeHidden();
  await expect(page.locator("#app-outlet")).toBeFocused();
  await page.goBack();
  await expect(next).toBeVisible();
});

test("demonstrates independent counter state and keeps the original button", async ({
  page,
}) => {
  await page.goto("/");
  const counters = page.locator("demo-counter button");
  await expect(counters).toHaveText(["Clicks: 0"]);
  const original = await counters.first().elementHandle();
  await page.locator(".home-demo__preview").evaluate((preview) => {
    preview.append(document.createElement("demo-counter"));
  });
  await expect(counters).toHaveText(["Clicks: 0", "Clicks: 0"]);
  await counters.first().click();
  await expect(counters).toHaveText(["Clicks: 1", "Clicks: 0"]);
  expect(await original.evaluate((button) => button.isConnected)).toBe(true);
  await page.locator('.home-story a[href="/architecture"]').click();
  await expect(page.locator(".site-entries")).toContainText("{{ count }}");
  await page.getByRole("link", { name: "Reactivity", exact: true }).click();
  await expect(page).toHaveURL("/docs/core-concepts/reactivity");
  await expect(page.locator(".docs-page h1")).toBeVisible();
});

test("keeps legal table cells within the reading column across the tablet breakpoint", async ({
  page,
}) => {
  await page.goto("/impressum");
  const frame = page.locator("main .koppa-table-wrap");
  await expect(frame.getByRole("table")).toBeVisible();
  for (const width of [799, 800, 801, 860, 900, 960, 1024, 320]) {
    await page.setViewportSize({ width, height: 820 });
    expect(
      await frame.evaluate((el) => el.scrollWidth - el.clientWidth),
      `Legal notice at ${width}px`,
    ).toBe(0);
  }
});

test("moves keyboard focus beyond the article skip link and the topic list", async ({
  page,
}) => {
  await page.goto("/docs/overview");
  const main = page.getByRole("main");
  await expect(main).toBeVisible();
  await page.keyboard.press("Tab");
  await expect(page.locator('a[href="#app-outlet"]')).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("#app-outlet")).toBeFocused();
  await page.keyboard.press("Tab");
  const skip = page.locator('a[href="#docs-article"]');
  await expect(skip).toBeFocused();
  await expect(skip).toHaveAccessibleName("Skip to article");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#docs-article$/);
  await expect(main).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(main.getByRole("link").first()).toBeFocused();
});

test("keeps documentation card actions touch-sized without stretching inline links", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto("/docs/overview");
  const link = page.getByRole("link", { name: "Installation and setup" });
  await expect(link).toBeVisible();
  expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await expect(page.locator("main p a").first()).toHaveCSS("display", "inline");
  await link.click();
  await expect(page).toHaveURL(/\/installation$/);
});

test("resets the mobile topic panel when crossing into the permanent sidebar", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/docs/api");
  const toggle = page.locator(".docs-toggle");
  const nav = page.getByLabel("Documentation navigation");
  await toggle.click();
  await expect(nav).toBeVisible();
  await page.setViewportSize({ width: 961, height: 844 });
  await expect(toggle).toBeHidden();
  await expect(nav).toBeVisible();
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(nav).toBeHidden();
  await expect(toggle).toHaveAccessibleDescription("API");
});

test("announces the current documentation section in both navigation layouts", async ({
  page,
}) => {
  await page.goto("/docs/api");
  const docs = page.locator('site-header a[href="/docs"]');
  await expect(docs).toHaveCount(2);
  for (const link of await docs.all()) {
    await expect(link).toHaveAttribute("aria-current", "location");
  }
  await page.locator('.site-nav a[href="/about"]').click();
  await expect(page.locator("main h1")).toHaveText("Why KoppaJS?");
  await expect(
    page.locator('site-header a[href="/docs"][aria-current]'),
  ).toHaveCount(0);
});

test("skips the header without remounting an active demo", async ({ page }) => {
  await page.goto("/");
  const counter = page.locator("demo-counter button");
  await counter.click();
  await expect(counter).toHaveText("Clicks: 1");
  await page.locator('a[href="#app-outlet"]').press("Enter");
  await expect(page.locator("#app-outlet")).toBeFocused();
  await expect(page).toHaveURL("/");
  await expect(counter).toHaveText("Clicks: 1");
});
