import { memo, useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { useSelector } from "react-redux";
import { ArrowDown, RotateCcw } from "lucide-react";
import { useStickToBottom } from "../hooks/useStickToBottom";
import Message from "./Message";

const MessagesSkeleton = () => (
  <div className="animate-skeleton space-y-8 pt-4" aria-label="Loading conversation">
    <div className="ml-auto h-10 w-2/5 animate-pulse rounded-2xl bg-surface-2" />
    <div className="space-y-2.5">
      <div className="h-3.5 w-11/12 animate-pulse rounded bg-surface-2" />
      <div className="h-3.5 w-4/5 animate-pulse rounded bg-surface-2" />
      <div className="h-3.5 w-3/5 animate-pulse rounded bg-surface-2" />
    </div>
  </div>
);

/**
 * Scrollable conversation. Follows new content only while the reader is at
 * the end, and offers a "scroll to latest" button otherwise.
 *
 * It reads the open chat itself, so streaming re-renders this list and not
 * the page around it. The page gives it a new `key` per conversation.
 */
const MessageList = ({ onRegenerate, onRetry, onFeedback }) => {
  const chat = useSelector((state) => state.chat.chats[state.chat.currentChatId]);
  const phase = useSelector((state) => state.chat.generating[state.chat.currentChatId]);
  const generating = Boolean(phase);

  const { scrollRef, contentRef, showJump, pin } = useStickToBottom();

  const messages = chat?.messages ?? [];
  const lastMessage = messages[messages.length - 1];
  const chatId = chat?.id;
  const loaded = chat?.loaded;

  // Opened conversations fade in as a whole. In one that starts here, the
  // messages make their own entrance.
  const [opened] = useState(() => !chat?.isTemp);

  // Opening a chat: start at the latest message
  useLayoutEffect(() => {
    pin(true);
  }, [loaded, pin]);

  // A new message was added (user sent / regenerate): follow it
  const count = useRef(messages.length);
  useEffect(() => {
    const added = messages.length !== count.current;
    count.current = messages.length;
    if (added && (lastMessage?.role === "user" || lastMessage?.status === "streaming")) pin();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [messages.length]);

  const handleRegenerate = useCallback(() => onRegenerate(chatId), [onRegenerate, chatId]);
  const handleRetry = useCallback((message) => onRetry(chatId, message), [onRetry, chatId]);
  const handleFeedback = useCallback(
    (message, value) => onFeedback(chatId, message, value),
    [onFeedback, chatId],
  );

  return (
    <div className="relative min-h-0 flex-1">
      <div
        ref={scrollRef}
        className="hermes-scrollbar h-full overflow-y-auto overscroll-contain [overflow-anchor:none]"
      >
        <div
          ref={contentRef}
          className="mx-auto w-full max-w-[720px] px-4 pb-12 pt-8 sm:px-6 md:pt-12"
        >
          {chat && !loaded ? (
            <MessagesSkeleton />
          ) : (
            <div className={`space-y-8 ${opened ? "animate-fade-in" : ""}`}>
              {messages.map((message, index) => {
                const isLast = index === messages.length - 1;
                return (
                  <Message
                    key={message.localId}
                    message={message}
                    // Only the last message uses these; the rest stay memoized
                    phase={isLast ? phase : undefined}
                    canRegenerate={isLast && !generating}
                    onRegenerate={handleRegenerate}
                    onRetry={handleRetry}
                    onFeedback={handleFeedback}
                  />
                );
              })}

              {/* Last prompt never got an answer (e.g. a failed earlier session) */}
              {!generating && lastMessage?.role === "user" && !chat.isTemp && (
                <div className="animate-fade-in flex items-center gap-3 text-[13.5px] text-muted sm:pl-10">
                  <span>No response was generated for this message.</span>
                  <button
                    type="button"
                    onClick={handleRegenerate}
                    className="flex h-8 items-center gap-1.5 rounded-lg border border-line px-3 font-medium text-fg transition-colors duration-150 hover:bg-surface-2"
                  >
                    <RotateCcw size={14} strokeWidth={1.5} />
                    Retry
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Fade the conversation into the composer */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-6 bg-gradient-to-t from-[var(--page-foot)] to-transparent" />

      <button
        type="button"
        onClick={() => pin()}
        aria-label="Scroll to latest message"
        tabIndex={showJump ? 0 : -1}
        className={`absolute bottom-3 left-1/2 flex h-9 w-9 -translate-x-1/2 items-center justify-center rounded-full border border-line bg-surface text-fg shadow-soft transition-[opacity,translate] duration-200 ease-out ${
          showJump ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-1 opacity-0"
        }`}
      >
        <ArrowDown size={17} strokeWidth={1.5} />
      </button>
    </div>
  );
};

export default memo(MessageList);
