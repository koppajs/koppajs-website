import { Core } from "@koppajs/koppajs-core";

import AppShell from "./app-shell.kpa";
import InstallCommand from "./install-command.kpa";
import DemoCounter from "./demo-counter.kpa";
import SiteFooter from "./site-footer.kpa";
import SiteHeader from "./site-header.kpa";
import StarterResult from "./starter-result.kpa";

export const registerComponents = (): void => {
  Core.take(AppShell, "app-shell");
  Core.take(InstallCommand, "install-command");
  Core.take(DemoCounter, "demo-counter");
  Core.take(SiteHeader, "site-header");
  Core.take(StarterResult, "starter-result");
  Core.take(SiteFooter, "site-footer");
};
