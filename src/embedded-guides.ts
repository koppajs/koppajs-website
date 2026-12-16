import { highlightLines } from "./code-syntax";

// Use the article's own column names, including on future guide pages. Explicit
// roles keep the table hierarchy in WebKit when rows stop using table layout.
export function labelGuideTables(outlet: HTMLElement) {
  for (const table of outlet.querySelectorAll<HTMLTableElement>(
    ".docs-page .koppa-table",
  )) {
    const head = table.tHead;
    const columns = head?.rows[0]?.cells;
    if (!head || !columns || columns.length < 2) continue;
    // Short field names fit beside a description, full API signatures do not.
    if (columns.length === 2 && !table.closest("#core-api")) continue;
    if (
      head.rows.length !== 1 ||
      Array.from(table.rows).some((row) => row.cells.length !== columns.length)
    )
      continue;

    table.setAttribute("role", "table");
    head.setAttribute("role", "rowgroup");
    head.rows[0].setAttribute("role", "row");
    for (const column of columns) column.setAttribute("role", "columnheader");
    for (const body of table.tBodies) {
      body.setAttribute("role", "rowgroup");
      for (const row of body.rows) {
        row.setAttribute("role", "row");
        for (const cell of row.cells) {
          cell.setAttribute("role", "cell");
          cell.dataset.column = columns[cell.cellIndex].textContent.trim();
        }
      }
    }
  }
}

export function highlightGuideCode(outlet: HTMLElement) {
  for (const block of outlet.querySelectorAll<HTMLElement>(
    ".docs-page .koppa-code-block[data-language]",
  )) {
    const code = block.querySelector("pre > code");
    if (!code || code.childElementCount) continue;
    const result = document.createDocumentFragment();
    for (const { index, content } of highlightLines(
      code.textContent,
      block.dataset.language!,
    )) {
      if (index) result.append("\n");
      result.append(content);
    }
    code.replaceChildren(result);
  }
}
