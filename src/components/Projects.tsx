import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { setStore, useStore } from "../store";
import { projects } from "../data/projects";
import type { Project, ProjectCategory } from "../data/types";
import { icons } from "./icons";
import { Filters, Modal, real, rise, stagger, TiltCard } from "./ui";

const visible = projects.filter((p) => p.visible);
const CATS = Array.from(new Set(visible.flatMap((p) => p.categories))) as ProjectCategory[];

export default function Projects() {
  const [cat, setCat] = useState<ProjectCategory | "All">("All");
  const [idx, setIdx] = useState<number | null>(null);
  const [dir, setDir] = useState(1);
  const list = visible.filter((p) => cat === "All" || p.categories.includes(cat));
  // a monitor in the room was clicked → open that project
  const { projectId } = useStore();
  useEffect(() => {
    if (!projectId) return;
    const i = visible.findIndex((p) => p.id === projectId);
    if (i >= 0) { setCat("All"); setDir(1); setIdx(i); }
    setStore({ projectId: null });
  }, [projectId]);
  const cur = idx === null ? null : list[idx];
  const go = (d: number) => {
    if (idx === null) return;
    setDir(d);
    setIdx((idx + d + list.length) % list.length);
  };

  return (
    <>
      <p className="lede">Real-world builds — from AI threat detection to full-stack commerce.</p>
      {CATS.length > 1 && <Filters id="proj" options={CATS} value={cat} onChange={(v) => { setCat(v); setIdx(null); }} />}
      <motion.div className="grid proj-grid" variants={stagger} initial="hidden" animate="show" key={cat}>
        {list.map((p, i) => (
          <motion.div key={p.id} variants={rise} layout>
            <TiltCard className="proj-card" accent={p.accent} onClick={() => { setDir(1); setIdx(i); }}>
              <Thumb p={p} />
              <div className="card-body">
                <div className="row-between">
                  <span className={`status s-${p.status.replace(/\s/g, "").toLowerCase()}`}>{p.status}</span>
                </div>
                <h4>{p.title}</h4>
                {real(p.tagline) && <p className="meta">{p.tagline}</p>}
                <div className="badges tech-badges">
                  {p.tech.slice(0, 5).map((t, j) => (
                    <span key={t} className="badge tech" style={{ transitionDelay: `${j * 40}ms` }}>{t}</span>
                  ))}
                  {p.tech.length > 5 && <span className="badge tech more">+{p.tech.length - 5}</span>}
                </div>
                <span className="card-cta">View details →</span>
              </div>
            </TiltCard>
          </motion.div>
        ))}
      </motion.div>

      <Modal open={!!cur} onClose={() => setIdx(null)} wide>
        {cur && (
          <div className="proj-modal">
            <AnimatePresence mode="wait" custom={dir}>
              <motion.div
                key={cur.id}
                custom={dir}
                initial={{ opacity: 0, x: dir * 40 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: dir * -40 }}
                transition={{ duration: 0.28 }}
              >
                <ProjectDetail p={cur} />
              </motion.div>
            </AnimatePresence>
            {list.length > 1 && (
              <div className="proj-nav">
                <button className="btn small" onClick={() => go(-1)}>← Previous</button>
                <span className="muted">{(idx ?? 0) + 1} / {list.length}</span>
                <button className="btn small" onClick={() => go(1)}>Next →</button>
              </div>
            )}
          </div>
        )}
      </Modal>
    </>
  );
}

function Thumb({ p }: { p: Project }) {
  if (p.thumbnail) return <div className="proj-thumb"><img src={p.thumbnail} alt="" loading="lazy" /></div>;
  return (
    <div className="proj-thumb gen">
      <span className="proj-icon">{icons[p.icon ?? "layers"]}</span>
    </div>
  );
}

function ProjectDetail({ p }: { p: Project }) {
  const features = p.features.filter(real);
  const contrib = p.contribution.filter(real);
  const challenges = p.challenges.filter((c) => real(c.challenge) && real(c.solution));
  return (
    <article className="proj-detail" style={{ "--accent": p.accent } as React.CSSProperties}>
      <header>
        <span className={`status s-${p.status.replace(/\s/g, "").toLowerCase()}`}>{p.status}</span>
        <h3 className="modal-title">{p.title}</h3>
        {real(p.tagline) && <p className="meta">{p.tagline}</p>}
      </header>

      {(p.screenshots?.length ?? 0) > 0 && (
        <div className="shots">{p.screenshots!.map((s) => <img key={s} src={s} alt={`${p.title} screenshot`} loading="lazy" />)}</div>
      )}

      {real(p.description) && <p>{p.description}</p>}

      <div className="detail-grid">
        {real(p.problem) && (<section><h5>The problem</h5><p>{p.problem}</p></section>)}
        {features.length > 0 && (<section><h5>Key features</h5><ul className="ticks">{features.map((f) => <li key={f}>{f}</li>)}</ul></section>)}
        {contrib.length > 0 && (<section><h5>My contribution</h5><ul className="ticks">{contrib.map((f) => <li key={f}>{f}</li>)}</ul></section>)}
        {challenges.length > 0 && (
          <section>
            <h5>Challenges & solutions</h5>
            {challenges.map((c) => (
              <div key={c.challenge} className="challenge"><strong>{c.challenge}</strong><p>{c.solution}</p></div>
            ))}
          </section>
        )}
      </div>

      {p.tech.length > 0 && (
        <>
          <h5>Technologies</h5>
          <motion.div className="badges" variants={stagger} initial="hidden" animate="show">
            {p.tech.map((t) => <motion.span variants={rise} key={t} className="badge tech">{t}</motion.span>)}
          </motion.div>
        </>
      )}

      {(p.github || p.demo) && (
        <div className="actions">
          {p.github && <a className="btn" href={p.github} target="_blank" rel="noreferrer"><GhIcon /> GitHub</a>}
          {p.demo && <a className="btn primary" href={p.demo} target="_blank" rel="noreferrer">Live demo ↗</a>}
        </div>
      )}
    </article>
  );
}

export function GhIcon() {
  return (
    <svg viewBox="0 0 16 16" width="15" height="15" fill="currentColor" aria-hidden>
      <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z" />
    </svg>
  );
}
