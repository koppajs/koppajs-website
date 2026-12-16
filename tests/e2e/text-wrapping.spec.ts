import { expect, test, type Locator } from "@playwright/test";

async function splitWords(region: Locator) {
  return region.evaluate((element) => {
    const nodes = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
    const range = document.createRange();
    const broken: string[] = [];
    for (let node = nodes.nextNode(); node; node = nodes.nextNode()) {
      for (const match of node.textContent!.matchAll(/[\p{L}\p{N}_]+/gu)) {
        range.setStart(node, match.index);
        range.setEnd(node, match.index + match[0].length);
        // WebKit can include a zero-width caret on the preceding line.
        const lines = new Set(
          Array.from(range.getClientRects())
            .filter((rect) => rect.width > 0)
            .map((rect) => Math.round(rect.top)),
        );
        if (lines.size > 1) broken.push(match[0]);
      }
    }
    return broken;
  });
}

test("keeps arrow links on one line and illustrated questions on two", async ({
  page,
}) => {
  for (const [path, selector, lines] of [
    ["/", ".home-next .koppa-button", 1],
    ["/docs/architecture", ".docs-page__actions a", 1],
    ["/architecture", "main h1", 2],
    ["/ecosystem", "main h1", 2],
  ] as const) {
    await page.goto(path);
    const targets = page.locator(selector);
    await expect(targets.first()).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    for (const width of [320, 390, 800, 1366, 1440, 1920]) {
      await page.setViewportSize({ width, height: 900 });
      const counts = await targets.evaluateAll((elements) => {
        const range = document.createRange();
        return elements.map((el) => {
          range.selectNodeContents(el.firstChild!);
          return range.getClientRects().length;
        });
      });
      expect(counts, `${path} at ${width}px`).toEqual(
        path === "/docs/architecture" ? [1, 1] : [lines],
      );
    }
  }
});

test("preserves field names and legal terms across the sidebar transition", async ({
  page,
}) => {
  for (const path of ["/docs/core-concepts/props", "/impressum"]) {
    await page.goto(path);
    const table = page.locator(".koppa-table-wrap");
    await expect(table).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    for (const width of [320, 390, 800, 960, 961, 965, 966, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      if (path.startsWith("/docs/")) {
        await expect(page.locator(".docs-toggle")).toBeVisible({
          visible: width <= 960,
        });
      }
      expect(await splitWords(table), `${path} at ${width}px`).toEqual([]);
      expect(
        await table.evaluate((el) => el.scrollWidth - el.clientWidth),
      ).toBe(0);
    }
  }
});

test("reflows API signatures and code at argument and tag boundaries", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 844 });
  await page.goto("/docs/api");
  const table = page.locator("#core-api table");
  await expect(table.getByRole("columnheader")).toHaveText(["API", "Purpose"]);
  const row = table.locator("tbody tr").first();
  const signature = row.getByRole("cell").first();
  const purpose = row.getByRole("cell").last();
  await expect(signature).toHaveText("Core.take(componentSource, name)");
  await page.evaluate(() => document.fonts.ready);
  for (const width of [320, 390, 961, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    const top = (await signature.boundingBox())!.y;
    expect((await purpose.boundingBox())!.y > top).toBe(width !== 1440);
    expect(await splitWords(table)).toEqual([]);
  }
  for (const [path, section, source] of [
    [
      "/docs/api",
      "#tree-readiness",
      "whenComponentTreeReady(routeRoot, navigationSignal)",
    ],
    [
      "/docs/routing",
      "#router-bootstrap",
      'querySelector<HTMLElement>("#app-outlet")',
    ],
    [
      "/docs/core-concepts/templates",
      "#refs",
      'onClick="focusSearch">Focus</button>',
    ],
  ]) {
    await page.goto(path);
    const code = page.locator(`${section} pre`);
    await expect(code).toContainText(source);
    await page.evaluate(() => document.fonts.ready);
    for (const width of [320, 375, 412]) {
      await page.setViewportSize({ width, height: 844 });
      expect(await splitWords(code), `${path} at ${width}px`).toEqual([]);
      expect(await code.evaluate((el) => el.scrollWidth - el.clientWidth)).toBe(
        0,
      );
    }
  }
});

test("keeps copy feedback intact beside a long example title", async ({
  page,
}) => {
  await page.addInitScript(() => {
    let attempts = 0;
    Object.defineProperty(navigator, "clipboard", {
      value: {
        async writeText() {
          if (++attempts === 1)
            throw new DOMException("Denied", "NotAllowedError");
        },
      },
    });
    document.execCommand = () => false;
  });
  await page.setViewportSize({ width: 320, height: 844 });
  await page.goto("/docs/architecture");
  const header = page.locator("#contracts .koppa-code-block__header");
  const button = header.getByRole("button");
  await expect(button).toHaveText("Copy");
  await page.evaluate(() => document.fonts.ready);
  const height = (await header.boundingBox())!.height;
  for (const label of ["Copy", "Unavailable", "Copied"]) {
    if (label !== "Copy") await button.press("Enter");
    await expect(button).toHaveText(label);
    expect(await splitWords(header)).toEqual([]);
    expect((await header.boundingBox())!.height).toBeCloseTo(height, 2);
    expect(await header.evaluate((el) => el.scrollWidth - el.clientWidth)).toBe(
      0,
    );
  }
});
