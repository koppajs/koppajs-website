// Match the guide's examples, not arbitrary source files. A quoted value or
// comment consumes its own contents before any inner words can be colored.
function tokens(rules: Record<string, RegExp>) {
  const groups = Object.entries(rules).map(
    ([name, rule]) => `(?<${name}>${rule.source})`,
  );
  return new RegExp(groups.join("|"), "g");
}

const quoted = /"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`/;
const section = tokens({ section: /.+/ });
const markup = tokens({
  comment: /<!--.*?-->/,
  keyword: /<!doctype\s+html>|<\/?[\w-]+|\/?>/,
  value: quoted,
  field: /[\w:-]+(?=\s*=)|\belse(?=\s*>)/,
  section: /\{\{.*?\}\}/,
});
const script = tokens({
  comment: /\/\/.*|\/\*.*?\*\//,
  value: quoted,
  keyword:
    /\b(?:import|from|export|default|as|satisfies|readonly|type|const|let|function|return|this|if|else|throw|new|async|await)\b(?!\s*:)/,
  literal: /\b(?:true|false|null|undefined|\d+(?:\.\d+)?)\b/,
  field: /\b[A-Z]\w*|\$\w+|\b\w+(?=\s*:)/,
  section: /\b\w+(?=\s*\()/,
});
const shell = tokens({
  comment: /#.*/,
  keyword: /^(?:pnpm|npm|npx|cd)\b/,
  field: /\b(?:add|install|create-koppajs|create|run|dev|kpa-check)\b/,
  value: /@\S+|(?<!\S)--?[\w-]+/,
});

const languages = new Map([
  ["kpa", markup],
  ["html", markup],
  ["ts", script],
  ["js", script],
  ["bash", shell],
]);

// Keep soft breaks independent of syntax: a '<' inside a quoted value
// must not split the string into two tokens or change the copied text.
function highlightLine(text: string, pattern: RegExp) {
  const content = document.createDocumentFragment();
  const breaks = text.matchAll(/(?<=\()(?=[\w$"'])|(?<=\S)(?=<)|(?<=>)(?=\w)/g);
  let next = breaks.next();
  let start = 0;
  function appendUntil(end: number, target: ParentNode = content) {
    if (start === end) return;
    while (!next.done && next.value.index < end) {
      const at = next.value.index;
      target.append(text.slice(start, at), document.createElement("wbr"));
      start = at;
      next = breaks.next();
    }
    target.append(text.slice(start, end));
    start = end;
  }
  for (const match of text.matchAll(pattern)) {
    appendUntil(match.index);
    const groups = match.groups!;
    const kind = Object.keys(groups).find((key) => groups[key] !== undefined);
    const token = document.createElement("span");
    token.className = `syntax-${kind}`;
    appendUntil(match.index + match[0].length, token);
    content.append(token);
  }
  appendUntil(text.length);
  return content;
}

// A .kpa example may contain a bare template or alternate between sections.
export function* highlightLines(source: string, language: string) {
  let pattern = languages.get(language);
  for (const [index, text] of source.split("\n").entries()) {
    const marker =
      language === "kpa" && /^\s*\[(\/?)(template|ts|js)\]\s*$/.exec(text);
    if (marker) {
      pattern = marker[1] || marker[2] === "template" ? markup : script;
    }
    const syntax = marker ? section : pattern;
    const content = syntax ? highlightLine(text, syntax) : text;
    yield { index, text, content };
  }
}
