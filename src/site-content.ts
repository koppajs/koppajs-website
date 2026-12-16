import {
  frameworkPackages,
  developerTools,
  supportingProjects,
} from "./public-projects";

export type SiteAction = {
  readonly label: string;
  readonly path: string;
  readonly variant?: "primary" | "secondary";
  readonly isDocsPath?: boolean;
};

const visual = (name: string, alt: string) => {
  const src = `/visuals/${name}-600.webp`;
  const full = `/visuals/${name}-1200.webp`;
  return { src, full, srcset: `${src} 600w, ${full} 1200w`, alt };
};

export type SitePageDefinition = {
  readonly path: string;
  readonly label: string;
  readonly title: string;
  readonly description: string;
  readonly eyebrow: string;
  readonly headline: string;
  readonly lead: string;
  readonly actions?: readonly SiteAction[];
  readonly illustration?: ReturnType<typeof visual>;
  readonly bodyHtml: string;
};

const section = (
  eyebrow: string,
  title: string,
  lead: string,
  content: string,
  diagram = "",
): string => `
  <section class="site-page__section koppa-stack">
    <div class="site-page__section-header koppa-stack">
      <p class="koppa-eyebrow">${eyebrow}</p>
      <h2 class="site-page__section-title">${title}</h2>
      <p class="koppa-text-muted">${lead}</p>
      ${diagram}
    </div>
    ${content}
  </section>
`;

const card = (
  title: string,
  body: string,
  eyebrow?: string,
  footer?: string,
): string => `
  <article class="koppa-card koppa-card--quiet">
    ${eyebrow ? `<p class="koppa-eyebrow">${eyebrow}</p>` : ""}
    <h3>${title}</h3>
    <p class="koppa-text-muted">${body}</p>
    ${footer ? `<div>${footer}</div>` : ""}
  </article>
`;

const entries = (items: readonly string[]): string => `
  <div class="site-entries">${items.join("\n")}</div>
`;

const list = (items: readonly string[], ordered = false): string => {
  const tag = ordered ? "ol" : "ul";

  return `
    <${tag} class="koppa-list koppa-text-muted">
      ${items.map((item) => `<li>${item}</li>`).join("\n")}
    </${tag}>
  `;
};

const table = (
  headers: readonly string[],
  rows: readonly (readonly string[])[],
): string => `
  <div class="koppa-table-wrap">
    <table class="koppa-table">
      <thead>
        <tr>${headers.map((header) => `<th>${header}</th>`).join("")}</tr>
      </thead>
      <tbody>
        ${rows
          .map(
            (row) => `
              <tr>${row.map((cell) => `<td>${cell}</td>`).join("")}</tr>
            `,
          )
          .join("\n")}
      </tbody>
    </table>
  </div>
`;

export const homeProductCards = [
  {
    title: "Core Runtime",
    body: "See how a state change updates the DOM.",
    icon: "runtime",
    path: "/core-concepts/reactivity",
  },
  {
    title: "Custom Elements",
    body: "Register a component and reuse its tag in HTML.",
    icon: "elements",
    path: "/core-concepts/components",
  },
  {
    title: "Vite Build Plugin",
    body: "Compile .kpa files with JavaScript or TypeScript and optional styles.",
    icon: "build",
    path: "/tooling",
  },
  {
    title: "Extensions",
    body: "Add URL navigation or connect UI5 Web Components.",
    icon: "extensions",
    path: "/packages",
  },
] as const;

const starterShot = (
  name: string,
  alt: string,
  width: number,
  height: number,
) => ({
  ...visual(name, alt),
  // Bind media with the image, so Blink never observes detached template copies.
  narrow: {
    media: "(max-width: 520px)",
    src: `/visuals/${name}-narrow.webp`,
    width,
    height,
  },
});

export const starterExamples = [
  {
    title: "Minimal",
    guide: "/getting-started/first-component",
    link: "Build the counter",
    summary:
      "Choose Minimal for a single view. Start in src/app-view.kpa to see where the counter sits in the page. No router is installed.",
    preview: starterShot(
      "minimal",
      "The Minimal starter shows a counter at zero with buttons to decrease or increase it.",
      980,
      960,
    ),
    resultTitle: "After one click",
    resultText:
      "The starter already registers the counter in src/main.ts. Open src/counter-component.kpa and find increment(). With the default count of 0, pressing + shows 1. Press − to return to 0.",
    result: starterShot(
      "minimal-result",
      "The starter counter shows 1 above the minus and plus buttons.",
      980,
      960,
    ),
  },
  {
    title: "Router",
    guide: "/routing",
    link: "Explore routing",
    summary:
      "Choose Router for multiple views. The counter lives on Home. Follow the link to /router to see the second page, or try an unknown URL to see the fallback.",
    preview: starterShot(
      "router",
      "Router starter with Home selected, a link to the Router page and the counter at zero.",
      828,
      1534,
    ),
    resultTitle: "After navigation",
    resultText:
      "Select Router in your running app. The header stays in place, the active link changes and the route list replaces the counter. Select Home to return to the counter.",
    result: starterShot(
      "router-result",
      "Router is selected. The page lists /, /router and the catch-all route with their component tags.",
      828,
      1288,
    ),
  },
] as const;

const instanceDiagram = `
  <figure class="instance-map" aria-label="demo-counter.kpa">
    <figcaption>demo-counter.kpa</figcaption>
    ${["A", "B"]
      .map(
        (label) => `
          <div role="group" aria-label="Instance ${label}">
            <span>Instance ${label}</span>
            <demo-counter aria-live="polite"></demo-counter>
          </div>`,
      )
      .join("")}
  </figure>
`;

const starterPackages = `
  <table class="starter-packages" aria-label="Starter packages">
    <thead><tr><th scope="col">Package</th><th scope="col">Minimal</th><th scope="col">Router</th></tr></thead>
    <tbody>
      <tr><th scope="row">Vite plugin</th><td>Included</td><td>Included</td></tr>
      <tr><th scope="row">Core</th><td>Included</td><td>Included</td></tr>
      <tr><th scope="row">Router</th><td class="absent">Not included</td><td>Included</td></tr>
    </tbody>
  </table>
`;

export const architectureValueCards = [
  {
    title: "The event",
    body: 'In the template, <code>onClick="increment"</code> connects the button to a method. When you click, <code>this.count++</code> changes the count for that instance.',
  },
  {
    title: "The binding",
    body: "The expression <code>{{ count }}</code> ties the label to the count. Core, the browser runtime, batches state notifications before rendering the component again.",
  },
  {
    title: "The DOM update",
    body: "Core compares the new DOM fragment with the nodes already on the page. Here it updates the button text from <code>Clicks: 0</code> to <code>Clicks: 1</code> without replacing the button.",
  },
] as const;

export const aboutStatements = [
  "Keep the template and its behavior together. A developer can follow a click from the button to the method that changes its label in the same file.",
  "Make registration explicit. The app chooses the HTML tag for each component. The browser tells KoppaJS when an element joins or leaves the document.",
  "Keep routing separate. An embedded counter needs no navigation. A dashboard can add a router when each view needs a shareable URL.",
] as const;

const externalLink = (href: string, label: string) =>
  `<a class="koppa-link" href="${href}" target="_blank" rel="noreferrer">${label} <span aria-hidden="true">↗</span></a>`;

export const sitePages = [
  {
    path: "/architecture",
    label: "Architecture",
    title: "How components update the DOM",
    description:
      "Follow a click from a .kpa template to a TypeScript method and a DOM update. See what the Vite plugin builds and what KoppaJS Core does in the browser.",
    eyebrow: "Architecture",
    illustration: visual(
      "source-to-screen",
      "A .kpa file passes through the build step and becomes an interactive button.",
    ),
    headline: "How a click updates the DOM.",
    lead: "On the homepage, each click changes the number on the button. The click handler only changes the count. KoppaJS updates the label without a DOM query in your code.",
    actions: [
      { label: "Try the counter", path: "/", variant: "primary" },
      { label: "Architecture docs", path: "/architecture", isDocsPath: true },
    ],
    bodyHtml: [
      section(
        "Inside demo-counter.kpa",
        "Follow the first click.",
        "Both counters use the same file. Click either one and watch the other keep its own count.",
        entries(
          architectureValueCards.map((item) => card(item.title, item.body)),
        ),
        instanceDiagram,
      ),
      section(
        "Before the first click",
        "How the tag gets its name.",
        'The Vite plugin turns the .kpa file into a module. This site imports it as <code>DemoCounter</code> and calls <code>Core.take(DemoCounter, "demo-counter")</code>. At startup, <code>Core()</code> registers <code>&lt;demo-counter&gt;</code> with the browser.',
        list([
          '<a class="koppa-link" href="/docs/core-concepts/components" data-route="/docs/core-concepts/components">Components</a> — connect an imported module to an HTML tag.',
          '<a class="koppa-link" href="/docs/core-concepts/reactivity" data-route="/docs/core-concepts/reactivity">Reactivity</a> — see how state changes trigger a render.',
          '<a class="koppa-link" href="/docs/core-concepts/lifecycle" data-route="/docs/core-concepts/lifecycle">Lifecycle</a> — set up a component and clean up its listeners.',
        ]),
      ),
    ].join("\n"),
  },
  {
    path: "/ecosystem",
    label: "Ecosystem",
    title: "Core, routing and developer tools",
    description:
      "Compare Core, the Vite plugin, Router and the UI5 adapter. Find developer tools, starter templates and the projects behind the website and guides.",
    eyebrow: "Ecosystem",
    illustration: visual(
      "package-kit",
      "Four tiles show a cube, a lightning bolt, a route and an open book.",
    ),
    headline: "Which packages do you need?",
    lead: "Both starters use Core in the browser and the Vite plugin for .kpa files. Choose Router if each view needs its own URL. You can add the UI5 adapter to either starter.",
    actions: [
      {
        label: "Compare starters",
        path: "/learn#starter-heading",
        variant: "primary",
      },
      { label: "Package docs", path: "/packages", isDocsPath: true },
    ],
    bodyHtml: [
      section(
        "Framework Packages",
        "What builds and runs your app?",
        "Minimal includes two framework packages. Router adds navigation. The optional UI5 adapter is separate from both starters.",
        entries(
          frameworkPackages.map((item) =>
            card(
              item.packageName,
              item.summary,
              item.role,
              `<a class="koppa-link" href="${item.repository}" target="_blank" rel="noreferrer" aria-label="Open repository for ${item.packageName} on GitHub">Open repository <span aria-hidden="true">↗</span></a>`,
            ),
          ),
        ),
        starterPackages,
      ),
      section(
        "Developer Tools",
        "From first setup to editor support.",
        `These tools help you work on source files. They don’t run in the finished app. You can install the extension from the ${externalLink("https://marketplace.visualstudio.com/items?itemName=koppajs.koppajs-vscode-extension", "VS Code Marketplace")}.`,
        list(
          developerTools.map(
            (item) =>
              `${externalLink(item.repository, item.name)} — ${item.summary}`,
          ),
        ),
      ),
      section(
        "Supporting Projects",
        "Learn and contribute.",
        "These repositories are for readers and contributors. You don’t install them in your app.",
        list(
          supportingProjects.map(
            (item) =>
              `${externalLink(item.repository, item.name)} — ${item.summary}`,
          ),
        ),
      ),
    ].join("\n"),
  },
  {
    path: "/about",
    label: "About",
    title: "Why use KoppaJS?",
    description:
      "See why KoppaJS keeps templates and behavior together, uses browser custom elements and leaves routing optional. Check the rendering and styling constraints.",
    eyebrow: "About",
    illustration: visual(
      "trace-state",
      "A magnifying glass traces a connection between two points on a component.",
    ),
    headline: "Why KoppaJS?",
    lead: "When a value on screen changes, where do you look first? KoppaJS keeps the markup that displays it and the code that changes it in the same file. That’s the idea behind .kpa components.",
    actions: [
      { label: "Get Started", path: "/learn", variant: "primary" },
      { label: "Read the FAQ", path: "/faq", isDocsPath: true },
    ],
    bodyHtml: [
      section(
        "Design choices",
        "What stays visible in the code.",
        "Start with one component. As it becomes part of a larger app, three decisions keep its behavior easy to follow.",
        list(aboutStatements, true),
      ),
      section(
        "Project fit",
        "Check your requirements.",
        'KoppaJS fits browser-rendered tools, dashboards and documentation sites. Review the <a class="koppa-link" href="/docs/api" data-route="/docs/api">API and known limitations</a> before you choose it.',
        list([
          "KoppaJS renders in the browser. It doesn’t provide a server-side rendering workflow.",
          "Styles in a .kpa file are not automatically scoped. Prefix selectors with your component’s tag or a root class to keep styles local.",
        ]),
      ),
    ].join("\n"),
  },
  {
    path: "/support",
    label: "Support",
    title: "Guides, bug reports and contributions",
    description:
      "Find setup help, report a reproducible KoppaJS bug, suggest a documentation fix or prepare a pull request in the right GitHub repository.",
    eyebrow: "Support",
    illustration: visual(
      "contribution",
      "A change on a separate branch rejoins the main branch after review.",
    ),
    headline: "Get help or contribute.",
    lead: "If you’re setting up your first app, start with the guides. If something behaves differently from the example, check the issues for the package you’re using.",
    actions: [
      { label: "Setup guide", path: "/learn#setup", variant: "primary" },
      { label: "Find a repository", path: "/ecosystem" },
    ],
    bodyHtml: section(
      "GitHub",
      "Where to send a change.",
      "Search for an existing issue first. If you find a match, add any new steps that help reproduce it.",
      entries([
        card(
          "Project creation failed",
          `Check ${externalLink("https://github.com/koppajs/create-koppajs/issues", "create-koppajs issues")}. Include your Node.js and npm versions, the command you ran and the error message.`,
        ),
        card(
          "Report a bug",
          `For a problem with component updates, check ${externalLink("https://github.com/koppajs/koppajs-core/issues", "Core issues")}. Include the package versions, a minimal example and the expected and actual results.`,
        ),
        card(
          "Fix a guide or a broken link",
          `Send article corrections to ${externalLink("https://github.com/koppajs/koppajs-documentation/issues", "documentation issues")} and problems with this site to ${externalLink("https://github.com/koppajs/koppajs-website/issues", "website issues")}. Include the URL and the step that failed.`,
        ),
        card(
          "Send a pull request",
          `Read the contribution guide in the repository you’re changing, such as the ${externalLink("https://github.com/koppajs/koppajs-core/blob/main/CONTRIBUTING.md", "Core contribution guide")}. Keep the change focused and include a test or steps to verify it.`,
        ),
      ]),
    ),
  },
  {
    path: "/impressum",
    label: "Legal Notice",
    title: "Legal Notice",
    description:
      "Project information and contact details for the KoppaJS open-source website.",
    eyebrow: "Project information",
    headline: "Legal notice",
    lead: "This page describes the information currently present in the maintained KoppaJS repositories. A deployed domain may require additional operator-specific details.",
    bodyHtml: [
      section(
        "Project Surface",
        "Project and contact.",
        "The maintained repositories describe the project under the KoppaJS name and use Bastian Bensch as the named author or copyright holder in multiple official repositories.",
        list([
          "Project: KoppaJS",
          "Maintainer named in official repositories: Bastian Bensch",
          'Public contact and issue intake: <a class="koppa-link" href="https://github.com/koppajs" target="_blank" rel="noreferrer">github.com/koppajs</a>',
        ]),
      ),
      section(
        "Deployment Scope",
        "Site operation.",
        "If this application is deployed on a domain with additional legal operator requirements, that domain operator must add the required operator details for that deployment.",
        table(
          ["Surface", "Current repository statement"],
          [
            [
              "Open-source project",
              "Identified as KoppaJS with public repository contact through the GitHub organization.",
            ],
            [
              "Commercial processing",
              "No storefront, checkout flow, or paid account flow is implemented in the current codebase.",
            ],
            [
              "Deployment operator",
              "Must publish domain-specific operator details when the actual deployment requires them.",
            ],
          ],
        ),
      ),
    ].join("\n"),
  },
  {
    path: "/datenschutz",
    label: "Privacy",
    title: "Privacy",
    description:
      "How the KoppaJS website handles navigation, analytics, cookies and hosting logs.",
    eyebrow: "Privacy",
    headline: "Privacy on this website",
    lead: "The current website implementation does not ship analytics, cookies, account flows, or form submissions. Normal web hosting logs may still exist at the deployment layer.",
    bodyHtml: [
      section(
        "Application Behavior",
        "Data in the browser.",
        "The application runs in your browser. These details cover the code shipped with this site.",
        list([
          "No analytics scripts are included in the application source.",
          "No cookie banner or cookie-setting client logic is present in the application source.",
          "No account registration, login, or profile collection flow is present in the application source.",
          "Navigation is handled client-side through the browser history and route state only.",
        ]),
      ),
      section(
        "Deployment Layer",
        "Hosting and server logs.",
        "Static hosting platforms typically generate server or CDN logs. If the site is deployed with additional services such as analytics, donation tooling, or embeds, those services must be documented by the actual operator of that deployment.",
        list([
          "Review your hosting provider's server-log and CDN behavior.",
          "Document any third-party embeds or payment links added during deployment.",
          "Update the legal notice when the deployed surface diverges from the repository implementation.",
        ]),
      ),
    ].join("\n"),
  },
] as const satisfies readonly SitePageDefinition[];

export const sitePageMap = new Map(
  sitePages.map((page) => [page.path, page]),
) as Map<string, SitePageDefinition>;
