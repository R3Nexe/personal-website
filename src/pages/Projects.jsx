import { useCallback, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ExternalLink, Github } from "lucide-react";
import { Link } from "react-router-dom";

import CategoryFilter from "../components/CategoryFilter";
import PageHeader from "../components/PageHeader";
import ProjectDossierDrawer, {
  MetricsList,
  ProjectLinks,
  ProjectVisual,
  StackChips,
  StatusBadge,
} from "../components/ProjectDossierDrawer";
import { fetchProjects } from "../lib/dataService";

const EASE_OUT = [0.23, 1, 0.32, 1];
const BASE_CATEGORIES = ["Web", "Machine Learning", "Computer Vision"];

const logProjectsError = (context, error, additionalInfo = {}) => {
  const timestamp = new Date().toISOString();
  const errorInfo = {
    timestamp,
    context,
    error: error.message || error,
    stack: error.stack,
    ...additionalInfo,
  };

  console.error(`📁 PROJECTS ERROR [${context}]:`, errorInfo);
};

const projectKey = (project) => String(project.id ?? project.title);
const categoriesOf = (project) => (Array.isArray(project.categories) ? project.categories : []);
const stackOf = (project) => (Array.isArray(project.tech_stack) ? project.tech_stack : []);
const formatIndex = (position) => String(position + 1).padStart(2, "0");

const matchesQuery = (project, query) =>
  [project.title, project.desc, project.year, project.status, ...categoriesOf(project), ...stackOf(project)]
    .filter(Boolean)
    .join(" ")
    .toLowerCase()
    .includes(query);

const entrance = (reduceMotion, delay = 0) => ({
  initial: reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.97 },
  animate: reduceMotion ? { opacity: 1 } : { opacity: 1, scale: 1 },
  transition: { duration: 0.3, delay, ease: EASE_OUT },
});

function Panel({ title, children, action, className = "" }) {
  return (
    <div
      className={`group relative flex flex-col items-center gap-4 border border-white/10 bg-black/60 px-6 py-14 text-center ${className}`}
    >
      <span className="card-target card-target--tl" />
      <span className="card-target card-target--br" />
      <h2 className="font-head text-lg text-white">{title}</h2>
      <p className="max-w-md font-body text-sm text-white/65">{children}</p>
      {action}
    </div>
  );
}

const FILTER_SKELETON_PILLS = ["w-12", "w-16", "w-28", "w-24", "w-28"];

function FilterSkeleton() {
  return (
    <div aria-hidden="true" className="flex w-full flex-col items-center gap-3">
      <div className="flex items-center gap-1.5 rounded-full border border-white/15 bg-black/70 px-2.5 py-2">
        {FILTER_SKELETON_PILLS.map((width, index) => (
          <span key={index} className={`h-8 rounded-full bg-white/10 motion-safe:animate-pulse ${width}`} />
        ))}
      </div>
      <div className="h-[38px] w-full max-w-md rounded-full border border-white/15 bg-black/65 motion-safe:animate-pulse" />
    </div>
  );
}

function LedgerSkeleton() {
  return (
    <ul role="status" aria-label="Loading missions" className="flex flex-col">
      {Array.from({ length: 6 }, (_, i) => (
        <li
          key={i}
          className="flex items-center gap-4 border-t border-white/10 py-5 last:border-b"
        >
          <span className="h-3 w-6 bg-white/10 motion-safe:animate-pulse" />
          <span className="flex flex-1 flex-col gap-2">
            <span className="h-4 w-2/3 bg-white/10 motion-safe:animate-pulse" />
            <span className="h-3 w-1/3 bg-white/5 motion-safe:animate-pulse" />
          </span>
        </li>
      ))}
    </ul>
  );
}

function MissionRow({ project, position, isActive, reduceMotion, onActivate, onOpen }) {
  const categories = categoriesOf(project);
  const iconLink =
    "cursor-target p-2 text-white/45 transition-[color,transform] duration-150 ease-out hover:text-white active:scale-[0.97]";

  return (
    <motion.li
      className={`manifest-row relative flex items-center border-t border-white/10 last:border-b ${
        isActive ? "bg-white/[0.03]" : ""
      }`}
      initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
      animate={reduceMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: Math.min(position * 0.03, 0.3), ease: EASE_OUT }}
      onMouseEnter={onActivate}
      onFocus={onActivate}
    >
      <span
        aria-hidden="true"
        className={`absolute inset-y-0 left-0 w-px bg-bright-purple transition-opacity duration-200 ease-out ${
          isActive ? "opacity-100" : "opacity-0"
        }`}
      />
      <button
        type="button"
        onClick={onOpen}
        aria-label={`Open dossier for ${project.title}`}
        className="cursor-target flex min-w-0 flex-1 items-start gap-4 py-5 pl-4 pr-2 text-left"
      >
        <span className="w-6 shrink-0 pt-1 font-mono text-xs tabular-nums text-bright-purple/80">
          {formatIndex(position)}
        </span>
        <span className="flex min-w-0 flex-1 flex-col gap-2">
          <span className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <span
              className={`font-head text-base transition-colors duration-200 ease-out md:text-lg ${
                isActive ? "text-white" : "text-white/80"
              }`}
            >
              {project.title}
            </span>
            {categories[0] && (
              <span className="font-sub-head text-[10px] font-semibold uppercase tracking-[0.14em] text-bright-purple/80">
                {categories[0]}
              </span>
            )}
          </span>
          <span className="flex flex-wrap items-center gap-x-3 gap-y-2">
            {project.year && (
              <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-white/55">
                {project.year}
              </span>
            )}
            <StatusBadge status={project.status} />
            <StackChips items={stackOf(project)} limit={3} />
          </span>
        </span>
      </button>
      <div className="flex shrink-0 items-center pr-3">
        {project.git_link && (
          <a
            href={project.git_link}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${project.title} source code`}
            className={iconLink}
          >
            <Github className="size-4" aria-hidden="true" />
          </a>
        )}
        {project.live_link && (
          <a
            href={project.live_link}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${project.title} live demo`}
            className={iconLink}
          >
            <ExternalLink className="size-4" aria-hidden="true" />
          </a>
        )}
      </div>
    </motion.li>
  );
}

function MissionPreview({ project, position, reduceMotion, onOpen }) {
  return (
    <aside
      aria-label="Mission preview"
      className="group sticky top-28 hidden min-h-[34rem] flex-col justify-between self-start border border-white/10 bg-black/60 p-5 lg:col-span-5 lg:flex"
    >
      <span className="card-target card-target--tl" />
      <span className="card-target card-target--br" />
      <p className="mb-4 font-mono text-[10px] uppercase tracking-[0.18em] text-bright-purple/80">
        Gravitational Telemetry // Live Preview
      </p>
      <AnimatePresence mode="wait">
        {project && (
          <motion.div
            key={projectKey(project)}
            className="flex flex-1 flex-col gap-4"
            initial={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.97 }}
            animate={reduceMotion ? { opacity: 1 } : { opacity: 1, scale: 1 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.97 }}
            transition={{ duration: 0.2, ease: EASE_OUT }}
          >
            <ProjectVisual project={project} />
            <div className="flex items-baseline gap-3">
              <span className="font-mono text-xs tabular-nums text-bright-purple/80">
                {formatIndex(position)}
              </span>
              <h3 className="font-head text-xl text-white">{project.title}</h3>
            </div>
            <p className="line-clamp-5 font-body text-sm leading-relaxed text-white/75">
              {project.desc}
            </p>
            <MetricsList metrics={project.metrics} />
            <StackChips items={stackOf(project)} limit={6} />
            <ProjectLinks
              project={project}
              onInspect={onOpen}
              inspectLabel="Inspect Dossier"
              className="mt-auto"
            />
          </motion.div>
        )}
      </AnimatePresence>
    </aside>
  );
}

function FeaturedSpotlight({ project, reduceMotion, onOpen }) {
  return (
    <motion.article
      className="group relative mb-12 grid gap-8 border border-white/10 bg-black/60 p-6 lg:grid-cols-12 lg:p-8"
      {...entrance(reduceMotion)}
    >
      <span className="card-target card-target--tl" />
      <span className="card-target card-target--br" />
      <ProjectVisual project={project} className="lg:col-span-5" />
      <div className="flex flex-col gap-4 lg:col-span-7">
        <p className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-bright-purple/80">
          <span aria-hidden="true" className="size-1.5 bg-bright-purple" />
          Featured Mission
        </p>
        <h2 className="font-head text-2xl leading-tight text-white md:text-4xl">{project.title}</h2>
        <p className="max-w-prose font-body text-sm leading-relaxed text-white/75 md:text-base">
          {project.desc}
        </p>
        <MetricsList metrics={project.metrics} />
        <StackChips items={stackOf(project)} />
        <ProjectLinks project={project} onInspect={onOpen} inspectLabel="Open Dossier" className="mt-2" />
      </div>
    </motion.article>
  );
}

const Projects = () => {
  const reduceMotion = useReducedMotion();
  const [projectsData, setProjectsData] = useState([]);
  const [loadState, setLoadState] = useState("loading");
  const [dataError, setDataError] = useState(null);
  const [activeCategory, setActiveCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [activeKey, setActiveKey] = useState(null);
  const [openKey, setOpenKey] = useState(null);

  const loadProjects = useCallback(() => {
    setLoadState("loading");
    setDataError(null);
    fetchProjects()
      .then((data) => {
        data.forEach((project) => {
          if (!Array.isArray(project.categories)) {
            logProjectsError(
              "FILTER_ERROR",
              new Error(`Project "${project.title}" has invalid categories`),
              {
                severity: "MEDIUM",
                impact: "Project only appears under the All category",
                projectTitle: project.title,
                categories: project.categories,
                solution: "Fix categories array in project data",
              },
            );
          }
        });
        setProjectsData(data);
        setLoadState("ready");
        console.log(`✅ Successfully loaded ${data.length} projects from Supabase`);
      })
      .catch((error) => {
        logProjectsError("SUPABASE_FETCH_ERROR", error, {
          severity: "CRITICAL",
          impact: "Projects page cannot display data",
          solution: "Check Supabase connection and table configuration",
        });
        setDataError(error.message);
        setProjectsData([]);
        setLoadState("error");
      });
  }, []);

  useEffect(() => {
    loadProjects();
  }, [loadProjects]);

  const categories = useMemo(
    () => ["All", ...new Set([...BASE_CATEGORIES, ...projectsData.flatMap(categoriesOf)])],
    [projectsData],
  );

  const counts = useMemo(() => {
    const tally = { All: projectsData.length };
    projectsData.forEach((project) =>
      categoriesOf(project).forEach((category) => {
        tally[category] = (tally[category] ?? 0) + 1;
      }),
    );
    categories.forEach((category) => {
      tally[category] ??= 0;
    });
    return tally;
  }, [projectsData, categories]);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const visibleProjects = useMemo(
    () =>
      projectsData.filter(
        (project) =>
          (activeCategory === "All" || categoriesOf(project).includes(activeCategory)) &&
          (!normalizedQuery || matchesQuery(project, normalizedQuery)),
      ),
    [projectsData, activeCategory, normalizedQuery],
  );

  const spotlight = projectsData.find((project) => project.featured);

  const activePosition = Math.max(
    visibleProjects.findIndex((project) => projectKey(project) === activeKey),
    0,
  );
  const activeProject = visibleProjects[activePosition];

  const visibleOpenIndex = visibleProjects.findIndex((project) => projectKey(project) === openKey);
  const fallbackOpenIndex =
    visibleOpenIndex === -1
      ? projectsData.findIndex((project) => projectKey(project) === openKey)
      : -1;
  const openPosition = visibleOpenIndex !== -1 ? visibleOpenIndex : fallbackOpenIndex;
  const openProject =
    visibleOpenIndex !== -1
      ? visibleProjects[visibleOpenIndex]
      : fallbackOpenIndex !== -1
        ? projectsData[fallbackOpenIndex]
        : undefined;

  const closeDossier = useCallback(() => setOpenKey(null), []);

  const resetFilters = () => {
    setActiveCategory("All");
    setSearchQuery("");
  };

  const isEmptyArchive = loadState === "ready" && projectsData.length === 0;
  const showControls = loadState === "loading" || (loadState === "ready" && !isEmptyArchive);

  const renderBody = () => {
    if (loadState === "error") {
      return (
        <Panel
          title="Mission Archive Offline"
          action={
            <button
              type="button"
              onClick={loadProjects}
              className="btn-bracket btn-bracket--primary cursor-target"
            >
              <span className="btn-bracket-corner" />
              Retry
            </button>
          }
        >
          {dataError || "Projects could not be loaded."} Check the console for more details.
        </Panel>
      );
    }

    if (loadState === "loading") {
      return (
        <div className="grid items-start gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <LedgerSkeleton />
          </div>
          <div className="hidden min-h-[34rem] border border-white/10 bg-white/[0.02] motion-safe:animate-pulse lg:col-span-5 lg:block" />
        </div>
      );
    }

    if (isEmptyArchive) {
      return (
        <Panel
          title="No Missions Recorded"
          action={
            <Link to="/admin" className="btn-bracket btn-bracket--primary cursor-target">
              <span className="btn-bracket-corner" />
              Open CRM
            </Link>
          }
        >
          The archive is empty. Publish a project from the CRM and it will appear here.
        </Panel>
      );
    }

    return (
      <>
        {visibleProjects.length === 0 ? (
          <Panel
            className="min-h-[26rem] justify-center"
            title="No Matching Missions"
            action={
              <button
                type="button"
                onClick={resetFilters}
                className="btn-bracket btn-bracket--ghost cursor-target"
              >
                <span className="btn-bracket-corner" />
                Clear Filters
              </button>
            }
          >
            Nothing in the archive matches the current category and search.
          </Panel>
        ) : (
          <div className="grid items-start gap-10 lg:grid-cols-12">
            <div className="min-h-[26rem] lg:col-span-7">
              <p
                aria-live="polite"
                className="mb-3 font-mono text-[10px] uppercase tracking-[0.18em] tabular-nums text-white/45"
              >
                Mission Ledger // {visibleProjects.length} of {projectsData.length}
              </p>
              <ul>
                {visibleProjects.map((project, position) => (
                  <MissionRow
                    key={projectKey(project)}
                    project={project}
                    position={position}
                    isActive={position === activePosition}
                    reduceMotion={reduceMotion}
                    onActivate={() => setActiveKey(projectKey(project))}
                    onOpen={() => setOpenKey(projectKey(project))}
                  />
                ))}
              </ul>
            </div>
            <MissionPreview
              project={activeProject}
              position={activePosition}
              reduceMotion={reduceMotion}
              onOpen={() => activeProject && setOpenKey(projectKey(activeProject))}
            />
          </div>
        )}
      </>
    );
  };

  return (
    <section className="relative z-10 mx-auto w-full max-w-7xl px-4 pb-28 sm:px-6">
      <PageHeader
        eyebrow="Mission Archive // AI & Systems"
        title="My Projects"
        meta={
          loadState === "loading"
            ? "SCANNING ARCHIVE"
            : `${projectsData.length} RECORDED MISSIONS`
        }
      />
      {spotlight && (
        <FeaturedSpotlight
          project={spotlight}
          reduceMotion={reduceMotion}
          onOpen={() => setOpenKey(projectKey(spotlight))}
        />
      )}
      {showControls && (
        <div className="mb-10 flex min-h-[104px] justify-center">
          {loadState === "loading" ? (
            <FilterSkeleton />
          ) : (
            <CategoryFilter
              categories={categories}
              activeCategory={activeCategory}
              onSelect={setActiveCategory}
              counts={counts}
              layoutId="projects-category-pill"
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              searchPlaceholder="Filter missions by title, stack, or domain..."
            />
          )}
        </div>
      )}
      {renderBody()}
      <AnimatePresence>
        {openProject && (
          <ProjectDossierDrawer
            key={projectKey(openProject)}
            project={openProject}
            index={openPosition + 1}
            onClose={closeDossier}
          />
        )}
      </AnimatePresence>
    </section>
  );
};

export default Projects;
