import { Section, Heading, Reveal } from "./Reveal";
import { Draw, P, Circle, SketchButton, Squiggle, ArrowGlyph } from "./sketch/Sketch";
import { SketchIcon, BookDoodle, PencilDoodle } from "./sketch/Illustrations";
import { consulting } from "../data/consulting";
import { profile } from "../data/profile";

const SERVICE_ICONS = ["roadmap", "agents", "knowledge", "health", "operating", "advisory"];

function NumberMark({ n }) {
  return (
    <span className="relative inline-flex h-14 w-16 shrink-0 items-center justify-center font-hand text-2xl font-bold text-sun-ink">
      <Circle className="absolute inset-0 h-full w-full" />
      {String(n).padStart(2, "0")}
    </span>
  );
}

function Tick() {
  return (
    <Draw viewBox="0 0 24 24" className="mt-1 h-5 w-5 shrink-0">
      <P d="M3 13C6 15 8 18 9 20C12 13 16 8 21 4" hl w={2.4} dur={0.5} />
    </Draw>
  );
}

export function WhatIBuild() {
  return (
    <Section id="build" label="What I Help Companies Build">
      <Heading parts={[{ text: "What I help companies" }, { text: "build", hl: true, under: true }]} />
      <div className="mt-16 grid gap-x-16 gap-y-14 md:grid-cols-2">
        {consulting.buildItems.map((item, i) => (
          <Reveal as="article" key={item.title} delay={(i % 2) * 0.08} className={`flex gap-5 ${i % 2 ? "md:translate-y-10" : ""}`}>
            <NumberMark n={i + 1} />
            <div>
              <h3 className="text-xl font-bold text-ink md:text-2xl">{item.title}</h3>
              <p className="mt-3 text-base leading-relaxed text-ink/70 md:text-lg">{item.desc}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}

export function LeadershipExpertise() {
  return (
    <Section id="expertise" label="AI Product Leadership Expertise" alt>
      <div className="grid gap-12 md:grid-cols-12">
        <div className="md:col-span-5">
          <Heading parts={[{ text: "AI product leadership" }, { text: "expertise", hl: true }]} />
          <p className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-lg">
            <a href="/ai-product-leader/" className="sk-link font-semibold text-ink">
              AI Product Leader
            </a>
            <a href="/ai-product-management-consultant/" className="sk-link font-semibold text-ink">
              AI Product Management Consultant
            </a>
          </p>
        </div>
        <ul className="grid gap-x-10 gap-y-6 md:col-span-7 md:grid-cols-2">
          {consulting.expertise.map((item, i) => (
            <Reveal as="li" key={item} delay={i * 0.05} className="flex gap-3 text-lg leading-snug text-ink/85">
              <Tick />
              <span>{item}</span>
            </Reveal>
          ))}
        </ul>
      </div>
    </Section>
  );
}

export function FeaturedCaseStudies() {
  return (
    <Section id="case-studies" label="Featured Case Studies">
      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <Heading parts={[{ text: "Featured" }, { text: "case studies", hl: true }]} />
        <a href="/case-studies/" className="sk-link self-start font-hand text-2xl font-bold text-ink md:self-auto">
          View all →
        </a>
      </div>
      <ol className="mt-14">
        {consulting.caseStudies.map((cs, i) => (
          <Reveal as="li" key={cs.href} delay={i * 0.04}>
            <a
              href={cs.href}
              className="sk-hover group grid grid-cols-[3rem_1fr_auto] items-center gap-4 py-7 md:grid-cols-[5rem_1fr_16rem_auto] md:py-9"
            >
              <span className="font-hand text-2xl text-dim">{String(i + 1).padStart(2, "0")}</span>
              <span>
                <span className="block font-hand text-[clamp(1.7rem,3.2vw,2.75rem)] font-bold leading-tight text-ink transition-colors group-hover:text-sun-ink">
                  {cs.title}
                </span>
                <span className="mt-1 block text-sm text-dim md:hidden">{cs.tag}</span>
              </span>
              <span className="hidden text-base text-dim md:block">{cs.tag}</span>
              <span className="text-2xl text-ink/70 transition-transform duration-300 group-hover:translate-x-2 group-hover:text-sun-ink">
                <ArrowGlyph />
              </span>
            </a>
            <Squiggle className="h-3 w-full text-ink/15" />
          </Reveal>
        ))}
      </ol>
    </Section>
  );
}

export function ConsultingServices() {
  return (
    <Section id="services" label="Consulting Services" alt>
      <Heading parts={[{ text: "Consulting" }, { text: "services", hl: true, under: true }]} star />
      <div className="mt-16 grid gap-x-12 gap-y-16 sm:grid-cols-2 lg:grid-cols-3">
        {consulting.services.map((s, i) => (
          <Reveal key={s.href} delay={(i % 3) * 0.08}>
            <a href={s.href} className="sk-hover group flex h-full flex-col">
              <SketchIcon name={SERVICE_ICONS[i]} className="h-20 w-20 transition-transform duration-500 group-hover:-rotate-3" />
              <h3 className="mt-6 font-hand text-3xl font-bold leading-tight text-ink">{s.title}</h3>
              <p className="mt-3 flex-1 text-base leading-relaxed text-ink/70">{s.desc}</p>
              <span className="mt-5 inline-flex items-center gap-2 font-hand text-xl font-bold text-sun-ink">
                <span className="sk-link">Learn more</span>
                <ArrowGlyph className="transition-transform duration-300 group-hover:translate-x-1.5" />
              </span>
            </a>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}

export function ThoughtLeadership() {
  const items = [
    {
      href: "/blog/ai-learning/",
      title: "AI Learning",
      desc: "Structured syllabus for product leaders—LLM mechanics, model landscape, RAG, agents.",
      Doodle: BookDoodle
    },
    {
      href: "/blog/",
      title: "Blog",
      desc: "Posts on AI product leadership, filterable by tag and searchable. Pick up where you left off.",
      Doodle: PencilDoodle
    }
  ];
  return (
    <Section id="thought-leadership" label="Thought Leadership">
      <Heading parts={[{ text: "Thought" }, { text: "leadership", hl: true }]} />
      <div className="mt-14 grid gap-14 md:grid-cols-2">
        {items.map(({ href, title, desc, Doodle }, i) => (
          <Reveal key={href} delay={i * 0.1}>
            <a href={href} className="sk-hover group flex gap-6">
              <Doodle className="h-20 w-24 shrink-0" />
              <span>
                <span className="sk-link font-hand text-4xl font-bold text-ink">{title}</span>
                <span className="mt-3 block text-lg leading-relaxed text-ink/70">{desc}</span>
              </span>
            </a>
          </Reveal>
        ))}
      </div>
      <Reveal className="mt-12">
        <a href="/speaking-workshops/" className="sk-link font-hand text-2xl font-bold text-sun-ink">
          Speaking & workshops →
        </a>
      </Reveal>
    </Section>
  );
}

export function GeoFaqSection() {
  return (
    <Section id="faq" label="FAQ" alt>
      <div className="grid gap-12 md:grid-cols-12">
        <div className="md:col-span-4">
          <Heading parts={[{ text: "Questions leaders" }, { text: "ask", hl: true, under: true }]} />
        </div>
        <div className="space-y-10 md:col-span-8">
          {consulting.geoAnswers.map((item, i) => (
            <Reveal key={item.q} delay={i * 0.06}>
              <h3 className="font-hand text-3xl font-bold text-ink">
                <span className="mr-2 text-sun-ink" aria-hidden="true">?</span>
                {item.q}
              </h3>
              <p className="mt-2 text-lg leading-relaxed text-ink/75">{item.a}</p>
            </Reveal>
          ))}
          <p className="text-base text-dim">
            More answers on{" "}
            <a href="/work-with-me/" className="sk-link font-semibold text-ink">
              Work With Me
            </a>{" "}
            and service pages.
          </p>
        </div>
      </div>
    </Section>
  );
}

export function WorkWithMeSection() {
  return (
    <Section id="work-with-me" label="Work With Me">
      <Heading
        parts={[{ text: "Work with" }, { text: "me", hl: true, under: true }]}
        star
        className="!text-[clamp(3.2rem,9vw,7.5rem)]"
      />
      <Reveal as="p" className="mt-8 max-w-2xl text-lg leading-relaxed text-ink/80 md:text-xl">
        Advisory, strategy sprints, and hands-on product leadership for AI initiatives. Share your
        workflow, constraints, and timeline—I respond to serious inquiries within one business day.
      </Reveal>
      <Reveal className="mt-10 flex flex-wrap items-center gap-x-5 gap-y-4">
        <SketchButton href="/work-with-me/">Work With Me</SketchButton>
        <SketchButton href={profile.social.linkedin} variant="ghost" arrow={false}>
          LinkedIn
        </SketchButton>
        <SketchButton href={profile.social.email} variant="ghost" arrow={false}>
          Email
        </SketchButton>
      </Reveal>
    </Section>
  );
}
