import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Instagram } from "lucide-react";
import MagneticButton from "./MagneticButton";
import OrbitalStack from "./OrbitalStack";
import TrajectoryTimeline from "./TrajectoryTimeline";
import { fetchTechStack } from "../lib/dataService";
import { publicUrl } from "../lib/assets";

const logAboutError = (context, error, additionalInfo = {}) => {
  const timestamp = new Date().toISOString();
  const errorInfo = {
    timestamp,
    context,
    error: error.message || error,
    stack: error.stack,
    ...additionalInfo,
  };

  console.error(`👤 ABOUT ERROR [${context}]:`, errorInfo);
};

const SOCIAL_LINKS = [
  {
    label: "GitHub",
    ariaLabel: "GitHub profile",
    href: "https://github.com/R3Nexe",
    iconPath: "icons/github.svg",
  },
  {
    label: "LinkedIn",
    ariaLabel: "LinkedIn profile",
    href: "https://www.linkedin.com/in/nishant-kumar-b91a96325/",
    iconPath: "icons/linkedin.svg",
  },
  {
    label: "Instagram",
    ariaLabel: "Instagram profile",
    href: "https://www.instagram.com/notsoshaant_/",
    LucideIcon: Instagram,
  },
];

const FOCUS_VECTORS = [
  {
    index: "01 · APPLIED AI & ML",
    copy: "Applied machine learning, with a working focus on computer vision.",
  },
  {
    index: "02 · HEWN",
    copy: "An offline-first workout tracker for solo lifters, built across Android, Wear OS and the web.",
  },
  {
    index: "03 · INTERACTIVE SYSTEMS",
    copy: "React interfaces that respond to the cursor, the scroll and the reader's motion preferences.",
  },
  {
    index: "04 · DEEP SPACE & 3D",
    copy: "Black holes and the visual language of deep space, translated into interactive software.",
  },
];

const EASE_OUT = [0.23, 1, 0.32, 1];

const revealProps = (reduceMotion) =>
  reduceMotion
    ? {}
    : {
        initial: { opacity: 0, y: 24 },
        whileInView: { opacity: 1, y: 0 },
        viewport: { once: true, margin: "0px 0px -10% 0px" },
        transition: { duration: 0.8, ease: EASE_OUT },
      };

const SocialLink = ({ link, reduceMotion }) => {
  const { label, ariaLabel, href, iconPath, LucideIcon } = link;
  const anchor = (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={ariaLabel}
      className="cursor-target inline-flex items-center gap-2.5 border border-white/10 px-3.5 py-2 font-mono text-[11px] uppercase tracking-[0.18em] text-[#EAEAEA]/75 active:scale-[0.97] transition-[color,border-color,transform] duration-200 ease-out hover:border-bright-purple/60 hover:text-[#EAEAEA]"
    >
      {LucideIcon ? (
        <LucideIcon className="size-4 text-[#EAEAEA]" strokeWidth={1.5} aria-hidden="true" />
      ) : (
        <img src={publicUrl(iconPath)} alt="" className="size-4 invert" aria-hidden="true" />
      )}
      {label}
    </a>
  );

  return reduceMotion ? anchor : <MagneticButton>{anchor}</MagneticButton>;
};

const Manifesto = ({ reduceMotion }) => (
  <motion.div
    id="about-manifesto"
    className="grid grid-cols-1 gap-12 border-t border-white/10 pt-10 lg:grid-cols-12 lg:gap-16"
    {...revealProps(reduceMotion)}
  >
    <div className="flex flex-col gap-8 self-start lg:sticky lg:top-28 lg:col-span-5">
      <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-bright-purple/85">
        01 // SINGULARITY DOSSIER
      </p>
      <h2 className="text-3xl leading-tight text-[#EAEAEA] text-balance sm:text-4xl xl:text-5xl">
        Engineering ML systems &amp; <span className="text-[#9A70F5]">cosmic interfaces.</span>
      </h2>
      <p className="flex flex-wrap items-center gap-x-3 gap-y-1.5 border-y border-white/10 py-3 font-mono text-[11px] uppercase tracking-[0.16em] text-[#EAEAEA]/60">
        <span>NISHANT KUMAR</span>
        <span aria-hidden="true" className="text-bright-purple/60">·</span>
        <span>ODISHA, INDIA</span>
        <span aria-hidden="true" className="text-bright-purple/60">·</span>
        <span>B.TECH @ ITER</span>
        <span aria-hidden="true" className="text-bright-purple/60">·</span>
        <span className="text-green font-semibold tabular-nums">GPA 9.68/10</span>
      </p>
      <ul className="flex flex-wrap gap-3" aria-label="Social profiles">
        {SOCIAL_LINKS.map((link) => (
          <li key={link.label}>
            <SocialLink link={link} reduceMotion={reduceMotion} />
          </li>
        ))}
      </ul>
    </div>

    <div className="flex flex-col gap-10 lg:col-span-7 lg:border-l lg:border-white/10 lg:pl-16">
      <div className="flex flex-col gap-5 font-body text-lg leading-relaxed text-[#EAEAEA]/80">
        <p>
          I&apos;m Nishant Kumar, a B.Tech engineering student at the Institute of Technical Education &amp;
          Research (ITER), Bhubaneswar, and a former Machine Learning Intern at Elevate Labs.
        </p>
        <p className="text-[#EAEAEA]/65">
          Most of my time goes into applied machine learning and computer vision, and into building
          space-inspired interactive software, this site included.
        </p>
        <p className="text-[#EAEAEA]/65">
          Outside coursework I build HEWN, an offline-first workout tracker for solo lifters that runs on
          Android, Wear OS and the web.
        </p>
      </div>

      <ol aria-label="Focus vectors">
        {FOCUS_VECTORS.map((vector) => (
          <li
            key={vector.index}
            className="manifest-row grid grid-cols-1 gap-2 border-t border-white/10 py-5 sm:grid-cols-[14rem_minmax(0,1fr)] sm:gap-8"
          >
            <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-bright-purple/90">
              {vector.index}
            </span>
            <span className="font-body text-base leading-relaxed text-[#EAEAEA]/65">{vector.copy}</span>
          </li>
        ))}
      </ol>
    </div>
  </motion.div>
);

export const About = () => {
  const reduceMotion = useReducedMotion();
  const [techItems, setTechItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    fetchTechStack()
      .then((items) => {
        if (cancelled) return;
        setTechItems(items);
        console.log(`✅ Tech stack loaded from Supabase: ${items.length} items`);
      })
      .catch((fetchError) => {
        logAboutError("SUPABASE_FETCH_ERROR", fetchError, {
          severity: "CRITICAL",
          impact: "About section cannot display tech stack",
          solution: "Check Supabase connection and techstack table",
        });
        if (!cancelled) setError(fetchError);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <section id="about" className="relative w-full px-4 py-24 sm:px-6 md:py-32 lg:px-10">
      <div className="relative z-2 mx-auto flex w-full max-w-7xl flex-col gap-24 md:gap-32">
        <Manifesto reduceMotion={reduceMotion} />
        <motion.div id="about-stack" {...revealProps(reduceMotion)}>
          <OrbitalStack items={techItems} isLoading={loading} error={error} />
        </motion.div>
        <motion.div id="about-trajectory" {...revealProps(reduceMotion)}>
          <TrajectoryTimeline />
        </motion.div>
      </div>
    </section>
  );
};
