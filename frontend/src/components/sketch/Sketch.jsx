import { useId, useRef } from "react";
import { useInView } from "framer-motion";

const HL = "rgb(var(--sk-hl-ink))";

export function useDrawn({ amount = 0.3, eager = false } = {}) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount });
  return [ref, eager || inView];
}

/** SVG canvas whose .sk-p strokes sketch themselves in once scrolled into view. */
export function Draw({ viewBox, className = "", label, eager = false, amount, children, ...rest }) {
  const [ref, on] = useDrawn({ amount, eager });
  return (
    <svg
      ref={ref}
      viewBox={viewBox}
      className={`sk-svg sk-draw ${on ? "is-in" : ""} ${className}`}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      focusable="false"
      {...rest}
    >
      {children}
    </svg>
  );
}

/** One hand-drawn stroke. `delay`/`dur` in seconds; `hl` paints it sunshine yellow. */
export function P({ d, delay = 0, dur = 0.8, w = 2, hl = false, className = "" }) {
  return (
    <path
      d={d}
      pathLength="1"
      className={`sk-p ${className}`}
      strokeWidth={w}
      style={{ "--d": `${delay}s`, "--dur": `${dur}s`, stroke: hl ? HL : "currentColor" }}
    />
  );
}

/** Dotted connector, revealed along its length by a drawing mask. */
export function Dots({ d, delay = 0, dur = 1, w = 2.6, gap = 9, hl = false, flow = false }) {
  const id = `skm${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  return (
    <g>
      <mask id={id} maskUnits="userSpaceOnUse" x="-2000" y="-2000" width="6000" height="6000">
        <path
          d={d}
          pathLength="1"
          className="sk-p"
          strokeWidth={w * 6}
          style={{ "--d": `${delay}s`, "--dur": `${dur}s`, stroke: "#fff" }}
        />
      </mask>
      <path
        d={d}
        mask={`url(#${id})`}
        strokeWidth={w}
        className={flow ? "sk-flow" : undefined}
        style={{
          stroke: hl ? HL : "currentColor",
          strokeDasharray: `0 ${gap}`,
          "--amb": `${delay + dur}s`
        }}
      />
    </g>
  );
}

/** Handwritten label inside an illustration. */
export function Note({ x, y, children, size = 22, rotate = 0, delay = 0, hl = false }) {
  return (
    <text
      x={x}
      y={y}
      className="sk-text sk-fade"
      fontSize={size}
      transform={rotate ? `rotate(${rotate} ${x} ${y})` : undefined}
      style={{ "--d": `${delay}s`, ...(hl ? { fill: HL } : null) }}
    >
      {children}
    </text>
  );
}

const STAR_BODY = "M50 12C52 38 60 47 88 50C60 53 52 62 50 90C48 62 40 53 12 50C40 47 48 38 50 12Z";

/**
 * Sparkle that emerges from a dot: a yellow point pops in, the star bursts out of it
 * with a soft glow, the motion dashes flick out, then it twinkles and re-shines now and then.
 * Choreography lives in sketch.css (.sk-star*); `delay` shifts the whole sequence.
 */
function StarMark({ delay = 0, w = 2.4 }) {
  const glowId = `skg${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  return (
    <g className="sk-star" style={{ "--d": `${delay}s` }}>
      <defs>
        <radialGradient id={glowId}>
          <stop offset="0" style={{ stopColor: "rgb(var(--sk-hl))", stopOpacity: 0.9 }} />
          <stop offset="1" style={{ stopColor: "rgb(var(--sk-hl))", stopOpacity: 0 }} />
        </radialGradient>
      </defs>
      <circle className="sk-star-glow" cx="50" cy="50" r="46" style={{ fill: `url(#${glowId})` }} />
      <circle className="sk-star-dot" cx="50" cy="50" r="5" style={{ fill: HL }} />
      <path className="sk-star-body" d={STAR_BODY} strokeWidth={w} style={{ stroke: HL }} />
      <g className="sk-star-rays" strokeWidth={w} style={{ stroke: HL }}>
        <path d="M84 14L92 7" />
        <path d="M96 34L100 33" />
        <path d="M7 86L14 80" />
      </g>
    </g>
  );
}

export function Star({ className = "w-10 h-10", delay = 0, eager = false }) {
  return (
    <Draw viewBox="0 0 100 100" className={className} eager={eager}>
      <StarMark delay={delay} />
    </Draw>
  );
}

export function StarPath({ x, y, s = 1, delay = 0, w = 2.4 }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s}) translate(-50 -50)`}>
      <StarMark delay={delay} w={w} />
    </g>
  );
}

/** Curved hand-drawn arrow, pointing right by default. */
export function Arrow({ className = "w-16 h-8", delay = 0, hl = false, flip = false, eager = false }) {
  return (
    <Draw viewBox="0 0 120 60" className={className} eager={eager} style={flip ? { transform: "scaleX(-1)" } : undefined}>
      <P d="M6 42C30 12 70 8 108 26" hl={hl} delay={delay} dur={0.6} />
      <P d="M93 13L109 26L91 35" hl={hl} delay={delay + 0.5} dur={0.25} />
    </Draw>
  );
}

/** Loose loop drawn around a word or number. */
export function Circle({ className = "", delay = 0, hl = true, w = 2.2 }) {
  return (
    <Draw viewBox="0 0 200 100" preserveAspectRatio="none" className={`pointer-events-none ${className}`}>
      <P
        d="M122 9C62 2 9 20 11 52C13 86 82 96 142 90C186 84 196 60 190 38C184 16 150 6 98 10C78 12 60 17 47 23"
        hl={hl}
        w={w}
        delay={delay}
        dur={1}
      />
    </Draw>
  );
}

/** Wobbly separator line between sections. */
export function Squiggle({ className = "w-40 h-4", delay = 0, hl = false }) {
  return (
    <Draw viewBox="0 0 200 16" preserveAspectRatio="none" className={className}>
      <P d="M2 9C22 3 38 14 58 8C78 2 96 14 118 8C140 2 158 13 178 7C186 5 192 6 198 8" hl={hl} delay={delay} dur={1} />
    </Draw>
  );
}

/** Small arrow glyph for buttons and links. */
export function ArrowGlyph({ className = "" }) {
  return (
    <svg viewBox="0 0 28 16" className={`sk-svg sk-arrow h-[0.8em] w-[1.4em] ${className}`} aria-hidden="true" focusable="false">
      <path d="M2 8.5C9 7.5 17 7.8 25 8" stroke="currentColor" strokeWidth="2.2" />
      <path d="M19 2.5L25.5 8L19 13.5" stroke="currentColor" strokeWidth="2.2" />
    </svg>
  );
}

/** Painted-blob CTA. External links open in a new tab. */
export function SketchButton({ href, children, variant = "primary", size, arrow = true, className = "", ...rest }) {
  const external = href?.startsWith("http");
  const cls = `sk-btn ${variant === "ghost" ? "sk-btn--ghost" : ""} ${size === "sm" ? "sk-btn--sm" : ""} ${className}`;
  return (
    <a href={href} className={cls} target={external ? "_blank" : undefined} rel={external ? "noreferrer" : undefined} {...rest}>
      <span>{children}</span>
      {arrow ? <ArrowGlyph /> : null}
    </a>
  );
}

/**
 * Handwritten text that inks itself word by word when it scrolls into view.
 * Pass segments: [{ text, hl?, under? }]. Text stays real DOM text for SEO and screen readers.
 */
export function Write({ as: Tag = "span", parts, className = "", start = 0, eager = false, star = false, ...rest }) {
  const [ref, on] = useDrawn({ eager, amount: 0.4 });
  let i = 0;
  return (
    <Tag ref={ref} className={`${on ? "" : "sk-paused"} ${className}`} style={{ "--w-start": `${start}s` }} {...rest}>
      {parts.map((part, pi) => {
        const words = part.text.split(" ").filter(Boolean);
        const isLastPart = pi === parts.length - 1;
        const spans = words.map((w, wi) => {
          const idx = i++;
          const isLast = wi === words.length - 1;
          let word = (
            <span key={wi} className="sk-write" style={{ "--i": idx }}>
              {w}
            </span>
          );
          if (star && isLastPart && isLast) {
            // Star hangs off the final word so it can never wrap onto a line of its own.
            word = (
              <span key={wi} className="relative inline-block">
                {word}
                <Star
                  className="absolute -right-[0.95em] -top-[0.45em] h-[0.85em] w-[0.85em]"
                  delay={start + (idx + 1) * 0.075 + 0.5}
                  eager={eager}
                />
              </span>
            );
          }
          return isLast ? word : [word, " "];
        });
        const content = part.under ? (
          <span
            className={`sk-under ${on ? "is-in" : ""}`}
            style={{ "--sk-under-delay": `${start + i * 0.075 + 0.2}s` }}
          >
            {spans}
          </span>
        ) : (
          spans
        );
        return (
          <span key={pi} className={part.hl ? "sk-hl" : undefined}>
            {content}
            {pi < parts.length - 1 ? " " : null}
          </span>
        );
      })}
    </Tag>
  );
}
