import { useInView, useMotionValue, animate } from "framer-motion";
import { useEffect, useRef } from "react";
import { Section, Heading, Reveal } from "./Reveal";
import { Arrow, Circle, Draw, P } from "./sketch/Sketch";
import { profile } from "../data/profile";

/** Counts up the numeric part of values like "₹20M+". */
function AnimatedValue({ value }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-20%" });
  const mv = useMotionValue(0);

  const match = String(value).match(/^([^\d-]*)([\d.]+)(.*)$/);
  const prefix = match ? match[1] : "";
  const num = match ? parseFloat(match[2]) : 0;
  const suffix = match ? match[3] : "";

  useEffect(() => {
    if (!inView || !ref.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      ref.current.textContent = value;
      return;
    }
    const controls = animate(mv, num, { duration: 1.4, ease: [0.16, 1, 0.3, 1] });
    const unsub = mv.on("change", (v) => {
      if (ref.current) ref.current.textContent = `${prefix}${Number.isInteger(num) ? Math.round(v) : v.toFixed(1)}${suffix}`;
    });
    return () => {
      controls.stop();
      unsub();
    };
  }, [inView, mv, num, prefix, suffix, value]);

  return (
    <>
      <span className="sr-only">{value}</span>
      <span ref={ref} aria-hidden="true">
        {prefix}0{suffix}
      </span>
    </>
  );
}

const DECOR = [
  (d) => <Circle className="absolute -inset-x-6 -inset-y-4 h-[calc(100%+2rem)] w-[calc(100%+3rem)]" delay={d} />,
  (d) => (
    <Draw viewBox="0 0 200 20" preserveAspectRatio="none" className="absolute -bottom-2 left-0 h-4 w-full">
      <P d="M4 12C60 6 130 6 196 9" hl w={3} delay={d} />
    </Draw>
  ),
  () => null,
  (d) => <Arrow className="absolute -right-14 -top-6 h-10 w-16 rotate-[150deg] text-sun-ink" hl delay={d} />
];

export default function Metrics() {
  return (
    <Section id="work" label="03 / By the numbers">
      <Heading parts={[{ text: "Measurable outcomes," }, { text: "not slideware.", hl: true }]} className="max-w-4xl" />

      <div className="mt-20 grid grid-cols-1 gap-x-16 gap-y-16 sm:grid-cols-2 lg:grid-cols-4" data-testid="metrics-grid">
        {profile.metrics.map((m, i) => (
          <Reveal key={m.label} delay={i * 0.08} className={i % 2 ? "lg:translate-y-12" : ""} data-testid={`metric-item-${i}`}>
            <p className="relative inline-block font-hand text-[clamp(3.5rem,5.6vw,5.5rem)] font-bold leading-none text-sun-ink">
              <AnimatedValue value={m.value} />
              {DECOR[i % DECOR.length](0.6 + i * 0.1)}
            </p>
            <p className="mt-5 text-lg text-ink/75">{m.label}</p>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}
