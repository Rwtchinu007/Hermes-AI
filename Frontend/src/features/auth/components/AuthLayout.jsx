import { Link } from "react-router";

import bgimage from "../../../assets/auth_assets/img/bg-image.png";
import Logo from "../../ui/components/Logo";

/* Right-hand artwork panel (desktop only) */
const Showcase = () => (
  <div className="relative hidden overflow-hidden md:block">
    <img
      src={bgimage}
      alt=""
      className="absolute inset-0 h-full w-full object-cover object-[75%_50%]"
    />
    <div className="absolute inset-0 bg-linear-to-t from-black/65 to-transparent to-45%" />

    {/* Last line sits level with the form's footer */}
    <div className="absolute bottom-7 left-10 whitespace-nowrap">
      <p className="text-[21px] leading-[22px] font-medium tracking-[-0.03em] text-[#f6f1ea]">
        Think it. Ask it. Know it.
      </p>
      <p className="mt-1.5 text-[12.5px] leading-5 text-[#f6f1ea]/75">
        Your AI, connected to the live web.
      </p>
    </div>
  </div>
);

/*
  Shared shell for login / signup / verify pages.
  The card always fits in one screen, with space around it.
  Always uses the dark palette so it matches the artwork.
*/
const AuthLayout = ({ title, subtitle, children, footer }) => (
  <main
    data-theme="dark"
    className="relative flex h-[100dvh] w-full items-center justify-center overflow-hidden bg-[#0e0f11] p-4 font-auth text-fg sm:p-8 lg:p-10"
  >
    {/* Background artwork */}
    <img
      src={bgimage}
      alt=""
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full scale-105 object-cover blur-[3px]"
    />
    <div className="pointer-events-none absolute inset-0 bg-black/55" />

    <div className="relative z-10 grid max-h-full w-full max-w-[980px] max-md:max-w-[330px] overflow-hidden rounded-2xl border border-white/20 bg-white/[0.03] shadow-[0_30px_80px_rgba(0,0,0,0.55)] backdrop-blur-[6px] md:h-full md:max-h-[664px] md:grid-cols-2">
      {/* Form panel (scrolls internally only on very short screens) */}
      <div className="hermes-scrollbar flex min-h-0 flex-col overflow-y-auto bg-[#0e0f11]/80 px-5 py-5 md:px-10 md:py-7">
        <Link
          to="/"
          aria-label="Hermes.ai home"
          className="w-fit shrink-0 rounded"
        >
          <Logo size={22} />
        </Link>

        <div className="mx-auto my-auto w-full max-w-[340px] py-4 max-md:pb-1 max-md:pt-5">
          {/* Heading group */}
          <header className="mb-5 max-md:mb-4">
            <h1 className="text-[21px] font-semibold leading-tight tracking-[-0.02em] text-white max-md:text-[18px] max-md:font-medium">
              {title}
            </h1>
            {subtitle && (
              <p className="mt-1 text-[12.5px] leading-relaxed text-white/55 max-md:text-[12px]">{subtitle}</p>
            )}
          </header>

          {children}
        </div>

        {footer && (
          <p className="shrink-0 text-center text-[12px] leading-5 text-white/50 max-md:mt-3">
            {footer}
          </p>
        )}
      </div>

      <Showcase />
    </div>
  </main>
);

export const AuthLink = ({ to, children }) => (
  <Link
    to={to}
    className="rounded font-medium text-[#fff4b3] underline-offset-4 hover:text-white hover:underline"
  >
    {children}
  </Link>
);

export default AuthLayout;
