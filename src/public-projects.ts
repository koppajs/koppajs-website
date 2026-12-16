import { ecosystemProjects } from "koppajs-documentation/ecosystem";

export const frameworkPackages = ecosystemProjects.filter(
  (item) => item.category === "framework",
);
export const developerTools = ecosystemProjects.filter(
  (item) => item.category === "developer-tools",
);
export const supportingProjects = ecosystemProjects.filter(
  (item) => item.category === "supporting-projects",
);
