import { Core, whenComponentTreeReady } from "@koppajs/koppajs-core";
import {
  KoppajsRouter,
  KOPPAJS_ROUTE_CHANGE_EVENT,
} from "@koppajs/koppajs-router";
import {
  installDocumentationRouteMap,
  normalizeRedirectedRouteUrl,
  registerDocumentation,
} from "koppajs-documentation";

import { appRoutes } from "./app-routes";
import { registerComponents } from "./components";
import { registerPages } from "./pages";
import "./style.css";

const waitForOutlet = async (root: ParentNode): Promise<HTMLElement> =>
  new Promise<HTMLElement>((resolve, reject) => {
    const existing = root.querySelector<HTMLElement>("#app-outlet");

    if (existing) {
      resolve(existing);
      return;
    }

    const observer = new MutationObserver(() => {
      const outlet = root.querySelector<HTMLElement>("#app-outlet");

      if (!outlet) {
        return;
      }

      observer.disconnect();
      resolve(outlet);
    });

    observer.observe(root, { childList: true, subtree: true });

    setTimeout(() => {
      observer.disconnect();
      reject(new Error("App outlet not found."));
    }, 5_000);
  });

registerComponents();
registerPages();
registerDocumentation();
installDocumentationRouteMap({
  basePath: "/docs",
  pathStyle: "nested",
});
Core();

const root =
  document.querySelector("app-shell") ??
  document.body.appendChild(document.createElement("app-shell"));

const outlet = await waitForOutlet(root);

const router = new KoppajsRouter({
  routes: appRoutes,
  outlet,
  root: document,
  basePath: import.meta.env.BASE_URL,
  scrollBehavior: "auto",
  presentation: {
    waitUntilReady: whenComponentTreeReady,
    timeoutMs: 15_000,
    onError(error, { to }) {
      outlet.querySelector("[data-route-error]")?.remove();
      const notice = document.createElement("div");
      notice.dataset.routeError = "";
      const message = document.createElement("p");
      message.setAttribute("role", "alert");
      message.textContent =
        "The page could not be loaded. Please reload to try again.";
      const hasPage = outlet.childElementCount > 0;
      const action = document.createElement("button");
      action.type = "button";
      action.textContent = hasPage ? "Dismiss" : "Reload";
      action.addEventListener("click", () => {
        if (!hasPage) {
          window.location.reload();
          return;
        }
        notice.remove();
        outlet.focus({ preventScroll: true });
      });
      notice.append(message, action);
      outlet.append(notice);
      console.error(`Route presentation failed for ${to.fullPath}.`, error);
    },
  },
});

const canonical = document.createElement("link");
canonical.rel = "canonical";
const openGraphUrl = document.createElement("meta");
openGraphUrl.setAttribute("property", "og:url");
const robots = document.createElement("meta");
robots.name = "robots";
robots.content = "noindex";

window.addEventListener(KOPPAJS_ROUTE_CHANGE_EVENT, () => {
  const route = router.getCurrentRoute();

  // The router has already applied the resolved title and description.
  for (const field of ["title", "description"] as const) {
    const tags = document.head.querySelectorAll<HTMLMetaElement>(
      `meta[property="og:${field}"], meta[name="twitter:${field}"]`,
    );
    for (const tag of tags) {
      tag.content = route[field] ?? "";
    }
  }

  if (route.record.path === "*") {
    canonical.remove();
    openGraphUrl.remove();
    document.head.append(robots);
    return;
  }

  robots.remove();
  canonical.href = `https://koppajs.org${route.path}`;
  openGraphUrl.content = canonical.href;
  document.head.append(canonical, openGraphUrl);
});

// The router handles scrolling after presentation, including history restoration.
router.onAfterNavigate(({ to, reason }) => {
  // Native skip links also reach the router as popstate events.
  if (to.hash === "#docs-article") {
    outlet
      .querySelector<HTMLElement>("main#docs-article")
      ?.focus({ preventScroll: true });
  } else if (
    reason !== "popstate" &&
    to.path === "/learn" &&
    ["#setup", "#starter-heading", "#topics-heading"].includes(to.hash)
  ) {
    outlet.querySelector<HTMLElement>(to.hash)?.focus({ preventScroll: true });
  }
});

router.init();
normalizeRedirectedRouteUrl(router);
document.documentElement.lang = "en";
