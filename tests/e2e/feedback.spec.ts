import { expect, test } from "@playwright/test";

test("reduced motion keeps the counter and feature links stationary", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const counter = page.getByRole("button", { name: /Clicks:/ });
  await counter.hover();
  await page.mouse.down();
  expect(await counter.evaluate((el) => getComputedStyle(el).transform)).toBe(
    "none",
  );
  await page.mouse.up();
  await expect(counter).toHaveText("Clicks: 1");
  const feature = page.locator(".home-feature-card").first();
  await feature.hover();
  await expect(feature.locator("h3 span")).toHaveCSS("transform", "none");
  await expect(page.locator(".home-hero__actions a").first()).toHaveCSS(
    "transition-duration",
    "0s",
  );
  expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
});

test.describe("touch feedback", () => {
  test.use({
    hasTouch: true,
    isMobile: true,
    viewport: { width: 390, height: 844 },
  });

  test("traces counter updates in the source, then clears without changing the sample", async ({
    page,
  }) => {
    await page.goto("/");
    const counter = page.getByRole("button", { name: /Clicks:/ });
    const source = page.locator(".home-demo code");
    const lines = source.locator(":scope > span");
    const update = lines.filter({ hasText: "this.count++" });
    const binding = lines.filter({ hasText: "{{ count }}" });
    await expect(update).toBeVisible();
    await expect(binding).toBeVisible();
    const sample = await source.textContent();
    const idle = "rgba(0, 0, 0, 0)";
    await expect(update).toHaveCSS("background-color", idle);
    await counter.tap();
    await expect(counter).toHaveText("Clicks: 1");
    await expect(update).not.toHaveCSS("background-color", idle);
    await expect(binding).not.toHaveCSS("background-color", idle);
    expect(await source.textContent()).toBe(sample);
    await expect(update).toHaveCSS("background-color", idle);
    await expect(binding).toHaveCSS("background-color", idle);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await counter.press("Enter");
    await expect(counter).toHaveText("Clicks: 2");
    await expect(binding).not.toHaveCSS("background-color", idle);
    expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
  });

  test("provides full-size touch controls from the example through the docs", async ({
    page,
    context,
  }) => {
    await context.grantPermissions(["clipboard-write"]);
    await page.goto("/");
    const demoCopy = page.locator(".home-demo .koppa-copy-button");
    await expect(demoCopy).toBeVisible();
    expect((await demoCopy.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await demoCopy.tap();
    await expect(demoCopy).toHaveText("Copied");
    await page.getByRole("button", { name: "Open navigation menu" }).tap();
    await page
      .getByRole("dialog")
      .getByRole("link", { name: "Get Started" })
      .tap();
    const topic = page.getByRole("link", { name: "Installation", exact: true });
    await expect(topic).toBeVisible();
    expect((await topic.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await topic.tap();
    const copy = page.locator(".docs-page .koppa-copy-button").first();
    await expect(copy).toBeVisible();
    expect((await copy.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await copy.tap();
    await expect(copy).toHaveText("Copied");
    const toggle = page.getByRole("button", { name: "Documentation topics" });
    await toggle.tap();
    await expect(page.getByLabel("Documentation navigation")).toBeVisible();
    await toggle.tap();
    await expect(page.getByLabel("Documentation navigation")).toBeHidden();
  });
});

test("keeps npm setup and startup separate through the installation handoff", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/");
  const setup = page.locator("install-command button");
  await expect(setup).toHaveAccessibleName("Project command: Copy");
  await expect(
    page.locator(".home-demo .koppa-copy-button"),
  ).toHaveAccessibleName("demo-counter.kpa Copy");
  await page.locator('.home-hero a[href="/learn"]').click();
  await expect(page.locator(".site-learn__start")).toContainText("22.12.0");
  for (const [label, command] of [
    ["Project command", "npm create koppajs my-app"],
    ["Startup commands", "cd my-app\nnpm install\nnpm run dev"],
  ]) {
    const button = page.getByRole("button", { name: `${label}: Copy` });
    await button.press("Enter");
    await expect(
      page.getByRole("button", { name: `${label}: Copied` }),
    ).toBeVisible();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
      command,
    );
  }
  await page.getByRole("link", { name: /Open installation/ }).click();
  const note = page.getByRole("note", { name: "Starter setup" });
  await expect(note).toContainText("22.12.0");
  await note.getByRole("link", { name: "npm setup" }).click();
  await expect(page.locator("#setup")).toBeFocused();
  await expect(note).toBeHidden();
  await page.goBack();
  await expect(note).toBeVisible();
  await page.locator(".site-continuation a").click();
  await expect(note).toBeHidden();
  const firstComponent = page.getByRole("note", { name: "Starter files" });
  await expect(firstComponent).toContainText("Router");
  await expect(firstComponent).toContainText("src/main.ts");
  await expect(page.locator(".starter-result")).toContainText(
    "src/counter-component.kpa",
  );
});

test("keeps failed copies within the command block on narrow screens", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", {
      value: {
        writeText: () =>
          Promise.reject(new DOMException("Denied", "NotAllowedError")),
      },
    });
    document.execCommand = () => false;
  });
  await page.goto("/learn");
  for (const selector of [".install-command", ".startup-commands"]) {
    const block = page.locator(selector);
    const copy = block.getByRole("button");
    const code = block.locator("code");
    const original = await code.textContent();
    await page.evaluate(() => document.fonts.ready);
    await copy.press("Enter");
    await expect(copy).toHaveText("Unavailable");
    await expect(copy).toBeFocused();
    const setup = await page.locator(".site-learn__start").boundingBox();
    const bounds = await block.boundingBox();
    expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(
      setup!.x + setup!.width,
    );
    await expect(copy).toBeInViewport({ ratio: 1 });
    expect(
      await block.evaluate((node) => node.scrollWidth <= node.clientWidth),
    ).toBe(true);
    expect(await code.textContent()).toBe(original);
    await expect(code).toHaveCSS("user-select", "all");
    await expect(copy).toHaveText("Copy");
  }
});

test("recovers after a denied clipboard write without a legacy API", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.addInitScript(() => {
    Object.defineProperty(document, "execCommand", { value: undefined });
    let attempts = 0;
    Object.defineProperty(navigator, "clipboard", {
      value: {
        async writeText() {
          if (++attempts === 1)
            throw new DOMException("Denied", "NotAllowedError");
        },
      },
    });
  });
  await page.goto("/");
  const copy = page.locator(".home-demo .koppa-copy-button");
  await copy.press("Enter");
  await expect(copy).toHaveText("Unavailable");
  await expect(copy).toBeFocused();
  await copy.press("Enter");
  await expect(copy).toHaveText("Copied");
  await expect(copy).toHaveText("Copy");
  expect(errors).toEqual([]);
});

test("copies exactly one alternative from the embedded installation guide", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.setViewportSize({ width: 320, height: 844 });
  await page.goto("/docs/getting-started/installation");
  const alternatives = page
    .locator(".docs-page .koppa-code-block")
    .filter({ hasText: /\b(?:npm create koppajs|npx create-koppajs) my-app/ });
  const lines = ["npm create koppajs my-app", "npx create-koppajs my-app"];
  await expect(alternatives.getByRole("button")).toHaveCount(2);
  await expect(alternatives.locator("code")).toHaveText(lines);
  for (const line of lines) {
    const copy = alternatives.filter({ hasText: line }).getByRole("button");
    await expect(copy).toHaveText("Copy");
    await copy.press("Enter");
    await expect(copy).toHaveText("Copied");
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
      line,
    );
  }
  await expect(
    page.locator(".docs-page .koppa-code-block").first().getByRole("button"),
  ).toHaveCount(1);
  await page.locator(".site-continuation a").click();
  await page.goBack();
  await expect(alternatives.getByRole("button")).toHaveCount(2);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    320,
  );
});
