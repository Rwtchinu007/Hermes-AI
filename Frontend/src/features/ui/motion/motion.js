/*
  Motion for effects that need JavaScript. Keep in step with the --motion-*
  tokens in index.css: 150ms feedback, 220ms fades, 320ms movement.
*/
export const DURATION = { fast: 150, base: 220, slow: 320 };
export const EASE_OUT = "cubic-bezier(0.22, 1, 0.36, 1)";

export const prefersReducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;
