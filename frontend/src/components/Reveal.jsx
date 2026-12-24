import { motion } from "framer-motion";
import { Arrow, Write } from "./sketch/Sketch";

export const fadeUp = {
  initial: { opacity: 0, y: 18 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-10% 0px" },
  transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] }
};

/** Section shell: generous whitespace, optional near-black band and a handwritten kicker. */
export function Section({ id, label, children, className = "", alt = false }) {
  return (
    <section id={id} className={`relative py-24 md:py-36 ${alt ? "bg-paper-alt" : ""} ${className}`}>
      <div className="mx-auto max-w-7xl px-6 md:px-12">
        {label ? (
          <div className="mb-8 flex items-center gap-3 font-hand text-xl text-dim md:text-2xl">
            <span>{label}</span>
            <Arrow className="h-6 w-12 -rotate-12 text-dim" />
          </div>
        ) : null}
        {children}
      </div>
    </section>
  );
}

/** Large handwritten section title; `parts` marks which phrase is inked in yellow. */
export function Heading({ parts, as = "h2", className = "", star = false, ...rest }) {
  return (
    <Write
      as={as}
      parts={parts}
      star={star}
      {...rest}
      className={`font-hand text-[clamp(2.4rem,5.2vw,4.6rem)] font-bold leading-[1.02] text-ink ${className}`}
    />
  );
}

export function Reveal({ children, className = "", delay = 0, as = "div", ...rest }) {
  const Tag = motion[as];
  return (
    <Tag {...fadeUp} transition={{ ...fadeUp.transition, delay }} className={className} {...rest}>
      {children}
    </Tag>
  );
}
