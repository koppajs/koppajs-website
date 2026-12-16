import { expect, test, type Page } from "@playwright/test";

const outletSelector = "#app-outlet";
const pendingSelector = `${outletSelector} > [data-koppajs-route-pending]`;

// Pause the real Core lifecycle deterministically, without replacing an import
// or relying on wall-clock delays. Only the dev-server test loads the hook.
async function gateComponents(page: Page, tags: string[]) {
  await page.addInitScript((tags) => {
    const connections = new Map<string, (() => void)[]>();
    const released = new WeakSet<HTMLElement>();
    window.routePresentationTest = {
      commits: [],
      gated: tags,
      hold(element) {
        if (released.has(element)) return Promise.resolve();
        const path = location.pathname;
        const callbacks = connections.get(path) ?? [];
        element.dataset.testMountHeld = "";
        return new Promise<void>((resolve) => {
          callbacks.push(() => {
            released.add(element);
            delete element.dataset.testMountHeld;
            resolve();
          });
          connections.set(path, callbacks);
        });
      },
      release(path) {
        const callbacks = connections.get(path) ?? [];
        connections.delete(path);
        for (const connect of callbacks) connect();
      },
    };
    window.addEventListener("koppajs-route-change", (event) => {
      const outlet = document.querySelector("#app-outlet");
      window.routePresentationTest!.commits.push({
        path: (event as CustomEvent<{ path: string }>).detail.path,
        heading: outlet?.querySelector("h1")?.textContent?.trim() ?? null,
        busy: outlet?.getAttribute("aria-busy") ?? null,
        pending:
          outlet?.querySelectorAll(":scope > [data-koppajs-route-pending]")
            .length ?? 0,
      });
    });
  }, tags);
  if (tags.length) {
    await page.route(/\/src\/main\.ts(?:\?.*)?$/, async (route) => {
      const response = await route.fetch();
      await route.fulfill({
        response,
        body: `import "/tests/fixtures/presentation-gate.ts";\n${await response.text()}`,
      });
    });
  }
}

const commits = (page: Page) =>
  page.evaluate(() => window.routePresentationTest!.commits);
const release = (page: Page, path: string) =>
  page.evaluate((path) => window.routePresentationTest!.release(path), path);

async function navigateThroughRouter(page: Page, path: string) {
  await page.evaluate((path) => {
    const link = document.createElement("a");
    link.href = path;
    link.dataset.route = path;
    document.body.append(link);
    link.click();
    link.remove();
  }, path);
  await expect(page).toHaveURL(path);
}

async function expectStaged(page: Page) {
  const pending = page.locator(pendingSelector);
  await expect(page.locator(outletSelector)).toHaveAttribute(
    "aria-busy",
    "true",
  );
  await expect(pending).toHaveCount(1);
  await expect(pending).toHaveAttribute("inert", "");
  await expect(pending).toHaveAttribute("aria-hidden", "true");
  await expect(pending).toBeHidden();
  await expect(
    page.locator(
      `${pendingSelector}[data-test-mount-held], ${pendingSelector} [data-test-mount-held]`,
    ),
  ).toHaveCount(1);
}

async function expectCommitted(page: Page, path: string, heading: string) {
  const outlet = page.locator(outletSelector);
  await expect(page.locator(pendingSelector)).toHaveCount(0);
  await expect(page.getByRole("main")).toHaveCount(1);
  await expect(outlet.locator("h1")).toHaveText(heading);
  await expect(outlet.locator("h1")).toBeVisible();
  await expect(outlet.locator(":scope > *")).toHaveCount(1);
  await expect(outlet).not.toHaveAttribute("aria-busy", "true");
  await expect
    .poll(async () => (await commits(page)).at(-1))
    .toEqual({
      path,
      heading,
      busy: null,
      pending: 0,
    });
}

const destinations = [
  ["/architecture", "How a click updates the DOM."],
  ["/ecosystem", "Which packages do you need?"],
  ["/learn", "Build your first KoppaJS app."],
  ["/docs/overview", "Understand how KoppaJS works before you wire an app."],
  [
    "/docs/getting-started/installation",
    "Install the supported baseline without hidden setup.",
  ],
  [
    "/docs/getting-started/first-component",
    "Your first component should explain the runtime, not conceal it.",
  ],
  ["/missing-route", "Page not found."],
] as const;

for (const width of [390, 1440]) {
  test(`keeps the previous page visible until the next page commits at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 960 });
    await gateComponents(page, [
      "site-content-page",
      "learn-page",
      "documentation-page",
      "not-found-page",
    ]);
    await page.goto("/");
    await expectCommitted(page, "/", "Reactive UI. Native DOM.");
    await page.evaluate(() => document.fonts.ready);

    const footer = page.locator("site-footer");
    const footerTop = () =>
      footer.evaluate(
        (element) => element.getBoundingClientRect().top + scrollY,
      );
    for (const [path, heading] of destinations) {
      const previousHeading = await page
        .getByRole("heading", { level: 1 })
        .textContent();
      const previousFooterTop = await footerTop();
      const previousTitle = await page.title();
      const previousCommits = await commits(page);
      await navigateThroughRouter(page, path);
      await expectStaged(page);
      await expect(page.getByRole("main")).toHaveCount(1);
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(
        previousHeading!,
      );
      expect(await footerTop()).toBe(previousFooterTop);
      expect(await page.title()).toBe(previousTitle);
      expect(await commits(page)).toEqual(previousCommits);
      await release(page, path);
      await expectCommitted(page, path, heading);
      expect(await commits(page)).toHaveLength(previousCommits.length + 1);
    }

    const [componentPath, componentHeading] = destinations[5];
    await page.goBack();
    await expect(page).toHaveURL(componentPath);
    await expectStaged(page);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Page not found.",
    );
    await release(page, componentPath);
    await expectCommitted(page, componentPath, componentHeading);
    await page.goForward();
    await expect(page).toHaveURL("/missing-route");
    await expectStaged(page);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      componentHeading,
    );
    await release(page, "/missing-route");
    await expectCommitted(page, "/missing-route", "Page not found.");
  });
}

test("discards superseded preparations without remounting the visible page", async ({
  page,
}) => {
  await gateComponents(page, ["site-content-page"]);
  await page.goto("/");
  const originalCounter = page.getByRole("button", { name: "Clicks: 0" });
  await originalCounter.click();
  const counter = page.getByRole("button", { name: "Clicks: 1" });
  const originalNode = await counter.elementHandle();
  const navigation = page.getByLabel("Primary navigation");
  await navigation
    .getByRole("link", { name: "Architecture", exact: true })
    .click();
  await expectStaged(page);
  const superseded = await page.locator(pendingSelector).elementHandle();
  await navigation.getByRole("link", { name: "Support", exact: true }).click();
  await expectStaged(page);
  expect(await superseded!.evaluate((element) => element.isConnected)).toBe(
    false,
  );
  expect(
    await counter.evaluate(
      (element, original) => element === original,
      originalNode,
    ),
  ).toBe(true);
  await release(page, "/architecture");
  expect((await commits(page)).map(({ path }) => path)).toEqual(["/"]);
  await release(page, "/support");
  await expectCommitted(page, "/support", "Get help or contribute.");
  await expect(page.locator("[data-route-error]")).toHaveCount(0);
  expect((await commits(page)).map(({ path }) => path)).toEqual([
    "/",
    "/support",
  ]);
});

test("retains content and announces a reload action when a page never becomes ready", async ({
  page,
}) => {
  await gateComponents(page, ["site-content-page"]);
  const errors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  await page.clock.install();
  await page.goto("/");
  await expectCommitted(page, "/", "Reactive UI. Native DOM.");
  await page
    .getByLabel("Primary navigation")
    .getByRole("link", { name: "Architecture", exact: true })
    .click();
  await expectStaged(page);
  await page.clock.fastForward(15_001);
  await expect(page.getByRole("alert")).toHaveText(
    "The page could not be loaded. Please reload to try again.",
  );
  await expect(page.getByRole("alert")).toBeInViewport();
  await expect(page.locator(".home-hero__title")).toBeVisible();
  await expect(page.locator(outletSelector)).not.toHaveAttribute(
    "aria-busy",
    "true",
  );
  await expect(page.locator(pendingSelector)).toHaveCount(0);
  expect((await commits(page)).map(({ path }) => path)).toEqual(["/"]);
  expect(
    errors.filter((error) => error.startsWith("Route presentation failed")),
  ).toHaveLength(1);
  expect(errors).toContainEqual(
    expect.stringContaining("Route presentation failed for /architecture."),
  );
  await release(page, "/architecture");
  await navigateThroughRouter(page, "/support");
  await expectStaged(page);
  await release(page, "/support");
  await expectCommitted(page, "/support", "Get help or contribute.");
  await expect(page.getByRole("alert")).toHaveCount(0);
});

test("waits for a nested native Website component before exposing the new page", async ({
  page,
}) => {
  // Architecture already mounts two counters. Hold only the incoming home demo.
  await gateComponents(page, ["home-page demo-counter"]);
  await page.goto("/architecture");
  await expectCommitted(page, "/architecture", "How a click updates the DOM.");
  await expect(page.locator(".instance-map demo-counter button")).toHaveCount(
    2,
  );
  await page
    .getByRole("banner")
    .getByRole("link", { name: "KoppaJS home" })
    .click();
  await expectStaged(page);
  await expect(page.locator(`${pendingSelector} h1`)).toHaveText(
    "Reactive UI. Native DOM.",
  );
  await expect(
    page.locator(`${pendingSelector} demo-counter button`),
  ).toHaveCount(0);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "How a click updates the DOM.",
  );
  expect((await commits(page)).map(({ path }) => path)).toEqual([
    "/architecture",
  ]);
  await release(page, "/");
  await expectCommitted(page, "/", "Reactive UI. Native DOM.");
  await expect(page.getByRole("button", { name: "Clicks: 0" })).toBeVisible();
});

for (const width of [390, 1440]) {
  test(`commits after the cold native Website import and reuses the loaded module at ${width}px`, async ({
    page,
  }, testInfo) => {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 960 });
    await gateComponents(page, []);
    let releaseImport!: () => void;
    const released = new Promise<void>((resolve) => {
      releaseImport = resolve;
    });
    const moduleRequests: string[] = [];
    await page.route(
      /\/counter-source(?:-[\w-]+\.js|\.ts)(?:\?.*)?$/,
      async (route) => {
        moduleRequests.push(new URL(route.request().url()).pathname);
        await released;
        await route.continue();
      },
    );

    const architectureHeading = "How a click updates the DOM.";
    const homeHeading = "Reactive UI. Native DOM.";
    try {
      await page.goto("/architecture");
      await expectCommitted(page, "/architecture", architectureHeading);
      expect(moduleRequests).toEqual([]);
      await page
        .getByRole("banner")
        .getByRole("link", { name: "KoppaJS home" })
        .click();
      await expect(page).toHaveURL("/");
      await expect.poll(() => moduleRequests).toHaveLength(1);
      await expect(page.locator(outletSelector)).toHaveAttribute(
        "aria-busy",
        "true",
      );
      await expect(page.locator(pendingSelector)).toBeHidden();
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(
        architectureHeading,
      );
      expect((await commits(page)).map(({ path }) => path)).toEqual([
        "/architecture",
      ]);
      await page.screenshot({
        path: testInfo.outputPath("cold-import-pending.png"),
        animations: "disabled",
      });
      releaseImport();
      await expectCommitted(page, "/", homeHeading);
      await expect(page.locator(".home-demo code")).toContainText(
        "this.count++",
      );
      await page.screenshot({
        path: testInfo.outputPath("cold-import-committed.png"),
        animations: "disabled",
      });
      await page.getByRole("button", { name: "Clicks: 0" }).click();
      await expect(
        page.getByRole("button", { name: "Clicks: 1" }),
      ).toBeVisible();

      await navigateThroughRouter(page, "/architecture");
      await expectCommitted(page, "/architecture", architectureHeading);
      await page
        .getByRole("banner")
        .getByRole("link", { name: "KoppaJS home" })
        .click();
      await expectCommitted(page, "/", homeHeading);
      await expect(
        page.getByRole("button", { name: "Clicks: 0" }),
      ).toBeVisible();
      expect(moduleRequests).toHaveLength(1);
      console.log(
        `[${width}px] 1 cold module request, 0 warm requests: ${moduleRequests[0]}`,
      );
    } finally {
      releaseImport();
    }
  });
}

test("keeps the footer out of the first paint until the initial route commits", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await gateComponents(page, ["home-page"]);
  await page.goto("/");
  await expectStaged(page);
  const footer = page.locator("site-footer");
  await expect(footer).toBeHidden();
  await expect(page.getByRole("status")).toHaveText("Loading page…");
  await release(page, "/");
  await expectCommitted(page, "/", "Reactive UI. Native DOM.");
  await expect(page.getByText("Loading page…")).toBeHidden();
  await expect(footer).toBeVisible();
  await expect(footer).not.toBeInViewport();
});

test("lets a narrow-screen reader dismiss a route failure without losing position", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await gateComponents(page, ["site-content-page"]);
  await page.clock.install();
  await page.goto("/");
  await expectCommitted(page, "/", "Reactive UI. Native DOM.");
  await page.locator(".home-story").evaluate((el) => el.scrollIntoView());
  const position = await page.evaluate(() => scrollY);
  expect(position).toBeGreaterThan(0);
  await navigateThroughRouter(page, "/architecture");
  await expectStaged(page);
  await page.clock.fastForward(15_001);
  const dismiss = page.getByRole("button", { name: "Dismiss" });
  await expect(page.getByRole("alert")).toBeInViewport({ ratio: 1 });
  await expect(dismiss).toBeInViewport({ ratio: 1 });
  await dismiss.press("Enter");
  await expect(page.getByRole("alert")).toHaveCount(0);
  await expect(page.locator(outletSelector)).toBeFocused();
  expect(await page.evaluate(() => scrollY)).toBe(position);
  await release(page, "/architecture");
});

test("recovers from a first-load timeout instead of dismissing into a permanent loading state", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await gateComponents(page, ["home-page"]);
  await page.clock.install();
  await page.goto("/");
  await expectStaged(page);
  await page.clock.fastForward(15_001);
  await expect(page.getByRole("alert")).toBeInViewport({ ratio: 1 });
  await expect(page.locator(".site-loading")).toBeHidden();
  const reload = page.getByRole("button", { name: "Reload" });
  await expect(reload).toBeInViewport({ ratio: 1 });
  await expect(page.getByRole("button", { name: "Dismiss" })).toHaveCount(0);
  await expect(page.locator("site-footer")).toBeHidden();

  await release(page, "/");
  await Promise.all([page.waitForEvent("load"), reload.press("Enter")]);
  await expectStaged(page);
  await release(page, "/");
  await expectCommitted(page, "/", "Reactive UI. Native DOM.");
  await expect(page.getByRole("alert")).toHaveCount(0);
  await expect(page.locator(".site-loading")).toBeHidden();
  await expect(page.locator("site-footer")).toBeVisible();
});
