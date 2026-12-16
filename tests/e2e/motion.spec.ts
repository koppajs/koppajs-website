import { expect, test } from "@playwright/test";

test("keeps setup and the live example in place through copy feedback", async ({
  page,
}) => {
  await page.addInitScript(() => {
    let writes = 0;
    Object.defineProperty(navigator, "clipboard", {
      value: {
        async writeText() {
          if (++writes === 2)
            throw new DOMException("Denied", "NotAllowedError");
        },
      },
    });
    document.execCommand = () => false;
  });
  await page.goto("/");
  const copy = page.locator("#copy-project");
  await expect(copy).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  const layout = () =>
    page
      .locator(".home-hero__footnote, .home-demo")
      .evaluateAll((nodes) =>
        nodes.map((node) => node.getBoundingClientRect().toJSON()),
      );
  const initial = await layout();
  for (const label of ["Copied", "Unavailable", "Copy"]) {
    if (label !== "Copy") await copy.press("Enter");
    await expect(copy).toHaveText(label);
    await expect(copy).toBeFocused();
    if (label !== "Copy") {
      const feedback = copy.locator("span");
      await expect(feedback).toBeInViewport({ ratio: 1 });
      const actions = page.locator(".home-hero__actions");
      const { y, height } = (await actions.boundingBox())!;
      expect((await feedback.boundingBox())!.y).toBeGreaterThanOrEqual(
        y + height,
      );
    }
    expect(await layout()).toEqual(initial);
  }
});

test("signals every update even during an existing counter trace", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const counter = page.getByRole("button", { name: /Clicks:/ });
  const preview = page.locator(".home-demo__stage");
  const binding = page.locator(".source-binding");
  const sample = await page.locator(".home-demo code").textContent();
  await counter.click();
  await expect(counter).toHaveText("Clicks: 1");
  await expect(binding).not.toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
  // Finish only the outgoing pulse, not the sustained source highlight.
  const firstPulse = await preview.evaluate((stage) => {
    const pulses = stage
      .getAnimations({ subtree: true })
      .filter((a) => a instanceof CSSAnimation);
    for (const pulse of pulses) pulse.finish();
    return pulses.length;
  });
  const flow = page.locator(".home-demo__flow");
  const runningSteps = (finish: boolean) =>
    flow.evaluate((list, finish) => {
      const steps = list
        .getAnimations({ subtree: true })
        .filter(
          (effect) =>
            effect instanceof CSSAnimation &&
            effect.animationName === "signal-step" &&
            effect.playState === "running",
        );
      if (finish) for (const step of steps) step.finish();
      return steps.length;
    }, finish);
  expect(await runningSteps(true)).toBe(3);
  expect(firstPulse).toBe(1);
  await counter.press("Enter");
  await expect(counter).toHaveText("Clicks: 2");
  expect(await runningSteps(false)).toBe(3);
  expect(
    await preview.evaluate((stage) =>
      stage
        .getAnimations({ subtree: true })
        .some((a) => a instanceof CSSAnimation && a.playState === "running"),
    ),
  ).toBe(true);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(binding).not.toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
  expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
  await expect(binding).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
  expect(await page.locator(".home-demo code").textContent()).toBe(sample);
});

test("keeps the installation handoff touch-sized", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/docs/getting-started/installation");
  const setup = page.getByRole("link", { name: "npm setup" });
  await expect(setup).toBeVisible();
  expect((await setup.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await setup.click();
  await expect(page.locator("#setup")).toBeFocused();
});

test("returns the stack to rest and respects live motion changes", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const art = page.locator(".home-hero__art");
  const top = art.locator(".home-hero__top");
  await expect(top).toBeVisible();
  await art.evaluate(async (node) => {
    await Promise.all(
      [...node.querySelectorAll("img")].map((image) => image.decode()),
    );
    await Promise.all(
      node
        .getAnimations({ subtree: true })
        .map((animation) => animation.finished),
    );
  });
  const resting = (await top.boundingBox())!.y;
  await art.hover();
  await expect
    .poll(async () => (await top.boundingBox())!.y)
    .toBeLessThan(resting - 2);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(top).toHaveCSS("translate", "none");
  expect((await top.boundingBox())!.y).toBe(resting);
  await page.locator(".site-nav__link").first().click();
  await expect(page.locator(".site-page__illustration")).toBeVisible();
  await page.goBack();
  await expect(top).toBeVisible();
  expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
});
