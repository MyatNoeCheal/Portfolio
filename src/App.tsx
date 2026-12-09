import { motion } from "framer-motion";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import Certificates from "./components/Certificates";
import Events from "./components/Events";
import Projects from "./components/Projects";
import { About, Contact, Skills } from "./components/SimplePanels";
import { personal } from "./data/personal";
import { AREAS, indexOf, type AreaId } from "./scene/areas";
import Room3D from "./scene/Room3D";
import { scrollLive, setStore } from "./store";

const TITLES: Record<AreaId, string> = {
  home: "", about: "About Me", skills: "Skills", certificates: "Certificates",
  events: "Events & Participation", projects: "Projects", contact: "Get in touch",
};

export default function App() {
  const [active, setActive] = useState<AreaId>("home");
  const [loaded, setLoaded] = useState(false);
  const scrollTarget = useRef(0);
  const scrollFrame = useRef<number | null>(null);
  const scrollFrom = useRef(0);
  const scrollStarted = useRef(0);

  const animateScroll = useCallback((target: number) => {
    if (scrollFrame.current !== null) cancelAnimationFrame(scrollFrame.current);
    scrollTarget.current = target;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      window.scrollTo(0, target);
      scrollFrame.current = null;
      return;
    }

    scrollFrom.current = window.scrollY;
    scrollStarted.current = performance.now();
    const step = (now: number) => {
      const progress = Math.min((now - scrollStarted.current) / 1500, 1);
      const eased = progress < 0.5
        ? 4 * progress * progress * progress
        : 1 - Math.pow(-2 * progress + 2, 3) / 2;
      window.scrollTo(0, scrollFrom.current + (scrollTarget.current - scrollFrom.current) * eased);
      if (progress === 1) {
        window.scrollTo(0, scrollTarget.current);
        scrollFrame.current = null;
        return;
      }
      scrollFrame.current = requestAnimationFrame(step);
    };
    scrollFrame.current = requestAnimationFrame(step);
  }, []);

  const go = useCallback((id: AreaId) => {
    animateScroll(indexOf(id) * window.innerHeight);
  }, [animateScroll]);

  useEffect(() => {
    scrollTarget.current = window.scrollY;
    let lastWheelDirection = 0;
    let lastWheelEventAt = 0;
    const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
    const onScroll = () => {
      const p = window.scrollY / window.innerHeight;
      scrollLive.p = Math.max(0, Math.min(AREAS.length - 1, p));
      const id = AREAS[Math.round(scrollLive.p)].id;
      setActive((cur) => {
        if (cur !== id) { try { history.replaceState(null, "", id === "home" ? " " : `#${id}`); } catch { /* sandboxed preview */ } }
        return id;
      });
    };
    const onWheel = (event: WheelEvent) => {
      if (reducedMotion || event.ctrlKey || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
      if (document.querySelector(".modal-backdrop")) return;
      const target = event.target instanceof Element ? event.target : null;
      const localScroller = target?.closest<HTMLElement>(".panel-body, .modal, .nav");
      if (localScroller && localScroller.scrollHeight > localScroller.clientHeight) {
        const canScroll = event.deltaY < 0
          ? localScroller.scrollTop > 0
          : localScroller.scrollTop + localScroller.clientHeight < localScroller.scrollHeight - 1;
        if (canScroll) return;
      }

      event.preventDefault();
      const direction = Math.sign(event.deltaY);
      if (!direction) return;
      const now = performance.now();
      if (direction === lastWheelDirection && now - lastWheelEventAt < 280) {
        lastWheelEventAt = now;
        return;
      }
      lastWheelEventAt = now;
      lastWheelDirection = direction;
      const currentTarget = scrollFrame.current === null ? window.scrollY : scrollTarget.current;
      const currentSection = Math.round(currentTarget / window.innerHeight);
      const nextSection = Math.max(0, Math.min(AREAS.length - 1, currentSection + direction));
      animateScroll(nextSection * window.innerHeight);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    window.addEventListener("wheel", onWheel, { passive: false });
    const h = window.location.hash.replace("#", "") as AreaId;
    if (indexOf(h) > 0) requestAnimationFrame(() => { scrollTarget.current = indexOf(h) * window.innerHeight; window.scrollTo({ top: scrollTarget.current }); onScroll(); });
    const t = setTimeout(() => setLoaded(true), 900);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      window.removeEventListener("wheel", onWheel);
      if (scrollFrame.current !== null) cancelAnimationFrame(scrollFrame.current);
      clearTimeout(t);
    };
  }, [animateScroll]);

  return (
    <>
      <Room3D
        go={go}
        openProject={(id) => { setStore({ projectId: id }); go("projects"); }}
        openCert={(id) => { setStore({ certId: id }); go("certificates"); }}
      />

      <header className="topbar">
        <button className="brand" onClick={() => go("home")}>
          <span className="brand-mark" aria-hidden><Sparkle /></span>
          <span className="brand-name">{personal.name}</span>
        </button>
        <nav className="nav" aria-label="Sections">
          {AREAS.map((a) => (
            <button key={a.id} className={`nav-item ${active === a.id ? "active" : ""}`} onClick={() => go(a.id)} aria-current={active === a.id ? "page" : undefined}>
              {active === a.id && <motion.span layoutId="nav-pill" className="nav-pill" transition={{ type: "spring", stiffness: 400, damping: 34 }} />}
              <span className="nav-text">{a.label}</span>
            </button>
          ))}
        </nav>
      </header>

      <main className="stops">
        <section id="home" className="stop side-left" aria-label="Home">
          <Glass className="hero" active={active === "home"}>
            <span className="tag">{personal.role}</span>
            <span className="hero-spark" aria-hidden><Sparkle /></span>
            <h1>{personal.name}</h1>
            <p>{personal.intro}</p>
            <div className="hero-actions">
              <button className="btn primary" onClick={() => go("projects")}>See my projects <span aria-hidden>→</span></button>
              <button className="btn ghost" onClick={() => go("about")}>About me</button>
            </div>
          </Glass>
          <button className={`scroll-hint ${active === "home" && loaded ? "" : "gone"}`} onClick={() => go("about")}>
            <span className="mouse" aria-hidden><i /></span>
            Scroll to explore
          </button>
        </section>

        {AREAS.slice(1).map((a) => (
          <section key={a.id} id={a.id} className={`stop side-${a.side}`} aria-label={a.label}>
            <Glass className={`panel panel-${a.id}`} active={active === a.id}>
              <span className="tag">{a.hint}</span>
              <h2>{TITLES[a.id]}{(a.id === "about" || a.id === "skills" || a.id === "certificates") && <span className="title-spark" aria-hidden><Sparkle /></span>}</h2>
              {a.id === "about" && <span className="side-line" aria-hidden><Sparkle /></span>}
              <div className="panel-body">
                {a.id === "about" && <About />}
                {a.id === "skills" && <Skills />}
                {a.id === "certificates" && <Certificates />}
                {a.id === "events" && <Events />}
                {a.id === "projects" && <Projects />}
                {a.id === "contact" && <Contact />}
              </div>
            </Glass>
          </section>
        ))}
      </main>

      <div className={`loader ${loaded ? "done" : ""}`} aria-hidden>
        <span className="brand-mark big"><Sparkle /></span>
      </div>
    </>
  );
}

function Glass({ children, className, active }: { children: ReactNode; className: string; active: boolean }) {
  return (
    <motion.div
      className={`glass ${className}`}
      initial={false}
      animate={{ opacity: active ? 1 : 0.0, y: active ? 0 : 24, scale: active ? 1 : 0.98 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      style={{ pointerEvents: active ? "auto" : "none" }}
    >
      {children}
    </motion.div>
  );
}

function Sparkle() {
  return (
    <svg viewBox="0 0 24 24" width="100%" height="100%" aria-hidden>
      <path d="M12 2c.6 4.6 2.9 7.4 8 8.2v.6c-5.1.8-7.4 3.6-8 8.2h-.6c-.6-4.6-2.9-7.4-8-8.2v-.6c5.1-.8 7.4-3.6 8-8.2z" fill="currentColor" />
    </svg>
  );
}
