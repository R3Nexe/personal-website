import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import Button from "../components/Button";
import GravityName from "../components/GravityName";
import TextType from "../components/TextType";
import TelemetryBlock from "../components/TelemetryBlock";
import { About } from "../components/About";
import { VideoBackground } from "../components/VideoBg";
import HeroBlueprintOverlay from "../components/HeroBlueprintOverlay";

const formatClock = (date) =>
  date.toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
    timeZone: "UTC",
  });

// Stable references: Home re-renders every second (the live UTC clock), so these
// must not be re-created inline — TextType keys its typing effect off their
// identity, and fresh objects each render would reset the timer before it advances.
const HERO_TAGLINES = [
  "Engineering Intelligence at the Event Horizon",
  "Machine Learning · Computer Vision · Space Tech",
  "Training Models & Bending Interfaces",
  "Applied AI × Deep Space Systems",
];
const TAGLINE_SPEED = { min: 55, max: 95 };

const EASE_OUT = [0.16, 1, 0.3, 1];

const heroReveal = {
  hidden: { opacity: 0, scale: 0.96 },
  show: {
    opacity: 1,
    scale: 1,
    transition: {
      duration: 0.9,
      ease: EASE_OUT,
      delayChildren: 0.3,
      staggerChildren: 0.12,
    },
  },
};

const heroGroup = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12 } },
};

const heroItem = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.9, ease: EASE_OUT } },
};

const heroFade = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { duration: 1.1, ease: EASE_OUT } },
};

const DescentCue = ({ opacity, reduceMotion }) => (
  <motion.div
    className="pointer-events-none absolute bottom-6 left-1/2 -translate-x-1/2 flex flex-col items-center gap-3 sm:bottom-8"
    style={{ opacity }}
    aria-hidden="true"
  >
    <span className="font-mono text-[10px] uppercase tracking-[0.32em] text-[#EAEAEA]/45 whitespace-nowrap">
      SCROLL // DESCEND PAST HORIZON
    </span>
    <span className="relative block h-10 w-px bg-bright-purple/25 overflow-hidden">
      {!reduceMotion && (
        <motion.span
          className="absolute left-0 top-0 block h-3 w-px bg-bright-purple"
          initial={{ y: -12, opacity: 0 }}
          animate={{ y: 40, opacity: [0, 1, 0] }}
          transition={{ duration: 1.8, ease: "easeInOut", repeat: Infinity, repeatDelay: 0.4 }}
        />
      )}
    </span>
  </motion.div>
);

const Home = () => {
  const reduceMotion = useReducedMotion();
  const heroRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const telemetryY = useTransform(scrollYProgress, [0, 1], [0, 140]);
  const cueOpacity = useTransform(scrollYProgress, [0, 0.12], [1, 0]);

  const [viewport, setViewport] = useState({ width: 0, height: 0, tz: "" });
  useEffect(() => {
    const readViewport = () => {
      setViewport({
        width: window.innerWidth,
        height: window.innerHeight,
        tz: Intl.DateTimeFormat().resolvedOptions().timeZone,
      });
    };
    readViewport();
    window.addEventListener("resize", readViewport);
    return () => window.removeEventListener("resize", readViewport);
  }, []);

  const [time, setTime] = useState(() => formatClock(new Date()));
  useEffect(() => {
    const interval = setInterval(() => setTime(formatClock(new Date())), 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <>
      <VideoBackground />
      <HeroBlueprintOverlay />
      <motion.section
        id="hero"
        ref={heroRef}
        className="flex flex-col justify-center items-center min-h-svh w-full px-5 text-center"
        variants={heroReveal}
        initial={reduceMotion ? false : "hidden"}
        animate="show"
      >
        <motion.div
          className="hero-telemetry"
          style={{ y: reduceMotion ? 0 : telemetryY }}
          variants={heroFade}
        >
          <TelemetryBlock
            lines={[
              ["SYS.CLIENT", `VIEWPORT ${viewport.width}×${viewport.height}`],
              ["SYS.ORIGIN", "ODISHA · IN"],
              ["SYS.RENDER", "REACT19 // VITE7"],
              ["SYS.CLOCK", `${time} UTC`],
            ]}
          />
        </motion.div>
        <motion.div className="hero-content max-w-4xl" variants={heroGroup}>
          <motion.p
            variants={heroItem}
            className="mb-4 font-mono text-[10px] sm:text-xs uppercase tracking-[0.32em] text-[#EAEAEA]/55"
          >
            AI / ML SYSTEMS · EVENT HORIZON ARCHIVE
          </motion.p>

          <motion.h1
            className="text-6xl sm:text-7xl md:text-8xl"
            variants={heroItem}
            aria-label="Nishant Kumar"
          >
            <GravityName text="Nishant Kumar" />
          </motion.h1>

          <motion.div
            variants={heroItem}
            className="py-1 md:py-2 px-4 min-h-[7rem] sm:min-h-[6.5rem] md:min-h-[5.5rem] flex items-center justify-center"
          >
            <TextType
              text={HERO_TAGLINES}
              className="font-head text-xl sm:text-2xl md:text-3xl"
              typingSpeed={70}
              deletingSpeed={35}
              pauseDuration={1800}
              variableSpeed={TAGLINE_SPEED}
              cursorCharacter="_"
              cursorClassName="text-bright-purple"
            />
          </motion.div>

          <motion.div className="mt-6" variants={heroItem}>
            <span className="relative inline-flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
              <span
                className="hidden lg:block absolute -left-10 top-1/2 w-6 h-[1px] bg-bright-purple/20"
                aria-hidden="true"
              />
              <span
                className="hidden lg:block absolute -right-10 top-1/2 w-6 h-[1px] bg-bright-purple/20"
                aria-hidden="true"
              />
              <Button />
              <div className="pt-3">
                <Link to="/projects" className="btn-bracket btn-bracket--ghost cursor-target">
                  <span className="btn-bracket-corner" />
                  Explore Projects
                </Link>
              </div>
            </span>
          </motion.div>
        </motion.div>

        <DescentCue opacity={reduceMotion ? 1 : cueOpacity} reduceMotion={reduceMotion} />
      </motion.section>

      <About />
    </>
  );
};

export default Home;
