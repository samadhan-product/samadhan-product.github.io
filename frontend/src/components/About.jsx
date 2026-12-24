import { Section, Heading, Reveal } from "./Reveal";
import { Draw, P, Star } from "./sketch/Sketch";
import { profile } from "../data/profile";
import { consulting } from "../data/consulting";

const FACTS = [
  { k: "Role", v: "AI Product Leader" },
  { k: "Focus", v: "InsurTech · AI/ML" },
  { k: "Experience", v: profile.years },
  { k: "Open to", v: "Senior PM / Dir roles" }
];

function Portrait() {
  return (
    <div className="relative mx-auto max-w-sm md:mx-0">
      {/* offset hand-drawn frame behind the photo */}
      <Draw viewBox="0 0 400 500" preserveAspectRatio="none" className="absolute -inset-0 translate-x-4 translate-y-4 text-ink/50" amount={0.2}>
        <P d="M8 12C130 6 270 9 392 6C395 170 393 330 396 494C270 497 130 495 6 497C4 330 7 170 5 16" w={1.6} dur={1.6} />
      </Draw>
      <div className="relative aspect-[4/5] -rotate-1 overflow-hidden bg-chalk">
        <img
          src="/images/portrait.jpeg"
          alt={`Portrait of ${profile.name}`}
          className="h-full w-full object-cover object-[center_20%] grayscale-[15%]"
          loading="lazy"
          decoding="async"
          data-testid="about-portrait"
        />
      </div>
      {/* tape strips */}
      <span className="absolute -top-3 left-8 h-6 w-20 -rotate-6 bg-sun/80" aria-hidden="true" />
      <span className="absolute -bottom-2 right-6 h-6 w-16 rotate-3 bg-sun/80" aria-hidden="true" />
      <Star className="absolute -right-6 -top-8 h-14 w-14" />
      <div className="absolute -bottom-12 left-0 flex items-center gap-2 font-hand text-xl text-dim">
        <Draw viewBox="0 0 60 40" className="h-8 w-12 text-dim">
          <P d="M54 34C40 30 26 22 16 8" />
          <P d="M10 18L15 6L27 10" delay={0.5} dur={0.2} />
        </Draw>
        <span>{profile.location}</span>
      </div>
    </div>
  );
}

export default function About() {
  return (
    <Section id="about" label="About Samadhan Mishra">
      <div className="grid grid-cols-1 gap-20 md:grid-cols-12 md:gap-12">
        <div className="md:col-span-5">
          <Portrait />
        </div>

        <div className="md:col-span-7">
          <Heading parts={[{ text: "About" }, { text: "Samadhan Mishra", hl: true }]} data-testid="about-heading" />

          <Reveal as="p" className="mt-8 text-lg leading-relaxed text-ink/85 md:text-xl">
            {consulting.entityBio}
          </Reveal>

          <div className="mt-10 space-y-6 text-base leading-relaxed text-ink/70 md:text-lg">
            {profile.bio.map((p, i) => (
              <Reveal as="p" key={i} delay={0.05 + i * 0.08} data-testid={`about-paragraph-${i}`}>
                {p}
              </Reveal>
            ))}
          </div>

          <dl className="mt-14 grid grid-cols-2 gap-x-8 gap-y-8 md:grid-cols-4">
            {FACTS.map((it, i) => (
              <Reveal key={it.k} delay={i * 0.06}>
                <dt className="font-hand text-lg text-dim">{it.k}</dt>
                <dd className="mt-1 text-lg font-semibold text-ink">{it.v}</dd>
              </Reveal>
            ))}
          </dl>
          <p className="mt-10 inline-flex items-center gap-2 font-hand text-xl text-sun-ink">
            <span className="inline-block h-2 w-2 rounded-full bg-sun" aria-hidden="true" />
            available
          </p>
        </div>
      </div>
    </Section>
  );
}
