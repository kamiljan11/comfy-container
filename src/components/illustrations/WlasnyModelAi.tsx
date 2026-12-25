import { Frame, type DrawingProps, type Copy } from "./Frame";
import { BeforeAfter, Sheet, TEAL_2 } from "./parts";

/** Documents that may not go to the cloud, then a model inside the company: hero drawing for /uslugi/wlasny-model-ai. */

const COPY: Copy = {
  pl: {
    title: "Od danych, których nie wolno wysłać, do modelu w firmie",
    desc: "Po lewej droga dokumentu do chmury jest zagrodzona. Po prawej dokument trafia do modelu, który stoi na komputerze w budynku firmy, i wraca jako gotowy wynik, nie wychodząc na zewnątrz.",
  },
  en: {
    title: "From data that may not be sent to a model inside the company",
    desc: "On the left a document's way to the cloud is barred. On the right the document goes to a model on a computer inside the company's building and comes back as a finished result without leaving it.",
  },
};

export function WlasnyModelAi({ lang }: DrawingProps) {
  return (
    <Frame id="wlasny-model-ai" copy={COPY[lang]}>
      <BeforeAfter
        before={
          <>
            <path d="M104 132h72a20 20 0 0 0 3-40a30 30 0 0 0-56-9a25 25 0 0 0-19 49z" />
            <path strokeDasharray="4 4" d="M140 214v-26M140 166v-24" />
            <path strokeWidth="2.4" d="M100 177h80" />
            <path d="M112 168l-10 18M136 168l-10 18M160 168l-10 18M184 168l-10 18" />
            <Sheet x={114} y={224} />
          </>
        }
        after={
          <>
            <path d="M336 290v-150l128-66l128 66v150z" />
            <Sheet x={354} y={174} />
            <path className="ill-flow" strokeDasharray="4 4" d="M410 206h16" />
            <g stroke={TEAL_2}>
              <rect x="434" y="176" width="60" height="60" rx="8" />
              <rect x="450" y="192" width="28" height="28" rx="4" />
              <path d="M450 176v-10M464 176v-10M478 176v-10M450 246v-10M464 246v-10M478 246v-10" />
            </g>
            <path className="ill-flow" strokeDasharray="4 4" d="M500 206h16" />
            <Sheet x={522} y={174} checks />
          </>
        }
      />
    </Frame>
  );
}
