/** Every part of the reader that is loaded only when it is used: a device that keeps the books for a flight
 *  needs them too (app/usePack.ts). */
export const loadAllTools = () =>
  Promise.all([
    import("./NotesPanel"),
    import("./AutoScroll"),
    import("./ReadAloud"),
    import("./Highlights"),
    import("./SiteMenu"),
    import("./More"),
  ]);
