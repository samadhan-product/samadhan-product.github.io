import { useRef } from "react";
import { useInView } from "framer-motion";
import { Draw, P, Dots, Note, StarPath } from "./Sketch";

/**
 * Hero: scattered ideas and a tangled problem get connected into a product
 * framework, which produces a rising outcome chart.
 */
export function HeroIllustration({ className = "" }) {
  // Ambient loops pause whenever the hero is off screen.
  const ref = useRef(null);
  const visible = useInView(ref);
  const amb = (t) => ({ "--amb": `${t}s` });
  return (
    <div ref={ref} className={visible ? "" : "sk-idle-off"}>
      <Draw viewBox="0 0 600 540" className={`text-ink ${className}`} eager>
        {/* orbit behind the framework, turning very slowly */}
        <g className="sk-spin text-ink/35" style={amb(1.7)}>
          <Dots d="M392 92C480 96 548 160 546 250C544 340 470 396 386 392C300 388 238 322 242 236C246 152 306 90 392 92Z" w={2.4} gap={10} delay={0.1} dur={1.6} />
        </g>

        {/* ideas: lightbulb with a softly glowing filament */}
        <g className="sk-bob">
          <P d="M80 120C62 106 60 78 78 64C94 51 120 54 130 72C140 90 132 108 118 120L116 134H84Z" w={2.2} delay={0.2} dur={0.9} />
          <P d="M86 143C96 142 106 142 114 143" delay={0.9} dur={0.2} />
          <P d="M90 151C98 150 104 150 110 151" delay={1.0} dur={0.2} />
          <g className="sk-glow" style={amb(1.6)}>
            <P d="M96 104C98 94 92 90 100 84C106 90 102 96 104 104" hl delay={1.1} dur={0.4} />
            <P d="M101 42L102 30" hl delay={1.3} dur={0.15} />
            <P d="M62 58L52 50" hl delay={1.35} dur={0.15} />
            <P d="M138 58L148 49" hl delay={1.4} dur={0.15} />
          </g>
        </g>

        {/* ideas: sticky note, swaying like it's pinned at the top */}
        <g className="sk-sway" style={amb(1.3)}>
          <P d="M166 96L210 90L214 134L170 138Z" delay={0.5} dur={0.6} />
          <P d="M176 108C186 107 194 106 202 106" delay={1.0} dur={0.2} />
          <P d="M177 120C184 119 190 119 196 118" delay={1.1} dur={0.2} />
        </g>

        {/* the messy problem, never quite sitting still */}
        <g className="sk-wiggle" style={amb(2)}>
          <P
            d="M70 270C58 238 98 222 114 246C128 268 90 292 78 268C66 244 120 226 140 254C156 276 120 306 100 286C82 268 126 242 156 264C174 278 162 302 142 298"
            w={2}
            delay={0.6}
            dur={1.4}
          />
          <P d="M40 214C40 198 64 196 66 212C68 224 52 226 52 240" delay={0.9} dur={0.5} />
          <P d="M52 254L52.5 254.5" w={4} delay={1.3} dur={0.1} />
        </g>
        <Note x={44} y={348} rotate={-5} delay={1.6}>messy ideas</Note>

        {/* connectors: dots keep flowing into the framework */}
        <g className="text-ink/80">
          <Dots d="M222 128C262 112 290 132 306 166" delay={1.6} dur={0.6} flow />
          <P d="M294 160L307 170L310 154" delay={2.1} dur={0.2} />
          <Dots d="M182 282C230 300 270 292 304 268" delay={1.7} dur={0.6} flow />
          <P d="M290 262L305 267L298 281" delay={2.2} dur={0.2} />
        </g>

        {/* the product framework (wireframe) */}
        <P d="M314 160C362 156 422 157 472 154C475 202 474 252 476 302C422 305 362 304 316 306C313 252 315 202 314 160Z" w={2.2} delay={2.1} dur={1} />
        <P d="M316 184C372 182 422 183 474 181" delay={2.8} dur={0.4} />
        <P d="M328 171L328.5 171.5" w={5} delay={3.0} dur={0.05} />
        <P d="M340 171L340.5 171.5" w={5} delay={3.05} dur={0.05} />
        <P d="M352 171L352.5 171.5" w={5} delay={3.1} dur={0.05} />
        <P d="M328 199C346 198 364 198 382 199C383 228 382 260 383 290C364 291 346 291 329 290C328 260 327 228 328 199Z" delay={3.0} dur={0.6} />
        <P d="M396 206L458 204" delay={3.3} dur={0.25} />
        <P d="M396 222L446 221" delay={3.4} dur={0.25} />
        <P d="M396 238L458 237" delay={3.5} dur={0.25} />
        <g style={amb(6)}>
          <P d="M400 270L412 282L438 252" hl w={3} delay={3.7} dur={0.45} className="sk-recheck" />
        </g>
        <Note x={356} y={140} rotate={-3} delay={3.2}>product</Note>

        {/* framework → outcome */}
        <g className="text-ink/80">
          <Dots d="M398 318C404 334 402 344 396 356" delay={3.9} dur={0.4} flow />
          <P d="M388 346L396 358L405 347" delay={4.2} dur={0.15} />
        </g>

        {/* outcome chart; the trend arrow keeps reaching upward */}
        <P d="M330 380C331 410 330 440 331 474C390 475 470 474 556 476" delay={4.1} dur={0.7} />
        <P d="M352 474C352 464 352 456 353 448C360 447 366 447 372 448C372 456 373 466 372 474" delay={4.5} dur={0.35} />
        <P d="M392 474C392 458 392 444 393 430C400 429 406 429 412 430C412 444 413 460 412 474" delay={4.6} dur={0.35} />
        <P d="M432 474C432 452 432 430 433 410C440 409 446 409 452 410C452 432 453 454 452 474" delay={4.7} dur={0.35} />
        <P d="M472 474C472 444 472 414 473 386C480 385 486 385 492 386C492 416 493 446 492 474" delay={4.8} dur={0.35} />
        <g className="sk-climb" style={amb(6)}>
          <P d="M346 440C384 432 420 410 452 390C474 376 496 360 520 338" hl w={3} delay={5.0} dur={0.7} />
          <P d="M502 338L521 336L518 355" hl w={3} delay={5.6} dur={0.2} />
        </g>
        <StarPath x={552} y={312} s={0.36} delay={5.7} />
        <Note x={470} y={514} rotate={-4} delay={5.8} hl>impact!</Note>
      </Draw>
    </div>
  );
}

const ICONS = {
  roadmap: (
    <>
      <P d="M8 64C24 64 22 42 40 42C58 42 56 22 70 20" w={2} dur={0.7} />
      <P d="M24 57.5L24.5 58" w={6} delay={0.3} dur={0.05} />
      <P d="M40 42L40.5 42.5" w={6} delay={0.45} dur={0.05} />
      <P d="M70 21L70 4L84 9L70 15" hl w={2.2} delay={0.6} dur={0.5} className="sk-p--hover" />
    </>
  ),
  agents: (
    <>
      <P d="M16 40C24 36 30 26 36 20M44 20C50 26 56 36 64 40M64 40C56 46 50 54 44 60M36 60C30 54 24 46 16 40" w={1.8} dur={0.9} />
      <P d="M40 9C47 9 49 15 48 18C47 23 43 25 39 24C33 23 32 17 33 14C34 11 37 9 40 9Z" w={2} delay={0.4} dur={0.4} />
      <P d="M40 56C47 56 49 62 48 65C47 70 43 72 39 71C33 70 32 64 33 61C34 58 37 56 40 56Z" w={2} delay={0.5} dur={0.4} />
      <P d="M70 32C77 32 79 38 78 41C77 46 73 48 69 47C63 46 62 40 63 37C64 34 67 32 70 32Z" hl w={2.4} delay={0.7} dur={0.4} className="sk-p--hover" />
      <P d="M10 32C17 32 19 38 18 41C17 46 13 48 9 47C3 46 2 40 3 37C4 34 7 32 10 32Z" w={2} delay={0.6} dur={0.4} />
    </>
  ),
  knowledge: (
    <>
      <P d="M12 8L44 7L56 18L57 68L13 69Z" w={2} dur={0.8} />
      <P d="M44 7L44 19L56 18" w={1.8} delay={0.4} dur={0.3} />
      <P d="M21 28L44 27M21 38L40 37M21 48L34 47" w={1.8} delay={0.5} dur={0.5} />
      <P d="M56 40C64 40 68 46 67 52C66 59 60 62 55 61C48 60 45 54 46 49C47 44 51 40 56 40Z" hl w={2.4} delay={0.8} dur={0.5} className="sk-p--hover" />
      <P d="M64 59L75 71" hl w={2.6} delay={1.1} dur={0.2} />
    </>
  ),
  health: (
    <>
      <P d="M40 7C52 13 62 13 71 13C71 44 61 62 40 73C19 62 9 44 9 13C18 13 28 13 40 7Z" w={2} dur={0.9} />
      <P d="M17 42L29 42L34 31L42 54L48 37L52 42L63 42" hl w={2.4} delay={0.7} dur={0.7} className="sk-p--hover" />
    </>
  ),
  operating: (
    <>
      <P d="M62 24C52 10 28 10 18 26" w={2} dur={0.5} />
      <P d="M18 14L17 27L30 28" w={2} delay={0.4} dur={0.2} />
      <P d="M18 56C28 70 52 70 62 54" w={2} delay={0.5} dur={0.5} />
      <P d="M62 66L63 53L50 52" w={2} delay={0.9} dur={0.2} />
      <P d="M31 32C37 31 44 31 50 32C51 38 51 44 50 49C44 50 37 50 31 49C30 44 30 38 31 32Z" hl w={2.4} delay={1} dur={0.5} className="sk-p--hover" />
    </>
  ),
  advisory: (
    <>
      <P d="M14 54C20 54 22 59 21 62C20 66 16 67 13 66C9 65 8 61 9 58C10 55 12 54 14 54Z" w={2} dur={0.3} />
      <P d="M40 58C46 58 48 63 47 66C46 70 42 71 39 70C35 69 34 65 35 62C36 59 38 58 40 58Z" w={2} delay={0.15} dur={0.3} />
      <P d="M66 54C72 54 74 59 73 62C72 66 68 67 65 66C61 65 60 61 61 58C62 55 64 54 66 54Z" w={2} delay={0.3} dur={0.3} />
      <P d="M17 48C22 38 30 30 36 24M40 50C40 42 40 34 40 26M63 48C58 38 50 30 44 24" w={1.6} delay={0.5} dur={0.5} className="sk-nudge" />
      <P d="M40 3C41 11 43 13 50 14C43 15 41 17 40 25C39 17 37 15 30 14C37 13 39 11 40 3Z" hl w={2.2} delay={0.9} dur={0.5} className="sk-p--hover" />
    </>
  )
};

export function SketchIcon({ name, className = "h-16 w-16" }) {
  return (
    <Draw viewBox="0 0 80 80" className={`text-ink ${className}`}>
      {ICONS[name]}
    </Draw>
  );
}

/** Open notebook — Thought leadership / AI Learning. */
export function BookDoodle({ className = "h-20 w-24" }) {
  return (
    <Draw viewBox="0 0 120 90" className={`text-ink ${className}`}>
      <P d="M60 18C46 8 24 8 8 14L9 78C26 72 46 72 60 82C74 72 94 72 112 78L111 14C96 8 74 8 60 18Z" w={2} dur={1} />
      <P d="M60 18L60 82" w={1.8} delay={0.6} dur={0.4} />
      <P d="M20 30C30 28 40 28 50 31M20 42C30 40 40 40 50 43" w={1.6} delay={0.8} dur={0.5} />
      <P d="M70 31C80 28 90 28 100 30" hl w={2.2} delay={1} dur={0.4} className="sk-p--hover" />
    </Draw>
  );
}

/** Pencil writing a line — Insights. */
export function PencilDoodle({ className = "h-20 w-24" }) {
  return (
    <Draw viewBox="0 0 120 90" className={`text-ink ${className}`}>
      <g className="sk-nudge">
        <P d="M88 8L104 24L50 78L30 82L34 62Z" w={2} dur={0.9} />
        <P d="M80 16L96 32" w={1.8} delay={0.6} dur={0.2} />
        <P d="M34 62L50 78" w={1.8} delay={0.7} dur={0.2} />
      </g>
      <P d="M6 86C20 80 30 88 44 84" hl w={2.4} delay={1} dur={0.5} className="sk-p--hover" />
    </Draw>
  );
}

/** Paper plane with a dotted flight path — Contact. */
export function PlaneDoodle({ className = "" }) {
  return (
    <Draw viewBox="0 0 320 200" className={`text-ink ${className}`}>
      <g className="text-ink/50">
        <Dots d="M8 186C60 180 70 120 120 130C170 140 150 190 196 170C222 158 226 128 240 112" w={2.4} delay={0.2} dur={1.4} />
      </g>
      <g className="sk-bob">
        <P d="M244 104L312 34L226 70Z" w={2.2} delay={1.3} dur={0.6} />
        <P d="M312 34L254 84L244 104" w={2} delay={1.7} dur={0.4} />
        <P d="M254 84L276 98L312 34" hl w={2.4} delay={1.9} dur={0.5} />
      </g>
    </Draw>
  );
}

/** Timeline spine that draws as the reader scrolls (pathLength driven by scroll). */
export const TIMELINE_PATH =
  "M10 0C4 60 16 120 10 180C4 240 16 300 10 360C4 420 16 480 10 540C4 600 16 660 10 720C4 780 16 840 10 900C6 950 12 980 10 1000";
