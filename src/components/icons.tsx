// Simple line icons used in panels (generic shapes, no brand logos).
const S = { fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
export const icons = {
  shield: <svg viewBox="0 0 24 24" {...S}><path d="M12 3l7 3v5c0 5-3.5 8.5-7 10-3.5-1.5-7-5-7-10V6z" /><rect x="9.5" y="11" width="5" height="4" rx="1" /><path d="M10.5 11V9.5a1.5 1.5 0 013 0V11" /></svg>,
  cart: <svg viewBox="0 0 24 24" {...S}><path d="M3 4h2l2.2 10.2a1 1 0 001 .8h8.6a1 1 0 001-.8L20 8H6.2" /><circle cx="9" cy="19" r="1.4" /><circle cx="17" cy="19" r="1.4" /></svg>,
  utensils: <svg viewBox="0 0 24 24" {...S}><path d="M7 3v8M5 3v5a2 2 0 004 0V3M7 11v10M16 3c-1.7 1-3 3.2-3 6v3h3v9" /></svg>,
  api: <svg viewBox="0 0 24 24" {...S}><path d="M8 8l-4 4 4 4M16 8l4 4-4 4M13.5 5l-3 14" /></svg>,
  people: <svg viewBox="0 0 24 24" {...S}><circle cx="9" cy="8" r="3" /><circle cx="17" cy="9" r="2.4" /><path d="M3 19c0-3 2.7-5 6-5s6 2 6 5M15 14.5c2.8-.3 5.5 1.2 6 4" /></svg>,
  trophy: <svg viewBox="0 0 24 24" {...S}><path d="M8 4h8v5a4 4 0 01-8 0zM8 6H5a3 3 0 003 4M16 6h3a3 3 0 01-3 4M12 13v4M8.5 20h7M10 17h4" /></svg>,
  star: <svg viewBox="0 0 24 24" {...S}><path d="M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.4 6.7 19.4l1.2-6L3.4 9.3l6-.7z" /></svg>,
  calendar: <svg viewBox="0 0 24 24" {...S}><rect x="4" y="5" width="16" height="15" rx="2" /><path d="M4 10h16M9 3v4M15 3v4" /></svg>,
  mic: <svg viewBox="0 0 24 24" {...S}><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5 11a7 7 0 0014 0M12 18v3" /></svg>,
  code: <svg viewBox="0 0 24 24" {...S}><path d="M8 8l-4 4 4 4M16 8l4 4-4 4" /></svg>,
  chart: <svg viewBox="0 0 24 24" {...S}><path d="M5 20V11M12 20V5M19 20v-7" /></svg>,
  brain: <svg viewBox="0 0 24 24" {...S}><path d="M9 4a3 3 0 00-3 3 3 3 0 00-2 5 3 3 0 002 5 3 3 0 003 3h1V4zM15 4a3 3 0 013 3 3 3 0 012 5 3 3 0 01-2 5 3 3 0 01-3 3h-1V4z" /></svg>,
  lock: <svg viewBox="0 0 24 24" {...S}><rect x="5" y="11" width="14" height="9" rx="2" /><path d="M8 11V8a4 4 0 018 0v3" /></svg>,
  growth: <svg viewBox="0 0 24 24" {...S}><path d="M4 18l6-6 4 4 6-8M15 8h5v5" /></svg>,
  layers: <svg viewBox="0 0 24 24" {...S}><path d="M12 4l9 5-9 5-9-5zM3 14l9 5 9-5" /></svg>,
};
export type IconName = keyof typeof icons;
