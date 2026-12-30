// HTML templates for the verification email and the pages shown after the
// user clicks the verification link.

// Same palette as the sign-in pages (AuthLayout.jsx)
const HIGHLIGHT = "#fff4b3";
const ERROR = "#fca5a5";

const escapeHtml = (value = "") =>
  String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

// ---------------------------------------------------------------------------
// Verification email (table layout + inline styles for email-client support)
// ---------------------------------------------------------------------------
export function verificationEmail({ username, link }) {
  const name = escapeHtml(username);
  const href = escapeHtml(link);
  // Hosted PNG/JPG: most email clients don't render SVG
  const logoSrc = escapeHtml(new URL("/email-logo.png", link).href);
  const heroSrc = escapeHtml(new URL("/email-hero.jpg", link).href);
  const font =
    "'Montserrat','Segoe UI',-apple-system,BlinkMacSystemFont,Helvetica,Arial,sans-serif";

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="color-scheme" content="dark" />
  <meta name="supported-color-schemes" content="dark" />
  <title>Verify your email</title>
  <link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600&display=swap" rel="stylesheet" />
  <style>
    :root { color-scheme: dark; supported-color-schemes: dark; }
    @media only screen and (max-width: 560px) {
      .container { width: 100% !important; }
      .px { padding-left: 24px !important; padding-right: 24px !important; }
      .title { font-size: 21px !important; }
    }
  </style>
</head>
<body style="margin:0;padding:0;background:#0e0f11;">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;">
    Confirm your email to activate your Hermes.ai account.
  </div>

  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#0e0f11" style="background:#0e0f11;">
    <tr>
      <td align="center" style="padding:32px 16px;">

        <table role="presentation" class="container" width="520" cellpadding="0" cellspacing="0" border="0" style="width:520px;max-width:520px;">

          <!-- Card -->
          <tr>
            <td bgcolor="#17181b" style="background:#17181b;border:1px solid #34363b;border-radius:16px;overflow:hidden;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">

                <!-- Artwork -->
                <tr>
                  <td bgcolor="#2a1210" style="background:#2a1210;border-radius:15px 15px 0 0;font-size:0;line-height:0;">
                    <img src="${heroSrc}" width="520" alt="" style="display:block;width:100%;height:auto;border:0;border-radius:15px 15px 0 0;" />
                  </td>
                </tr>

                <!-- Logo -->
                <tr>
                  <td class="px" style="padding:28px 40px 0;font-family:${font};font-size:18px;font-weight:600;color:#f6f1ea;">
                    <img src="${logoSrc}" width="106" height="22" alt="hermes.ai" style="display:block;border:0;width:106px;height:22px;" />
                  </td>
                </tr>

                <tr>
                  <td class="px" style="padding:26px 40px 0;font-family:${font};">
                    <h1 class="title" style="margin:0;font-family:${font};font-size:23px;line-height:1.3;font-weight:600;letter-spacing:-0.5px;color:#ffffff;">
                      Welcome, ${name}
                    </h1>
                  </td>
                </tr>

                <tr>
                  <td class="px" style="padding:8px 40px 0;font-family:${font};font-size:14px;line-height:1.7;color:#a9aaad;">
                    Thanks for signing up for Hermes.ai. Confirm your email
                    address to activate your account and start chatting.
                  </td>
                </tr>

                <!-- Button -->
                <tr>
                  <td class="px" style="padding:24px 40px 0;">
                    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                      <tr>
                        <td align="center" bgcolor="#ffffff" style="background:#ffffff;border-radius:8px;">
                          <a href="${href}" target="_blank"
                             style="display:block;padding:13px 24px;font-family:${font};font-size:14px;line-height:1.4;font-weight:600;color:#000000;text-decoration:none;border-radius:8px;">
                            Verify email address
                          </a>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>

                <!-- Fallback link -->
                <tr>
                  <td class="px" style="padding:20px 40px 32px;font-family:${font};font-size:12px;line-height:1.7;color:#8f9094;">
                    Button not working? Paste this link into your browser:<br />
                    <a href="${href}" style="color:${HIGHLIGHT};word-break:break-all;text-decoration:none;">${href}</a>
                  </td>
                </tr>

              </table>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td align="center" style="padding:20px 8px 0;font-family:${font};font-size:12px;line-height:1.7;color:#8f9094;">
              <span style="color:#f6f1ea;font-weight:500;">Think it. Ask it. Know it.</span><br />
              If you didn&rsquo;t create a Hermes.ai account, you can safely ignore this email.
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

// ---------------------------------------------------------------------------
// Page shown after clicking the verification link
// ---------------------------------------------------------------------------
// Plain-HTML twin of the frontend's AuthLayout: keep the two in step
function statusPage({
  title,
  icon,
  heading,
  message,
  note,
  buttonLabel,
  buttonHref,
  tone,
  redirectSeconds = 0,
}) {
  const accent = tone === "error" ? ERROR : HIGHLIGHT;

  const redirectScript = redirectSeconds
    ? `<script>
    (function () {
      var left = ${Number(redirectSeconds)};
      var el = document.getElementById("count");
      var timer = setInterval(function () {
        left -= 1;
        if (el) el.textContent = left;
        if (left <= 0) { clearInterval(timer); window.location.href = ${JSON.stringify(buttonHref)}; }
      }, 1000);
    })();
  </script>`
    : "";

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(title)} | Hermes.ai</title>
  <link rel="icon" type="image/svg+xml" href="/favicon.svg?v=2" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@400..600&display=swap" rel="stylesheet" />
  <style>
    *, *::before, *::after { margin: 0; padding: 0; box-sizing: border-box; }

    /* On html too, so body clips the scaled background itself. Otherwise phones
       zoom out to fit it. */
    html { overflow: hidden; background: #0e0f11; }

    body {
      position: relative;
      height: 100vh;
      height: 100dvh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 16px;
      overflow: hidden;
      background: #0e0f11;
      color: #f2f2f2;
      font-family: "Montserrat", ui-sans-serif, system-ui, sans-serif;
      -webkit-font-smoothing: antialiased;
    }

    .bg {
      position: absolute;
      inset: 0;
      background: url("/auth-bg.jpg") center / cover;
      filter: blur(3px);
      transform: scale(1.05);
    }
    .shade { position: absolute; inset: 0; background: rgba(0, 0, 0, 0.55); }

    .card {
      position: relative;
      display: grid;
      width: 100%;
      max-width: 330px;
      max-height: 100%;
      overflow: hidden;
      border: 1px solid rgba(255, 255, 255, 0.2);
      border-radius: 16px;
      background: rgba(255, 255, 255, 0.03);
      box-shadow: 0 30px 80px rgba(0, 0, 0, 0.55);
      -webkit-backdrop-filter: blur(6px);
      backdrop-filter: blur(6px);
    }

    .panel {
      display: flex;
      flex-direction: column;
      min-height: 0;
      overflow-y: auto;
      padding: 20px;
      background: rgba(14, 15, 17, 0.8);
    }

    .logo { display: flex; align-items: center; gap: 7px; width: fit-content; }
    .logo .mark { width: 22px; height: 22px; display: block; }
    .logo .wordmark { height: 15px; width: auto; display: block; }

    .content { width: 100%; max-width: 340px; margin: auto; padding: 20px 0 4px; }

    h1 {
      font-size: 18px;
      font-weight: 500;
      line-height: 1.25;
      letter-spacing: -0.02em;
      color: #fff;
    }
    .message { margin-top: 4px; font-size: 12px; line-height: 1.625; color: rgba(255, 255, 255, 0.55); }
    .message strong { color: #fff; font-weight: 500; overflow-wrap: anywhere; }

    .icon {
      width: 48px;
      height: 48px;
      margin: 16px auto;
      display: grid;
      place-items: center;
      color: ${accent};
      background: ${accent}1a;
      border: 1px solid ${accent}4d;
      border-radius: 12px;
      box-shadow: 0 0 40px ${accent}40;
    }
    .icon svg { width: 26px; height: 26px; }

    .note {
      padding: 16px;
      font-size: 12.5px;
      line-height: 1.625;
      color: rgba(255, 255, 255, 0.55);
      background: rgba(255, 255, 255, 0.04);
      border: 1px solid rgba(255, 255, 255, 0.1);
      border-radius: 10px;
    }
    .note span { color: #fff; font-variant-numeric: tabular-nums; }

    .button {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      height: 38px;
      margin-top: 24px;
      background: #fff;
      color: #000;
      border-radius: 10px;
      font-size: 13px;
      font-weight: 500;
      text-decoration: none;
    }
    .button:hover { background: #f4f1ec; }
    .button:focus-visible { outline: 2px solid ${HIGHLIGHT}; outline-offset: 2px; }
    .button svg { width: 16px; height: 16px; }

    .art { display: none; }

    @media (min-width: 640px) { body { padding: 32px; } }

    @media (min-width: 768px) {
      .card { grid-template-columns: 1fr 1fr; max-width: 980px; height: 100%; max-height: 664px; }
      .panel { padding: 28px 40px; }
      .content { padding: 16px 0; }
      h1 { font-size: 21px; font-weight: 600; }
      .message { font-size: 12.5px; }
      .icon { width: 56px; height: 56px; margin: 20px auto 24px; }
      .button { height: 40px; font-weight: 600; }

      .art {
        position: relative;
        display: block;
        background:
          linear-gradient(to top, rgba(0, 0, 0, 0.65), transparent 45%),
          url("/auth-bg.jpg") 75% 50% / cover;
      }
      .caption { position: absolute; bottom: 28px; left: 40px; white-space: nowrap; color: #f6f1ea; }
      .caption b { display: block; font-size: 21px; font-weight: 500; line-height: 22px; letter-spacing: -0.03em; }
      .caption span { display: block; margin-top: 6px; font-size: 12.5px; line-height: 20px; opacity: 0.75; }
    }
  </style>
</head>
<body>
  <div class="bg"></div>
  <div class="shade"></div>

  <main class="card">
    <section class="panel">
      <a class="logo" href="/" aria-label="Hermes.ai home"><img class="mark" src="/favicon.svg?v=2" alt="" /><img class="wordmark" src="/wordmark-light.svg" alt="" /></a>

      <div class="content">
        <h1>${heading}</h1>
        <p class="message">${message}</p>
        <div class="icon">${icon}</div>
        <p class="note">${note}</p>
        <a class="button" href="${escapeHtml(buttonHref)}">${escapeHtml(buttonLabel)}${ARROW_ICON}</a>
      </div>
    </section>

    <div class="art">
      <p class="caption"><b>Think it. Ask it. Know it.</b><span>Your AI, connected to the live web.</span></p>
    </div>
  </main>
  ${redirectScript}
</body>
</html>`;
}

const svg = (paths) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${paths}</svg>`;

const CHECK_ICON = svg('<path d="M20 6 9 17l-5-5"/>');
const ALERT_ICON = svg('<circle cx="12" cy="12" r="10"/><path d="M12 8v4M12 16h.01"/>');
const ARROW_ICON = svg('<path d="M5 12h14M13 6l6 6-6 6"/>');

const REDIRECT_SECONDS = 8;

export function emailVerifiedPage({ username }) {
  return statusPage({
    title: "Email verified",
    icon: CHECK_ICON,
    heading: "You&rsquo;re all set",
    message: `Thanks, <strong>${escapeHtml(username)}</strong>. Your email is verified and your account is ready.`,
    note: `We&rsquo;ll take you to sign in automatically in <span id="count">${REDIRECT_SECONDS}</span>s.`,
    buttonLabel: "Continue to sign in",
    buttonHref: "/login",
    redirectSeconds: REDIRECT_SECONDS,
  });
}

export function verificationFailedPage() {
  return statusPage({
    title: "Link not valid",
    icon: ALERT_ICON,
    heading: "This link isn&rsquo;t valid",
    message: "We couldn&rsquo;t verify your email with this link.",
    note: "Make sure you opened the full link from the email. If you&rsquo;ve already verified, just sign in. Otherwise, create your account again.",
    buttonLabel: "Back to sign in",
    buttonHref: "/login",
    tone: "error",
  });
}
