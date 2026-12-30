import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { ArrowUp, Square } from "lucide-react";

const MAX_HEIGHT = 220;

/**
 * Grow a textarea with its content up to MAX_HEIGHT, then scroll. The height
 * change is animated by CSS (.composer-input) unless `animate` is false.
 */
function fitHeight(el, animate) {
  const from = el.offsetHeight;
  const { transition } = el.style;
  el.style.transition = "none";
  el.style.height = "auto";
  const full = el.scrollHeight;
  const to = Math.min(full, MAX_HEIGHT);

  if (animate && Math.abs(to - from) > 1) {
    el.style.height = `${from}px`;
    void el.offsetHeight; // commit the start height before animating
  } else {
    el.style.height = `${to}px`;
    void el.offsetHeight;
  }
  el.style.transition = transition;
  el.style.height = `${to}px`;
  el.style.overflowY = full > MAX_HEIGHT ? "auto" : "hidden";
}

/**
 * Message composer: auto-growing textarea, Enter to send,
 * Shift+Enter for a new line, Stop button while generating.
 * `footer` (e.g. the disclaimer) sits below the card; while generating,
 * the "Esc to stop" hint takes its place.
 */
const Composer = ({
  value,
  onChange,
  onSubmit,
  onStop,
  generating,
  inputRef,
  placeholder = "Message Hermes",
  autoFocus = false,
  footer = null,
}) => {
  const [focused, setFocused] = useState(false);
  const canSend = value.trim().length > 0 && !generating;
  const mounted = useRef(false);

  useLayoutEffect(() => {
    if (inputRef.current) fitHeight(inputRef.current, mounted.current);
    mounted.current = true;
  }, [value, inputRef]);

  // Text wraps differently when the width changes (window, sidebar)
  useEffect(() => {
    const el = inputRef.current;
    if (!el) return undefined;
    let width = el.clientWidth;
    const observer = new ResizeObserver(() => {
      if (el.clientWidth === width) return;
      width = el.clientWidth;
      fitHeight(el, false);
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [inputRef]);

  const submit = useCallback(
    (event) => {
      event?.preventDefault();
      if (canSend) onSubmit();
    },
    [canSend, onSubmit],
  );

  const showHint = generating && focused;
  const buttonLabel = generating ? "Stop generating" : "Send message";

  return (
    <form onSubmit={submit} className="w-full">
      <div
        className={`flex items-end gap-2 rounded-[28px] border bg-surface py-2 pl-5 pr-2 shadow-[var(--shadow-sm)] transition-colors duration-150 ease-out ${
          focused ? "border-accent/40 shadow-blue" : "border-line hover:border-blue-line"
        }`}
      >
        <label htmlFor="hermes-composer" className="sr-only">
          Message Hermes
        </label>
        <textarea
          id="hermes-composer"
          ref={inputRef}
          rows={1}
          value={value}
          autoFocus={autoFocus}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
              event.preventDefault();
              submit();
            }
            if (event.key === "Escape" && generating) {
              event.preventDefault();
              onStop();
            }
          }}
          placeholder={placeholder}
          className="composer-input hermes-scrollbar block max-h-[220px] min-h-[40px] flex-1 resize-none bg-transparent py-2 text-[15px] leading-6 text-fg outline-none placeholder:text-muted"
        />

        {/* One button for both actions, so its colour and icon can cross-fade */}
        <button
          type={generating ? "button" : "submit"}
          onClick={generating ? onStop : undefined}
          disabled={!generating && !canSend}
          aria-label={buttonLabel}
          title={buttonLabel}
          className={`relative mb-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-[background-color,color,opacity,scale] duration-200 ease-out active:scale-95 disabled:active:scale-100 ${
            generating
              ? "bg-fg text-bg hover:opacity-85"
              : canSend
                ? "bg-accent text-on-accent hover:opacity-90"
                : "bg-surface-3 text-muted"
          }`}
        >
          <ArrowUp
            size={18}
            strokeWidth={1.75}
            className={`absolute transition-[opacity,scale] duration-200 ease-out ${
              generating ? "scale-75 opacity-0" : "scale-100 opacity-100"
            }`}
          />
          <Square
            size={12}
            fill="currentColor"
            strokeWidth={0}
            className={`absolute transition-[opacity,scale] duration-200 ease-out ${
              generating ? "scale-100 opacity-100" : "scale-75 opacity-0"
            }`}
          />
        </button>
      </div>

      {footer && (
        <div className="animate-fade-in relative mt-2 text-center text-[12px] leading-4 text-muted">
          <p className={`transition-opacity duration-150 ${showHint ? "opacity-0" : "opacity-100"}`}>
            {footer}
          </p>
          <p
            aria-hidden={!showHint}
            className={`absolute inset-0 transition-opacity duration-150 ${showHint ? "opacity-100" : "opacity-0"}`}
          >
            Esc to stop generating
          </p>
        </div>
      )}
    </form>
  );
};

export default Composer;
