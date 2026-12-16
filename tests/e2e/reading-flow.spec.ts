import { expect, test } from "@playwright/test";

for (const width of [390, 768, 1440]) {
  test(`shows the click path and starter choices at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 960 });
    await page.goto("/");
    const flow = page.getByRole("list", {
      name: "How a click updates the counter",
    });
    await expect(flow.locator("samp")).toHaveText([
      "increment()",
      "this.count++",
      "{{ count }}",
    ]);
    await page.evaluate(() => document.fonts.ready);
    await expect(flow).toBeInViewport({ ratio: 1 });
    const button = page.getByRole("button", { name: "Clicks: 0" });
    await button.click();
    await expect(page.locator(".source-handler")).not.toHaveCSS(
      "background-color",
      "rgba(0, 0, 0, 0)",
    );
    await expect(page.locator(".source-handler")).toContainText(
      'onClick="increment"',
    );
    await page.locator('.home-hero__actions a[href="/learn"]').click();
    const choices = page.getByRole("list", { name: /Starter template/ });
    await expect(choices.getByRole("listitem")).toHaveText([
      "Minimal One view Press Enter",
      "Router Multiple views Type router",
    ]);
    const create = page.locator("#copy-project");
    const start = page.locator("#copy-startup");
    await expect(start).toBeInViewport({ ratio: 1 });
    const bounds = (await choices.boundingBox())!;
    expect((await create.boundingBox())!.y).toBeLessThan(bounds.y);
    expect((await start.boundingBox())!.y).toBeGreaterThan(
      bounds.y + bounds.height,
    );
  });
}

test("keeps the active topic in view on direct load, disclosure, resize and history", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/docs/migration");
  const toggle = page.getByRole("button", { name: "Documentation topics" });
  const nav = page.getByLabel("Documentation navigation");
  const selected = nav.locator('[aria-current="page"]');
  await expect(toggle).toHaveAccessibleDescription("Migration");
  await page.setViewportSize({ width: 1152, height: 768 });
  await expect(selected).toBeInViewport({ ratio: 1, timeout: 2000 });
  await page.setViewportSize({ width: 1050, height: 600 });
  await expect(selected).toBeInViewport({ ratio: 1 });
  await page.setViewportSize({ width: 390, height: 844 });
  await toggle.press("Enter");
  await expect(selected).toBeInViewport({ ratio: 1 });
  await expect(page.getByRole("heading", { level: 1 })).toBeInViewport({
    ratio: 1,
  });
  await selected.press("Escape");
  await expect(toggle).toBeFocused();
  await expect(nav).toBeHidden();
  await toggle.click();
  await nav.getByRole("link", { name: "API", exact: true }).click();
  await expect(toggle).toHaveAccessibleDescription("API");
  await expect(nav).toBeHidden();
  await page.goBack();
  await expect(toggle).toHaveAccessibleDescription("Migration");
  expect(await page.evaluate(() => scrollY)).toBe(0);
});

test("aligns code headers and highlights the original Manual Setup files", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-write", "clipboard-read"]);
  await page.goto("/docs/getting-started/manual-setup");
  const examples = page.locator("#entry-html .koppa-code-block");
  const headers = examples.locator(".koppa-code-block__header");
  await expect(headers).toHaveCount(3);
  await page.evaluate(() => document.fonts.ready);
  for (const width of [1440, 961, 390, 320]) {
    await page.setViewportSize({ width, height: 900 });
    const heights = await headers.evaluateAll((items) =>
      items.map((item) => item.getBoundingClientRect().height),
    );
    expect(
      new Set(heights).size,
      `header heights at ${width}px: ${heights}`,
    ).toBe(1);
    expect(
      await headers.locator(".koppa-code-block__label").allInnerTexts(),
    ).toEqual(["index.html", "main.ts", "src/app-view.kpa"]);
  }
  for (const block of await examples.all()) {
    const colors = await block
      .locator("code span")
      .evaluateAll((spans) =>
        spans.map((span) => getComputedStyle(span).color),
      );
    expect(new Set(colors).size).toBeGreaterThanOrEqual(2);
  }
  await examples.nth(1).getByRole("button").click();
  await expect(examples.nth(1).getByRole("button")).toHaveText("Copied");
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
    'import { Core } from "@koppajs/koppajs-core";\n\nimport appView from "./app-view.kpa";\n\nCore.take(appView, "app-view");\nCore();',
  );
});

test("wraps long component examples without adding line breaks to clipboard text", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-write", "clipboard-read"]);
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto("/docs/getting-started/first-component");
  const block = page.locator("main .koppa-code-block").first();
  await expect(block).toBeVisible();
  const code = await block.locator("code").textContent();
  expect(code).toContain('onClick="increment"');
  expect(
    await block
      .locator("pre")
      .evaluate((el) => el.scrollWidth <= el.clientWidth),
  ).toBe(true);
  await block.getByRole("button", { name: "Copy" }).click();
  await expect(block.getByRole("button", { name: "Copied" })).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(code);
});

test("keeps multi-column guide tables readable without a horizontal pan", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/docs/overview");
  const table = page.getByRole("table");
  await expect(table.getByRole("columnheader")).toHaveText([
    "Package",
    "Role",
    "Why it exists",
    "Owns",
  ]);
  const core = table
    .getByRole("row")
    .filter({ hasText: "Registers components" });
  await expect(core.getByRole("cell")).toHaveCount(4);
  const first = core.getByRole("cell").first();
  const last = core.getByRole("cell").last();
  await expect(last).toContainText("Component registration");
  for (const width of [390, 320, 607, 654, 655, 768, 1440, 390]) {
    await page.setViewportSize({ width, height: 844 });
    const viewport = page.locator("#system-map .koppa-table-wrap");
    expect(
      await viewport.evaluate((el) => el.scrollWidth - el.clientWidth),
    ).toBe(0);
    const top = (await first.boundingBox())!.y;
    if (width <= 654) {
      expect((await last.boundingBox())!.y).toBeGreaterThan(top);
      expect(
        await last.evaluate((el) => getComputedStyle(el, "::before").content),
      ).toContain("Owns");
    } else {
      expect((await last.boundingBox())!.y).toBeCloseTo(top, 0);
    }
  }
  await page.goto("/docs/api");
  await expect(page.getByRole("table")).toHaveCount(4);
  expect(
    await page
      .locator(".koppa-table-wrap")
      .evaluateAll((wrappers) =>
        wrappers.every((el) => el.scrollWidth <= el.clientWidth),
      ),
  ).toBe(true);
});

test("shows the commands in both create-koppajs starters throughout the installation handoff", async ({
  page,
}) => {
  await page.goto("/docs/getting-started/installation");
  const lead = page.locator(".docs-page__lead");
  const commands = page.locator("#scripts tbody tr");
  for (const visit of ["direct", "history"]) {
    if (visit === "history") await page.goBack();
    await expect(lead).toContainText("Neither starter includes tests");
    await expect(
      page.locator("#requirements tr").filter({ hasText: "Node.js" }),
    ).toContainText(">=22.12.0");
    await expect(commands.locator("td:first-child")).toHaveText([
      "dev",
      "build",
      "typecheck",
      "serve",
    ]);
    await expect(commands.locator("td:nth-child(2)")).toHaveText([
      "vite --host",
      "tsc --noEmit && vite build",
      "tsc --noEmit",
      "vite preview",
    ]);
    await page.locator(".site-continuation a").click();
    await expect(page.locator("main h1")).toContainText("Your first component");
    await expect(lead).not.toContainText("Neither starter includes tests");
  }
});

test("opens topics midway through a guide without losing the reading position", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/docs/api");
  const toggle = page.getByRole("button", { name: "Documentation topics" });
  const nav = page.getByLabel("Documentation navigation");
  const active = nav.getByRole("link", { name: "API", exact: true });
  const section = page.locator("#template-api");
  await section.evaluate((el) => el.scrollIntoView());
  const position = (await section.boundingBox())!.y;
  await expect(toggle).toBeInViewport({ ratio: 1 });
  expect(position).toBeGreaterThanOrEqual(
    (await toggle.boundingBox())!.y + (await toggle.boundingBox())!.height,
  );
  await toggle.press("Enter");
  await expect(active).toBeInViewport({ ratio: 1 });
  await expect(active).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(toggle).toBeFocused();
  await expect(nav).toBeHidden();
  expect((await section.boundingBox())!.y).toBeCloseTo(position, 0);
  await toggle.click();
  await page.mouse.click(100, 580);
  await expect(nav).toBeHidden();
  await toggle.click();
  // WebKit can move focus to the outlet before dispatching the topic click.
  await page.locator("#app-outlet").focus();
  await expect(nav).toBeVisible();
  await nav.getByRole("link", { name: "Migration" }).click();
  await expect(toggle).toHaveAccessibleDescription("Migration");
  await expect(nav).toBeHidden();
  await page.goBack();
  await expect(toggle).toHaveAccessibleDescription("API");
  await expect
    .poll(async () => (await section.boundingBox())!.y)
    .toBeCloseTo(position, 0);
});
