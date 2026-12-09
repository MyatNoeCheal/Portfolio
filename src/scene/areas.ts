// The room has seven walls, one per section, going clockwise in nav order.
// Scrolling down turns the camera to the next wall. `side` is where the glass panel sits,
// so the wall's display shows on the other side of the screen.

export type AreaId = "home" | "about" | "skills" | "certificates" | "events" | "projects" | "contact";

export interface Area {
  id: AreaId;
  label: string;
  hint: string;
  side: "left" | "right";
}

export const AREAS: Area[] = [
  { id: "home", label: "Home", hint: "Welcome", side: "left" },
  { id: "about", label: "About Me", hint: "About me", side: "right" },
  { id: "skills", label: "Skills", hint: "The tech explorer", side: "left" },
  { id: "certificates", label: "Certificates", hint: "The achievements", side: "right" },
  { id: "events", label: "Events", hint: "The noticeboard", side: "left" },
  { id: "projects", label: "Projects", hint: "On the desk monitors", side: "right" },
  { id: "contact", label: "Contact", hint: "By the window", side: "left" },
];

export const STEP = (Math.PI * 2) / AREAS.length;
/** Distance from the room centre to each wall */
export const APOTHEM = 6;
export const WALL_W = 2 * APOTHEM * Math.tan(Math.PI / AREAS.length);
export const indexOf = (id: AreaId) => AREAS.findIndex((a) => a.id === id);
export const areaById = (id: AreaId) => AREAS.find((a) => a.id === id)!;
