// A synchronous copy event avoids moving keyboard focus to a temporary input.
function copyWithEvent(text: string): boolean {
  let supplied = false;
  const supply = (event: ClipboardEvent) => {
    if (!event.clipboardData) return;
    event.clipboardData.setData("text/plain", text);
    event.preventDefault();
    supplied = true;
  };
  document.addEventListener("copy", supply);
  try {
    return !!document.execCommand?.("copy") && supplied;
  } catch {
    return false;
  } finally {
    document.removeEventListener("copy", supply);
  }
}

async function copyText(text: string): Promise<boolean> {
  if (!text) return false;
  try {
    if (!navigator.clipboard?.writeText) return copyWithEvent(text);
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return copyWithEvent(text);
  }
}

const resets = new WeakMap<HTMLButtonElement, number>();

export async function copyCode(event: MouseEvent) {
  if (!(event.target instanceof Element)) return;
  const button = event.target.closest<HTMLButtonElement>(
    "button.koppa-copy-button",
  );
  if (!button) return;

  // Embedded articles can install their own delegate. Only one handler may write.
  event.stopPropagation();
  if (button.dataset.copyState === "pending") return;
  const text =
    button.closest(".koppa-code-block")?.querySelector("code")?.textContent ??
    "";
  window.clearTimeout(resets.get(button));
  button.textContent = "Copy";
  button.dataset.copyState = "pending";
  const copied = await copyText(text);
  button.dataset.copyState = copied ? "done" : "error";
  const feedback = document.createElement("span");
  feedback.textContent = copied ? "Copied" : "Unavailable";
  button.replaceChildren(feedback);
  resets.set(
    button,
    window.setTimeout(() => {
      button.dataset.copyState = "idle";
      button.textContent = "Copy";
      resets.delete(button);
    }, 1800),
  );
}
