import { motion } from "framer-motion";
import FuzzyText from "./FuzzyText";

const EASE_OUT = [0.23, 1, 0.32, 1];
const LEFT_RETICLE_OFFSET = { left: 0, transform: "translate(-38%, -50%)" };

function Eyebrow({ children }) {
  return (
    <motion.p
      className="page-header-eyebrow"
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: EASE_OUT }}
    >
      {children}
    </motion.p>
  );
}

function Title({ children, className = "" }) {
  return (
    <motion.h1
      aria-label={children}
      className={`page-header-title font-head ${className}`}
      initial={{ opacity: 0, filter: "blur(8px)" }}
      animate={{ opacity: 1, filter: "blur(0px)" }}
      transition={{ duration: 0.6, delay: 0.08, ease: EASE_OUT }}
    >
      <FuzzyText
        fontSize="clamp(2rem, 5vw, 3.25rem)"
        fontWeight={400}
        fontFamily="'Orbitron', sans-serif"
        color="#EAEAEA"
        enableHover={true}
        baseIntensity={0.14}
        hoverIntensity={0.38}
        fuzzRange={12}
        fps={30}
        className="max-w-full h-auto"
      >
        {children}
      </FuzzyText>
    </motion.h1>
  );
}

function Subtitle({ children }) {
  return (
    <motion.p
      className="mt-3 max-w-xl font-body text-sm text-[#EAEAEA]/65 leading-relaxed"
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: 0.14, ease: EASE_OUT }}
    >
      {children}
    </motion.p>
  );
}

function Meta({ children, className = "" }) {
  return (
    <motion.p
      className={`font-mono text-[10px] uppercase tracking-[0.16em] text-bright-purple/80 tabular-nums ${className}`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.45, delay: 0.18, ease: EASE_OUT }}
    >
      {children}
    </motion.p>
  );
}

export const PageHeader = ({ eyebrow, title, meta, subtitle, align = "left", archive = false }) => {
  if (align === "center") {
    return (
      <div className="page-header">
        <div className="page-header-reticle" aria-hidden="true" />
        <Eyebrow>{eyebrow}</Eyebrow>
        <Title>{title}</Title>
        {subtitle && <Subtitle>{subtitle}</Subtitle>}
        {meta && <Meta className="mt-2.5">{meta}</Meta>}
      </div>
    );
  }

  return (
    <header className={`relative z-2 flex w-full flex-col gap-4 text-start md:flex-row md:items-end md:justify-between ${
      archive
        ? "mt-[clamp(6.5rem,14vh,10rem)] mb-12 sm:mb-[clamp(3.5rem,9vh,7rem)]"
        : "mt-[max(5.5rem,10vh)] mb-8 border-b border-white/10 pb-7"
    }`}>
      <div className="relative flex min-w-0 flex-col items-start">
        <div className="page-header-reticle" style={LEFT_RETICLE_OFFSET} aria-hidden="true" />
        <Eyebrow>{eyebrow}</Eyebrow>
        <Title className="justify-start">{title}</Title>
        {subtitle && <Subtitle>{subtitle}</Subtitle>}
      </div>
      {meta && <Meta className="shrink-0 md:pb-1.5 md:text-right">{meta}</Meta>}
    </header>
  );
};

export default PageHeader;
