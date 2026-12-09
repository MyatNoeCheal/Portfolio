import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { events } from "../data/events";
import type { EventCategory, ParticipationRole } from "../data/types";
import { icons } from "./icons";
import { EmptyState, Filters, fmtDate, Modal, rise, stagger } from "./ui";

const CATS: EventCategory[] = ["Hackathons", "Competitions", "Technology Conferences", "Workshops", "Seminars", "Networking Events", "Community Activities", "Ceremonies & Awards"];
const ROLE_CLASS: Record<ParticipationRole, string> = {
  Attendee: "role-attend", Participant: "role-part", Volunteer: "role-vol", Organizer: "role-org", Winner: "role-win", Recipient: "role-win",
};

export default function Events() {
  const [cat, setCat] = useState<EventCategory | "All">("All");
  const [expanded, setExpanded] = useState<string | null>(null);
  const [photo, setPhoto] = useState<string | null>(null);
  const list = [...events].sort((a, b) => (b.date ?? "").localeCompare(a.date ?? "")).filter((e) => cat === "All" || e.category === cat);

  return (
    <>
      <div className="events-board">
      <p className="lede">A record of competitions, ceremonies, awards and community activities.</p>
      {events.length === 0 ? (
        <>
        <div className="cat-row" aria-label="Kinds of events that will appear here">
          {([["people", "Workshops & Webinars"], ["trophy", "Hackathons"], ["star", "Community Events"], ["mic", "Seminars"]] as const).map(([ic, label]) => (
            <div key={label} className="cat">{icons[ic]}<span>{label}</span></div>
          ))}
        </div>
        <div className="event-pin-line" aria-hidden="true"><span /><i><CalIcon /></i><span /></div>
        <EmptyState
          icon={<CalIcon />}
          title="The noticeboard is being pinned up"
          body="Events and activities will appear here as a timeline. Check back soon."
          devHint="Add entries in src/data/events.ts · photos in public/assets/events/"
        />
        </>
      ) : (
        <>
          <Filters id="evt" options={CATS} value={cat} onChange={setCat} />
          <motion.ol className="timeline" variants={stagger} initial="hidden" animate="show" key={cat}>
            {list.map((e) => {
              const isOpen = expanded === e.id;
              return (
                <motion.li key={e.id} variants={rise} layout className={`tl-item ${isOpen ? "open" : ""}`}>
                  <span className="tl-dot" aria-hidden />
                  {e.date && <time className="tl-date">{fmtDate(e.date)}</time>}
                  <motion.div layout className="tl-card">
                    <button className="tl-head" onClick={() => setExpanded(isOpen ? null : e.id)} aria-expanded={isOpen}>
                      <div>
                        <h4>{e.name}</h4>
                        <p className="meta">{e.organizer}{e.location && <> · {e.location}</>}</p>
                      </div>
                      <span className={`role ${ROLE_CLASS[e.role]}`}>{e.role}</span>
                    </button>
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div className="tl-body" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }}>
                          <div className="tl-inner">
                            {e.roleDetail && <p className="muted">{e.roleDetail}</p>}
                            <p>{e.description}</p>
                            {e.skills.length > 0 && <div className="badges">{e.skills.map((s) => <span key={s} className="badge">{s}</span>)}</div>}
                            {e.photos && e.photos.length > 0 && (
                              <div className="photo-row">
                                {e.photos.map((p) => (
                                  <button key={p} className="photo" onClick={() => setPhoto(p)} aria-label="Enlarge photo"><img src={p} alt="" loading="lazy" /></button>
                                ))}
                              </div>
                            )}
                            {e.evidence && <a className="btn small" href={e.evidence.url} target="_blank" rel="noreferrer">{e.evidence.label} ↗</a>}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                </motion.li>
              );
            })}
          </motion.ol>
          {list.length === 0 && <p className="muted center">No events in this category yet.</p>}
        </>
      )}
      </div>
      <Modal open={!!photo} onClose={() => setPhoto(null)} wide>
        {photo && <img className="lightbox-img" src={photo} alt="Event photo" />}
      </Modal>
    </>
  );
}

function CalIcon() {
  return (
    <svg viewBox="0 0 48 48" width="40" height="40" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
      <rect x="8" y="11" width="32" height="29" rx="4" /><path d="M8 19h32M16 7v7M32 7v7" /><circle cx="18" cy="28" r="2" /><circle cx="30" cy="28" r="2" />
    </svg>
  );
}
