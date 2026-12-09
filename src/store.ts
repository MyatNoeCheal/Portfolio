import { useSyncExternalStore } from "react";

// Tiny shared store so 3D objects (a monitor, a frame) can open the matching item in the panel.
type State = { projectId: string | null; certId: string | null };
let state: State = { projectId: null, certId: null };
const subs = new Set<() => void>();

export const setStore = (patch: Partial<State>) => {
  state = { ...state, ...patch };
  subs.forEach((f) => f());
};
export const getStore = () => state;
export const useStore = () =>
  useSyncExternalStore(
    (f) => (subs.add(f), () => subs.delete(f)),
    () => state,
  );

/** Scroll progress in "sections" (0 = Home, 1 = About …). Written on scroll, read every frame. */
export const scrollLive = { p: 0, mobile: false };
