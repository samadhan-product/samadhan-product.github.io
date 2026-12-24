import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { profile } from "../data/profile";
import { NAV_LINKS } from "../data/navLinks";
import { useTheme } from "../hooks/useTheme";
import { SketchButton, Star } from "./sketch/Sketch";

const CTA_KEY = "work-with-me";
const MENU_LINKS = NAV_LINKS.filter((l) => l.key !== CTA_KEY);
const CTA = NAV_LINKS.find((l) => l.key === CTA_KEY);

function LinkedInIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6" aria-hidden="true" focusable="false">
      <path
        fill="currentColor"
        d="M4.98 3.5C4.98 4.88 3.87 6 2.5 6S0 4.88 0 3.5 1.12 1 2.5 1 4.98 2.12 4.98 3.5zM.4 8h4.2v14H.4V8zm7.1 0h4v1.9h.06c.56-1.06 1.93-2.18 3.97-2.18 4.25 0 5.04 2.8 5.04 6.44V22h-4.2v-6.9c0-1.65-.03-3.77-2.3-3.77-2.3 0-2.65 1.8-2.65 3.65V22H7.5V8z"
        transform="translate(1.5 0)"
      />
    </svg>
  );
}

function ThemeToggle({ isDark, toggle, className = "" }) {
  return (
    <button
      type="button"
      onClick={toggle}
      className={`inline-flex h-10 w-10 items-center justify-center rounded-full text-ink/70 transition-colors hover:text-sun-ink ${className}`}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      data-testid="theme-toggle"
    >
      <svg viewBox="0 0 24 24" className="sk-svg h-5 w-5" aria-hidden="true" focusable="false">
        {isDark ? (
          <>
            <path d="M12 7.5C15 7.4 16.6 9.6 16.5 12C16.4 14.8 14.4 16.6 12 16.5C9.2 16.4 7.4 14.4 7.5 12C7.6 9.4 9.6 7.6 12 7.5Z" stroke="currentColor" strokeWidth="1.8" />
            <path d="M12 2.5V4.5M12 19.5V21.5M2.5 12H4.5M19.5 12H21.5M5.2 5.2L6.6 6.6M17.4 17.4L18.8 18.8M5.2 18.8L6.6 17.4M17.4 6.6L18.8 5.2" stroke="currentColor" strokeWidth="1.8" />
          </>
        ) : (
          <path d="M19.5 14.5C18.3 17.5 15.5 19.6 12.2 19.5C8 19.4 4.6 16 4.5 11.8C4.4 8.5 6.5 5.7 9.5 4.5C8.8 6 8.6 7.6 9 9.3C9.7 12.3 12.3 14.8 15.4 15.1C16.9 15.3 18.3 15.1 19.5 14.5Z" stroke="currentColor" strokeWidth="1.8" />
        )}
      </svg>
    </button>
  );
}

export default function Navigation() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const { isDark, toggle } = useTheme();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const close = () => setOpen(false);

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:bg-sun focus:px-4 focus:py-2 focus:text-paper"
      >
        Skip to content
      </a>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-[background-color,box-shadow] duration-300 ${
          scrolled ? "bg-paper/90 shadow-[0_1px_0_rgb(var(--sk-ink)/0.08)] backdrop-blur-md" : ""
        }`}
        data-testid="top-nav"
      >
        <div className="mx-auto grid max-w-7xl grid-cols-[auto_1fr_auto] items-center gap-4 px-6 py-3 md:px-12 md:py-4">
          <a href="#top" className="group flex items-center gap-1.5" data-testid="nav-logo" aria-label={`${profile.name} — home`}>
            <span className="font-hand text-[1.75rem] font-bold leading-none text-ink">
              Samadhan<span className="text-sun-ink">.</span>
            </span>
            <Star className="h-6 w-6 -translate-y-2 transition-transform duration-500 group-hover:rotate-12" eager />
          </a>

          <nav aria-label="Primary" className="hidden items-center justify-center gap-6 min-[1180px]:flex">
            {MENU_LINKS.map((item) => (
              <a
                key={item.key}
                href={item.href}
                className="sk-link whitespace-nowrap text-[15px] font-medium text-ink/80 transition-colors hover:text-ink"
                data-testid={`nav-link-${item.key}`}
              >
                {item.blogDot ? (
                  <span className="inline-flex items-center gap-1.5">
                    <span className="inline-block h-1.5 w-1.5 rounded-full bg-sun" aria-hidden="true" />
                    {item.label}
                  </span>
                ) : (
                  item.label
                )}
              </a>
            ))}
          </nav>

          <div className="flex items-center justify-end gap-2 md:gap-3">
            <a
              href={profile.social.linkedin}
              target="_blank"
              rel="noreferrer"
              className="hidden h-10 w-10 items-center justify-center text-ink/80 transition-colors hover:text-sun-ink sm:inline-flex"
              aria-label="LinkedIn profile"
            >
              <LinkedInIcon />
            </a>
            <ThemeToggle isDark={isDark} toggle={toggle} className="hidden md:inline-flex" />
            <SketchButton href={CTA.href} size="sm" className="hidden sm:inline-flex" data-testid="nav-link-work-with-me">
              {CTA.label}
            </SketchButton>
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              className="inline-flex h-11 w-11 items-center justify-center min-[1180px]:hidden"
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              aria-controls="mobile-menu"
              data-testid="nav-toggle"
            >
              <svg viewBox="0 0 32 32" className="sk-svg h-8 w-8 text-ink" aria-hidden="true" focusable="false">
                {open ? (
                  <path d="M8 8C14 13 19 19 24 24M24 8C18 14 13 19 8 24" stroke="currentColor" strokeWidth="2.4" />
                ) : (
                  <path d="M5 10C13 9 20 10.5 27 9.5M5 16.5C11 16 19 17 27 16M5 23C12 22.5 18 23.5 22 23" stroke="currentColor" strokeWidth="2.4" />
                )}
              </svg>
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {open ? (
          <motion.div
            id="mobile-menu"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="sk-grain fixed inset-0 z-40 overflow-y-auto bg-paper min-[1180px]:hidden"
            data-testid="nav-mobile-sheet"
          >
            <nav aria-label="Mobile" className="flex min-h-full flex-col justify-center gap-3 px-8 py-24">
              {NAV_LINKS.map((item, i) => (
                <motion.a
                  key={item.key}
                  href={item.href}
                  onClick={close}
                  initial={{ x: -16, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1], delay: 0.04 + i * 0.04 }}
                  className={`font-hand text-4xl font-bold sm:text-5xl ${item.key === CTA_KEY ? "text-sun-ink" : "text-ink"}`}
                  data-testid={`nav-mobile-link-${item.key}`}
                >
                  {item.label}
                </motion.a>
              ))}
              <div className="mt-6 flex items-center gap-4 text-ink/80">
                <a href={profile.social.linkedin} target="_blank" rel="noreferrer" className="inline-flex h-11 w-11 items-center justify-center" aria-label="LinkedIn profile">
                  <LinkedInIcon />
                </a>
                <ThemeToggle isDark={isDark} toggle={toggle} />
              </div>
            </nav>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
