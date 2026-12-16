import { motion, useReducedMotion } from "framer-motion";

const logCardError = (context, error, additionalInfo = {}) => {
  const timestamp = new Date().toISOString();
  const errorInfo = {
    timestamp,
    context,
    error: error.message || error,
    stack: error.stack,
    ...additionalInfo,
  };

  console.error(`🃏 CARD ERROR [${context}]:`, errorInfo);
};

const LINK_PROP_CHECKS = [
  { prop: "gitLink", context: "INVALID_GIT_LINK", impact: "GitHub link may not work" },
  { prop: "liveLink", context: "INVALID_LIVE_LINK", impact: "Live demo link may not work" },
  { prop: "websiteLink", context: "INVALID_WEBSITE_LINK", impact: "Website link may not work" },
];

const validateCardProps = (props) => {
  const { title, desc, variant } = props;

  if (!title) {
    logCardError("MISSING_TITLE", new Error("Card component missing required title prop"), {
      severity: "HIGH",
      impact: "Card will not display properly",
      props: { ...props, variant },
      solution: "Provide a title prop to the Card component",
    });
  }

  if (!desc) {
    logCardError("MISSING_DESCRIPTION", new Error("Card component missing required desc prop"), {
      severity: "MEDIUM",
      impact: "Card description will be empty",
      props: { ...props, variant },
      solution: "Provide a desc prop to the Card component",
    });
  }

  LINK_PROP_CHECKS.forEach(({ prop, context, impact }) => {
    const value = props[prop];
    if (value && typeof value !== "string") {
      logCardError(context, new Error(`${prop} prop is not a string`), {
        severity: "MEDIUM",
        impact,
        [`${prop}Value`]: value,
        [`${prop}Type`]: typeof value,
        solution: `${prop} should be a valid URL string`,
      });
    }
  });
};

const SURFACE =
  "group relative block border border-white/10 bg-black/60 p-6 backdrop-blur-xl transition-[border-color,transform] duration-200 ease-out";
const HOVER_LIFT = "hover:border-bright-purple/50 motion-safe:hover:-translate-y-0.5";

function Surface({ as: Component = "div", title, desc, tag, hoverClass = "", children, ...rest }) {
  return (
    <Component
      className={`${SURFACE} ${hoverClass}`}
      {...rest}
    >
      <span className="card-target card-target--tl" />
      <span className="card-target card-target--br" />
      {tag && <span className="card-tag">{tag}</span>}
      <h2 className="relative mb-4 text-xl font-semibold text-bright-purple transition-colors duration-200 ease-out group-hover:text-white">
        {title}
      </h2>
      <p className="relative mb-6 text-sm leading-relaxed text-white/90">{desc}</p>
      {children}
    </Component>
  );
}

export default function Card({
  title,
  desc,
  gitLink,
  liveLink,
  websiteLink,
  tag,
  variant = "default",
}) {
  const reduceMotion = useReducedMotion();
  validateCardProps({ title, desc, gitLink, liveLink, websiteLink, variant });

  const entrance = {
    initial: reduceMotion ? { opacity: 0 } : { opacity: 0, y: 12 },
    whileInView: reduceMotion ? { opacity: 1 } : { opacity: 1, y: 0 },
    viewport: { once: true },
    transition: { duration: 0.4, ease: [0.23, 1, 0.32, 1] },
  };

  if (variant === "project") {
    return (
      <motion.div className="relative" {...entrance}>
        <Surface title={title} desc={desc} tag={tag} hoverClass={HOVER_LIFT}>
          <div className="relative mt-4 flex flex-row gap-3">
            {gitLink && (
              <a
                href={gitLink}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-bracket btn-bracket--ghost cursor-target z-2 flex-1 justify-center"
              >
                <span className="btn-bracket-corner" />
                Github
              </a>
            )}
            {liveLink && (
              <a
                href={liveLink}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-bracket btn-bracket--primary cursor-target z-2 flex-1 justify-center"
              >
                <span className="btn-bracket-corner" />
                Live Demo
              </a>
            )}
          </div>
        </Surface>
      </motion.div>
    );
  }

  if (variant === "use") {
    return (
      <motion.div className="relative" {...entrance}>
        <Surface
          as="a"
          href={websiteLink}
          target="_blank"
          rel="noopener noreferrer"
          title={title}
          desc={desc}
          tag={tag}
          hoverClass={`${HOVER_LIFT} active:scale-[0.97]`}
        />
      </motion.div>
    );
  }

  return (
    <motion.div className="relative" {...entrance}>
      <Surface title={title} desc={desc} tag={tag} />
    </motion.div>
  );
}
