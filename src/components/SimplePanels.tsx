import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { personal } from "../data/personal";
import { badgeFor } from "../data/skillBadges";
import { skills } from "../data/skills";
import { GhIcon } from "./Projects";
import { real, rise, stagger } from "./ui";

export function About() {
  const [open, setOpen] = useState(false);
  const hasMore = personal.education.length > 0 || real(personal.careerGoal);
  return (
    <motion.div variants={stagger} initial="hidden" animate="show">
      <motion.p variants={rise} className="lede">{personal.intro}</motion.p>
      {personal.about.filter(real).map((p) => <motion.p variants={rise} key={p}>{p}</motion.p>)}
      <div className="about-actions">
        {hasMore && (
          <motion.button variants={rise} className={`btn primary edu-btn ${open ? "open" : ""}`} onClick={() => setOpen(!open)} aria-expanded={open}>
            <CapIcon /> Education <span className="arrow" aria-hidden>→</span>
          </motion.button>
        )}
        {real(personal.resumeUrl) && <motion.a variants={rise} className="btn primary resume-btn" href={personal.resumeUrl} target="_blank" rel="noreferrer">CV Form</motion.a>}
      </div>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div className="edu-reveal" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}>
            <ul className="edu">
              {personal.education.map((e) => (
                <li key={e.title}>
                  <strong>{e.title}</strong>
                  {(real(e.place) || real(e.period)) && <span className="meta">{[e.place, e.period].filter(real).join(" · ")}</span>}
                </li>
              ))}
            </ul>
            {real(personal.careerGoal) && (<><h5>Career goal</h5><p>{personal.careerGoal}</p></>)}
            <blockquote className="motto">{personal.motto}</blockquote>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

function CapIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M2 9l10-5 10 5-10 5z" /><path d="M6 11v5c3 2.5 9 2.5 12 0v-5" /><path d="M22 9v5" />
    </svg>
  );
}

export function Skills() {
  let n = 0;
  return (
    <>
      <p className="lede">The tools I reach for, grouped by where they sit in a build.</p>
      {skills.map((g) => (
        <section key={g.group} className="skill-group">
          <h5>{g.group}</h5>
          <motion.div className="skill-cloud" variants={stagger} initial="hidden" animate="show">
            {g.items.map((s) => {
              const i = n++;
              return (
                <motion.span
                  key={s.name}
                  variants={{ hidden: { opacity: 0, scale: 0.6, y: 10 }, show: { opacity: 1, scale: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 18 } } }}
                  className="skill"
                  style={{ animationDelay: `${(i % 7) * 0.4}s` }}
                >
                  {s.icon ? <img src={s.icon} alt="" /> : <Glyph name={s.name} />}
                  {s.name}
                </motion.span>
              );
            })}
          </motion.div>
        </section>
      ))}
    </>
  );
}

export function Contact() {
  const rows = [
    real(personal.email) && { label: "Email", value: personal.email, href: `mailto:${personal.email}` },
    real(personal.github) && { label: "GitHub", value: personal.github.replace(/^https?:\/\//, ""), href: personal.github },
    real(personal.linkedin) && { label: "LinkedIn", value: personal.linkedin.replace(/^https?:\/\/(www\.)?/, ""), href: personal.linkedin },
    real(personal.location) && { label: "Based in", value: personal.location },
  ].filter(Boolean) as { label: string; value: string; href?: string }[];
  return (
    <motion.div variants={stagger} initial="hidden" animate="show">
      <motion.p variants={rise} className="lede">Open to collaborations, internships and conversations about security, AI and building things well.</motion.p>
      <div className="contact-list">
        {rows.map((r) => (
          <motion.div variants={rise} key={r.label} className="contact-row">
            <span className="eyebrow">{r.label}</span>
            {r.href ? <a href={r.href} target="_blank" rel="noreferrer">{r.label === "GitHub" && <GhIcon />} {r.value}</a> : <span>{r.value}</span>}
          </motion.div>
        ))}
      </div>
      {real(personal.email) && (
        <motion.a variants={rise} className="btn primary big" href={`mailto:${personal.email}`}>Say hello ✉</motion.a>
      )}
    </motion.div>
  );
}

function Glyph({ name }: { name: string }) {
  const b = badgeFor(name);
  return (
    <span className={`skill-glyph ${b.label.length > 2 ? "long" : ""}`} style={{ background: `linear-gradient(135deg, ${b.bg[0]}, ${b.bg[1]})`, color: b.fg }}>
      {b.label}
    </span>
  );
}
