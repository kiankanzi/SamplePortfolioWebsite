import { Suspense } from "react";
import { Approach } from "@/components/sections/approach";
import { Brands } from "@/components/sections/brands";
import { Contact } from "@/components/sections/contact";
import { Hero } from "@/components/sections/hero";
import { Planner } from "@/components/sections/planner";
import { Projects } from "@/components/sections/projects";
import { Stats } from "@/components/sections/stats";

/*
  Every section sits in its own Suspense boundary. All of it is still prerendered as
  HTML; the boundaries only let React hydrate the page in short pieces, so loading never
  blocks the main thread for long.
*/
export default function Home() {
  return (
    <>
      <Suspense>
        <Hero />
      </Suspense>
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
        <Planner />
      </Suspense>
      <Suspense>
        <Approach />
      </Suspense>
      <Suspense>
        <Contact />
      </Suspense>
    </>
  );
}
