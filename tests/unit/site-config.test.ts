import { describe, expect, it } from "vitest";

import {
  primaryNavigation,
  buildPageTitle,
  legalNavigation,
  siteMeta,
} from "../../src/site-config";
import {
  architectureValueCards,
  aboutStatements,
  homeProductCards,
} from "../../src/site-content";

describe("site-config", () => {
  it("builds branded page titles", () => {
    expect(buildPageTitle("Architecture")).toBe(
      `${siteMeta.brand} · Architecture`,
    );
  });

  it("keeps primary navigation and the mobile menu aligned", () => {
    expect(primaryNavigation.map((item) => item.label)).toEqual([
      "Home",
      "Architecture",
      "Ecosystem",
      "About",
      "Support",
      "Docs",
      "Get Started",
    ]);
  });

  it("keeps the product website copy surfaces distinct", () => {
    expect(new Set(homeProductCards.map((item) => item.title)).size).toBe(
      homeProductCards.length,
    );
    expect(homeProductCards.map((item) => item.title)).toEqual([
      "Core Runtime",
      "Custom Elements",
      "Vite Build Plugin",
      "Extensions",
    ]);
    expect(homeProductCards.every((item) => item.icon)).toBe(true);
    expect(new Set(homeProductCards.map((item) => item.path)).size).toBe(
      homeProductCards.length,
    );
    expect(architectureValueCards.map((item) => item.title)).toContain(
      "The DOM update",
    );
    expect(aboutStatements.length).toBeGreaterThan(1);
    expect(legalNavigation.map((item) => item.label)).toEqual(
      expect.arrayContaining(["Legal Notice", "Privacy"]),
    );
  });
});
