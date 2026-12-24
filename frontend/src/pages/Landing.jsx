import Navigation from "../components/Navigation";
import Hero from "../components/Hero";
import About from "../components/About";
import Metrics from "../components/Metrics";
import Experience from "../components/Experience";
import Projects from "../components/Projects";
import Skills from "../components/Skills";
import Contact from "../components/Contact";
import {
  WhatIBuild,
  LeadershipExpertise,
  FeaturedCaseStudies,
  ConsultingServices,
  ThoughtLeadership,
  GeoFaqSection,
  WorkWithMeSection
} from "../components/ConsultingSections";

export default function Landing() {
  return (
    <>
      <Navigation />
      <main id="main" className="sk-grain relative" data-testid="landing-root">
      <Hero />
      <About />
      <WhatIBuild />
      <LeadershipExpertise />
      <FeaturedCaseStudies />
      <ConsultingServices />
      <Metrics />
      <Experience />
      <Projects />
      <ThoughtLeadership />
      <Skills />
      <GeoFaqSection />
      <WorkWithMeSection />
      <Contact />
      </main>
    </>
  );
}
