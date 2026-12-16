import { Core, type ComponentInstance } from "@koppajs/koppajs-core";

interface CommittedRoute {
  path: string;
  heading: string | null;
  busy: string | null;
  pending: number;
}

declare global {
  interface Window {
    routePresentationTest?: {
      commits: CommittedRoute[];
      gated: string[];
      hold(element: HTMLElement): Promise<void>;
      release(path: string): void;
    };
  }
}

// Register the actual Core lifecycle hook only when Playwright enables it. No
// component gets replaced, so its native Website or Documentation imports run.
function registerPresentationGate() {
  const gate = window.routePresentationTest;
  if (!gate?.gated.length) return;

  const selector = gate.gated.join(",");
  Core.take({
    name: "browserPresentationTest",
    attach() {},
    install({ registerHook }) {
      registerHook("beforeMount", async (context) => {
        if (!context) return;
        for (const element of document.querySelectorAll<HTMLElement>(
          selector,
        )) {
          const instance = (
            element as HTMLElement & { instance?: ComponentInstance }
          ).instance;
          if (
            instance?.userContext === context ||
            instance?.state === context
          ) {
            await gate.hold(element);
            return;
          }
        }
      });
    },
  });
}

registerPresentationGate();
