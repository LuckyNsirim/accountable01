import { useEffect, useLayoutEffect } from "react";
import { useLocation, useNavigationType } from "react-router-dom";
import { client } from "../api/client";

const history = new Map<
  string,
  { href: string; entry?: string; y: number; x: number; top: number }
>();
export function useNavigation() {
  const location = useLocation(),
    type = useNavigationType();
  useLayoutEffect(() => {
    const restore = type === "POP" && history.get(location.key);
    if (restore) {
      const link = Array.from(
        document.querySelectorAll<HTMLAnchorElement>("main a"),
      ).find(
        (a) => a.href === restore.href && a.dataset.entry === restore.entry,
      );
      link?.focus({ preventScroll: true });
      link?.closest(".board,.scroll,.feed")?.scrollTo(restore.x, restore.top);
      window.scrollTo(0, restore.y);
    } else if (type === "PUSH") window.scrollTo(0, 0);
    function remember(e: MouseEvent) {
      const link = (e.target as Element).closest<HTMLAnchorElement>("main a");
      if (!link) return;
      const area = link.closest(".board,.scroll,.feed");
      history.set(location.key, {
        href: link.href,
        entry: link.dataset.entry,
        y: window.scrollY,
        x: area?.scrollLeft || 0,
        top: area?.scrollTop || 0,
      });
    }
    document.addEventListener("click", remember, true);
    return () => document.removeEventListener("click", remember, true);
  }, [location.key, type]);
  useEffect(() => {
    let timer: number;
    function schedule() {
      window.clearTimeout(timer);
      const midnight = new Date();
      midnight.setHours(24, 0, 0, 50);
      timer = window.setTimeout(refresh, +midnight - Date.now());
    }
    function refresh() {
      if (!document.hidden) void client.invalidateQueries();
      schedule();
    }
    schedule();
    document.addEventListener("visibilitychange", refresh);
    window.addEventListener("focus", refresh);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", refresh);
      window.removeEventListener("focus", refresh);
    };
  }, []);
}
