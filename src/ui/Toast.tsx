import { useEffect } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useStore, type Toast as ToastItem } from "../store/useStore";

function ToastView({ toast }: { toast: ToastItem }) {
  const drop = useStore((s) => s.dropToast);
  useEffect(() => {
    const t = window.setTimeout(() => drop(toast.id), toast.kind === "badge" ? 5000 : 6500);
    return () => window.clearTimeout(t);
  }, [toast, drop]);
  return (
    <motion.li
      layout
      className={`toast toast--${toast.kind}`}
      initial={{ opacity: 0, y: 24, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -10, scale: 0.95 }}
      transition={{ type: "spring", stiffness: 260, damping: 22 }}
    >
      {toast.icon && (
        <span className="toast__icon" aria-hidden="true">
          {toast.icon}
        </span>
      )}
      <span>{toast.text}</span>
    </motion.li>
  );
}

/** Small messages and achievement badges that float up from the bottom and fade away. */
export default function Toast() {
  const toasts = useStore((s) => s.toasts);
  return (
    <ul className="toast-region" role="status" aria-live="polite">
      <AnimatePresence initial={false}>
        {toasts.map((t) => (
          <ToastView key={t.id} toast={t} />
        ))}
      </AnimatePresence>
    </ul>
  );
}
