# Myat Noe Cheal — 3D Room Portfolio

React + Three.js (react-three-fiber) portfolio set in a round, seven-walled lavender room. Each section has its own wall, arranged in nav order. When you scroll down, the camera turns smoothly around the circle to the next wall, and scroll-snap stops it on each section. Clicking a nav item scrolls to that section. The styling is purple glass panels. The scene is kept light so it runs smoothly: no post-processing, no shadows, and glows are drawn as sprites.

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build → dist/
npm run build:single  # one self-contained index.html → dist-single/
```

## Editing content (no scene code needed)

| What | File |
|---|---|
| Name, intro, about, education, contact links | `src/data/personal.ts` |
| Certificates | `src/data/certificates.ts` |
| Events | `src/data/events.ts` |
| Projects | `src/data/projects.ts` |
| Skills | `src/data/skills.ts` |

- Images go in `public/assets/certificates|events|projects/` and are referenced as `"/assets/projects/my-shot.png"`.
- Fields left as `""`, or starting with `TODO`, are **hidden** on the site, so placeholders never show publicly.
- Certificates and Events show a friendly empty state until you add entries. In `npm run dev` they also show a hint about which file to edit.
- Set `visible: false` on a project to hide it (the Employee Management API starts hidden).
- Skill badges are colour monograms (`src/data/skillBadges.ts`). To use an official logo, put the file in `public/assets/skills/` and add `icon: "/assets/skills/python.svg"` to that skill in `skills.ts`.
- Verify / GitHub / Live demo buttons appear only when their URL is set.

## Room layout

The walls go clockwise in nav order (set in `src/scene/areas.ts`). The panel side controls where the glass panel sits on desktop.

| # | Section | Panel side | What's on the wall |
|---|---|---|---|
| 0 | Home | left | Slogan + Develop / Analyze / Secure / Innovate tiles |
| 1 | About Me | right | Glowing door, star light, floating shelves (astronaut, Saturn lamp), posters, cat in a plush bed on a round rug |
| 2 | Skills | left | Chrome projector with orbit rings, a glowing `</>` and glass skill cubes (pick which skills in `src/data/skillBadges.ts` → `HOLO_SKILLS`) |
| 3 | Certificates | right | Spot-lit frames, one per certificate (up to 4; click to open), marble pedestal with a decorative gold trophy |
| 4 | Events | left | Decorative display case |
| 5 | Projects | right | Desk monitors; click one to open the project |
| 6 | Contact | left | Window with a dusk view |

The room content reads from the data files, so new projects and certificates show up automatically.

## Structure

```
src/
  data/        content + types
  scene/       Room3D (lights, scroll-driven circular camera), Room (layout), Furniture, Zones (section displays), areas
  components/  Certificates, Events, Projects, About/Skills/Contact, shared UI
```
