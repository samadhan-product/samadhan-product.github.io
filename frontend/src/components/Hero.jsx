import { consulting } from "../data/consulting";
import { profile } from "../data/profile";
import { Arrow, SketchButton, Write, Draw, P } from "./sketch/Sketch";
import { HeroIllustration } from "./sketch/Illustrations";

const HEADLINE = [
  { text: "AI Product Leader for" },
  { text: "AI-Native Products, Agentic Workflows", hl: true },
  { text: "and" },
  { text: "Product", hl: true },
  { text: "Transformation", hl: true, under: true }
];

export default function Hero() {
  return (
    <section id="top" className="relative flex min-h-[100svh] flex-col overflow-hidden" data-testid="hero-section">
      <div className="mx-auto grid w-full max-w-7xl flex-1 grid-cols-1 items-center gap-12 px-6 pb-12 pt-28 md:px-12 md:pt-36 lg:grid-cols-12 lg:gap-8">
        <div className="lg:col-span-7">
          <p className="sk-rise mb-6 flex items-center gap-3 font-hand text-xl text-dim md:text-2xl" style={{ "--d": "0s" }}>
            <span data-testid="hero-meta-location">
              {profile.name} · {profile.location}
            </span>
            <Arrow className="h-6 w-12 rotate-12 text-dim" eager />
          </p>

          <Write
            as="h1"
            parts={HEADLINE}
            star
            eager
            start={0.1}
            className="font-hand text-[clamp(2.5rem,5vw,4.9rem)] font-bold leading-[1.04] text-ink"
            data-testid="hero-heading"
          />

          <p
            className="sk-rise mt-8 max-w-xl text-lg leading-relaxed text-ink/80 md:text-xl"
            style={{ "--d": "0.9s" }}
          >
            {consulting.heroSubcopy}
          </p>

          <div className="sk-rise mt-10 flex flex-wrap items-center gap-x-5 gap-y-4" style={{ "--d": "1.1s" }}>
            <SketchButton href="/work-with-me/" data-testid="hero-work-with-me">
              Work With Me
            </SketchButton>
            <SketchButton href="/case-studies/" variant="ghost" arrow={false} data-testid="hero-case-studies">
              View AI Product Case Studies
            </SketchButton>
            <a
              href="/portfolio/"
              className="sk-link font-hand text-xl font-bold text-ink/90 hover:text-ink"
              data-testid="hero-portfolio-button"
            >
              Portfolio →
            </a>
          </div>
        </div>

        <div className="mx-auto w-full max-w-[560px] lg:col-span-5">
          <HeroIllustration className="h-auto w-full" />
        </div>
      </div>

      <a
        href="#about"
        className="sk-rise mx-auto mb-6 flex flex-col items-center font-hand text-lg text-dim transition-colors hover:text-ink"
        style={{ "--d": "1.6s" }}
      >
        <span>scroll</span>
        <Draw viewBox="0 0 24 48" className="sk-bob h-10 w-5" eager>
          <P d="M12 2C10 16 14 28 12 44" delay={1.8} dur={0.5} />
          <P d="M5 36L12 45L19 36" delay={2.2} dur={0.25} />
        </Draw>
      </a>
    </section>
  );
}
