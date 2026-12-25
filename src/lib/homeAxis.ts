/** The sections of the homepage after the hero, in their order on the page (src/components/SectionHead.tsx). */
export const STATIONS = ["problems", "solutions", "work", "day", "difference", "contact"] as const;
export type Station = (typeof STATIONS)[number];

/** Where the needle comes from and where it stops, as shares of the line; the last section is its end. */
export function stationAt(station: Station): { from: number; at: number } {
  const i = STATIONS.indexOf(station);
  return { from: i / STATIONS.length, at: (i + 1) / STATIONS.length };
}
