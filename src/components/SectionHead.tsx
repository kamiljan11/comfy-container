import type { CSSProperties } from "react";
import { STATIONS, stationAt, type Station } from "../lib/homeAxis";

/**
 * The head of a homepage section: a line across the page with one tick for each section and a needle
 * that stands at this one. It is the clock line of the "one day" chart, drawn before the reader gets
 * there and after. Decoration only: the label, the heading and the lead say the same without it.
 */
export function SectionHead({
  station,
  label,
  title,
  lead,
}: {
  station: Station;
  label: string;
  title?: string;
  lead?: string;
}) {
  const { from, at } = stationAt(station);
  return (
    <>
      <div
        className="axis"
        aria-hidden="true"
        style={{ "--from": from, "--at": at, "--parts": STATIONS.length } as CSSProperties}
      >
        <i />
      </div>
      <p className="axis-label">{label}</p>
      {title && (
        <div className="offer-head">
          <h2 className="offer-title">{title}</h2>
          {lead && <p className="offer-lead">{lead}</p>}
        </div>
      )}
    </>
  );
}
