# Architecture

## System Overview

`koppajs-website` is the official marketing website for KoppaJS. It is a Vite
single-page application built with KoppaJS components, the official KoppaJS
router, and the official KoppaJS Vite plugin.

The repository is intentionally website-specific:

- it owns public positioning, ecosystem framing, adoption guidance, and support
  messaging
- it does not replace the package repos or the dedicated documentation repo
- it keeps page behavior explicit through route metadata and plain component
  registration

## Primary Runtime Flow

1. `src/main.ts` imports the global stylesheet and registers components/pages.
2. `Core()` initializes the KoppaJS runtime and custom elements.
3. `<app-shell>` mounts the shared page frame with header, outlet, and footer.
4. `KoppajsRouter` owns route resolution, active-link state, metadata updates,
   and not-found handling.
5. Page components render marketing content and a live counter through `.kpa` templates.
6. Vite builds the application through `@koppajs/koppajs-vite-plugin`.

## Major Subsystems

### App Bootstrap

- `src/main.ts`
- Owns runtime initialization and router setup.
- Waits for the outlet before calling the router so page rendering stays
  deterministic. Extends the resolved route metadata with canonical, social,
  and indexing tags. The embedded documentation owns article links.
  The after-navigation hook focuses Learn headings and the docs article skip target;
  the router owns scrolling and history restoration.

### Route Presentation

- The router stages incoming pages in a plain outlet. Core's
  `whenComponentTreeReady` waits for the connected light-DOM component tree.
  The route-change event updates shell content only after presentation.
- Superseded preparations are cancelled. A 15-second failure guard retains the
  previous page and announces a dismissible reload message in the viewport.
  On the first load there is no previous page: show a reload action on failure
  and hide the footer and starter result until a page is presented.
  The header skip link moves focus locally so a native hash change cannot remount the active example.

### Route And Metadata Contract

- `src/app-routes.ts`
- `src/site-config.ts`
- Every renderable route must define `path`, `title`, `description`, and
  `componentTag`.
- Internal navigation uses `a[data-route]` so router delegation and active state
  remain consistent.

### Shared Layout

- `src/components/app-shell.kpa`
- `src/components/site-header.kpa`
- `src/components/site-footer.kpa`
- These components own shell composition, top-level navigation, footer links,
  the mobile documentation disclosure and an onward link from installation
  to the first component. The two starter notes follow the same presentation
  event as the continuation, outside package-owned article markup. Each page
  supplies its own main landmark, including the embedded docs. The shell reads
  the active topic from the presented navigation. A `ResizeObserver` scoped to
  that sidebar keeps its local scroll position in sync on disclosure and resize.
  Narrow screens use a fixed disclosure and the same sidebar, making room at
  the article start without shifting a reader's position within the guide.
- `src/embedded-guides.ts` derives compact table labels from the presented
  column headers. Media queries account for the sidebar and mobile gutters
  without a second table or a resize listener. Size containers on the table
  wrappers prevented viewport updates in WebKit during desktop/mobile changes.
  It decorates plain code blocks on route presentation using the guide's
  `data-language`. `src/code-syntax.ts` shares token colors with the live demo
  and emits text nodes and spans, never parsed HTML. Optional `wbr` elements
  keep the source intact for copying.
- `src/copy-code.ts` handles code copies in the route outlet before embedded
  delegates run. It reads the displayed code and keeps focus during fallback.
  Learn separates interactive creation from startup. The Installation guide
  supplies separate npm and npx blocks, each with its own copy action.
- `src/components/install-command.kpa` and `src/components/demo-counter.kpa`
  provide the starter command and working example; the homepage displays the
  same counter source via Vite's raw import.
- `src/components/starter-result.kpa` matches the documentation route map to
  the examples in `src/site-content.ts`. It renders a screenshot and a short
  walkthrough after the relevant article, outside the package-owned outlet.

### Public ecosystem

- `src/public-projects.ts` groups the documentation catalog by responsibility.
  The website and its footer list Core, the Vite plugin, Router and the UI5
  adapter as framework packages. The generator, diagnostics and editor tools
  have their own section. The website and guides are supporting projects.
- The pinned documentation archive supplies `ecosystemProjects` and the topic
  descriptions for Learn. No website-local catalog or article overrides are required.
  The explicit Vite `docs-workspace` mode resolves the
  sibling manifest's exports together for local integration checks. Default
  builds never select a dependency based on the presence of a sibling checkout.

### Page Surface

- `src/pages/*.kpa`
- Pages are marketing-oriented and route-owned.
- `public/visuals/` contains the responsive WebP illustrations and screenshots.
  The latter show the Minimal and Router templates of `create-koppajs` 1.3.4,
  built locally with the website's Vite, plugin, Core and Router dependencies.
  Capture only the app surface: the initial view, then a single increment or
  navigation to `/router`. Keep the narrow and desktop captures in sync.
- The architecture diagram in `src/site-content.ts` mounts two instances of
  the same `demo-counter` as the home page. The starter comparison in the
  package guide is a semantic table. Neither requires new runtime logic.
- Package-level implementation details stay in the package repos.

### Styling

- `src/style.css`
- Owns the visual system, layout rhythm, motion, and responsive behavior. The
  homepage pairs `public/koppa-stack.svg` with the introduction, then shows
  source and preview in separate panes of a single workspace. The numbered
  source-to-browser sequence leads to the package directory. The closing
  action, Learn and fallback route use `public/koppa-tracks.svg` as a background.
- The marketing shell isolates the full-width backdrop. The stack's light field
  is a responsive CSS background, separate from the interactive planes. The
  starter fork and interrupted route use local WebP variants with intrinsic
  dimensions. Lighten blending integrates the dark studio backdrops into the
  grid; never apply it to the starter screenshots or documentation text.
- The stack SVG is also usable as a standalone image. Its fragment IDs select
  three planes for the homepage. CSS scopes their entrance to presented routes,
  separates hover translation from the initial transform, and uses native
  timelines for the illustrated light path, steps and article progress.
  The counter restarts its own CSS pulse without resetting the button or
  replacing the displayed example.
- Product pages group the heading, lead and actions beside the illustration.
  Learn separates commands from the reading path. Section labels stay in a
  dedicated column when sticky and precede the entries in narrow layouts.
  Illustration motion uses CSS view timelines when available and is disabled
  for reduced-motion preferences; no content depends on animation support.
- Styling is centralized so page templates stay readable and content-first.
- `index.html` preloads Geist Sans Regular, Medium and SemiBold. Website-owned font families
  in `src/style.css` reuse the documentation package's font assets with
  `font-display: optional`, preventing late font swaps without blocking bootstrap.

### Crawl Entry Points

- `public/robots.txt` points crawlers to `public/sitemap.xml`.
- The sitemap lists the website routes and the documentation overview, not every
  embedded article. Keep its URLs aligned when adding or removing site routes.
- `index.html` supplies WebSite structured data and a no-JavaScript explanation;
  route-aware canonical and social metadata remain owned by `src/main.ts`.

### Quality Gates

- `vitest.config.ts`
- `playwright.config.ts`
- `playwright.preview.config.ts`
- `.github/workflows/ci.yml`
- Unit tests protect route/config contracts. Browser tests protect navigation and
  preview behavior.

## Architectural Invariants

- The site remains marketing-first, not reference-doc-first.
- Every final route has an explicit component tag and metadata.
- Internal navigation uses router-managed links with `data-route`.
- Not-found behavior stays explicit through the catch-all route.
- The website toolchain must support Node.js `^22.22.2 || ^24.15.0 || >=26.0.0`.

## Repository Boundaries

- `src/` owns the website application.
- `tests/` owns repository-local verification of route, navigation, and preview
  behavior.
- `docs/specs/` owns approved repository behavior.
- Root docs own contributor, release, and governance guidance.

## Related Documents

- `DECISION_HIERARCHY.md`
- `DEVELOPMENT_RULES.md`
- `TESTING_STRATEGY.md`
- `RELEASE.md`
- `docs/specs/site-runtime-baseline.md`
