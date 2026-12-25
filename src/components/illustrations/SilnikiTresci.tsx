import { Frame, type DrawingProps, type Copy } from "./Frame";
import { BeforeAfter, Person, Sheet, TEAL_2 } from "./parts";

/** A pile of raw material, then one program with a person at its end: hero drawing for /uslugi/silniki-tresci. */

const COPY: Copy = {
  pl: {
    title: "Od sterty materiałów do rzeczy gotowych do zatwierdzenia",
    desc: "Po lewej leżą niezmontowany film, nagranie głosu i notatki. Po prawej program według jednego wzoru robi z nich film i dokument, a na końcu człowiek zatwierdza wynik.",
  },
  en: {
    title: "From a pile of material to things ready to approve",
    desc: "On the left an unedited film, a voice recording and notes lie around. On the right a program makes a film and a document from them to one pattern, and at the end a person approves the result.",
  },
};

export function SilnikiTresci({ lang }: DrawingProps) {
  return (
    <Frame id="silniki-tresci" copy={COPY[lang]}>
      <BeforeAfter
        before={
          <>
            <g transform="rotate(-7 100 110)">
              <rect x="50" y="78" width="104" height="62" rx="6" />
              <path d="M66 78v62M138 78v62M50 98h16M50 120h16M138 98h16M138 120h16" />
            </g>
            <path d="M160 176v28M172 164v52M184 180v20M196 168v44M208 184v12" />
            <g transform="rotate(8 90 240)">
              <Sheet x={66} y={196} />
            </g>
            <g transform="rotate(-10 160 262)">
              <Sheet x={134} y={228} />
            </g>
          </>
        }
        after={
          <>
            <circle cx="372" cy="180" r="30" />
            <circle cx="372" cy="180" r="11" stroke={TEAL_2} />
            <path d="M372 150v-12M372 222v-12M402 180h12M330 180h12M393 159l9-9M342 210l9-9M393 201l9 9M342 150l9 9" />
            <path className="ill-flow" strokeDasharray="4 4" d="M416 168c14-8 14-44 30-48" />
            <path className="ill-flow" strokeDasharray="4 4" d="M416 192c14 8 14 44 30 48" />
            <rect x="452" y="92" width="76" height="52" rx="6" />
            <path stroke={TEAL_2} d="M482 106l18 12l-18 12z" />
            <Sheet x={464} y={208} />
            <path className="ill-flow" strokeDasharray="4 4" d="M534 120c18 4 16 38 28 46" />
            <path className="ill-flow" strokeDasharray="4 4" d="M522 242c26-2 24-32 40-40" />
            <Person x={588} y={166} />
            <path stroke={TEAL_2} strokeWidth="2.4" d="M578 224l8 8l14-17" />
          </>
        }
      />
    </Frame>
  );
}
