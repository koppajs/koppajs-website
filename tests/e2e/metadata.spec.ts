import { expect, test, type Page } from "@playwright/test";

const expectMetadata = async (
  page: Page,
  title: string,
  path: string | null,
) => {
  await expect(page).toHaveTitle(title);
  const description = await page
    .locator('meta[name="description"]')
    .getAttribute("content");
  expect(description).toBeTruthy();
  for (const [field, content] of Object.entries({ title, description })) {
    await expect(page.locator(`meta[property="og:${field}"]`)).toHaveAttribute(
      "content",
      content!,
    );
    await expect(page.locator(`meta[name="twitter:${field}"]`)).toHaveAttribute(
      "content",
      content!,
    );
  }

  const canonical = page.locator('link[rel="canonical"]');
  const url = page.locator('meta[property="og:url"]');
  const robots = page.locator('meta[name="robots"]');
  if (path === null) {
    await expect(canonical).toHaveCount(0);
    await expect(url).toHaveCount(0);
    await expect(robots).toHaveAttribute("content", "noindex");
    return;
  }

  await expect(robots).toHaveCount(0);
  await expect(canonical).toHaveAttribute("href", `https://koppajs.org${path}`);
  await expect(url).toHaveAttribute("content", `https://koppajs.org${path}`);
};

test("provides a static fallback without a global canonical", async ({
  page,
}) => {
  const response = await page.goto("/");
  const html = await response!.text();
  const title = "KoppaJS · JavaScript framework for custom elements";
  expect(html).toContain(`<title>${title}</title>`);
  expect(html).not.toContain('rel="canonical"');
  await expectMetadata(page, title, "/");
  const description = await page
    .locator('meta[name="description"]')
    .getAttribute("content");
  expect(html).toContain(`content="${description}"`);
  await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute(
    "content",
    "#070b12",
  );
  await expect(page.locator("html")).toHaveCSS("color-scheme", "dark");
  await expect(page.locator("html")).toHaveCSS(
    "background-color",
    "rgb(7, 11, 18)",
  );
});

test("normalizes content deep links and follows documentation redirects", async ({
  page,
}) => {
  await page.goto("/architecture/?campaign=test#details");
  await expect(page.locator("site-content-page h1")).toHaveText(/\S/);
  await expectMetadata(
    page,
    "KoppaJS · How components update the DOM",
    "/architecture",
  );
  await page.locator(".site-header__docs").click();
  await expectMetadata(
    page,
    "KoppaJS Documentation · Overview",
    "/docs/overview",
  );
  await page.goBack();
  await expectMetadata(
    page,
    "KoppaJS · How components update the DOM",
    "/architecture",
  );
});

for (const path of ["/missing-route", "/docs/unknown"]) {
  test(`uses website fallback metadata for ${path} and restores indexing`, async ({
    page,
  }) => {
    await page.goto(path);
    await expectMetadata(page, "KoppaJS · Page not found", null);
    await expect(page.locator('meta[name="description"]')).toHaveAttribute(
      "content",
      "This KoppaJS page could not be found. Go to the homepage or browse the guides and API reference.",
    );
    await page.getByRole("link", { name: "Open docs", exact: true }).click();
    await expectMetadata(
      page,
      "KoppaJS Documentation · Overview",
      "/docs/overview",
    );
    await page.goBack();
    await expectMetadata(page, "KoppaJS · Page not found", null);
  });
}

test("replaces the shared initial HTML with route-specific sharing metadata", async ({
  page,
}) => {
  const response = await page.goto("/learn");
  const html = await response!.text();
  expect(html).toContain(
    "<title>KoppaJS · JavaScript framework for custom elements</title>",
  );
  await expectMetadata(
    page,
    "KoppaJS · Start a Vite project with npm",
    "/learn",
  );
  await expect(page.locator('meta[name="description"]')).toHaveAttribute(
    "content",
    /Minimal or Router/,
  );
  for (const [path, title] of [
    ["/ecosystem", "Core, routing and developer tools"],
    ["/about", "Why use KoppaJS?"],
    ["/support", "Guides, bug reports and contributions"],
  ]) {
    await page.locator(`.site-nav a[href="${path}"]`).click();
    await expectMetadata(page, `KoppaJS · ${title}`, path);
  }
});
