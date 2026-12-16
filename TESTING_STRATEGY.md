# Testing Strategy

## Purpose

The test suite protects the website's public behavior: route rendering,
navigation, active-link state, and production-preview stability.

## Current Test Stack

- Vitest 5
- JSDOM for fast repository-local unit tests
- Playwright with Chromium for browser verification
- V8 coverage reporting for route and site configuration contracts

## Test Philosophy

- Prefer behavior-driven tests over implementation-detail tests.
- Add or update browser coverage when routes, CTA flow, or layout behavior
  changes.
- Keep unit tests focused on explicit repository-owned contracts such as route
  metadata and site configuration.

## Test Layers

### Unit Tests

Use unit tests for:

- route metadata
- site configuration helpers
- repository-owned content contracts that do not require a real browser

### Browser Tests

Use Playwright for:

- initial loading status, reload after an initial timeout, dismissible errors
  during navigation, retained demo state after skipping the header and
  keyboard focus past the article skip link
- two-column legal table fit, documentation card target size, current section
  and panel dismissal across the permanent sidebar breakpoint
- Chromium DOM counters after warm-up and garbage collection on repeated
  visits to Learn, the Router starter result and Home
- the three public project groups and framework-only footer on mobile and desktop
- internal navigation between major routes
- active-link state, keyboard navigation and the mobile dialog
- first-screen counter and setup actions, copy feedback, ordered learning steps,
  mobile documentation topics and direct continuation after installation
- independent counter instances, retained button identity, separate npm copy
  actions and feedback on denied clipboard access at narrow widths
- visible handler, state and binding feedback, terminal starter choices, active
  topic visibility across breakpoints and wrapped code with unchanged copy text
- arrow links, illustrated titles, whole words in legal and guide tables,
  API signature reflow, soft code breaks and stable copy feedback
- guide table reflow with accessible headers, the Installation script list on
  direct and history visits, and topic disclosure midway through an article
  with keyboard dismissal, outside taps and restored reading position
- touch activation, repeated counter pulses, source highlights and changing
  reduced-motion preferences while the stack or live example is active
- stable command geometry on copy success, denial and reset, plus the 44px
  installation handoff and a motion-free return to the homepage
- the illustrated architecture journey, unbroken mobile step numbers and
  motion-free narrative content under reduced-motion preferences
- editorial source/preview width, explanation-before-packages reading order,
  compact learning-step heights and alternating starter explanations at
  desktop, tablet and mobile widths
- visible actions and counter beside the decoded stack artwork on short screens,
  plus sticky labels that stay clear of scrolled topic and package entries
- the responsive light field, starter choice and fallback art, independent
  instances in the architecture diagram, and the starter package matrix
- responsive image selection and decoding, starter screenshot links and
  route-specific results when navigating into and out of documentation
- keyboard-operated Learn section jumps, fragment deep links and history restoration
- distinct screenshot link names, crawl entry points, structured data and no-script feedback
- canonical URLs, social metadata, fallback indexing and trailing-slash links
- not-found handling
- built-preview deep links through `vite preview`
- stable hero typography when font responses are delayed in the production preview
- retained page content and footer position during delayed route preparation,
  on desktop and narrow screens, including history navigation

## Coverage Expectations

- `npm run test:unit` collects coverage for `src/app-routes.ts` and
  `src/site-config.ts`
- route and configuration coverage is expected to stay exhaustive
- Playwright coverage is behavior protection, not numeric coverage

## Release And CI Gates

The repository quality gates currently include:

- `npm run check`
- `npm run release:check`
- `npm run test:e2e`
- `npm run test:preview`
- `npm run deploy:prepare` after a production build when release/deploy
  behavior changes

CI runs the main quality gate on Node 22 and 24, then runs browser coverage on
Node 22.

Tagged releases run the full release gate, build with `VITE_BASE_PATH=/`, copy
the fixed `src/.htaccess` file into `dist/.htaccess`, and deploy the built
artifact through the production FTP secrets.
