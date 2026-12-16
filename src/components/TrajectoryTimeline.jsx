import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import CategoryFilter from "./CategoryFilter";

const TRAJECTORY = [
  {
    id: "hewn",
    kind: "Experience",
    stamp: "EXPERIENCE · INDEPENDENT BUILD",
    title: "HEWN, offline-first workout tracker",
    org: "Android, Wear OS & Web · solo-lifter training log",
    detail:
      "React Native / Expo app, Kotlin Wear OS companion, Next.js web planner, Drizzle over on-device SQLite, Supabase sync.",
    current: true,
  },
  {
    id: "elevate-labs",
    kind: "Experience",
    stamp: "EXPERIENCE · 45 DAYS",
    title: "Machine Learning Intern",
    org: "Elevate Labs",
  },
  {
    id: "iter",
    kind: "Education",
    stamp: "EDUCATION · 2024 – PRESENT",
    title: "B.Tech",
    org: "Institute of Technical Education & Research (ITER), Bhubaneshwar",
    metric: "GPA: 9.68/10",
    current: true,
  },
  {
    id: "mothers-public-school",
    kind: "Education",
    stamp: "EDUCATION · 2022 – 2024",
    title: "Higher Secondary (CBSE)",
    org: "Mother's Public School, Bhubaneshwar",
    metric: "86%",
  },
  {
    id: "don-bosco",
    kind: "Education",
    stamp: "EDUCATION · SECONDARY",
    title: "Secondary (ICSE)",
    org: "Don Bosco Academy, Patna",
    metric: "96%",
  },
];

const FILTERS = ["All", "Experience", "Education"];
const COUNTS = Object.fromEntries(
  FILTERS.map((filter) => [
    filter,
    TRAJECTORY.filter((entry) => filter === "All" || entry.kind === filter).length,
  ]),
);

const EASE_OUT = [0.23, 1, 0.32, 1];

const TrajectoryEntryBody = ({ entry }) => (
  <>
    <span
      className="absolute left-0 top-1 size-[11px] rounded-full border border-bright-purple bg-black shadow-[0_0_12px_rgba(154,112,245,0.7)]"
      aria-hidden="true"
    >
      <span className="absolute inset-[3px] rounded-full bg-bright-purple" />
    </span>
    <p className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.24em] text-[#EAEAEA]/50 tabular-nums">
      {entry.current && (
        <>
          <span className="size-1.5 rounded-full bg-green motion-safe:animate-pulse" aria-hidden="true" />
          <span className="sr-only">Ongoing: </span>
        </>
      )}
      {entry.stamp}
    </p>
    <h3 className="mt-2 font-sub-head text-xl font-semibold text-[#EAEAEA]">{entry.title}</h3>
    <p className="mt-1 font-body text-base leading-relaxed text-[#EAEAEA]/65">{entry.org}</p>
    {entry.detail && (
      <p className="mt-2 font-body text-sm leading-relaxed text-[#EAEAEA]/55">{entry.detail}</p>
    )}
    {entry.metric && (
      <p className="mt-2 font-mono text-sm text-green font-semibold tabular-nums">{entry.metric}</p>
    )}
  </>
);

const ENTRY_CLASS = "relative pb-10 pl-10 last:pb-0";

export default function TrajectoryTimeline() {
  const reduceMotion = useReducedMotion();
  const [filter, setFilter] = useState("All");
  const entries = TRAJECTORY.filter((entry) => filter === "All" || entry.kind === filter);

  return (
    <section
      aria-labelledby="trajectory-title"
      className="grid grid-cols-1 gap-10 border-t border-white/10 pt-10 lg:grid-cols-12 lg:gap-16"
    >
      <header className="flex flex-col gap-6 lg:col-span-5">
        <div>
          <p className="mb-4 font-mono text-[10px] uppercase tracking-[0.3em] text-bright-purple/85">
            03 // ORBITAL TRAJECTORY
          </p>
          <h2 id="trajectory-title" className="text-3xl text-[#EAEAEA] sm:text-4xl">
            Trajectory <span className="text-bright-purple">so far.</span>
          </h2>
        </div>
        <CategoryFilter
          categories={FILTERS}
          activeCategory={filter}
          onSelect={setFilter}
          counts={COUNTS}
          layoutId="trajectory-pill"
          className="lg:items-start"
        />
      </header>

      <div className="grid lg:col-span-7 lg:min-h-[30rem]">
        <ol className="invisible col-start-1 row-start-1" aria-hidden="true" inert>
          {TRAJECTORY.map((entry) => (
            <li key={entry.id} className={ENTRY_CLASS}>
              <TrajectoryEntryBody entry={entry} />
            </li>
          ))}
        </ol>
        <ol className="relative col-start-1 row-start-1 self-start before:absolute before:bottom-2 before:left-[5px] before:top-2 before:w-px before:bg-bright-purple">
          <AnimatePresence initial={false} mode="popLayout">
            {entries.map((entry) => (
              <motion.li
                key={entry.id}
                layout={!reduceMotion}
                initial={reduceMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduceMotion ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0, y: -6, transition: { duration: 0.2, ease: EASE_OUT } }}
                transition={{ duration: 0.35, ease: EASE_OUT }}
                className={ENTRY_CLASS}
              >
                <TrajectoryEntryBody entry={entry} />
              </motion.li>
            ))}
          </AnimatePresence>
        </ol>
      </div>
    </section>
  );
}
