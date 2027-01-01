type DisplayMode = "light" | "dark";
const key = "accountable.displayMode";

export function restoreDisplayMode() {
  let mode: DisplayMode = "light";
  try {
    if (localStorage.getItem(key) === "dark") mode = "dark";
  } catch {
    // The browser may block access to storage entirely.
  }
  document.documentElement.dataset.mode = mode;
}

export function setDisplayMode(mode: DisplayMode) {
  document.documentElement.dataset.mode = mode;
  try {
    localStorage.setItem(key, mode);
  } catch {
    // Keep the selection for this page even if it cannot be persisted.
  }
}
