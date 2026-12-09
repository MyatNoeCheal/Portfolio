// Colour badges for skills, used by the Skills panel and the 3D glass cubes.
// These are original monogram badges in each technology's familiar colour, not the
// official logos. To show an official logo instead, add `icon: "/assets/skills/python.svg"`
// to that skill in skills.ts (the panel will use the image).

export type Badge = { label: string; bg: [string, string]; fg: string };

const B = (label: string, a: string, b: string = a, fg = "#ffffff"): Badge => ({ label, bg: [a, b], fg });

const MAP: Record<string, Badge> = {
  Python: B("Py", "#3776ab", "#5a9fd4"),
  PHP: B("PHP", "#777bb4", "#8f93d0"),
  JavaScript: B("JS", "#f7df1e", "#f1c40f", "#2b2410"),
  TypeScript: B("TS", "#3178c6", "#4a90e2"),
  Dart: B("Da", "#0175c2", "#13b9fd"),
  SQL: B("SQL", "#4f5bd5", "#7a55c9"),
  HTML: B("H5", "#e34f26", "#f06529"),
  CSS: B("C3", "#1572b6", "#33a9dc"),
  FastAPI: B("FA", "#009688", "#05998b"),
  Flask: B("Fl", "#2e2e3a", "#4a4a5c"),
  "PHP/PDO": B("PDO", "#777bb4", "#5b5fa0"),
  "REST APIs": B("API", "#6d4bc0", "#8d6be0"),
  JWT: B("JWT", "#b03ad6", "#d63aff"),
  OAuth: B("OA", "#eb5424", "#f37c4f"),
  RBAC: B("RB", "#5b3d9e", "#7a55c9"),
  "API Integration": B("⇄", "#7a55c9", "#a07ae8"),
  React: B("Re", "#20232a", "#2f3440", "#61dafb"),
  Flutter: B("Fl", "#02569b", "#47c5fb"),
  MySQL: B("My", "#00758f", "#f29111"),
  MariaDB: B("Ma", "#003545", "#c0765a"),
  PostgreSQL: B("Pg", "#336791", "#4c8bc0"),
  MongoDB: B("Mo", "#47a248", "#13aa52"),
};

export function badgeFor(name: string): Badge {
  return MAP[name] ?? B(name.replace(/[^A-Za-z]/g, "").slice(0, 2), "#3a2468", "#7a55c9");
}

/** The cubes floating over the projector (top row → bottom row). */
export const HOLO_SKILLS = ["Python", "PHP", "JavaScript", "React", "TypeScript", "Dart", "SQL", "HTML", "CSS"];
