import { test, vi, expect } from "vitest";
import { render, act } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { useNavigation } from "./navigation";
import { client } from "../api/client";
function Clock() {
  useNavigation();
  return null;
}
test("SPEC-075 refresh at midnight and resume, unsubscribe on unmount", () => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date(2026, 11, 31, 23, 59, 59));
  const refresh = vi.spyOn(client, "invalidateQueries");
  const view = render(
    <MemoryRouter>
      <Clock />
    </MemoryRouter>,
  );
  try {
    act(() => vi.advanceTimersByTime(1100));
    expect(refresh).toHaveBeenCalledOnce();
    window.dispatchEvent(new Event("focus"));
    expect(refresh).toHaveBeenCalledTimes(2);
    view.unmount();
    window.dispatchEvent(new Event("focus"));
    expect(refresh).toHaveBeenCalledTimes(2);
  } finally {
    refresh.mockRestore();
    vi.useRealTimers();
  }
});
