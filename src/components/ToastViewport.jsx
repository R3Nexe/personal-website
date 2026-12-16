import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { X } from "lucide-react";
import { useToast } from "../context/ToastContext";

const TONE_STYLES = {
  success: {
    border: "border-[#82FF9E]/35",
    dot: "bg-green shadow-[0_0_8px_rgba(130,255,158,0.65)]",
    label: "SYS.OK",
    labelColor: "text-green",
  },
  error: {
    border: "border-red-400/40",
    dot: "bg-red-400 shadow-[0_0_8px_rgba(248,113,113,0.65)]",
    label: "SYS.ERR",
    labelColor: "text-red-300",
  },
  info: {
    border: "border-bright-purple/40",
    dot: "bg-bright-purple shadow-[0_0_8px_rgba(154,112,245,0.65)]",
    label: "SYS.MSG",
    labelColor: "text-bright-purple",
  },
};

export default function ToastViewport() {
  const { toasts, dismissToast, pauseToast, resumeToast } = useToast();
  const reduceMotion = useReducedMotion();

  return (
    <div
      className="fixed bottom-5 right-5 z-[110] flex w-[min(92vw,360px)] flex-col gap-2.5 pointer-events-none"
      aria-live="polite"
      aria-atomic="false"
    >
      <AnimatePresence mode="popLayout">
        {toasts.map((item) => {
          const tone = TONE_STYLES[item.type] || TONE_STYLES.info;
          return (
            <motion.div
              key={item.id}
              layout={!reduceMotion}
              initial={
                reduceMotion
                  ? { opacity: 0 }
                  : { opacity: 0, y: 16, scale: 0.97 }
              }
              animate={
                reduceMotion ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }
              }
              exit={
                reduceMotion
                  ? { opacity: 0 }
                  : { opacity: 0, y: 12, scale: 0.97 }
              }
              transition={{ duration: 0.24, ease: [0.23, 1, 0.32, 1] }}
              onMouseEnter={() => pauseToast(item.id)}
              onMouseLeave={() => resumeToast(item.id)}
              role="status"
              className={`pointer-events-auto relative flex items-start gap-3 border ${tone.border} bg-[#0b0b10]/95 px-4 py-3 backdrop-blur-xl shadow-[0_16px_40px_rgba(0,0,0,0.65)]`}
            >
              <span
                className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${tone.dot}`}
                aria-hidden="true"
              />
              <div className="min-w-0 flex-1">
                <p
                  className={`font-mono text-[10px] uppercase tracking-[0.14em] ${tone.labelColor}`}
                >
                  {tone.label}
                </p>
                <p className="mt-0.5 font-body text-sm text-[#EAEAEA]/95 leading-snug break-words">
                  {item.message}
                </p>
              </div>
              <button
                type="button"
                onClick={() => dismissToast(item.id)}
                aria-label="Dismiss notification"
                className="shrink-0 p-1 text-[#EAEAEA]/50 hover:text-[#EAEAEA] active:scale-[0.97] transition-[color,transform] duration-150 ease-out"
              >
                <X className="size-4" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
