import { useState } from "react";
import { useSelector } from "react-redux";
import { BookOpen, CodeXml, Globe, Lightbulb } from "lucide-react";
import { pickGreeting } from "../utils/greetings";
import { HermesMark } from "../../ui/components/Logo";

const SUGGESTIONS = [
  {
    icon: BookOpen,
    label: "Explain a topic",
    prompt: "Explain how large language models work, in simple terms with an analogy.",
  },
  {
    icon: CodeXml,
    label: "Write or debug code",
    prompt: "Help me debug this code. Here's what it should do and the error I get:\n\n",
  },
  {
    icon: Globe,
    label: "Research something",
    prompt: "Research the latest developments in renewable energy and summarize the key points with sources.",
  },
  {
    icon: Lightbulb,
    label: "Brainstorm ideas",
    prompt: "Help me brainstorm ideas for a weekend side project I could build and show in my portfolio.",
  },
];

const capitalize = (value = "") => value.charAt(0).toUpperCase() + value.slice(1);

/*
  Welcome screen, in two parts placed above and below the message box. The
  box itself belongs to the page, so it can glide into the conversation
  instead of being rebuilt there. `data-leaving` lets StageTransition fade
  these out when the chat starts.
*/

export const WelcomeGreeting = () => {
  const user = useSelector((state) => state.auth.user);
  const name = capitalize(user?.username?.split(/[_\s]/)[0]);
  // A fresh time-of-day line each time the home screen opens
  const [greeting] = useState(() => pickGreeting(name));

  return (
    <div className="flex flex-[1_0_auto] flex-col justify-end px-4 pt-10 sm:px-6">
      <div
        data-leaving
        className="animate-fade-up mx-auto flex w-full max-w-[720px] flex-col items-center pb-9 text-center"
      >
        <HermesMark size={44} className="mb-6" />

        <h1 className="text-balance font-display text-[22px] font-semibold leading-tight tracking-[-0.025em] text-fg sm:text-[27px]">
          {greeting}
        </h1>
      </div>
    </div>
  );
};

export const WelcomeSuggestions = ({ onSuggestion }) => (
  <div className="flex-[1_0_auto] px-4 pb-16 sm:px-6">
    <div
      data-leaving
      className="mx-auto mt-6 flex w-full max-w-[720px] flex-wrap justify-center gap-2"
    >
      {SUGGESTIONS.map(({ icon, label, prompt }, index) => {
        const Icon = icon;
        return (
          <button
            key={label}
            type="button"
            onClick={() => onSuggestion(prompt)}
            style={{ "--i": index }}
            className="animate-stagger group flex h-8 items-center gap-2 rounded-lg border border-line px-3 text-[13px] text-fg/80 transition-colors duration-150 ease-out hover:border-blue-line hover:bg-surface-2 hover:text-fg"
          >
            <Icon
              size={14}
              strokeWidth={1.5}
              className="text-muted transition-colors duration-150 group-hover:text-blue"
            />
            {label}
          </button>
        );
      })}
    </div>
  </div>
);
