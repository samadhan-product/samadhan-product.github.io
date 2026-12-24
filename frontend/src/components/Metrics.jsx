import { useInView } from "framer-motion";
import { useEffect, useRef } from "react";
import { Section, Heading, Reveal } from "./Reveal";
import { Arrow, Circle, Draw, P } from "./sketch/Sketch";
import { profile } from "../data/profile";

const COUNT_MS = 1400;

/**
 * Counts up the numeric part of values like "₹20M+".
 * The real value is rendered first and always restored at the end, so a device that
 * never reports the element in view, or throttles animation frames, still shows the
 * true number instead of a stuck "0".
 */
function AnimatedValue({ value }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.5 });

  useEffect(() => {
    const el = ref.current;
    const match = String(value).match(/^([^\d-]*)([\d.]+)(.*)$/);
    if (!inView || !el || !match) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const [, prefix, digits, suffix] = match;
    const target = parseFloat(digits);
    const decimals = (digits.split(".")[1] || "").length;
    const start = performance.now();
    let raf = 0;

    const tick = (now) => {
      const t = Math.min(1, (now - start) / COUNT_MS);
      const eased = 1 - Math.pow(1 - t, 4);
      el.textContent = t < 1 ? `${prefix}${(target * eased).toFixed(decimals)}${suffix}` : value;
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    // ponytail: guarantees the final value even if rAF stalls (battery saver, background tab).
    const done = setTimeout(() => {
      cancelAnimationFrame(raf);
      el.textContent = value;
    }, COUNT_MS + 300);

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(done);
      el.textContent = value;
    };
  }, [inView, value]);

  return (
    <>
      <span className="sr-only">{value}</span>
      <span ref={ref} aria-hidden="true">
        {value}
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
