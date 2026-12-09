import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { setStore, useStore } from "../store";
import { certificates } from "../data/certificates";
import type { Certificate, CertificateCategory } from "../data/types";
import { icons } from "./icons";
import { EmptyState, Filters, fmtDate, Modal, rise, stagger, TiltCard } from "./ui";

const CATS: CertificateCategory[] = ["Software Engineering", "Programming", "Data Analytics", "Artificial Intelligence", "Cybersecurity", "Professional Development"];

export default function Certificates() {
  const [cat, setCat] = useState<CertificateCategory | "All">("All");
  const [open, setOpen] = useState<Certificate | null>(null);
  const sorted = [...certificates].sort((a, b) => b.date.localeCompare(a.date));
  const list = sorted.filter((c) => cat === "All" || c.category === cat);
  // a frame in the room was clicked → open that certificate
  const { certId } = useStore();
  useEffect(() => {
    if (!certId) return;
    const c = certificates.find((x) => x.id === certId);
    if (c) setOpen(c);
    setStore({ certId: null });
  }, [certId]);

  return (
    <>
      <p className="lede">A record of continuous learning: courses, credentials and qualifications.</p>
      {certificates.length === 0 ? (
        <>
        <div className="cat-row" aria-label="Certificate categories">
          {([["code", "Software Engineering"], ["layers", "Programming"], ["chart", "Data Analytics"], ["brain", "Artificial Intelligence"], ["lock", "Cybersecurity"], ["growth", "Professional Development"]] as const).map(([ic, label]) => (
            <div key={label} className="cat">{icons[ic]}<span>{label}</span></div>
          ))}
        </div>
        <EmptyState
          icon={<AwardIcon />}
          title="Certificates are on their way"
          body="This gallery is being filled with verified credentials. Check back soon."
          devHint="Add entries in src/data/certificates.ts · images in public/assets/certificates/"
        />
        </>
      ) : (
        <>
          <Filters id="cert" options={CATS} value={cat} onChange={setCat} />
          <motion.div className="grid cert-grid" variants={stagger} initial="hidden" animate="show" key={cat}>
            <AnimatePresence mode="popLayout">
              {list.map((c) => (
                <motion.div key={c.id} variants={rise} layout exit={{ opacity: 0, scale: 0.9 }}>
                  <TiltCard className="cert-card" onClick={() => setOpen(c)}>
                    <div className="cert-thumb">{c.image ? <img src={c.image} alt="" loading="lazy" /> : <AwardIcon />}</div>
                    <div className="card-body">
                      <span className="eyebrow">{c.category}</span>
                      <h4>{c.title}</h4>
                      <p className="meta">{c.issuer} · {fmtDate(c.date)}</p>
                    </div>
                  </TiltCard>
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
          {list.length === 0 && <p className="muted center">No certificates in this category yet.</p>}
        </>
      )}

      <Modal open={!!open} onClose={() => setOpen(null)} wide>
        {open && (
          <div className="cert-detail">
            <div className="cert-preview">{open.image ? <img src={open.image} alt={`${open.title} certificate`} /> : <AwardIcon />}</div>
            <div>
              <span className="eyebrow">{open.category}</span>
              <h3 className="modal-title">{open.title}</h3>
              <dl className="facts">
                <dt>Issued by</dt><dd>{open.issuer}</dd>
                <dt>Date</dt><dd>{fmtDate(open.date)}</dd>
                {open.credentialId && (<><dt>Credential ID</dt><dd className="mono">{open.credentialId}</dd></>)}
              </dl>
              {open.skills.length > 0 && (
                <>
                  <h5>Skills gained</h5>
                  <div className="badges">{open.skills.map((s) => <span key={s} className="badge">{s}</span>)}</div>
                </>
              )}
              <div className="actions">
                {open.image && <a className="btn" href={open.image} target="_blank" rel="noreferrer">View Certificate</a>}
                {open.verifyUrl && <a className="btn primary" href={open.verifyUrl} target="_blank" rel="noreferrer">Verify Credential ↗</a>}
              </div>
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}

export function AwardIcon() {
  return (
    <svg viewBox="0 0 48 48" width="40" height="40" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <circle cx="24" cy="19" r="11" />
      <path d="M17 28l-4 14 11-5 11 5-4-14" />
      <path d="M24 13l1.8 3.7 4 .6-2.9 2.8.7 4-3.6-1.9-3.6 1.9.7-4-2.9-2.8 4-.6z" />
    </svg>
  );
}
