import { Section, Reveal } from "./Reveal";
import { profile } from "../data/profile";

function Marquee({ items, reverse = false, testId }) {
  return (
    <div className="marquee-pause flex overflow-hidden" data-testid={testId} aria-hidden="true">
      <div className={`flex shrink-0 items-center gap-10 pr-10 ${reverse ? "marquee-track-reverse" : "marquee-track"}`}>
        {[...items, ...items].map((s, i) => (
          <span key={`${s}-${i}`} className="flex shrink-0 items-center gap-10 font-hand text-5xl font-bold text-ink/90 md:text-7xl">
            <span>{s}</span>
            <span className="text-sun-ink">✦</span>
          </span>
        ))}
      </div>
    </div>
  );
}

export default function Skills() {
  const half = Math.ceil(profile.skills.length / 2);

  return (
    <Section id="skills" label="06 / Skills" alt className="overflow-hidden">
      <div className="mb-16 grid grid-cols-1 gap-10 md:grid-cols-12">
        <h2 className="font-hand text-[clamp(2.4rem,5.2vw,4.6rem)] font-bold leading-[1.02] text-ink md:col-span-8">
          Tools, methods &amp; <span className="text-sun-ink">mental models.</span>
        </h2>
        <p className="text-lg text-ink/70 md:col-span-4 md:self-end">
          A non-exhaustive list of things I reach for when building AI-first products.
        </p>
      </div>

      <div className="-mx-6 space-y-4 md:-mx-12">
        <Marquee items={profile.skills.slice(0, half)} testId="skills-marquee-a" />
        <Marquee items={profile.skills.slice(half)} reverse testId="skills-marquee-b" />
      </div>

      <ul className="mt-20 flex flex-wrap gap-x-4 gap-y-5">
        {profile.skills.map((s, i) => (
          <Reveal
            as="li"
            key={s}
            delay={(i % 8) * 0.03}
            className={`sk-frame px-5 py-2.5 text-lg ${["-rotate-1", "rotate-1", "rotate-0", "-rotate-2"][i % 4]}`}
            style={{ color: "rgb(var(--sk-ink) / 0.75)" }}
            data-testid={`skill-cell-${i}`}
          >
            <span className="text-ink">{s}</span>
          </Reveal>
        ))}
      </ul>
    </Section>
  );
}
