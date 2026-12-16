import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ExternalLink, Github } from "lucide-react";
import { Link } from "react-router-dom";

import { AsciiFilterSkeleton, AsciiLedgerSkeleton, AsciiReveal } from "../components/AsciiSkeletons";
import CategoryFilter from "../components/CategoryFilter";
import FloatingCursorPreview from "../components/FloatingCursorPreview";
import PageHeader from "../components/PageHeader";
import ProjectDossierDrawer, {
  MetricsList,
  ProjectCover,
  ProjectLinks,
  ProjectVisual,
  StackChips,
  StatusBadge,
} from "../components/ProjectDossierDrawer";
import { fetchProjects } from "../lib/dataService";

const EASE_OUT = [0.23, 1, 0.32, 1];
const LEDGER_STACK_LIMIT = 4;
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

function MissionExcerpt({ project, className = "" }) {
  return (
    <MetricsList
      metrics={project.metrics}
      limit={1}
      className={className}
      fallback={
        project.desc ? (
          <p className={`line-clamp-1 font-body text-sm text-white/60 ${className}`}>{project.desc}</p>
        ) : null
      }
    />
  );
}

function MissionRow({ project, position, isActive, reduceMotion, onPointerEnter, onOpen }) {
  const categories = categoriesOf(project);
  const iconLink =
    "cursor-target p-2 text-white/45 transition-[color,transform] duration-150 ease-out hover:text-white active:scale-[0.97]";

  return (
    <motion.li
      className={`manifest-row group relative grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-3 border-t border-white/10 last:border-b lg:grid-cols-[3rem_minmax(0,2.2fr)_minmax(0,1.4fr)_minmax(0,1.6fr)_auto] lg:items-center lg:gap-x-8 ${
        isActive ? "bg-white/[0.03]" : ""
      }`}
      initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
      animate={reduceMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: Math.min(position * 0.03, 0.3), ease: EASE_OUT }}
      onPointerEnter={onPointerEnter}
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
        className="cursor-target grid grid-cols-[1.75rem_minmax(0,1fr)] gap-x-3 gap-y-2.5 py-5 pl-4 pr-2 text-left lg:col-span-4 lg:grid-cols-subgrid lg:gap-x-8 lg:items-center lg:py-7"
      >
        <span className="row-span-3 pt-1.5 font-mono text-xs tabular-nums text-bright-purple/80 lg:row-span-1 lg:pt-0">
          {formatIndex(position)}
        </span>

        <span className="col-start-2 flex min-w-0 flex-col gap-1.5 lg:col-start-auto">
          <span
            className={`font-head text-lg transition-[transform,color] duration-200 ease-out group-focus-within:text-bright-purple md:text-2xl [@media(hover:hover)_and_(pointer:fine)]:group-hover:translate-x-2 [@media(hover:hover)_and_(pointer:fine)]:group-hover:text-bright-purple ${
              isActive ? "text-white" : "text-white/85"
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

        <span className="col-start-2 min-w-0 lg:col-start-auto">
          <StackChips items={stackOf(project)} limit={LEDGER_STACK_LIMIT} />
        </span>

        <span className="col-start-2 flex min-w-0 flex-col gap-2 lg:col-start-auto">
          <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
            {project.year && (
              <span className="font-mono text-[10px] uppercase tracking-[0.14em] tabular-nums text-white/55">
                {project.year}
              </span>
            )}
            <StatusBadge status={project.status} />
          </span>
          <MissionExcerpt project={project} className="min-w-0" />
        </span>
      </button>

      <div className="flex shrink-0 items-center gap-1 self-start pr-3 pt-4 lg:self-center lg:pt-0">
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
        <span
          aria-hidden="true"
          onClick={onOpen}
          className="ml-2 hidden cursor-pointer font-mono text-[10px] uppercase tracking-[0.16em] text-white/40 transition-colors duration-200 ease-out group-hover:text-bright-purple lg:inline"
        >
          Dossier ↗
        </span>
      </div>
    </motion.li>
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
  const [hoveredKey, setHoveredKey] = useState(null);
  const [openKey, setOpenKey] = useState(null);
  const pointerRef = useRef(null);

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

  const hoveredPosition = visibleProjects.findIndex((project) => projectKey(project) === hoveredKey);
  const hoveredProject = visibleProjects[hoveredPosition];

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

  const recordPointer = (event) => {
    if (event.pointerType !== "mouse") return false;
    pointerRef.current = { x: event.clientX, y: event.clientY };
    return true;
  };

  const trackHover = (key, event) => {
    if (recordPointer(event)) setHoveredKey(key);
  };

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

    if (visibleProjects.length === 0) {
      return (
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
      );
    }

    return (
      <div className="min-h-[26rem]">
        <p
          aria-live="polite"
          className="mb-3 font-mono text-[10px] uppercase tracking-[0.18em] tabular-nums text-white/45"
        >
          Mission Ledger // {visibleProjects.length} of {projectsData.length}
        </p>
        <ul onPointerMove={recordPointer} onPointerLeave={() => setHoveredKey(null)}>
          <AnimatePresence initial={false}>
            {visibleProjects.map((project, position) => (
              <MissionRow
                key={projectKey(project)}
                project={project}
                position={position}
                isActive={position === hoveredPosition}
                reduceMotion={reduceMotion}
                onPointerEnter={(event) => trackHover(projectKey(project), event)}
                onOpen={() => setOpenKey(projectKey(project))}
              />
            ))}
          </AnimatePresence>
        </ul>
      </div>
    );
  };

  return (
    <section className="relative z-10 w-full px-5 pb-28 sm:px-8 lg:px-12 lg:pr-20">
      <PageHeader
        align="left"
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
        <div className="mb-10 min-h-[104px]">
          {loadState === "loading" ? (
            <AsciiFilterSkeleton
              label="Loading mission filters"
              className="lg:flex-row lg:items-start lg:justify-between"
            />
          ) : (
            <CategoryFilter
              align="left"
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
      {loadState === "error" ? (
        renderBody()
      ) : (
        <AsciiReveal loading={loadState === "loading"} preset="decode" duration="fast">
          {loadState === "loading" ? (
            <AsciiLedgerSkeleton rows={6} label="Loading missions" />
          ) : (
            renderBody()
          )}
        </AsciiReveal>
      )}
      <FloatingCursorPreview
        isVisible={Boolean(hoveredProject) && !openProject}
        itemKey={hoveredKey}
        title={hoveredProject?.title}
        indexLabel={hoveredProject && formatIndex(hoveredPosition)}
        subtitle={
          hoveredProject && (
            <MetricsList
              metrics={hoveredProject.metrics}
              limit={2}
              fallback={hoveredProject.desc}
            />
          )
        }
        meta={
          hoveredProject && (
            <span className="inline-flex items-center gap-3">
              <StatusBadge status={hoveredProject.status} />
              {hoveredProject.year}
            </span>
          )
        }
        ctaLabel="CLICK FOR DOSSIER"
        renderFallback={hoveredProject ? () => <ProjectCover project={hoveredProject} /> : undefined}
        pointerRef={pointerRef}
      />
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
