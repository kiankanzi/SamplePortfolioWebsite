import { Brands } from "@/components/sections/brands";
import { Contact } from "@/components/sections/contact";
import { Hero } from "@/components/sections/hero";
import { Manifesto } from "@/components/sections/manifesto";
import { Projects } from "@/components/sections/projects";
import { Stats } from "@/components/sections/stats";

export default function Home() {
  return (
    <>
      <Hero />
      <Stats />
      <Brands />
      <Projects />
      <Manifesto />
      <Contact />
    </>
  );
}
