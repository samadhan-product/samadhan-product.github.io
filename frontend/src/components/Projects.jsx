import { Section, Reveal } from "./Reveal";
import { ArrowGlyph, Squiggle } from "./sketch/Sketch";
import { profile } from "../data/profile";

export default function Projects() {
  return (
    <Section id="projects" label="05 / Selected Products">
      <h2 className="mb-14 max-w-4xl font-hand text-[clamp(2.4rem,5.2vw,4.6rem)] font-bold leading-[1.02] text-ink">
        A decade of products.
        <br />
        <span className="text-sun-ink">A few worth naming.</span>
      </h2>

      <ol>
        {profile.projects.map((project, index) => (
          <Reveal as="li" key={project.id}>
            <a
              href="#contact"
              className="group grid grid-cols-12 items-center gap-4 py-8 md:py-10"
              data-testid={`project-row-${project.id}`}
            >
              <span className="col-span-2 font-hand text-2xl text-dim md:col-span-1">
                {String(index + 1).padStart(2, "0")}
              </span>
              <span className="col-span-10 md:col-span-6">
                <span className="block font-hand text-[clamp(1.7rem,2.8vw,2.6rem)] font-bold leading-tight text-ink transition-[color,transform] duration-500 group-hover:translate-x-3 group-hover:text-sun-ink">
                  {project.title}
                </span>
                <span className="mt-1 block text-sm text-dim md:hidden">{project.tag}</span>
              </span>
              <span className="col-span-3 hidden text-base text-dim md:block">{project.tag}</span>
              <span className="col-span-12 flex items-center justify-end gap-4 font-hand text-xl text-dim md:col-span-2">
                <span>{project.year}</span>
                <span className="text-2xl text-ink/70 transition-transform duration-300 group-hover:translate-x-2 group-hover:text-sun-ink">
                  <ArrowGlyph />
                </span>
              </span>
            </a>
            <Squiggle className="h-3 w-full text-ink/15" />
          </Reveal>
        ))}
      </ol>
    </Section>
  );
}
