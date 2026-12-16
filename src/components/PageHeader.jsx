import { motion } from "framer-motion";
import FuzzyText from "./FuzzyText";

export const PageHeader = ({ eyebrow, title, meta, subtitle }) => (
  <div className="page-header">
    <div className="page-header-reticle" aria-hidden="true" />
    <motion.p
      className="page-header-eyebrow"
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.23, 1, 0.32, 1] }}
    >
      {eyebrow}
    </motion.p>
    <motion.h1
      className="page-header-title font-head"
      initial={{ opacity: 0, filter: "blur(8px)" }}
      animate={{ opacity: 1, filter: "blur(0px)" }}
      transition={{ duration: 0.6, delay: 0.08, ease: [0.23, 1, 0.32, 1] }}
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
        {title}
      </FuzzyText>
    </motion.h1>
    {subtitle && (
      <motion.p
        className="mt-3 max-w-xl font-body text-sm text-[#EAEAEA]/65 leading-relaxed"
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.14, ease: [0.23, 1, 0.32, 1] }}
      >
        {subtitle}
      </motion.p>
    )}
    {meta && (
      <motion.p
        className="mt-2.5 font-mono text-[10px] uppercase tracking-[0.16em] text-bright-purple/80"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.45, delay: 0.18, ease: [0.23, 1, 0.32, 1] }}
      >
        {meta}
      </motion.p>
    )}
  </div>
);

export default PageHeader;
