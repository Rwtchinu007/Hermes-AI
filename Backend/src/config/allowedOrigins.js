const DEV_ORIGIN = "http://localhost:5173"; // Vite dev server

// Origins allowed to call the API and open sockets. FRONTEND_URL is the public
// URL (also used in email links); the Vite dev server is allowed in addition to
// it, except in production.
export function getAllowedOrigins() {
  const origins = [process.env.FRONTEND_URL || DEV_ORIGIN];
  if (process.env.NODE_ENV !== "production") origins.push(DEV_ORIGIN);
  return [...new Set(origins)];
}
