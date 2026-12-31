import { Suspense } from "react";
import { Approach } from "@/components/sections/approach";
import { Brands } from "@/components/sections/brands";
import { Contact } from "@/components/sections/contact";
import { Hero } from "@/components/sections/hero";
import { Projects } from "@/components/sections/projects";
import { Questions } from "@/components/sections/questions";
import { Stats } from "@/components/sections/stats";

/*
  Every section below the first screen sits in its own Suspense boundary. All of it is still
  prerendered as HTML; the boundaries only let React hydrate the page in short pieces, so
  loading never blocks the main thread for long. The first screen has no boundary on purpose:
  React writes the contents of large boundaries at the end of the file and moves them into
  place with a script, so the page would first paint without its headline and then jump.
*/
export default function Home() {
  return (
    <>
      <Hero />
      <Suspense>
        <Stats />
      </Suspense>
      <Suspense>
        <Brands />
      </Suspense>
      <Suspense>
        <Projects />
      </Suspense>
      <Suspense>
        <Approach />
      </Suspense>
      <Suspense>
        <Questions />
      </Suspense>
      <Suspense>
        <Contact />
      </Suspense>
    </>
  );
}
