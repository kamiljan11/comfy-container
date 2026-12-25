import { Frame, type DrawingProps, type Copy } from "./Frame";
import { BeforeAfter, Person, Sheet, TEAL_2 } from "./parts";

/** The same talk every day, then a system that knows the rules and stops for a person: hero drawing for /uslugi/system-ai-na-miare. */

const COPY: Copy = {
  pl: {
    title: "Od tłumaczenia AI tego samego do systemu, który zna zasady",
    desc: "Po lewej człowiek trzeci raz wkleja do czatu te same wyjaśnienia. Po prawej AI czyta zapisane instrukcje i pamięć, przechodzi przez kontrolę i zatrzymuje się przy człowieku, który zatwierdza wynik.",
  },
  en: {
    title: "From explaining the same things to a system that knows the rules",
    desc: "On the left a person pastes the same explanations into a chat for the third time. On the right the AI reads written instructions and memory, passes a check and stops at a person who approves the result.",
  },
};

export function SystemAiNaMiare({ lang }: DrawingProps) {
  return (
    <Frame id="system-ai-na-miare" copy={COPY[lang]}>
      <BeforeAfter
        before={
          <>
            <Person x={68} y={170} />
            {[78, 150, 222].map((y) => (
              <g key={y}>
                <path
                  d={`M118 ${y}h98a8 8 0 0 1 8 8v36a8 8 0 0 1-8 8h-86l-12 10v-10a8 8 0 0 1-8-8v-36a8 8 0 0 1 8-8z`}
                />
                <path d={`M128 ${y + 16}h78M128 ${y + 27}h78M128 ${y + 38}h46`} />
              </g>
            ))}
          </>
        }
        after={
          <>
            <Sheet x={330} y={76} />
            <g transform="translate(330 212)">
              <ellipse cx="26" cy="8" rx="26" ry="8" />
              <path d="M0 8v44c0 4.4 11.6 8 26 8s26-3.6 26-8v-44M0 30c0 4.4 11.6 8 26 8s26-3.6 26-8" />
            </g>
            <path className="ill-flow" strokeDasharray="4 4" d="M384 110c22 0 22 58 38 62" />
            <path className="ill-flow" strokeDasharray="4 4" d="M384 246c22 0 22-52 38-58" />
            <rect x="424" y="152" width="56" height="56" rx="12" />
            <path stroke={TEAL_2} d="M452 164l5 11l11 5l-11 5l-5 11l-5-11l-11-5l11-5z" />
            <path className="ill-flow" strokeDasharray="4 4" d="M482 180h24" />
            <g stroke={TEAL_2} strokeWidth="2.4">
              <path d="M514 140v80M528 140v80" />
            </g>
            <path className="ill-flow" strokeDasharray="4 4" d="M536 180h18" />
            <Person x={584} y={166} />
            <path stroke={TEAL_2} strokeWidth="2.4" d="M574 224l8 8l14-17" />
          </>
        }
      />
    </Frame>
  );
}
