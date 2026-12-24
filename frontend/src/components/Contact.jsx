import { Section, Reveal } from "./Reveal";
import { SketchButton, Write, ArrowGlyph, Squiggle } from "./sketch/Sketch";
import { PlaneDoodle } from "./sketch/Illustrations";
import { profile } from "../data/profile";

const socials = [
  { key: "linkedin", label: "LinkedIn", href: profile.social.linkedin, handle: "/in/samadhan-mishra" },
  { key: "email", label: "Email", href: profile.social.email, handle: "me@samadhanmishra.com" }
];

export default function Contact() {
  return (
    <Section id="contact" label="Contact" className="pb-0">
      <div className="grid grid-cols-1 items-end gap-10 md:grid-cols-12">
        <Write
          as="h2"
          parts={[{ text: "Let's talk." }, { text: "Production", hl: true }, { text: "AI.", hl: true, under: true }]}
          star
          className="font-hand text-[clamp(3.2rem,8vw,7.5rem)] font-bold leading-[0.95] text-ink md:col-span-8"
          data-testid="contact-heading"
        />
        <div className="md:col-span-4">
          <PlaneDoodle className="h-auto w-full max-w-sm" />
        </div>
      </div>

      <div className="mt-16 grid grid-cols-1 gap-16 md:grid-cols-12">
        <div className="md:col-span-7">
          <Reveal as="p" className="text-lg leading-relaxed text-ink/80 md:text-xl">
            {profile.availability}. For consulting and advisory, start at{" "}
            <a href="/work-with-me/" className="sk-link font-semibold text-ink">
              Work With Me
            </a>
            —or connect on LinkedIn. I reply to most serious conversations within a business day.
          </Reveal>

          <Reveal className="mt-10 flex flex-wrap items-center gap-x-5 gap-y-4">
            <SketchButton href="/work-with-me/" data-testid="contact-work-with-me-button">
              Work With Me
            </SketchButton>
            <SketchButton href={profile.social.email} variant="ghost" arrow={false} data-testid="contact-email-button">
              Write an email
            </SketchButton>
          </Reveal>
        </div>

        <ul className="md:col-span-5">
          {socials.map((s) => (
            <li key={s.key}>
              <a
                href={s.href}
                target={s.href.startsWith("http") ? "_blank" : undefined}
                rel="noreferrer"
                className="group flex items-center justify-between gap-4 py-5"
                data-testid={`social-${s.key}`}
              >
                <span className="font-hand text-3xl font-bold text-ink transition-colors group-hover:text-sun-ink">{s.label}</span>
                <span className="flex items-center gap-3 text-base text-dim">
                  {s.handle}
                  <ArrowGlyph className="transition-transform duration-300 group-hover:translate-x-1.5" />
                </span>
              </a>
              <Squiggle className="h-3 w-full text-ink/15" />
            </li>
          ))}
        </ul>
      </div>

      <footer className="relative mt-28 overflow-hidden pt-6">
        <p
          className="select-none font-hand text-[clamp(4rem,16vw,15rem)] font-bold leading-[0.85] text-ink/90"
          data-testid="footer-name-block"
          aria-hidden="true"
        >
          SAMADHAN
        </p>
        <p
          className="select-none text-right font-hand text-[clamp(4rem,16vw,15rem)] font-bold leading-[0.85] text-ink/40"
          aria-hidden="true"
        >
          MISHRA<span className="text-sun-ink">.</span>
        </p>
        <div className="mt-10 py-6 text-sm text-dim">
          <span>© 2025 — Samadhan Mishra</span>
        </div>
      </footer>
    </Section>
  );
}
