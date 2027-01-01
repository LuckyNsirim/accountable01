import { afterEach, expect, test, vi } from "vitest";
import { restoreDisplayMode, setDisplayMode } from "./displayMode";

const key = "accountable.displayMode";
const root = document.documentElement;

afterEach(() => {
  vi.restoreAllMocks();
  localStorage.clear();
  delete root.dataset.mode;
});

test("SPEC-007 a missing preference starts light", () => {
  restoreDisplayMode();
  expect(root.dataset.mode).toBe("light");
  expect(localStorage.getItem(key)).toBeNull();
});

test("SPEC-007 an invalid preference starts light", () => {
  localStorage.setItem(key, "automatic");
  restoreDisplayMode();
  expect(root.dataset.mode).toBe("light");
});

test("SPEC-007 a blocked storage read starts light", () => {
  vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
    throw new DOMException("Storage blocked", "SecurityError");
  });
  restoreDisplayMode();
  expect(root.dataset.mode).toBe("light");
});

test.each(["light", "dark"] as const)(
  "SPEC-007 saves and restores %s",
  (mode) => {
    setDisplayMode(mode);
    expect(root.dataset.mode).toBe(mode);
    expect(localStorage.getItem(key)).toBe(mode);
    delete root.dataset.mode;
    restoreDisplayMode();
    expect(root.dataset.mode).toBe(mode);
  },
);

test("SPEC-007 a failed write still changes this page", () => {
  vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
    throw new DOMException("Storage full", "QuotaExceededError");
  });
  setDisplayMode("dark");
  expect(root.dataset.mode).toBe("dark");
  expect(localStorage.getItem(key)).toBeNull();
});
