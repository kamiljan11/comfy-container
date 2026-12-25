import { Frame, type DrawingProps, type Copy } from "./Frame";
import { BeforeAfter, Person, Sheet, TEAL_2 } from "./parts";

/** Everyone alone, then one table with one page of rules: hero drawing for /uslugi/szkolenia-ai-dla-firm. */

const COPY: Copy = {
  pl: {
    title: "Od AI używanej po swojemu do wspólnych zasad",
    desc: "Po lewej trzy osoby rozmawiają z AI, każda osobno i z innym skutkiem. Po prawej ten sam zespół siedzi przy jednym stole z komputerami i ma jedną kartkę zasad z odhaczonymi punktami.",
  },
  en: {
    title: "From everyone using AI alone to shared rules",
    desc: "On the left three people talk to AI, each alone and with a different result. On the right the same team sits at one table with computers and has one page of rules with ticked points.",
  },
};

export function SzkoleniaAi({ lang }: DrawingProps) {
  return (
    <Frame id="szkolenia-ai-dla-firm" copy={COPY[lang]}>
      <BeforeAfter
        before={
          <>
            {[86, 166, 246].map((y) => (
              <Person key={y} x={70} y={y} />
            ))}
            {[74, 154, 234].map((y) => (
              <path
                key={y}
                d={`M116 ${y}h100a8 8 0 0 1 8 8v28a8 8 0 0 1-8 8h-88l-12 10v-10a8 8 0 0 1-8-8v-28a8 8 0 0 1 8-8z`}
              />
            ))}
            <path d="M126 90h72M126 102h44" />
            <path d="M160 169a7 7 0 1 1 9 7q-3 2-3 6M166 191h.1" />
            <path d="M156 248l20 20M176 248l-20 20" />
          </>
        }
        after={
          <>
            {[364, 434, 504].map((x) => (
              <g key={x}>
                <Person x={x} y={128} />
                <rect x={x - 24} y="176" width="48" height="32" rx="4" />
              </g>
            ))}
            <path d="M330 220h208M350 220v44M518 220v44" />
            <g stroke={TEAL_2}>
              <Sheet x={550} y={138} checks />
              <path d="M355 191l6 6l11-12M425 191l6 6l11-12M495 191l6 6l11-12" />
            </g>
          </>
        }
      />
    </Frame>
  );
}
