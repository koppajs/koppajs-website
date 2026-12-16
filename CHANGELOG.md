# Change Log

All notable changes to **koppajs-website** are documented in this file.

This project uses a **manual, tag-driven release process**.
Only tagged versions represent official releases.

This changelog documents **intentional milestones and guarantees**,
not every internal refactor.

---

## [Unreleased]

This section is intentionally empty.
Changes will only appear here when they:

- affect repository behavior or public guidance,
- change contributor workflow or governance,
- or alter the documented package or repository contract.

---

## [0.0.3] - Website Redesign and Embedded Guides

**2026-12-16**

The redesigned website connects a live component on the homepage to a working
starter project and the guides from `koppajs-documentation` `v0.0.6`.

### Changed

- Paired the homepage counter with its copyable `.kpa` source. Each click
  highlights the handler, state update and binding. Architecture demonstrates
  the same flow with two independent counters.
- Rebuilt Learn around project creation, startup and a first edit. Added
  responsive previews of the Minimal and Router starters, section shortcuts
  and a linked topic index.
- Grouped the eleven public repositories into Framework Packages, Developer
  Tools and Supporting Projects using the documentation catalog. The footer
  lists only framework packages.
- Updated navigation, typography and illustrations across the site. Added
  larger touch targets, keyboard focus feedback and reduced-motion support.
- Made guide topics accessible while scrolling on mobile. Tables reflow on
  narrow screens. Code blocks use syntax colors, aligned headers and original
  file names, with visual wrapping that preserves the copied source.
- Added canonical URLs and social metadata per route, a `noindex` fallback,
  structured website data, a sitemap and `robots.txt`.
- Switched to staged route presentation with Core 3.1 and Router 0.2.1.
  Local guide development can opt into `docs-workspace` mode. Standard builds
  always use the released documentation archive.
- Updated to Vite 8, the KoppaJS Vite plugin 2.0.1, TypeScript 6, ESLint 10,
  Vitest 5 and jsdom 31. Website development now requires Node.js
  `^22.22.2 || ^24.15.0 || >=26.0.0`.

### Fixed

- Restored trailing-slash routes and navigation from embedded articles.
  Prevented footer flashes on startup, added a reload action for initial
  timeouts and kept the current page usable when later navigation fails.
- Preserved state and focus when skipping navigation and using the clipboard
  fallback. The installation guide offers separate npm and npx copy actions.
- Kept long links, API signatures and legal tables readable across breakpoints.
  Released unused starter image templates after navigation.

---

## [0.0.2] - Product Positioning Refresh

**2026-06-24**

This release updates the public KoppaJS website positioning while keeping the
embedded documentation pinned to the existing `koppajs-documentation` `v0.0.1`
baseline.

### Changed

- Reworked the homepage around the clearer product promise, focused package
  capabilities, component-first positioning, and runtime/build-time boundaries
- Refined the Learn, Architecture, Ecosystem, About, and Support copy to align
  the website with the current public product framing
- Updated the primary navigation and footer labels for the focused public route
  structure
- Expanded browser and unit coverage for the updated homepage structure,
  navigation behavior, and route metadata

### Removed

- Removed the standalone `/showcase` route from public navigation and route
  expectations
- Removed the header support icon action in favor of repository and page-level
  support paths

---

## [0.0.1] - Initial Website Baseline

**2026-03-28**

This release establishes the first public KoppaJS website baseline. The
repository now owns a marketing-oriented SPA built on KoppaJS itself, aligned
governance documents, and executable quality gates for routing and browser
behavior.

### Added

- Added a routed KoppaJS website surface focused on ecosystem positioning,
  philosophy, adoption, and support
- Added Vitest unit coverage and Playwright browser coverage for route and
  preview behavior
- Added repository-local `ARCHITECTURE.md`, `DECISION_HIERARCHY.md`,
  `TESTING_STRATEGY.md`, `RELEASE.md`, and a site runtime baseline spec

### Changed

- Raised the repository Node.js minimum to `>=22`, kept `.nvmrc` on `22` as
  the maintainer default, and expanded CI checks to Node 22 and 24
- Upgraded the repository from a meta-layer-only placeholder to a working
  `0.0.1` application baseline with build, lint, typecheck, test, and preview
  workflows

---
