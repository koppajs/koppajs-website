import { highlightLines } from "./code-syntax";

// Only the live demo needs line numbers and a click trace.
export function renderCounterSource(code: HTMLElement, source: string) {
  code.replaceChildren();
  for (const { index, text, content } of highlightLines(source, "kpa")) {
    const line = document.createElement("span");
    if (text.includes('onClick="increment"')) line.className = "source-handler";
    if (text.includes("this.count++")) line.className = "source-update";
    if (text.includes("{{ count }}")) line.className = "source-binding";
    line.append(content);
    if (index) code.append("\n");
    code.append(line);
  }
}
