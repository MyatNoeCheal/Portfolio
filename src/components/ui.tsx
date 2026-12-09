import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";

/** True when a data field holds real content (not empty, not a TODO placeholder). */
export const real = (s?: string) => !!s && !s.trim().toUpperCase().startsWith("TODO");

export const fmtDate = (iso: string) => {
  const d = new Date(iso + "T00:00:00");
  return isNaN(d.getTime()) ? iso : d.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
};

/** Card that tilts toward the pointer and lifts on hover. */
export function TiltCard({ children, className = "", onClick, accent }: { children: ReactNode; className?: string; onClick?: () => void; accent?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const move = (e: React.PointerEvent) => {
    const el = ref.current;
    if (!el || e.pointerType !== "mouse") return;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    el.style.setProperty("--rx", `${-py * 10}deg`);
    el.style.setProperty("--ry", `${px * 12}deg`);
    el.style.setProperty("--gx", `${(px + 0.5) * 100}%`);
    el.style.setProperty("--gy", `${(py + 0.5) * 100}%`);
  };
  const leave = () => {
    ref.current?.style.setProperty("--rx", "0deg");
    ref.current?.style.setProperty("--ry", "0deg");
  };
  return (
    <div
      ref={ref}
      className={`tilt ${className}`}
      onPointerMove={move}
      onPointerLeave={leave}
      onClick={onClick}
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={(e) => onClick && (e.key === "Enter" || e.key === " ") && (e.preventDefault(), onClick())}
      style={accent ? ({ "--accent": accent } as React.CSSProperties) : undefined}
    >
      {children}
      <span className="tilt-glare" aria-hidden />
    </div>
  );
}

/** Animated filter pills with a sliding highlight. */
export function Filters<T extends string>({ options, value, onChange, id }: { options: readonly T[]; value: T | "All"; onChange: (v: T | "All") => void; id: string }) {
  const all = ["All", ...options] as (T | "All")[];
  return (
    <div className="filters" role="tablist">
      {all.map((o) => (
        <button key={o} role="tab" aria-selected={value === o} className={`filter ${value === o ? "on" : ""}`} onClick={() => onChange(o)}>
          {value === o && <motion.span layoutId={`pill-${id}`} className="filter-bg" transition={{ type: "spring", stiffness: 420, damping: 34 }} />}
          <span className="filter-text">{o}</span>
        </button>
      ))}
    </div>
  );
}

export function Modal({ open, onClose, children, wide }: { open: boolean; onClose: () => void; children: ReactNode; wide?: boolean }) {
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [open, onClose]);
  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div className="modal-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
          <motion.div
            className={`modal ${wide ? "wide" : ""}`}
            role="dialog"
            aria-modal="true"
            initial={{ opacity: 0, y: 30, rotateX: 8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.97 }}
            transition={{ type: "spring", stiffness: 260, damping: 26 }}
            onClick={(e) => e.stopPropagation()}
          >
            <button className="modal-close" onClick={onClose} aria-label="Close">×</button>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}

export function EmptyState({ icon, title, body, devHint }: { icon: ReactNode; title: string; body: string; devHint: string }) {
  return (
    <div className="empty">
      <div className="empty-icon">{icon}</div>
      <h3>{title}</h3>
      <p>{body}</p>
      {import.meta.env.DEV && <code className="dev-hint">{devHint}</code>}
    </div>
  );
}

export const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06, delayChildren: 0.1 } },
};
export const rise = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 240, damping: 24 } },
};
