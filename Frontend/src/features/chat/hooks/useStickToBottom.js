import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { prefersReducedMotion } from "../../ui/motion/motion";

const REPIN_DISTANCE = 24; // scrolling back this close to the end re-attaches
const JUMP_DISTANCE = 120; // show the "scroll to latest" button beyond this
const TIME_CONSTANT = 70; // ms; the gap closes by ~63% in this time
const SETTLE_MS = 300; // late layout (fonts, math) right after opening snaps

/**
 * Keeps a scroll container at its end while content grows.
 *
 * Growth is watched with a ResizeObserver and followed by easing towards the
 * end each frame, so bursts of text glide instead of snapping. Any upward
 * scroll by the reader detaches at once; returning to the end re-attaches.
 */
export function useStickToBottom() {
  const scrollRef = useRef(null);
  const contentRef = useRef(null);
  const [showJump, setShowJump] = useState(false);

  const s = useRef({ pinned: true, frame: 0, time: 0, pos: 0, top: 0, height: 0, openedAt: 0 });

  const snap = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    cancelAnimationFrame(s.current.frame);
    s.current.frame = 0;
    el.scrollTop = el.scrollHeight;
    s.current.top = el.scrollTop;
    s.current.height = el.scrollHeight;
  }, []);

  const follow = useCallback(() => {
    const el = scrollRef.current;
    const state = s.current;
    if (!el || !state.pinned) return;
    if (prefersReducedMotion() || performance.now() - state.openedAt < SETTLE_MS) {
      snap();
      return;
    }
    if (state.frame) return;

    state.pos = el.scrollTop;
    state.time = performance.now();

    const step = (now) => {
      state.frame = 0;
      if (!state.pinned) return;
      const target = el.scrollHeight - el.clientHeight;
      const gap = target - state.pos;
      const dt = Math.min(Math.max(now - state.time, 0), 64);
      state.time = now;

      const done = gap < 0.5;
      state.pos = done ? target : state.pos + gap * (1 - Math.exp(-dt / TIME_CONSTANT));
      el.scrollTop = state.pos;
      state.top = el.scrollTop;
      state.height = el.scrollHeight;
      if (!done) state.frame = requestAnimationFrame(step);
    };
    state.frame = requestAnimationFrame(step);
  }, [snap]);

  /** Attach to the end; `instant` for opening a conversation. */
  const pin = useCallback(
    (instant = false) => {
      s.current.pinned = true;
      setShowJump(false);
      if (instant) {
        s.current.openedAt = performance.now();
        snap();
      } else {
        follow();
      }
    },
    [follow, snap],
  );

  useLayoutEffect(() => {
    const el = scrollRef.current;
    const state = s.current;

    const release = () => {
      state.pinned = false;
      cancelAnimationFrame(state.frame);
      state.frame = 0;
    };

    const onScroll = () => {
      const top = el.scrollTop;
      const distance = el.scrollHeight - top - el.clientHeight;
      // Following only ever moves down, so moving up without the content
      // having shrunk means the reader did it
      const shrunk = el.scrollHeight < state.height;
      if (top < state.top - 1 && !shrunk) release();
      else if (distance < REPIN_DISTANCE && top > state.top) state.pinned = true;
      state.top = top;
      state.height = el.scrollHeight;
      setShowJump(!state.pinned && distance > JUMP_DISTANCE);
    };
    const onWheel = (event) => {
      if (event.deltaY < 0 && el.scrollHeight > el.clientHeight) release();
    };

    el.addEventListener("scroll", onScroll, { passive: true });
    el.addEventListener("wheel", onWheel, { passive: true });

    // Content growing, or the viewport changing (message box, keyboard)
    const observer = new ResizeObserver(follow);
    observer.observe(contentRef.current);
    observer.observe(el);

    return () => {
      el.removeEventListener("scroll", onScroll);
      el.removeEventListener("wheel", onWheel);
      observer.disconnect();
    };
  }, [follow]);

  useEffect(() => {
    const state = s.current;
    return () => {
      cancelAnimationFrame(state.frame);
      state.frame = 0;
    };
  }, []);

  return { scrollRef, contentRef, showJump, pin };
}
