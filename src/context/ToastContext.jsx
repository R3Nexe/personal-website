import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

const ToastContext = createContext(null);

let nextToastId = 1;

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const timersRef = useRef(new Map());

  const dismissToast = useCallback((id) => {
    const entry = timersRef.current.get(id);
    if (entry?.timeoutId) {
      clearTimeout(entry.timeoutId);
    }
    timersRef.current.delete(id);
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const scheduleDismiss = useCallback(
    (id, duration) => {
      if (!duration || duration <= 0) return;
      const existing = timersRef.current.get(id);
      if (existing?.timeoutId) clearTimeout(existing.timeoutId);

      const startedAt = Date.now();
      const timeoutId = setTimeout(() => {
        dismissToast(id);
      }, duration);

      timersRef.current.set(id, {
        timeoutId,
        remaining: duration,
        startedAt,
      });
    },
    [dismissToast]
  );

  const pauseToast = useCallback((id) => {
    const entry = timersRef.current.get(id);
    if (!entry || !entry.timeoutId) return;
    clearTimeout(entry.timeoutId);
    const elapsed = Date.now() - entry.startedAt;
    const remaining = Math.max(400, entry.remaining - elapsed);
    timersRef.current.set(id, {
      timeoutId: null,
      remaining,
      startedAt: Date.now(),
    });
  }, []);

  const resumeToast = useCallback(
    (id) => {
      const entry = timersRef.current.get(id);
      if (!entry || entry.timeoutId) return;
      scheduleDismiss(id, entry.remaining);
    },
    [scheduleDismiss]
  );

  const pushToast = useCallback(
    (type, message, options = {}) => {
      const id = nextToastId++;
      const duration = options.duration ?? (type === "error" ? 5500 : 3800);
      setToasts((prev) => [...prev.slice(-3), { id, type, message }]);
      scheduleDismiss(id, duration);
      return id;
    },
    [scheduleDismiss]
  );

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach((entry) => {
        if (entry?.timeoutId) clearTimeout(entry.timeoutId);
      });
      timers.clear();
    };
  }, []);

  const toast = useMemo(
    () => ({
      success: (message, options) => pushToast("success", message, options),
      error: (message, options) => pushToast("error", message, options),
      info: (message, options) => pushToast("info", message, options),
    }),
    [pushToast]
  );

  const value = useMemo(
    () => ({
      toasts,
      toast,
      dismissToast,
      pauseToast,
      resumeToast,
    }),
    [toasts, toast, dismissToast, pauseToast, resumeToast]
  );

  return <ToastContext.Provider value={value}>{children}</ToastContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error("useToast must be used within a ToastProvider");
  }
  return ctx;
}
