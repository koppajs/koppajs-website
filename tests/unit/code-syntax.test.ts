import { describe, expect, it } from "vitest";
import { highlightGuideCode } from "../../src/embedded-guides";

function sample(language: string, source: string) {
  const outlet = document.createElement("div");
  outlet.innerHTML =
    '<div class="docs-page"><div class="koppa-code-block"><pre><code></code></pre></div></div>';
  outlet.querySelector<HTMLElement>(".koppa-code-block")!.dataset.language =
    language;
  const code = outlet.querySelector("code")!;
  code.textContent = source;
  highlightGuideCode(outlet);
  expect(code.textContent).toBe(source);
  return { outlet, code };
}

describe("embedded source examples", () => {
  it("switches between KoppaJS markup and TypeScript without interpreting the sample as HTML", () => {
    const { code, outlet } = sample(
      "kpa",
      [
        "[template]",
        '  <button onClick="send">{{ title }}</button>',
        "[/template]",
        "",
        "[ts]",
        '  return { title: "a<b>return" }; // example',
        "[/ts]",
        "",
      ].join("\n"),
    );
    expect(code.querySelector("button")).toBeNull();
    expect(code.querySelector(".syntax-field")?.textContent).toBe("onClick");
    expect(code.querySelector(".syntax-comment")?.textContent).toBe(
      "// example",
    );
    expect(
      Array.from(code.querySelectorAll(".syntax-value"), (n) => n.textContent),
    ).toEqual(['"send"', '"a<b>return"']);
    expect(
      Array.from(
        code.querySelectorAll(".syntax-section"),
        (n) => n.textContent,
      ),
    ).toContain("{{ title }}");
    const first = code.firstChild;
    highlightGuideCode(outlet);
    expect(code.firstChild).toBe(first);
  });

  it("distinguishes shell flags from hyphenated project names", () => {
    const { code } = sample("bash", "cd my-app\nnpm install --save-dev vite");
    expect(code.querySelector(".syntax-value")?.textContent).toBe("--save-dev");
  });

  it("leaves unrecognized source and plain text unstyled", () => {
    for (const language of ["text", "unknown"]) {
      expect(
        sample(language, "<tag>\n\n  return value;").code.childElementCount,
      ).toBe(0);
    }
  });
});
