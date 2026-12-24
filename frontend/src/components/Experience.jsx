import { motion, useScroll, useSpring } from "framer-motion";
import { useId, useRef, useState } from "react";
import { Section, Heading, Reveal } from "./Reveal";
import { Draw, P } from "./sketch/Sketch";
import { TIMELINE_PATH } from "./sketch/Illustrations";
import { profile } from "../data/profile";

function Node({ active }) {
  return (
    <Draw viewBox="0 0 40 40" className="absolute -left-[3.375rem] top-2 hidden h-8 w-8 md:block">
      <P d="M21 5C31 5 36 13 35 21C34 30 27 35 19 35C10 34 5 27 5 19C6 11 12 5 22 6" hl={active} w={2.4} dur={0.6} />
    </Draw>
  );
}

function TimelineItem({ item, index, total }) {
  const [open, setOpen] = useState(index === 0);
  const panelId = useId();
  return (
    <Reveal as="li" className="relative py-8" data-testid={`experience-item-${index}`}>
      <Node active={index === 0} />
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls={panelId}
        className="group grid w-full grid-cols-12 items-start gap-4 text-left"
      >
        <span className="col-span-12 font-hand text-xl text-dim md:col-span-2">
          {String(index + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
        </span>
        <span className="col-span-12 md:col-span-7">
          <span className="block font-hand text-[clamp(1.75rem,3vw,2.6rem)] font-bold leading-tight text-ink transition-colors group-hover:text-sun-ink">
            {item.role}
          </span>
          <span className="mt-1 block text-base text-ink/70 md:text-lg">
            {item.company} · {item.location}
          </span>
        </span>
        <span className="col-span-12 flex items-start justify-between gap-6 md:col-span-3 md:justify-end">
          <span className="font-hand text-xl text-dim">{item.period}</span>
          <svg viewBox="0 0 32 32" className="sk-svg h-8 w-8 shrink-0 text-ink/80 transition-transform duration-500 group-hover:text-sun-ink" style={{ transform: open ? "rotate(45deg)" : "none" }} aria-hidden="true" focusable="false">
            <path d="M16 6C15.5 13 16.5 20 16 26M6 16.5C13 16 19 16.5 26 16" stroke="currentColor" strokeWidth="2.4" />
          </svg>
        </span>
      </button>

      <motion.div
        id={panelId}
        initial={false}
        animate={{ height: open ? "auto" : 0, opacity: open ? 1 : 0 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="overflow-hidden"
      >
        <div className="mt-6 grid grid-cols-12 gap-4 md:gap-8">
          <div className="col-span-12 md:col-span-7 md:col-start-3">
            <p className="text-base leading-relaxed text-ink/80 md:text-lg">{item.blurb}</p>
            <ul className="mt-6 space-y-3">
              {item.points.map((p, i) => (
                <li key={i} className="flex items-start gap-3 text-base text-ink/75">
                  <span className="mt-1 font-hand text-xl leading-none text-sun-ink" aria-hidden="true">→</span>
                  <span>{p}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="col-span-12 md:col-span-3">
            <div className="font-hand text-lg text-dim">Stack / tools</div>
            <ul className="mt-3 flex flex-wrap gap-2">
              {item.stack.map((s, i) => (
                <li
                  key={s}
                  className={`sk-frame px-3 py-1 text-sm ${i % 2 ? "rotate-1" : "-rotate-1"}`}
                  style={{ color: "rgb(var(--sk-ink) / 0.8)" }}
                >
                  {s}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </motion.div>
    </Reveal>
  );
}

export default function Experience() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 75%", "end 60%"] });
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });

  return (
    <Section id="experience" label="04 / Experience" alt>
      <div className="mb-14 grid grid-cols-1 gap-10 md:grid-cols-12">
        <div className="md:col-span-8">
          <h2 className="font-hand text-[clamp(2.4rem,5.2vw,4.6rem)] font-bold leading-[1.02] text-ink">
            From ECIL mainframes to
            <br />
            <span className="text-sun-ink">AI at insurance scale.</span>
          </h2>
        </div>
        <p className="text-lg text-ink/70 md:col-span-4 md:self-end">
          Eight roles. Product from 0→1, SaaS growth, enterprise FinTech, and AI/ML at scale — in that order.
        </p>
      </div>

      <div ref={ref} className="relative md:pl-12">
        <svg
          viewBox="0 0 20 1000"
          preserveAspectRatio="none"
          className="sk-svg pointer-events-none absolute left-0 top-0 hidden h-full w-5 md:block"
          aria-hidden="true"
        >
          <path d={TIMELINE_PATH} stroke="rgb(var(--sk-ink) / 0.12)" strokeWidth="2" style={{ vectorEffect: "none" }} />
          <motion.path d={TIMELINE_PATH} stroke="rgb(var(--sk-hl-ink))" strokeWidth="2.4" style={{ pathLength: progress, vectorEffect: "none" }} />
        </svg>

        <ul>
          {profile.experience.map((e, i) => (
            <TimelineItem key={`${e.company}-${i}`} item={e} index={i} total={profile.experience.length} />
          ))}
        </ul>
      </div>
    </Section>
  );
}
