# Site Runtime Baseline

- Status: Approved
- Owner: repository maintainers

## Scope

This spec defines the current baseline behavior for the official KoppaJS website
application.

## Behavior

The repository must provide a routed marketing website that:

- presents KoppaJS as a framework ecosystem rather than as package-isolated
  pieces
- explains the project philosophy and intended fit
- gives new users a clear adoption path without duplicating full reference
  documentation
- includes explicit support and contribution messaging for the ecosystem

The home page offers direct paths to Learn, documentation, GitHub, and a
copyable project command. Its first section pairs a working counter with its
copyable `.kpa` source. The preview stays in reach before the source on narrow
screens. Learn orders installation, the first component and examples before
the full topic index. Installation links directly to the first component even
when the documentation sidebar is closed.

The npm path separates interactive project creation from the commands to enter
`my-app`, install dependencies and start Vite. Each copy action identifies its
source and preserves the displayed text without shell prompts. Learn explains
the Node.js minimum and a first edit shared by both starters. Between creation
and startup, the terminal prompt pairs Minimal and Router with their inputs.
The Installation note offers the npm shortcut and states the Node.js minimum.
The embedded Installation view must agree with the published starter manifests:
Node.js 22.12.0+, no bundled tests and scripts for dev, build, typecheck and serve.
First Component identifies the Minimal startup example so Router users
keep their registration. Both notes appear only with their respective articles,
including on history navigation. Equivalent npm/npx alternatives in Installation
must copy separately. Failed clipboard operations retain keyboard focus and
report failure even if the fallback API is unavailable.
The ecosystem directory includes only repositories publicly visible on GitHub.
Framework Packages build or run the app: Core, Vite Plugin, Router and UI5
Adapter. Only these belong in the framework footer. Developer Tools include
create-koppajs, kpa-check, the VS Code extension, Language Core and Language
Server. Supporting Projects link to the website and documentation, not to
installation commands. Do not equate public visibility with npm publication.
Preview changes to the documentation export in `docs-workspace` mode only
when requested; keep normal builds pinned to the released documentation.

Architecture, Ecosystem, About and Support pair their introductions with
subject-specific illustrations. Learn compares screenshots of the Minimal and
Router starters after the setup steps. The website shows the corresponding
result after the First Component and Routing articles without editing the
embedded documentation. Captures contain only public starter UI and demo
state. Images are local, have text alternatives and reserve space at their
natural aspect ratio. Setup, navigation and explanations remain usable
without the images. The animated homepage stack stays independent of its
background light field. Learn illustrates the two starter options, and the
fallback page shows an interrupted path without obscuring recovery links.
Architecture shows two operable instances of the homepage counter from one
source. Each starts at zero and changes independently. Ecosystem compares the
packages in Minimal and Router using accessible row and column headings.

The site preloads Latin Geist Sans at 400, 500 and 600 and uses website-owned
optional font faces for Sans and Mono. Late fonts must not replace already
painted fallback text during the same page load. Slow or failed font requests
must leave content readable without hiding the page or waiting for fonts in
the runtime bootstrap.

The site and embedded docs share a dark reading surface. Activating the live
counter briefly highlights the handler, state update and binding in its displayed
source. A matching sequence beside the control stays readable even when the
example source is below the fold. Neither changes the clipboard text. With reduced motion, feedback stays
visible without animation. Touch users can activate the same controls without
hover; copy buttons and learning links have at least 44px tall touch targets.

The visual hierarchy uses dark reading surfaces, a restrained teal accent and a
linked package list instead of repeated feature panels. The homepage frames its
live example with a low-contrast technical grid and localized ambient light. An
illustrated three-step narrative links to Architecture. Its scroll-linked image
motion is progressive enhancement: content stays visible without timeline support,
and reduced-motion preferences disable the movement.
The homepage pairs its promise and setup actions with the KoppaJS stack graphic.
Its planes settle only when the page is presented. A fine pointer can separate
those planes; no functionality requires hover. The counter repeats its signal
on each activation while retaining the source marks until the last update
expires. Command copy feedback must not displace the surrounding content.
Scroll-linked signals follow the illustration, step order and reading progress
without taking over scrolling. Reduced motion keeps the assembled artwork,
source highlights, copy feedback and navigation available without movement.
A full-width workspace identifies the copyable source and live element separately.
On narrow screens the control precedes the source. The illustrated explanation
precedes the package directory and a distinct closing action. Product pages pair
their title and introduction with one illustration; legal pages remain text-led
with unchanged wording. Learn places its section shortcuts alongside the two
setup steps, followed by a compact learning path, alternating starter walkthroughs
and a topic index. Sticky section labels must occupy a column separate from the
scrolling entries, reverting to normal flow on small screens.
The learning-step numbers must not impose square aspect ratios on the
horizontal path. Reflow must preserve the learning order,
keyboard operation and unclipped controls from 320px upwards.

Existing product illustrations and starter captures remain part of the site.
Learn provides in-page shortcuts to setup, starters and the full topic index.
Screenshot links identify the starter and announce that they open a new tab.

The public crawl entry points are listed in `public/sitemap.xml`, referenced
by `public/robots.txt`. The sitemap covers marketing and legal routes plus the
documentation overview; it is not an exhaustive documentation index. Static
WebSite structured data identifies the site without adding unsupported product
claims. Social images have text alternatives, and visitors without JavaScript
receive a readable explanation with a repository link.

The shared header offers visible active navigation and a keyboard-operable
mobile menu. Skipping the header must not reset live state. The embedded
article shortcut moves focus past the topic navigation. The current docs
section is announced separately from the active topic, and switching to the
permanent sidebar closes the mobile panel. Standalone documentation card
links have at least 44px of target height. Two-column tables, including the
legal notice, fit their reading column across the tablet breakpoint.

Embedded documentation owns its links, articles and navigation summaries.
Use the released `ecosystemProjects` catalog for the directory and footer.
Display the starter requirements, scripts and separate npm and npx blocks
from Installation without rewriting the guide or duplicating commands.
On narrow screens the topic disclosure stays under the site header and names
the current article. Opening it makes room at the top of a guide, or overlays
the text without displacing it farther down. The bounded list reveals its active
link on opening and resize. Keyboard activation focuses that link; Escape returns
focus to the toggle. Dismissing the list must preserve the reading position.
Embedded examples use the live demo's syntax palette for HTML, TypeScript,
KoppaJS templates and scripts, and shell commands. File labels preserve their
source case. Headers align regardless of code length and allow long labels to
wrap beside the copy action.
Long code lines wrap visually without altering copied source. Multi-column guide
tables reflow within narrow articles, keeping cell labels and accessible headers
without requiring a horizontal pan. Wider articles retain the column layout.
Short field names and legal terms wrap only between words. On narrow articles
Core API signatures sit above their descriptions. Code samples prefer breaks
at argument and markup boundaries, and Copy, Copied and Unavailable stay intact
beside wrapping example titles. Arrow glyphs must not force a last letter onto
its own line. Architecture and Ecosystem titles use two balanced lines at the
standard text size from 320px through the widest desktop layout.

The current route surface must include:

- `/`
- `/learn`
- `/architecture`
- `/ecosystem`
- `/about`
- `/support`
- `/docs/*`
- `/impressum`
- `/datenschutz`
- a catch-all not-found route

Every final route must declare:

- a page title
- a page description
- a `componentTag`

## Constraints

- The site is marketing-first, not documentation-first.
- Internal navigation must use the official KoppaJS router.
- The site must be built with `@koppajs/koppajs-core`,
  `@koppajs/koppajs-router`, and `@koppajs/koppajs-vite-plugin`.
- The website toolchain must support Node.js `^22.22.2 || ^24.15.0 || >=26.0.0`.
  The public setup instructions follow the published `create-koppajs` requirements,
  not the development dependencies of this repository.

## Edge Cases

- Unmatched paths must render the dedicated not-found page.
- Direct browser loads to non-root routes must work in both the dev server and
  the built preview server.
- Active-link state must follow the current route.
- Use Router presentation with Core `whenComponentTreeReady`.
- Before the first page is ready, show a loading status, not the footer or
  starter result. If the first page fails, offer a reload instead of returning
  to an idle loading indicator. With a page already visible, the error must be
  in the viewport and dismissible without scrolling the retained page.
- During internal navigation, the previous page remains visible and keeps the
  outlet in normal flow until the incoming page and its nested KoppaJS components
  are ready. The incoming page is inert and hidden from assistive technology
  while preparing. Rapid navigation discards superseded preparations; a failed
  preparation retains the previous content and displays a reload message.
  This must not depend on a fixed minimum height or an animation delay.
- Trailing slashes must not leave a blank content page. The canonical URL and
  social metadata must reflect the resolved route, without query or fragment.
  Unknown routes must not be indexed as legitimate pages.
- A failed clipboard operation must leave the command readable and selectable.

## Validation

This baseline is only satisfied when all of the following are true:

- `npm run check` passes
- `npm run test:e2e` passes
- `npm run test:preview` passes
- `README.md`, `CONTRIBUTING.md`, `ARCHITECTURE.md`, `TESTING_STRATEGY.md`, and
  `RELEASE.md` accurately describe the shipped behavior
