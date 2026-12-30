import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { setTheme } from "../ui.slice";
import { prefersReducedMotion } from "../motion/motion";

const media = () => window.matchMedia("(prefers-color-scheme: dark)");

export const resolveTheme = (pref) =>
  pref === "dark" || (pref === "system" && media().matches) ? "dark" : "light";

function applyTheme(resolved, animate) {
  const root = document.documentElement;
  if (root.dataset.theme === resolved) return;

  const swap = () => {
    root.dataset.theme = resolved;
    root.style.colorScheme = resolved;
  };

  // Cross-fade the page as one picture (duration in index.css). Animating
  // every element's own colours instead is slow, makes nested text lag
  // behind, and can't fade the background gradient. Browsers without view
  // transitions switch at once.
  if (!animate || !document.startViewTransition || prefersReducedMotion()) {
    swap();
    return;
  }

  // Hold the elements' own colour transitions so only the cross-fade plays
  root.classList.add("theme-switching");
  const release = () => root.classList.remove("theme-switching");
  const transition = document.startViewTransition(swap);
  transition.ready.catch(() => {}); // skipped (e.g. switched again): fine
  transition.finished.then(release, release);
}

/**
 * Keeps <html data-theme> in sync with the stored preference.
 * Mount once (App). Initial value is applied in index.html to avoid a flash.
 */
export function useThemeSync() {
  const theme = useSelector((state) => state.ui.theme);

  useEffect(() => {
    applyTheme(resolveTheme(theme), true);

    if (theme !== "system") return undefined;

    const mq = media();
    const onChange = () => applyTheme(resolveTheme("system"), true);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [theme]);
}

export function useTheme() {
  const dispatch = useDispatch();
  const theme = useSelector((state) => state.ui.theme);
  return {
    theme,
    setTheme: (value) => dispatch(setTheme(value)),
  };
}
