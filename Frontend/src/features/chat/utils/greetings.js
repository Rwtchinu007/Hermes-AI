/*
  Time-of-day welcome lines. "{name}" is replaced with the user's name.
  One is picked at random each time the home screen opens, never repeating
  the line shown last time.
*/
const POOLS = {
  morning: [
    "Good morning, {name}",
    "Ready when you are, {name}",
    "Let's plan the day, {name}",
    "Let's get started, {name}",
  ],
  afternoon: [
    "Good afternoon, {name}",
    "Let's keep the momentum, {name}",
    "Ready when you are, {name}",
    "Let's pick up where you left off, {name}",
  ],
  evening: [
    "Good evening, {name}",
    "Ready when you are, {name}",
    "Let's wrap up the day, {name}",
    "What's next, {name}?",
  ],
  night: [
    "Good evening, {name}",
    "Ready when you are, {name}",
    "Working late, {name}?",
    "Let's finish strong, {name}",
  ],
};

export const partOfDay = (hour = new Date().getHours()) =>
  hour >= 5 && hour < 12
    ? "morning"
    : hour >= 12 && hour < 17
      ? "afternoon"
      : hour >= 17 && hour < 21
        ? "evening"
        : "night";

const LAST_KEY = "hermes-last-greeting";

export function pickGreeting(name) {
  const pool = POOLS[partOfDay()];
  let last = null;
  try {
    last = sessionStorage.getItem(LAST_KEY);
  } catch {
    /* storage unavailable */
  }
  const options = pool.filter((line) => line !== last);
  const line = options[Math.floor(Math.random() * options.length)];
  try {
    sessionStorage.setItem(LAST_KEY, line);
  } catch {
    /* ignore */
  }
  return name
    ? line.replace("{name}", name)
    : line.replace(/,? ?\{name\}/, "").replace(/\s+([?.])/, "$1");
}
