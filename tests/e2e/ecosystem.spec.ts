import { expect, test, type Locator } from "@playwright/test";

test("describes package choices in the Learn index", async ({ page }) => {
  await page.goto("/learn");
  const topic = page.locator(
    '.site-learn__nav-group:has(a[href="/docs/packages"])',
  );
  await expect(topic).toContainText("framework packages for your application");
  await expect(topic).toContainText("developer tools");
  await expect(topic).not.toContainText(/documentation/i);
  const summary = await topic.locator("p").innerText();
  await topic.getByRole("link").click();
  await expect(page).toHaveURL("/docs/packages");
  await expect(page.locator('meta[name="description"]')).toHaveAttribute(
    "content",
    summary,
  );
  await expect(page.locator("#official-packages")).toBeVisible();
  await expect(page.locator(".docs-page__lead")).toContainText(
    /Router.*UI5 adapter/,
  );
});

const framework = [
  "koppajs-core",
  "koppajs-vite-plugin",
  "koppajs-router",
  "koppajs-ui5",
];
const tools = [
  "create-koppajs",
  "koppajs-kpa-check",
  "koppajs-vscode-extension",
  "koppajs-language-core",
  "koppajs-language-server",
];
const resources = ["koppajs-website", "koppajs-documentation"];

async function expectRepositories(container: Locator, names: string[]) {
  const links = container.locator('a[href^="https://github.com/koppajs/"]');
  await expect(links).toHaveCount(names.length);
  expect(
    await links.evaluateAll((items) =>
      items.map((item) => item.getAttribute("href")),
    ),
  ).toEqual(names.map((name) => `https://github.com/koppajs/${name}`));
}

for (const width of [390, 1440]) {
  test(`separates all public projects by role at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    await page
      .getByRole("link", { name: "Explore packages and tools" })
      .click();
    await expect(page).toHaveURL("/ecosystem");
    const groups = page.locator("main .site-page__section");
    await expect(
      groups.locator(".site-page__section-header .koppa-eyebrow"),
    ).toHaveText([
      "Framework Packages",
      "Developer Tools",
      "Supporting Projects",
    ]);
    await expectRepositories(groups.nth(0), framework);
    await expectRepositories(groups.nth(1), tools);
    await expectRepositories(groups.nth(2), resources);
    const footer = page.getByRole("contentinfo");
    await expectRepositories(footer, framework);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(width);
    await footer.getByRole("link", { name: "Packages", exact: true }).click();
    await expect(page).toHaveURL("/docs/packages");
    await expect(page.locator("#official-packages")).toBeVisible();
    await expectRepositories(page.locator("#official-packages"), framework);
    await expectRepositories(page.locator("#selection"), tools);
    await expectRepositories(page.locator("#supporting-projects"), resources);
  });
}
