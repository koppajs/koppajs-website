import { expect, test } from "@playwright/test";

test.describe("preview routes", () => {
  test("loads a deep website route through vite preview", async ({ page }) => {
    await page.goto("/architecture");

    await expect(
      page.getByRole("heading", {
        name: "How a click updates the DOM.",
      }),
    ).toBeVisible();
  });

  test("keeps embedded docs deep links working in preview", async ({
    page,
  }) => {
    await page.goto("/docs/core-concepts/lifecycle");

    await expect(
      page.getByRole("heading", {
        name: "Lifecycle hooks are useful because their order is predictable.",
      }),
    ).toBeVisible();
  });
});

test("keeps the compiled example and its source together in the production build", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.locator(".home-demo code")).toContainText("this.count++");
  const counter = page.locator("demo-counter button");
  await counter.click();
  await expect(counter).toHaveText(/Clicks:\s*1/);
  await page.getByRole("link", { name: "Read the Docs" }).click();
  await page
    .locator(".docs-page__body")
    .getByRole("link", { name: "Installation and setup" })
    .click();
  await expect(page).toHaveURL(/\/docs\/getting-started\/installation$/);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    "https://koppajs.org/docs/getting-started/installation",
  );
});
