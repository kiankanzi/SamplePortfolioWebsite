import type { Project } from "@/lib/content";

/*
  Placeholder thumbnails: small CSS mock-ups of each site inside a browser frame.
  Replace with real screenshots (next/image) once the projects are ready.
*/

function Bar({ w, className = "" }: { w: string; className?: string }) {
  return <span className={`block h-1.5 rounded-full bg-ink/10 ${className}`} style={{ width: w }} />;
}

function Shop() {
  return (
    <div className="flex h-full flex-col gap-3 p-4">
      <div className="flex items-center justify-between">
        <span className="text-[0.7rem] font-black">کاویر</span>
        <div className="flex gap-2">
          <Bar w="1.5rem" />
          <Bar w="1.5rem" />
          <Bar w="1.5rem" />
        </div>
      </div>
      <div className="grid flex-1 grid-cols-3 gap-2.5">
        {["#e9e4dc", "#ddd6f8", "#ececef", "#f1ebe2", "#e4e4ea", "#e8e1fb"].map((c, i) => (
          <div key={i} className="flex flex-col gap-1.5">
            <div className="flex-1 rounded-lg" style={{ background: c }}>
              <div className="mx-auto mt-[22%] aspect-square w-[45%] rounded-full bg-paper/70" />
            </div>
            <Bar w="70%" />
            <Bar w="40%" className="bg-accent/50" />
          </div>
        ))}
      </div>
    </div>
  );
}

function Dashboard() {
  const bars = [40, 62, 48, 80, 66, 92, 74, 58, 86, 70];
  return (
    <div className="grid h-full grid-cols-[1fr_3.5rem] gap-3 p-4">
      <div className="flex flex-col gap-3">
        <div className="grid grid-cols-3 gap-2">
          {["۴۸٫۲M", "۱۲٬۴۰۸", "۹۹٫۹٪"].map((v) => (
            <div key={v} className="rounded-lg border border-line bg-paper p-2">
              <Bar w="50%" />
              <span className="mt-1.5 block text-[0.7rem] font-black">{v}</span>
            </div>
          ))}
        </div>
        <div className="flex flex-1 items-end gap-1.5 rounded-lg border border-line bg-paper p-3">
          {bars.map((h, i) => (
            <span
              key={i}
              className={`flex-1 rounded-sm ${i === 5 ? "bg-accent" : "bg-ink/12"}`}
              style={{ height: `${h}%` }}
            />
          ))}
        </div>
      </div>
      <div className="flex flex-col gap-2 rounded-lg bg-ink p-2">
        <span className="size-3 rounded-full bg-accent" />
        {[0, 1, 2, 3].map((i) => (
          <span key={i} className="h-1.5 rounded-full bg-paper/25" />
        ))}
      </div>
    </div>
  );
}

function Clinic() {
  return (
    <div className="grid h-full grid-cols-2 gap-4 p-4">
      <div className="flex flex-col justify-center gap-2.5">
        <span className="text-[0.95rem] leading-6 font-black">لبخند شما،<br />تخصص ما</span>
        <Bar w="85%" />
        <Bar w="65%" />
        <span className="mt-1 h-6 w-20 rounded-full bg-accent" />
        <div className="mt-2 grid grid-cols-3 gap-1.5">
          {["شنبه", "یکشنبه", "دوشنبه"].map((d, i) => (
            <span
              key={d}
              className={`rounded-md border py-1 text-center text-[0.55rem] ${i === 1 ? "border-accent text-accent" : "border-line text-muted"}`}
            >
              {d}
            </span>
          ))}
        </div>
      </div>
      <div className="relative overflow-hidden rounded-2xl bg-[#e7e2fb]">
        <div className="absolute -bottom-6 left-1/2 aspect-square w-[78%] -translate-x-1/2 rounded-full bg-paper/80" />
        <div className="absolute top-[22%] left-1/2 aspect-square w-[34%] -translate-x-1/2 rounded-full bg-paper" />
      </div>
    </div>
  );
}

function Magazine() {
  return (
    <div className="flex h-full flex-col gap-3 p-4">
      <div className="flex items-baseline justify-between border-b border-ink pb-2">
        <span className="text-[1rem] font-black">سپهر</span>
        <span className="font-mono text-[0.55rem] text-muted" dir="ltr">
          No. 142
        </span>
      </div>
      <div className="grid flex-1 grid-cols-[1.4fr_1fr] gap-3">
        <div className="flex flex-col gap-2">
          <div className="flex-1 rounded-lg bg-ink" />
          <span className="text-[0.7rem] leading-5 font-black">آیندهٔ شهرهای هوشمند</span>
          <Bar w="90%" />
        </div>
        <div className="flex flex-col gap-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="flex flex-1 gap-2 border-b border-line pb-2 last:border-0">
              <div className={`aspect-square h-full rounded-md ${i === 0 ? "bg-accent/80" : "bg-ink/10"}`} />
              <div className="flex flex-1 flex-col gap-1.5 pt-1">
                <Bar w="90%" />
                <Bar w="60%" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

const mocks = { shop: Shop, dashboard: Dashboard, clinic: Clinic, magazine: Magazine };

export function ProjectMock({ project }: { project: Project }) {
  const Mock = mocks[project.mock];
  return (
    <div className="flex h-full flex-col overflow-hidden rounded-xl border border-line bg-paper shadow-[0_24px_60px_-30px_rgba(11,11,15,0.35)]">
      <div className="flex h-8 shrink-0 items-center gap-3 border-b border-line px-3" dir="ltr">
        <span className="flex gap-1.5">
          <span className="size-2 rounded-full bg-ink/15" />
          <span className="size-2 rounded-full bg-ink/15" />
          <span className="size-2 rounded-full bg-ink/15" />
        </span>
        <span className="mx-auto h-4 w-2/5 rounded-full bg-surface font-mono text-[0.55rem] leading-4 text-faint">
          {project.slug}.example
        </span>
      </div>
      <div className="flex-1">
        <Mock />
      </div>
    </div>
  );
}
