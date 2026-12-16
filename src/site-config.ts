import { sitePageMap } from "./site-content";

export const siteMeta = {
  brand: "KoppaJS",
  logoTextSrc: "/koppajs-logo-text.png",
  logoIconSrc: "/koppajs-logo-icon.png",
  githubLabel: "GitHub",
  githubOrgUrl: "https://github.com/koppajs",
  websiteRepoUrl: "https://github.com/koppajs/koppajs-website",
  docsRepoUrl: "https://github.com/koppajs/koppajs-documentation",
} as const;

export type PrimaryNavigationItem = {
  readonly label: string;
  readonly path: string;
  readonly kind: "internal" | "docs" | "cta";
};

export const primaryNavigation = [
  { label: "Home", path: "/", kind: "internal" },
  { label: "Architecture", path: "/architecture", kind: "internal" },
  { label: "Ecosystem", path: "/ecosystem", kind: "internal" },
  { label: "About", path: "/about", kind: "internal" },
  { label: "Support", path: "/support", kind: "internal" },
  { label: "Docs", path: "/docs", kind: "docs" },
  { label: "Get Started", path: "/learn", kind: "cta" },
] as const satisfies readonly PrimaryNavigationItem[];

export const footerNavigation = [
  { label: "Home", path: "/" },
  { label: "Get Started", path: "/learn" },
  { label: "Architecture", path: "/architecture" },
  { label: "Ecosystem", path: "/ecosystem" },
  { label: "About", path: "/about" },
  { label: "Support", path: "/support" },
] as const;

export const legalNavigation = [
  { label: "Legal Notice", path: "/impressum" },
  { label: "Privacy", path: "/datenschutz" },
] as const;

const homeRouteMeta = {
  title: "JavaScript framework for custom elements",
  description:
    "Build reactive web apps with KoppaJS. See a live .kpa component, follow a click from state to the DOM and start a Vite project with TypeScript.",
};

const learnRouteMeta = {
  title: "Start a Vite project with npm",
  description:
    "Create a KoppaJS app with npm, choose the Minimal or Router starter, run the Vite dev server and edit your first .kpa counter.",
};

const notFoundRouteMeta = {
  title: "Page not found",
  description:
    "This KoppaJS page could not be found. Go to the homepage or browse the guides and API reference.",
};

export const buildPageTitle = (pageTitle: string): string =>
  `${siteMeta.brand} · ${pageTitle}`;

export const getSiteRouteMeta = (
  path: string,
): { title: string; description: string } => {
  if (path === "/") {
    return {
      title: buildPageTitle(homeRouteMeta.title),
      description: homeRouteMeta.description,
    };
  }

  if (path === "/learn") {
    return {
      title: buildPageTitle(learnRouteMeta.title),
      description: learnRouteMeta.description,
    };
  }

  const page = sitePageMap.get(path);

  if (page) {
    return {
      title: buildPageTitle(page.title),
      description: page.description,
    };
  }

  return {
    title: buildPageTitle(notFoundRouteMeta.title),
    description: notFoundRouteMeta.description,
  };
};
