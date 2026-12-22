import { r as reactExports, j as jsxRuntimeExports } from "../_libs/react.mjs";
import { L as Link } from "../_libs/tanstack__react-router.mjs";
import { L as pageFaq, M as normalizeText } from "./router-CqAZIbAQ.mjs";
import { C as ConsultForm } from "./ConsultForm-BCmK23_O.mjs";
import { o as openStudy, h as hashToId } from "./caseStudyHash-DLCl2q8v.mjs";
function Frame({
  id,
  copy,
  children
}) {
  const titleId = `ill-${id}-t`;
  const descId = `ill-${id}-d`;
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
    "svg",
    {
      className: "ill",
      viewBox: "0 0 640 360",
      xmlns: "http://www.w3.org/2000/svg",
      role: "img",
      "aria-labelledby": `${titleId} ${descId}`,
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("title", { id: titleId, children: copy.title }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("desc", { id: descId, children: copy.desc }),
        children
      ]
    }
  );
}
const COPY$c = {
  pl: {
    title: "Trzy wersje wzoru kontra jeden szablon i dane",
    desc: "Po lewej stos trzech kopii tego samego wzoru umowy (v1, v2, v3) ze znakiem zapytania, która jest aktualna, a w wierzchnim dokumencie zieje puste wymagane pole. Po prawej jeden rekord danych i jeden szablon z nazwanymi polami wchodzą do bramki, która przepuszcza tylko komplet, i dopiero z niej wychodzą trzy gotowe dokumenty: DOCX, PDF i faktura."
  },
  en: {
    title: "Three template versions versus one template and the data",
    desc: "On the left a stack of three copies of the same contract template (v1, v2, v3) with a question mark over which one is current, and a blank required field gaping in the top document. On the right one data record and one template with named fields pass through a gate that only lets a complete set through, and out of it come three finished documents: DOCX, PDF and invoice."
  }
};
function AdministracjaIDokumenty({ lang }) {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(Frame, { id: "administracja-i-dokumenty", copy: COPY$c[lang], children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("g", { fill: "none", strokeWidth: "1.5", strokeLinecap: "round", strokeLinejoin: "round", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "rect",
        {
          x: "16",
          y: "36",
          width: "280",
          height: "288",
          rx: "8",
          fill: "var(--bg-alt, #09161f)",
          stroke: "var(--border, rgba(255,255,255,.07))"
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "rect",
        {
          x: "344",
          y: "36",
          width: "280",
          height: "288",
          rx: "8",
          fill: "var(--surface, #0e1e2a)",
          stroke: "var(--border-teal, rgba(8,145,178,.3))",
          strokeWidth: "2"
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("g", { stroke: "var(--text-2, #7fb5c8)", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "rect",
          {
            x: "48",
            y: "88",
            width: "104",
            height: "128",
            rx: "8",
            fill: "var(--bg-alt, #09161f)",
            strokeOpacity: ".45",
            strokeWidth: "2"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "rect",
          {
            x: "70",
            y: "108",
            width: "104",
            height: "128",
            rx: "8",
            fill: "var(--bg-alt, #09161f)",
            strokeOpacity: ".45",
            strokeWidth: "2"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "rect",
          {
            x: "92",
            y: "128",
            width: "104",
            height: "128",
            rx: "8",
            fill: "var(--bg-alt, #09161f)",
            strokeOpacity: ".6",
            strokeWidth: "2"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "rect",
          {
            x: "100",
            y: "160",
            width: "52",
            height: "8",
            rx: "4",
            fill: "var(--text-2, #7fb5c8)",
            fillOpacity: ".22",
            stroke: "none"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx("path", { strokeOpacity: ".45", d: "M100 186 H184 M100 200 H184 M100 214 H164" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "rect",
          {
            x: "100",
            y: "224",
            width: "76",
            height: "16",
            rx: "4",
            strokeDasharray: "4 4",
            strokeOpacity: ".6"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx("circle", { cx: "238", cy: "112", r: "16", strokeOpacity: ".6" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "path",
          {
            strokeOpacity: ".6",
            d: "M224 122 C214 134 208 142 202 152 M202 152 l8 -6 M202 152 l0 -10"
          }
        )
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "path",
        {
          stroke: "var(--teal, #0891b2)",
          strokeWidth: "2",
          d: "M304 180 H334 M334 180 l-9 -5 M334 180 l-9 5"
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("g", { stroke: "var(--teal, #0891b2)", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "rect",
          {
            x: "364",
            y: "96",
            width: "78",
            height: "60",
            rx: "8",
            fill: "var(--surface, #0e1e2a)",
            strokeWidth: "2"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "path",
          {
            stroke: "var(--teal-2, #22d3ee)",
            strokeOpacity: ".5",
            d: "M376 128 H430 M376 140 H414"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "rect",
          {
            x: "364",
            y: "204",
            width: "78",
            height: "60",
            rx: "8",
            fill: "var(--surface, #0e1e2a)",
            strokeWidth: "2"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("g", { stroke: "var(--teal-2, #22d3ee)", strokeOpacity: ".6", strokeDasharray: "4 4", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("rect", { x: "376", y: "232", width: "26", height: "12", rx: "3" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("rect", { x: "408", y: "232", width: "22", height: "12", rx: "3" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("rect", { x: "376", y: "248", width: "42", height: "12", rx: "3" })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("g", { stroke: "var(--teal-2, #22d3ee)", strokeWidth: "2", strokeDasharray: "6 6", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M442 126 C466 126 452 152 452 180" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M442 234 C466 234 452 208 452 180" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M488 180 C508 180 502 110 514 100" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M488 180 H514" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M488 180 C508 180 502 250 514 260" })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "path",
          {
            stroke: "var(--teal-2, #22d3ee)",
            strokeWidth: "2",
            d: "M514 100 l-9 1 M514 100 l-5 8 M514 180 l-8 -5 M514 180 l-8 5 M514 260 l-9 -1 M514 260 l-5 -8"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "rect",
          {
            x: "456",
            y: "164",
            width: "32",
            height: "32",
            rx: "8",
            fill: "var(--surface, #0e1e2a)",
            stroke: "var(--teal-2, #22d3ee)",
            strokeWidth: "2"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx("path", { stroke: "var(--teal-2, #22d3ee)", strokeWidth: "2", d: "M464 180 l6 7 l12 -15" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "rect",
          {
            x: "516",
            y: "68",
            width: "92",
            height: "64",
            rx: "8",
            fill: "var(--surface, #0e1e2a)",
            strokeWidth: "2"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "rect",
          {
            x: "516",
            y: "148",
            width: "92",
            height: "64",
            rx: "8",
            fill: "var(--surface, #0e1e2a)",
            strokeWidth: "2"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "rect",
          {
            x: "516",
            y: "228",
            width: "92",
            height: "64",
            rx: "8",
            fill: "var(--surface, #0e1e2a)",
            strokeWidth: "2"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "path",
          {
            stroke: "var(--teal-2, #22d3ee)",
            strokeOpacity: ".45",
            d: "M530 106 H594 M530 118 H578 M530 186 H594 M530 198 H578 M530 266 H594 M530 278 H578"
          }
        )
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("g", { fontFamily: "inherit", fontSize: "12", stroke: "none", fill: "var(--text-2, #7fb5c8)", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("text", { x: "56", y: "104", fillOpacity: ".7", children: "v1" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("text", { x: "78", y: "124", fillOpacity: ".7", children: "v2" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("text", { x: "100", y: "152", fillOpacity: ".85", children: "v3" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("text", { x: "238", y: "118", textAnchor: "middle", fontSize: "14", fillOpacity: ".85", children: "?" }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("g", { fill: "var(--teal-2, #22d3ee)", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("text", { x: "376", y: "120", children: "DATA" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("text", { x: "376", y: "224", children: "TPL" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("text", { x: "530", y: "94", children: "DOCX" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("text", { x: "530", y: "174", children: "PDF" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("text", { x: "530", y: "254", children: "INV" })
      ] })
    ] })
  ] });
}
const COPY$b = {
  pl: {
    title: "AI obok procesu kontra AI w procesie",
    desc: "Po lewej człowiek przepisuje dane między systemem firmy a oknem czatu i na końcu zostaje oferta, której nikt nie umie zweryfikować. Po prawej jedno zapytanie jest kierowane albo do tabeli 12 857 rekordów, która odpowiada bez modelu, albo do modelu zamkniętego w Twoich danych, i wraca jedna sprawdzona kwota."
  },
  en: {
    title: "AI beside the process vs AI inside the process",
    desc: "On the left a person retypes data between the business system and a chat window and ends with a quote nobody can verify. On the right one question is routed either to a 12 857-row table that answers without the model or to a model locked inside your own data, and a single checked amount comes back."
  }
};
function AiWProcesach({ lang }) {
  return /* @__PURE__ */ jsxRuntimeExports.jsx(Frame, { id: "ai-w-procesach", copy: COPY$b[lang], children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
    "g",
    {
      fill: "none",
      strokeWidth: "1.5",
      strokeLinecap: "round",
      strokeLinejoin: "round",
      fontFamily: "inherit",
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "rect",
          {
            x: "16",
            y: "24",
            width: "288",
            height: "312",
            rx: "8",
            fill: "var(--surface, #0e1e2a)",
            stroke: "var(--text-2, #94a3b8)",
            strokeOpacity: "0.4"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "rect",
          {
            x: "336",
            y: "24",
            width: "288",
            height: "312",
            rx: "8",
            fill: "var(--surface, #0e1e2a)",
            stroke: "var(--text-2, #94a3b8)",
            strokeOpacity: "0.4"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("g", { stroke: "var(--text-2, #94a3b8)", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("rect", { x: "36", y: "60", width: "84", height: "54", rx: "8", strokeOpacity: "0.75" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M36 76h84M78 76v38M36 94h84" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("rect", { x: "200", y: "60", width: "84", height: "54", rx: "8", strokeOpacity: "0.75" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("rect", { x: "210", y: "72", width: "44", height: "14", rx: "7" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("rect", { x: "230", y: "94", width: "44", height: "12", rx: "6" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("circle", { cx: "160", cy: "144", r: "11" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M142 180a18 17 0 0 1 36 0" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M78 122C78 142 104 150 130 152" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M190 152c26-6 48-14 52-30" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M160 184v46" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("rect", { x: "118", y: "246", width: "84", height: "54", rx: "8", strokeOpacity: "0.75" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M132 262h30" })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("g", { fill: "var(--text-2, #94a3b8)", stroke: "none", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M133 152l-9-4 1 9zM78 118l-5 10h10zM188 152l9-4-1 9zM242 118l-5 10 10-1zM160 242l-6-10h12z" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("text", { x: "160", y: "290", fontSize: "26", textAnchor: "middle", children: "?" })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("g", { stroke: "var(--teal, #22d3ee)", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "rect",
            {
              x: "436",
              y: "60",
              width: "88",
              height: "40",
              rx: "8",
              stroke: "var(--text-2, #94a3b8)",
              strokeOpacity: "0.75"
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M452 74h44M452 86h28", stroke: "var(--text-2, #94a3b8)" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("path", { className: "ill-flow", d: "M480 100c0 20-46 14-78 32", strokeDasharray: "6 6" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("path", { className: "ill-flow", d: "M480 100c0 22 52 15 84 36", strokeDasharray: "6 6" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("ellipse", { cx: "402", cy: "154", rx: "48", ry: "10" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M354 154v50M450 154v50" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M354 204a48 10 0 0 0 96 0" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("rect", { x: "522", y: "148", width: "84", height: "60", rx: "8" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("rect", { x: "552", y: "184", width: "24", height: "16", rx: "3" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M556 184v-5a8 8 0 0 1 16 0v5" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M452 179h60", stroke: "var(--text-2, #94a3b8)" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M402 216c0 16 10 20 28 24", stroke: "var(--text-2, #94a3b8)" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M564 210c0 16-10 22-30 26", stroke: "var(--text-2, #94a3b8)" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("rect", { x: "396", y: "246", width: "168", height: "54", rx: "8" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M424 268l7 7 13-15" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M460 285h62", stroke: "var(--text-2, #94a3b8)" })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("g", { stroke: "none", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M402 140l-6-10h12zM564 144l-6-10h12z", fill: "var(--teal, #22d3ee)" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "path",
            {
              d: "M518 179l-10-5v10zM440 241l-10-5 2 10zM524 241l10-5-2 10z",
              fill: "var(--text-2, #94a3b8)"
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx("text", { x: "402", y: "180", fontSize: "18", textAnchor: "middle", fill: "var(--teal-2, #67e8f9)", children: "12 857" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("text", { x: "564", y: "166", fontSize: "18", textAnchor: "middle", fill: "var(--teal-2, #67e8f9)", children: "AI" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("text", { x: "460", y: "273", fontSize: "18", fill: "var(--teal-2, #67e8f9)", children: "1 240" })
        ] })
      ]
    }
  ) });
}
const COPY$a = {
  pl: {
    title: "Ręczne przepisywanie między systemami kontra jeden przepływ",
    desc: "Po lewej pracownik przy klawiaturze ręcznie przepisuje dane między CRM, magazynem i księgowością, a na drodze stoją znaki błędu i zegar czekania; po prawej te same trzy systemy spina jeden automatyczny przepływ zakończony znakiem poprawności, z osobną ścieżką wyjątku, która wysyła widoczny alert do człowieka."
  },
  en: {
    title: "Person retyping between systems versus one flow",
    desc: "On the left a person at a keyboard retypes data between CRM, warehouse and accounting, with error marks and a clock showing mistakes and waiting; on the right the same three systems feed one automated flow that ends in a check mark, with a separate exception path raising a visible alert to a human."
  }
};
function AutomatyzacjaProcesow({ lang }) {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(Frame, { id: "automatyzacja-procesow", copy: COPY$a[lang], children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("g", { fill: "none", strokeWidth: "1.5", strokeLinecap: "round", strokeLinejoin: "round", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "rect",
        {
          x: "16",
          y: "32",
          width: "272",
          height: "300",
          rx: "8",
          fill: "var(--surface, #0e1e2a)",
          stroke: "var(--border, #1f2f3d)"
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "rect",
        {
          x: "352",
          y: "32",
          width: "272",
          height: "300",
          rx: "8",
          fill: "var(--surface, #0e1e2a)",
          stroke: "var(--border, #1f2f3d)"
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M300 182 H340", stroke: "var(--teal, #22d3ee)" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M340 182 l-7 -4 M340 182 l-7 4", stroke: "var(--teal, #22d3ee)" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("rect", { x: "40", y: "62", width: "76", height: "44", rx: "8", stroke: "var(--text-2, #94a3b8)" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("rect", { x: "40", y: "160", width: "76", height: "44", rx: "8", stroke: "var(--text-2, #94a3b8)" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("rect", { x: "40", y: "258", width: "76", height: "44", rx: "8", stroke: "var(--text-2, #94a3b8)" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M116 84 C150 84 148 112 176 112", stroke: "var(--text-2, #94a3b8)" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M116 182 C150 182 148 160 176 160", stroke: "var(--text-2, #94a3b8)" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M116 280 C150 280 148 208 176 208", stroke: "var(--text-2, #94a3b8)" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "path",
        {
          d: "M176 112 l-7 -4 M176 112 l-7 4 M176 160 l-7 -4 M176 160 l-7 4 M176 208 l-7 -4 M176 208 l-7 4",
          stroke: "var(--text-2, #94a3b8)"
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsx("circle", { cx: "206", cy: "120", r: "15", stroke: "var(--teal-2, #67e8f9)" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M180 178 c0-16 12-26 26-26 s26 10 26 26", stroke: "var(--teal-2, #67e8f9)" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("rect", { x: "176", y: "190", width: "60", height: "18", rx: "8", stroke: "var(--text-2, #94a3b8)" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "path",
        {
          d: "M184 196 h10 M200 196 h12 M218 196 h10 M188 202 h36",
          stroke: "var(--text-2, #94a3b8)"
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "circle",
        {
          cx: "140",
          cy: "84",
          r: "10",
          fill: "var(--surface, #0e1e2a)",
          stroke: "var(--text-2, #94a3b8)"
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "circle",
        {
          cx: "140",
          cy: "280",
          r: "10",
          fill: "var(--surface, #0e1e2a)",
          stroke: "var(--text-2, #94a3b8)"
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsx("circle", { cx: "250", cy: "284", r: "16", stroke: "var(--text-2, #94a3b8)" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M250 274 V284 H258", stroke: "var(--text-2, #94a3b8)" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("rect", { x: "368", y: "64", width: "58", height: "34", rx: "8", stroke: "var(--text-2, #94a3b8)" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("rect", { x: "368", y: "149", width: "58", height: "34", rx: "8", stroke: "var(--text-2, #94a3b8)" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("rect", { x: "368", y: "234", width: "58", height: "34", rx: "8", stroke: "var(--text-2, #94a3b8)" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "path",
        {
          d: "M426 81 C446 81 444 166 452 166 M426 166 H452 M426 251 C446 251 444 166 452 166",
          stroke: "var(--teal, #22d3ee)"
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M452 166 l-7 -4 M452 166 l-7 4", stroke: "var(--teal, #22d3ee)" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "rect",
        {
          x: "456",
          y: "144",
          width: "66",
          height: "44",
          rx: "8",
          fill: "var(--surface, #0e1e2a)",
          stroke: "var(--teal, #22d3ee)"
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsx("circle", { cx: "489", cy: "166", r: "9", stroke: "var(--teal-2, #67e8f9)" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "path",
        {
          d: "M498 166 h5 M495 160 l3 -3 M489 157 v-5 M483 160 l-3 -3 M480 166 h-5 M483 172 l-3 3 M489 175 v5 M495 172 l3 3",
          stroke: "var(--teal-2, #67e8f9)"
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "path",
        {
          className: "ill-flow",
          d: "M522 166 H548",
          stroke: "var(--teal-2, #67e8f9)",
          strokeDasharray: "6 6"
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M550 166 l-7 -4 M550 166 l-7 4", stroke: "var(--teal-2, #67e8f9)" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("circle", { cx: "578", cy: "166", r: "24", stroke: "var(--teal, #22d3ee)" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M567 166 l7 8 l14 -17", stroke: "var(--teal-2, #67e8f9)" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M489 188 V252", stroke: "var(--text-2, #94a3b8)" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M489 254 l18 32 H471 z", stroke: "var(--teal-2, #67e8f9)" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M513 274 H541", stroke: "var(--text-2, #94a3b8)" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M543 274 l-7 -4 M543 274 l-7 4", stroke: "var(--text-2, #94a3b8)" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("circle", { cx: "560", cy: "262", r: "9", stroke: "var(--text-2, #94a3b8)" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M548 288 c0-10 6-16 12-16 s12 6 12 16", stroke: "var(--text-2, #94a3b8)" })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("g", { fontFamily: "inherit", fontSize: "13", textAnchor: "middle", fill: "var(--text-2, #94a3b8)", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("text", { x: "78", y: "89", children: "CRM" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("text", { x: "78", y: "187", children: "WMS" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("text", { x: "78", y: "285", children: "ERP" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("text", { x: "140", y: "89", children: "!" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("text", { x: "140", y: "285", children: "!" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("text", { x: "397", y: "86", children: "CRM" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("text", { x: "397", y: "171", children: "WMS" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("text", { x: "397", y: "256", children: "ERP" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("text", { x: "489", y: "282", fill: "var(--teal-2, #67e8f9)", children: "!" })
    ] })
  ] });
}
const COPY$9 = {
  pl: {
    title: "Trzy arkusze i ręczne przepisywanie kontra jedno źródło",
    desc: "Po lewej osoba w kółko przepisuje te same dane między trzema arkuszami (CRM, ERP, XLS); strzałka prowadzi do jednego źródła danych, z którego automatycznie powstaje raport ze wskaźnikami i znakiem potwierdzenia."
  },
  en: {
    title: "Three spreadsheets retyped by hand versus one dashboard",
    desc: "On the left a person retypes the same records in a loop between three spreadsheets (CRM, ERP, XLS); an arrow leads to a single data source that feeds one dashboard with rising bars and a check mark."
  }
};
function DaneIRaporty({ lang }) {
  return /* @__PURE__ */ jsxRuntimeExports.jsx(Frame, { id: "dane-i-raporty", copy: COPY$9[lang], children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
    "g",
    {
      transform: "translate(0,20)",
      fill: "none",
      strokeWidth: "1.5",
      strokeLinecap: "round",
      strokeLinejoin: "round",
      fontFamily: "inherit",
      fontSize: "13",
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "rect",
          {
            x: "36",
            y: "48",
            width: "84",
            height: "64",
            rx: "8",
            fill: "var(--surface, #0e1e2a)",
            stroke: "var(--text-2, #94a3b8)",
            opacity: ".9"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "rect",
          {
            x: "150",
            y: "48",
            width: "84",
            height: "64",
            rx: "8",
            fill: "var(--surface, #0e1e2a)",
            stroke: "var(--text-2, #94a3b8)",
            opacity: ".9"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "rect",
          {
            x: "93",
            y: "170",
            width: "84",
            height: "64",
            rx: "8",
            fill: "var(--surface, #0e1e2a)",
            stroke: "var(--text-2, #94a3b8)",
            opacity: ".9"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("g", { stroke: "var(--text-2, #94a3b8)", opacity: ".45", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M44 80h68M44 94h68M78 72v32" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M158 80h68M158 94h68M192 72v32" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M101 202h68M101 216h68M135 194v32" })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("g", { fill: "var(--text-2, #94a3b8)", stroke: "none", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("text", { x: "46", y: "67", children: "CRM" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("text", { x: "160", y: "67", children: "ERP" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("text", { x: "103", y: "189", children: "XLS" })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("g", { stroke: "var(--text-2, #94a3b8)", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("circle", { cx: "48", cy: "196", r: "8" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M32 226a16 15 0 0 1 32 0" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M122 80h20M136 75l8 5-8 5" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M192 118c0 26-6 38-20 46M182 164h-10l5-9" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M87 205H72M78 200l-8 5 8 5" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M52 182v-62M47 127l5-8 5 8" })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "path",
          {
            className: "ill-flow",
            d: "M240 158c78 0 88-75 166-88",
            stroke: "var(--teal, #22d3ee)",
            strokeDasharray: "6 7"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M400 65l8 5-8 5", stroke: "var(--teal, #22d3ee)" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "path",
          {
            d: "M428 66v44a42 11 0 0 0 84 0V66",
            fill: "var(--surface, #0e1e2a)",
            stroke: "var(--teal, #22d3ee)"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "ellipse",
          {
            cx: "470",
            cy: "66",
            rx: "42",
            ry: "11",
            fill: "var(--surface, #0e1e2a)",
            stroke: "var(--teal, #22d3ee)"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M428 88a42 11 0 0 0 84 0", stroke: "var(--teal-2, #67e8f9)", opacity: ".55" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M470 121v23M465 137l5 8 5-8", stroke: "var(--teal, #22d3ee)" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "rect",
          {
            x: "396",
            y: "150",
            width: "200",
            height: "120",
            rx: "8",
            fill: "var(--surface, #0e1e2a)",
            stroke: "var(--teal, #22d3ee)"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "rect",
          {
            x: "412",
            y: "166",
            width: "54",
            height: "6",
            rx: "3",
            fill: "var(--text-2, #94a3b8)",
            stroke: "none"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("g", { fill: "var(--teal, #22d3ee)", fillOpacity: ".22", stroke: "var(--teal, #22d3ee)", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("rect", { x: "414", y: "218", width: "22", height: "32", rx: "4" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("rect", { x: "446", y: "202", width: "22", height: "48", rx: "4" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("rect", { x: "478", y: "186", width: "22", height: "64", rx: "4" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("rect", { x: "510", y: "170", width: "22", height: "80", rx: "4" })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M410 252h172", stroke: "var(--text-2, #94a3b8)", opacity: ".5" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("circle", { cx: "566", cy: "178", r: "13", stroke: "var(--teal-2, #67e8f9)" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M560 178l5 5 8-10", stroke: "var(--teal-2, #67e8f9)" })
      ]
    }
  ) });
}
const COPY$8 = {
  pl: {
    title: "Od stosu pomysłów do priorytetów według zwrotu",
    desc: "Stos nieuporządkowanych kandydatów do automatyzacji przechodzi przez prosty rachunek zwrotu i wychodzi z niego jako uporządkowana lista: pozycja pierwsza zatwierdzona haczykiem, ostatnia odrzucona krzyżykiem."
  },
  en: {
    title: "From a pile of ideas to ranked payback",
    desc: "A stack of unsorted automation candidates passes through a simple payback calculation and comes out as a ranked shortlist, with the top item approved by a check mark and the last one rejected by a cross."
  }
};
function DoradztwoAi({ lang }) {
  return /* @__PURE__ */ jsxRuntimeExports.jsx(Frame, { id: "doradztwo-ai", copy: COPY$8[lang], children: /* @__PURE__ */ jsxRuntimeExports.jsxs("g", { fill: "none", strokeWidth: "1.5", strokeLinecap: "round", strokeLinejoin: "round", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("g", { transform: "rotate(-4.5 88 105)", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "rect",
        {
          x: "28",
          y: "92",
          width: "120",
          height: "26",
          rx: "8",
          fill: "var(--surface, #0e1e2a)",
          stroke: "var(--text-2, #94a3b8)",
          strokeOpacity: ".6"
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "path",
        {
          d: "M40 105h60",
          stroke: "var(--text-2, #94a3b8)",
          strokeOpacity: ".45",
          strokeWidth: "3"
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "text",
        {
          x: "134",
          y: "110",
          fontFamily: "inherit",
          fontSize: "16",
          textAnchor: "middle",
          fill: "var(--text-2, #94a3b8)",
          children: "?"
        }
      )
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("g", { transform: "rotate(4 106 141)", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "rect",
        {
          x: "46",
          y: "128",
          width: "120",
          height: "26",
          rx: "8",
          fill: "var(--surface, #0e1e2a)",
          stroke: "var(--text-2, #94a3b8)",
          strokeOpacity: ".6"
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "path",
        {
          d: "M58 141h84",
          stroke: "var(--text-2, #94a3b8)",
          strokeOpacity: ".45",
          strokeWidth: "3"
        }
      )
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("g", { transform: "rotate(-3 94 177)", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "rect",
        {
          x: "34",
          y: "164",
          width: "120",
          height: "26",
          rx: "8",
          fill: "var(--surface, #0e1e2a)",
          stroke: "var(--text-2, #94a3b8)",
          strokeOpacity: ".6"
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "path",
        {
          d: "M46 177h60",
          stroke: "var(--text-2, #94a3b8)",
          strokeOpacity: ".45",
          strokeWidth: "3"
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "text",
        {
          x: "140",
          y: "182",
          fontFamily: "inherit",
          fontSize: "16",
          textAnchor: "middle",
          fill: "var(--text-2, #94a3b8)",
          children: "?"
        }
      )
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("g", { transform: "rotate(4.5 108 213)", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "rect",
        {
          x: "48",
          y: "200",
          width: "120",
          height: "26",
          rx: "8",
          fill: "var(--surface, #0e1e2a)",
          stroke: "var(--text-2, #94a3b8)",
          strokeOpacity: ".6"
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "path",
        {
          d: "M60 213h84",
          stroke: "var(--text-2, #94a3b8)",
          strokeOpacity: ".45",
          strokeWidth: "3"
        }
      )
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("g", { transform: "rotate(-4 96 249)", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "rect",
        {
          x: "36",
          y: "236",
          width: "120",
          height: "26",
          rx: "8",
          fill: "var(--surface, #0e1e2a)",
          stroke: "var(--text-2, #94a3b8)",
          strokeOpacity: ".6"
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "path",
        {
          d: "M48 249h60",
          stroke: "var(--text-2, #94a3b8)",
          strokeOpacity: ".45",
          strokeWidth: "3"
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "text",
        {
          x: "142",
          y: "254",
          fontFamily: "inherit",
          fontSize: "16",
          textAnchor: "middle",
          fill: "var(--text-2, #94a3b8)",
          children: "?"
        }
      )
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      "path",
      {
        className: "ill-flow",
        d: "M180 180H236",
        stroke: "var(--teal, #22d3ee)",
        strokeDasharray: "7 7"
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M236 175l8 5-8 5", stroke: "var(--teal, #22d3ee)" }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      "rect",
      {
        x: "256",
        y: "100",
        width: "128",
        height: "160",
        rx: "8",
        fill: "var(--surface, #0e1e2a)",
        stroke: "var(--text-2, #94a3b8)",
        strokeOpacity: ".6"
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      "rect",
      {
        x: "272",
        y: "114",
        width: "96",
        height: "32",
        rx: "6",
        stroke: "var(--teal, #22d3ee)",
        strokeOpacity: ".9"
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      "text",
      {
        x: "356",
        y: "136",
        fontFamily: "inherit",
        fontSize: "14",
        textAnchor: "end",
        fill: "var(--teal-2, #67e8f9)",
        children: "ROI"
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      "rect",
      {
        x: "272",
        y: "162",
        width: "24",
        height: "22",
        rx: "6",
        stroke: "var(--text-2, #94a3b8)",
        strokeOpacity: ".5"
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      "rect",
      {
        x: "308",
        y: "162",
        width: "24",
        height: "22",
        rx: "6",
        stroke: "var(--text-2, #94a3b8)",
        strokeOpacity: ".5"
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      "rect",
      {
        x: "344",
        y: "162",
        width: "24",
        height: "22",
        rx: "6",
        stroke: "var(--text-2, #94a3b8)",
        strokeOpacity: ".5"
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      "rect",
      {
        x: "272",
        y: "192",
        width: "24",
        height: "22",
        rx: "6",
        stroke: "var(--text-2, #94a3b8)",
        strokeOpacity: ".5"
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      "rect",
      {
        x: "308",
        y: "192",
        width: "24",
        height: "22",
        rx: "6",
        stroke: "var(--text-2, #94a3b8)",
        strokeOpacity: ".5"
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      "rect",
      {
        x: "344",
        y: "192",
        width: "24",
        height: "22",
        rx: "6",
        stroke: "var(--text-2, #94a3b8)",
        strokeOpacity: ".5"
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      "rect",
      {
        x: "272",
        y: "222",
        width: "24",
        height: "22",
        rx: "6",
        stroke: "var(--text-2, #94a3b8)",
        strokeOpacity: ".5"
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      "rect",
      {
        x: "308",
        y: "222",
        width: "24",
        height: "22",
        rx: "6",
        stroke: "var(--text-2, #94a3b8)",
        strokeOpacity: ".5"
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx("rect", { x: "344", y: "222", width: "24", height: "22", rx: "6", stroke: "var(--teal, #22d3ee)" }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      "text",
      {
        x: "356",
        y: "238",
        fontFamily: "inherit",
        fontSize: "13",
        textAnchor: "middle",
        fill: "var(--teal-2, #67e8f9)",
        children: "="
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      "path",
      {
        className: "ill-flow",
        d: "M396 180H424",
        stroke: "var(--teal, #22d3ee)",
        strokeDasharray: "7 7"
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M424 175l8 5-8 5", stroke: "var(--teal, #22d3ee)" }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      "rect",
      {
        x: "440",
        y: "108",
        width: "176",
        height: "40",
        rx: "8",
        fill: "var(--surface, #0e1e2a)",
        stroke: "var(--teal, #22d3ee)"
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      "text",
      {
        x: "458",
        y: "133",
        fontFamily: "inherit",
        fontSize: "14",
        textAnchor: "middle",
        fill: "var(--teal-2, #67e8f9)",
        children: "1"
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M478 128h88", stroke: "var(--teal-2, #67e8f9)", strokeWidth: "3", strokeOpacity: ".85" }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M578 128l8 8 14-16", stroke: "var(--teal-2, #67e8f9)", strokeWidth: "2" }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      "rect",
      {
        x: "440",
        y: "160",
        width: "176",
        height: "40",
        rx: "8",
        fill: "var(--surface, #0e1e2a)",
        stroke: "var(--text-2, #94a3b8)",
        strokeOpacity: ".6"
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      "text",
      {
        x: "458",
        y: "185",
        fontFamily: "inherit",
        fontSize: "14",
        textAnchor: "middle",
        fill: "var(--text-2, #94a3b8)",
        children: "2"
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M478 180h62", stroke: "var(--text-2, #94a3b8)", strokeWidth: "3", strokeOpacity: ".6" }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      "rect",
      {
        x: "440",
        y: "212",
        width: "176",
        height: "40",
        rx: "8",
        fill: "var(--surface, #0e1e2a)",
        stroke: "var(--text-2, #94a3b8)",
        strokeOpacity: ".5"
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      "text",
      {
        x: "458",
        y: "237",
        fontFamily: "inherit",
        fontSize: "14",
        textAnchor: "middle",
        fill: "var(--text-2, #94a3b8)",
        opacity: ".85",
        children: "3"
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M478 232h42", stroke: "var(--text-2, #94a3b8)", strokeWidth: "3", strokeOpacity: ".45" }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      "path",
      {
        d: "M580 224l16 16m0-16l-16 16",
        stroke: "var(--text-2, #94a3b8)",
        strokeWidth: "2",
        strokeOpacity: ".75"
      }
    )
  ] }) });
}
const COPY$7 = {
  pl: {
    title: "Trzy źródła zgłoszeń, jedna karta, decyzja u człowieka",
    desc: "Po lewej zgłoszenia ze skrzynki, arkusza i portalu z ogłoszeniami schodzą się na jednej osobie, która przepisuje je ręcznie, więc ten sam kandydat trafia do bazy dwa razy. Po prawej te same trzy źródła wpadają jednym obiegiem do wspólnej karty kandydata, duplikat zostaje scalony, a sprawa idzie nazwanymi etapami do człowieka, który podejmuje decyzję. Automat porządkuje dane, nie ocenia ludzi."
  },
  en: {
    title: "Three intake channels, one record, the decision stays human",
    desc: "On the left, applications from an inbox, a spreadsheet and a job board all land on one person who retypes them by hand, so the same candidate ends up in the database twice. On the right the same three sources flow into one shared candidate record, the duplicate is merged, and the case moves through named stages to a person who makes the decision. The automation tidies the data; it does not judge people."
  }
};
function HrIRekrutacja({ lang }) {
  return /* @__PURE__ */ jsxRuntimeExports.jsx(Frame, { id: "hr-i-rekrutacja", copy: COPY$7[lang], children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
    "g",
    {
      fill: "none",
      strokeWidth: "1.75",
      strokeLinecap: "round",
      strokeLinejoin: "round",
      fontFamily: "inherit",
      fontSize: "14",
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "rect",
          {
            x: "16",
            y: "40",
            width: "272",
            height: "284",
            rx: "8",
            fill: "var(--surface, #0e1e2a)",
            stroke: "var(--border-2, #2b3640)"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "rect",
          {
            x: "352",
            y: "40",
            width: "272",
            height: "284",
            rx: "8",
            fill: "var(--surface, #0e1e2a)",
            stroke: "var(--border-2, #2b3640)"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("g", { stroke: "var(--text-2, #7fb5c8)", strokeOpacity: "0.6", fillOpacity: "0.6", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("rect", { x: "40", y: "70", width: "56", height: "40", rx: "8" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M54 82h28v16h-28zM54 82l14 10 14-10" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("rect", { x: "40", y: "150", width: "56", height: "40", rx: "8" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M54 162h28v16h-28zM54 170h28M68 162v16" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("rect", { x: "40", y: "230", width: "56", height: "40", rx: "8" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M52 242h32v18h-32zM52 248h32M56 254h12" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M100 90L136 124" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M144 131 L134 127 L139 121 Z", fill: "var(--text-2, #7fb5c8)", stroke: "none" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M100 170L134 162" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M144 160 L135 166 L133 158 Z", fill: "var(--text-2, #7fb5c8)", stroke: "none" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M100 250L139 188" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M144 180 L142 191 L135 186 Z", fill: "var(--text-2, #7fb5c8)", stroke: "none" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("circle", { cx: "168", cy: "138", r: "11" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M150 170c0-10 8-18 18-18s18 8 18 18" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M184 171L191 211" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M192 220 L187 210 L195 210 Z", fill: "var(--text-2, #7fb5c8)", stroke: "none" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M178 172L197 248" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M200 258 L194 249 L201 247 Z", fill: "var(--text-2, #7fb5c8)", stroke: "none" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "rect",
            {
              x: "196",
              y: "206",
              width: "76",
              height: "44",
              rx: "8",
              fill: "var(--surface-2, #122530)",
              fillOpacity: "1"
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx("circle", { cx: "214", cy: "228", r: "7" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M228 222h30M228 234h18" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M238 250L246 262", strokeDasharray: "4 4" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "rect",
            {
              x: "204",
              y: "262",
              width: "76",
              height: "44",
              rx: "8",
              fill: "var(--surface-2, #122530)",
              fillOpacity: "1"
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx("circle", { cx: "222", cy: "284", r: "7" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M236 278h30M236 290h18" })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M300 182h30", stroke: "var(--teal-2, #22d3ee)" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M338 182 L328 176 L328 188 Z", fill: "var(--teal-2, #22d3ee)" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("g", { stroke: "var(--teal, #0891b2)", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("rect", { x: "372", y: "66", width: "40", height: "28", rx: "8" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M382 74h20v12h-20zM382 74l10 7 10-7" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("rect", { x: "372", y: "110", width: "40", height: "28", rx: "8" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M382 118h20v12h-20zM382 124h20M392 118v12" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("rect", { x: "372", y: "154", width: "40", height: "28", rx: "8" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M381 162h22v13h-22zM381 166h22" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("rect", { x: "466", y: "86", width: "148", height: "64", rx: "8" })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "path",
          {
            className: "ill-flow",
            d: "M416 80C426 88 428 104 433 120",
            stroke: "var(--teal-2, #22d3ee)",
            strokeDasharray: "6 6"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "path",
          {
            className: "ill-flow",
            d: "M416 124h16",
            stroke: "var(--teal-2, #22d3ee)",
            strokeDasharray: "6 6"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "path",
          {
            className: "ill-flow",
            d: "M416 168C426 160 428 144 433 128",
            stroke: "var(--teal-2, #22d3ee)",
            strokeDasharray: "6 6"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("g", { stroke: "var(--teal-2, #22d3ee)", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("circle", { cx: "438", cy: "124", r: "6" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M444 124h16" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("rect", { x: "460", y: "92", width: "148", height: "64", rx: "8", fill: "var(--surface-2, #122530)" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("circle", { cx: "486", cy: "124", r: "11" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M508 112h80M508 124h80M508 136h48" })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "path",
          {
            className: "ill-flow",
            d: "M466 158C440 178 400 180 396 203",
            stroke: "var(--teal-2, #22d3ee)",
            strokeDasharray: "6 6"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M396 212 L392 202 L400 202 Z", fill: "var(--teal-2, #22d3ee)" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("g", { stroke: "var(--teal-2, #22d3ee)", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("rect", { x: "372", y: "214", width: "48", height: "36", rx: "8" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("rect", { x: "442", y: "214", width: "48", height: "36", rx: "8" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("rect", { x: "512", y: "214", width: "48", height: "36", rx: "8" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M424 232h6M494 232h6M564 232h4" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("circle", { cx: "596", cy: "216", r: "11" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M578 248c0-10 8-18 18-18s18 8 18 18" })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("g", { fill: "var(--teal-2, #22d3ee)", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M438 232 L429 228 L429 236 Z" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M508 232 L499 228 L499 236 Z" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M574 232 L565 228 L565 236 Z" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("g", { stroke: "none", textAnchor: "middle", fontSize: "13", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("text", { x: "396", y: "237", children: "1" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("text", { x: "466", y: "237", children: "2" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("text", { x: "536", y: "237", children: "3" })
          ] })
        ] })
      ]
    }
  ) });
}
const COPY$6 = {
  pl: {
    title: "Ręczne przepisywanie między narzędziami kontra jeden przepływ",
    desc: "Po lewej człowiek ręcznie przenosi dane między trzema niepołączonymi systemami (CRM, ERP i WMS), nad nim znak ostrzegawczy; po prawej te same trzy systemy zasilają jeden automatyczny przepływ synchronizacji, potwierdzony znakiem zaznaczenia."
  },
  en: {
    title: "Manual copy-paste between tools versus one synced flow",
    desc: "On the left a person carries data by hand between three disconnected systems (CRM, ERP and WMS), under a warning sign; on the right the same three systems feed one automatic sync flow confirmed by a check mark."
  }
};
function Integracje({ lang }) {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(Frame, { id: "integracje", copy: COPY$6[lang], children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("g", { fill: "none", strokeWidth: "1.5", strokeLinecap: "round", strokeLinejoin: "round", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "rect",
        {
          x: "24",
          y: "36",
          width: "268",
          height: "288",
          rx: "8",
          fill: "var(--surface, #0e1e2a)",
          stroke: "var(--border, #1f2f3d)"
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "rect",
        {
          x: "348",
          y: "36",
          width: "268",
          height: "288",
          rx: "8",
          fill: "var(--surface, #0e1e2a)",
          stroke: "var(--border, #1f2f3d)"
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("g", { stroke: "var(--text-2, #94a3b8)", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("rect", { x: "44", y: "72", width: "84", height: "52", rx: "8" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("rect", { x: "44", y: "154", width: "84", height: "52", rx: "8" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("rect", { x: "44", y: "236", width: "84", height: "52", rx: "8" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("g", { opacity: ".5", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M81 134 91 144M91 134 81 144" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M81 216 91 226M91 216 81 226" })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M132 98 186 140" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M177 138 186 140 181 131" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M132 180H186" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M178 176 186 180 178 184" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M186 220 132 262" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M137 253 132 262 142 260" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("circle", { cx: "232", cy: "128", r: "13" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M208 170c0-13.3 10.7-24 24-24s24 10.7 24 24" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("rect", { x: "188", y: "160", width: "20", height: "26", rx: "3" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("rect", { x: "258", y: "160", width: "20", height: "26", rx: "3" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M193 169h10M193 176h10M263 169h10M263 176h10", opacity: ".7" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M252 68 263 88H241Z" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M252 75V80" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("circle", { cx: "252", cy: "84", r: "1.2", fill: "var(--text-2, #94a3b8)" })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("g", { stroke: "var(--teal, #22d3ee)", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M304 180H338" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M330 174 338 180 330 186" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("rect", { x: "368", y: "72", width: "84", height: "52", rx: "8" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("rect", { x: "368", y: "154", width: "84", height: "52", rx: "8" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("rect", { x: "368", y: "236", width: "84", height: "52", rx: "8" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("path", { className: "ill-flow", strokeDasharray: "6 6", d: "M456 98C482 98 478 140 496 166" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("path", { className: "ill-flow", strokeDasharray: "6 6", d: "M456 180H496" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("path", { className: "ill-flow", strokeDasharray: "6 6", d: "M456 262C482 262 478 220 496 194" })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("g", { stroke: "var(--teal-2, #67e8f9)", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("rect", { x: "496", y: "152", width: "80", height: "56", rx: "8", fill: "var(--surface, #0e1e2a)" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("circle", { cx: "576", cy: "208", r: "14", fill: "var(--surface, #0e1e2a)" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M569 208 574 213 584 202" })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("g", { fontFamily: "inherit", fontSize: "13", textAnchor: "middle", letterSpacing: ".5", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("g", { fill: "var(--text-2, #94a3b8)", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("text", { x: "86", y: "103", children: "CRM" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("text", { x: "86", y: "185", children: "ERP" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("text", { x: "86", y: "267", children: "WMS" })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("g", { fill: "var(--teal-2, #67e8f9)", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("text", { x: "410", y: "103", children: "CRM" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("text", { x: "410", y: "185", children: "ERP" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("text", { x: "410", y: "267", children: "WMS" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("text", { x: "536", y: "185", letterSpacing: "1.5", children: "SYNC" })
      ] })
    ] })
  ] });
}
const COPY$5 = {
  pl: {
    title: "Od arkusza z wyjątkami do reguł w bazie",
    desc: "Po lewej jedna osoba przepisuje dane w kółko między arkuszem z doklejoną kolumną na wyjątki, karteczką i mailem; po prawej jeden przepływ: zgłoszenie, baza pilnująca reguł i kompletny dokument PDF, a model AI zostaje po drugiej stronie granicy, przy samej treści wiadomości."
  },
  en: {
    title: "From spreadsheet exceptions to rules in the database",
    desc: "On the left one person retypes data back and forth between a spreadsheet with a bolted-on exceptions column, a sticky note and an email; on the right a single flow: the incoming case, a database that enforces the rules and a complete PDF document, while the AI model stays behind a boundary, drafting message wording only."
  }
};
function NietypoweProcesyAi({ lang }) {
  return /* @__PURE__ */ jsxRuntimeExports.jsx(Frame, { id: "nietypowe-procesy-ai", copy: COPY$5[lang], children: /* @__PURE__ */ jsxRuntimeExports.jsxs("g", { fill: "none", strokeWidth: "1.5", strokeLinecap: "round", strokeLinejoin: "round", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("g", { stroke: "var(--text-2, #7fb5c8)", opacity: ".8", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("rect", { x: "36", y: "56", width: "124", height: "82", rx: "8", fill: "var(--surface, #0e1e2a)" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M36 80h124M78 80v58M120 80v58" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M46 96h20M88 96h20M130 96h20M46 116h20M88 116h20M130 116h20", opacity: ".7" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M160 56h26a8 8 0 0 1 8 8v66a8 8 0 0 1-8 8h-26", strokeDasharray: "5 5" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "text",
        {
          x: "177",
          y: "103",
          textAnchor: "middle",
          fontFamily: "inherit",
          fontSize: "14",
          fill: "var(--text-2, #7fb5c8)",
          stroke: "none",
          children: "?"
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("g", { transform: "rotate(-8 239 87)", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("rect", { x: "212", y: "62", width: "54", height: "50", rx: "8", fill: "var(--surface, #0e1e2a)" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M224 80h30M224 94h20", opacity: ".7" })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("rect", { x: "44", y: "246", width: "76", height: "52", rx: "8", fill: "var(--surface, #0e1e2a)" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M44 254l38 26 38-26" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("circle", { cx: "196", cy: "222", r: "12", fill: "var(--surface, #0e1e2a)" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M196 234v14M174 262q22-28 44 0" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M184 208C168 184 152 160 140 142" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M140 142l1 7M140 142l6 4M184 208l-1-7M184 208l-6-4" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M208 212C218 180 226 146 232 118" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M232 118l-4 6M232 118l2 7M208 212l5-5M208 212l-1-7" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M180 250C158 254 138 262 124 268" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M124 268l4-6M124 268l7 1M180 250l-7-2M180 250l-6 4" })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("g", { stroke: "var(--teal-2, #22d3ee)", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M284 180h60", strokeDasharray: "8 6" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M344 180l-9-6M344 180l-9 6" })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("g", { stroke: "var(--teal-2, #22d3ee)", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("rect", { x: "368", y: "48", width: "104", height: "44", rx: "8", fill: "var(--surface, #0e1e2a)" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M382 66h58M382 78h40", stroke: "var(--teal, #0891b2)" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M420 96v22M420 118l-5-6M420 118l5-6" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M364 132v50a56 12 0 0 0 112 0v-50", fill: "var(--surface, #0e1e2a)" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("ellipse", { cx: "420", cy: "132", rx: "56", ry: "12", fill: "var(--surface, #0e1e2a)" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "text",
        {
          x: "404",
          y: "173",
          textAnchor: "middle",
          fontFamily: "inherit",
          fontSize: "14",
          fill: "var(--teal-2, #22d3ee)",
          stroke: "none",
          children: "DB"
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M436 172l6 7 12-15", strokeWidth: "2" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M420 198v24M420 222l-5-6M420 222l5-6" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("rect", { x: "380", y: "224", width: "80", height: "92", rx: "8", fill: "var(--surface, #0e1e2a)" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M442 224v18h18", opacity: ".7" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M396 266l14 16 30-36", strokeWidth: "2" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "text",
        {
          x: "420",
          y: "304",
          textAnchor: "middle",
          fontFamily: "inherit",
          fontSize: "14",
          fill: "var(--teal-2, #22d3ee)",
          stroke: "none",
          children: "PDF"
        }
      )
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M498 40v280", stroke: "var(--text-2, #7fb5c8)", strokeDasharray: "4 8", opacity: ".7" }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("g", { stroke: "var(--teal-2, #22d3ee)", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("rect", { x: "516", y: "52", width: "96", height: "58", rx: "8", fill: "var(--surface, #0e1e2a)" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M556 110l8 16 8-16", fill: "var(--surface, #0e1e2a)" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M530 74h66M530 88h44", stroke: "var(--teal, #0891b2)" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M564 126v50", strokeDasharray: "5 5" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("rect", { x: "532", y: "176", width: "64", height: "56", rx: "8", fill: "var(--surface, #0e1e2a)" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M524 192h8M524 214h8M596 192h8M596 214h8" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "text",
        {
          x: "564",
          y: "210",
          textAnchor: "middle",
          fontFamily: "inherit",
          fontSize: "14",
          fill: "var(--teal-2, #22d3ee)",
          stroke: "none",
          children: "AI"
        }
      )
    ] })
  ] }) });
}
const COPY$4 = {
  pl: {
    title: "Szukanie statusu kontra status wysłany z systemu",
    desc: "Po lewej jedno pytanie klienta zmusza pracownika do szukania odpowiedzi w arkuszu, wątku czatu i skrzynce mailowej; po prawej zamówienie idzie przez trzy etapy, a przejście na etap trzeci samo wysyła klientowi SMS z potwierdzeniem, natomiast pozostałe sprawy odbijają do człowieka."
  },
  en: {
    title: "Hunting for a status versus an update sent automatically",
    desc: "On the left, a single customer question sends one person searching a spreadsheet, a chat thread and an inbox; on the right, an order moves through three stages and the third stage sends the customer a confirmed SMS update by itself, while everything else branches off to a person."
  }
};
function ObslugaKlienta({ lang }) {
  return /* @__PURE__ */ jsxRuntimeExports.jsx(Frame, { id: "obsluga-klienta", copy: COPY$4[lang], children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
    "g",
    {
      fill: "none",
      strokeWidth: "1.5",
      strokeLinecap: "round",
      strokeLinejoin: "round",
      fontFamily: "inherit",
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "path",
          {
            d: "M320 48V318",
            stroke: "var(--text-2,#7fb5c8)",
            strokeOpacity: ".35",
            strokeDasharray: "4 8"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "circle",
          {
            cx: "320",
            cy: "140",
            r: "15",
            fill: "var(--surface,#0e1e2a)",
            stroke: "var(--text-2,#7fb5c8)",
            strokeOpacity: ".6"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M316 133l7 7-7 7", stroke: "var(--teal-2,#22d3ee)" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("g", { stroke: "var(--text-2,#7fb5c8)", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "path",
            {
              d: "M44 64H106a8 8 0 0 1 8 8V104a8 8 0 0 1-8 8H74L54 128 60 112H44a8 8 0 0 1-8-8V72a8 8 0 0 1 8-8Z",
              fill: "var(--surface,#0e1e2a)"
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx("circle", { cx: "150", cy: "88", r: "14" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M150 79v9l7 5" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M72 130V170" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M66 162l6 8 6-8" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("circle", { cx: "72", cy: "194", r: "13" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M48 230c0-13 11-23 24-23s24 10 24 23" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("rect", { x: "180", y: "62", width: "112", height: "62", rx: "8", fill: "var(--surface,#0e1e2a)" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "path",
            {
              d: "M188 146H284a8 8 0 0 1 8 8V190a8 8 0 0 1-8 8H218L196 208 202 198H188a8 8 0 0 1-8-8V154a8 8 0 0 1 8-8Z",
              fill: "var(--surface,#0e1e2a)"
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx("rect", { x: "180", y: "226", width: "112", height: "62", rx: "8", fill: "var(--surface,#0e1e2a)" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("g", { strokeOpacity: ".55", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M180 84h112M180 104h112M216 62v62M254 62v62" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M196 164h72M196 178h48" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M182 234l54 32 54-32" })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("g", { strokeDasharray: "5 6", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M178 104c-38 6-60 46-78 78" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M178 172c-28 4-54 14-74 22" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M178 254c-30-4-56-18-74-36" })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M108 178l-8 4-1-9" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M112 193l-8 1 5-7" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M106 226l-2-8 7 3" })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("g", { stroke: "var(--text-2,#7fb5c8)", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "rect",
            {
              x: "352",
              y: "70",
              width: "62",
              height: "34",
              rx: "8",
              fill: "var(--surface,#0e1e2a)",
              strokeOpacity: ".6"
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "rect",
            {
              x: "444",
              y: "70",
              width: "62",
              height: "34",
              rx: "8",
              fill: "var(--surface,#0e1e2a)",
              strokeOpacity: ".6"
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M414 87h22" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M436 82l6 5-6 5" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M506 87h22" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M528 82l6 5-6 5" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M567 134H432a12 12 0 0 0-12 12v24" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M414 162l6 8 6-8" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("circle", { cx: "420", cy: "192", r: "13" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M396 226c0-13 11-23 24-23s24 10 24 23" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "path",
            {
              d: "M348 176H378a8 8 0 0 1 8 8V198a8 8 0 0 1-8 8H362L348 216 354 206H348a8 8 0 0 1-8-8V184a8 8 0 0 1 8-8Z",
              fill: "var(--surface,#0e1e2a)"
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M350 191h26", strokeOpacity: ".55" })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "rect",
          {
            x: "536",
            y: "70",
            width: "62",
            height: "34",
            rx: "8",
            fill: "var(--surface,#0e1e2a)",
            stroke: "var(--teal-2,#22d3ee)"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "path",
          {
            className: "ill-flow",
            d: "M567 104v64",
            stroke: "var(--teal-2,#22d3ee)",
            strokeDasharray: "6 6"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx("circle", { cx: "567", cy: "134", r: "3", fill: "var(--teal-2,#22d3ee)" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "rect",
          {
            x: "529",
            y: "168",
            width: "76",
            height: "128",
            rx: "10",
            fill: "var(--surface,#0e1e2a)",
            stroke: "var(--teal-2,#22d3ee)"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "path",
          {
            d: "M549 188H585a8 8 0 0 1 8 8V214a8 8 0 0 1-8 8H561L547 232 553 222H549a8 8 0 0 1-8-8V196a8 8 0 0 1 8-8Z",
            stroke: "var(--teal,#0891b2)"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M551 200h32M551 211h20", stroke: "var(--teal,#0891b2)" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("circle", { cx: "567", cy: "272", r: "13", stroke: "var(--teal-2,#22d3ee)" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M560 272l5 6 10-13", stroke: "var(--teal,#0891b2)" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("g", { stroke: "none", textAnchor: "middle", fontSize: "14", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("text", { x: "75", y: "94", fill: "var(--text-2,#7fb5c8)", children: "?" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("text", { x: "383", y: "92", fill: "var(--text-2,#7fb5c8)", children: "1" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("text", { x: "475", y: "92", fill: "var(--text-2,#7fb5c8)", children: "2" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("text", { x: "567", y: "92", fill: "var(--teal-2,#22d3ee)", children: "3" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("text", { x: "567", y: "248", fill: "var(--teal-2,#22d3ee)", children: "SMS" })
        ] })
      ]
    }
  ) });
}
const COPY$3 = {
  pl: {
    title: "Droga od leada do faktury: raz przerwana, raz domknięta",
    desc: "Dwa razy ten sam łańcuch czterech kroków: lead, oferta, podpis, faktura. U góry etykieta źródła wisi obok leada ze znakiem zapytania, a połączenie między podpisem a fakturą jest zerwane. U dołu etykieta jest przypięta do leada, a podpis prowadzi do faktury oznaczonej ptaszkiem."
  },
  en: {
    title: "The path from lead to invoice: once broken, once closed",
    desc: "The same four-step chain drawn twice: lead, quote, signature, invoice. Above, the source tag floats beside the lead with a question mark and the link between signature and invoice is snapped. Below, the tag is attached to the lead and the signature runs through to an invoice marked with a check."
  }
};
function SprzedazIMarketing({ lang }) {
  return /* @__PURE__ */ jsxRuntimeExports.jsx(Frame, { id: "sprzedaz-i-marketing", copy: COPY$3[lang], children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
    "g",
    {
      fill: "none",
      strokeWidth: "1.5",
      strokeLinecap: "round",
      strokeLinejoin: "round",
      fontFamily: "inherit",
      fontSize: "22",
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("g", { stroke: "var(--text-2, #7fb5c8)", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("rect", { x: "40", y: "90", width: "110", height: "64", rx: "8", fill: "var(--surface, #0e1e2a)" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("rect", { x: "190", y: "90", width: "110", height: "64", rx: "8", fill: "var(--surface, #0e1e2a)" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("rect", { x: "340", y: "90", width: "110", height: "64", rx: "8", fill: "var(--surface, #0e1e2a)" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("rect", { x: "490", y: "90", width: "110", height: "64", rx: "8", fill: "var(--surface, #0e1e2a)" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("g", { fill: "var(--text-2, #7fb5c8)", stroke: "none", textAnchor: "middle", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("text", { x: "64", y: "130", children: "1" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("text", { x: "214", y: "130", children: "2" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("text", { x: "364", y: "130", children: "3" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("text", { x: "514", y: "130", children: "4" })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("circle", { cx: "116", cy: "113", r: "7" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M103 135c2-16 24-16 26 0" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("rect", { x: "254", y: "106", width: "24", height: "32", rx: "4" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M260 115h12M260 121h12M260 127h7" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M403 135h26" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M404 125c4-14 8 4 12-6c3-7 7 9 12 1" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("rect", { x: "554", y: "106", width: "24", height: "32", rx: "4" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M560 114h12M560 120h12M560 130h12" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M150 122h34" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M184 118l6 4-6 4" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M300 122h34" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M334 118l6 4-6 4" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M450 122h12l4-4" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M490 122h-12l-4 4" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("rect", { x: "52", y: "56", width: "36", height: "24", rx: "6", strokeDasharray: "4 4" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "text",
            {
              x: "70",
              y: "75",
              fontSize: "20",
              textAnchor: "middle",
              fill: "var(--text-2, #7fb5c8)",
              stroke: "none",
              children: "?"
            }
          )
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "path",
          {
            d: "M40 194h256M344 194h256",
            stroke: "var(--border-2, rgba(255,255,255,0.13))",
            strokeDasharray: "4 6"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M310 188l10 10 10-10", stroke: "var(--teal, #0891b2)" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("g", { stroke: "var(--teal, #0891b2)", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("rect", { x: "40", y: "234", width: "110", height: "64", rx: "8", fill: "var(--surface, #0e1e2a)" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("rect", { x: "190", y: "234", width: "110", height: "64", rx: "8", fill: "var(--surface, #0e1e2a)" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("rect", { x: "340", y: "234", width: "110", height: "64", rx: "8", fill: "var(--surface, #0e1e2a)" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("rect", { x: "490", y: "234", width: "110", height: "64", rx: "8", fill: "var(--surface, #0e1e2a)" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("g", { stroke: "var(--teal-2, #22d3ee)", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("g", { fill: "var(--teal-2, #22d3ee)", stroke: "none", textAnchor: "middle", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("text", { x: "64", y: "274", children: "1" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("text", { x: "214", y: "274", children: "2" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("text", { x: "364", y: "274", children: "3" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("text", { x: "514", y: "274", children: "4" })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("circle", { cx: "116", cy: "257", r: "7" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M103 279c2-16 24-16 26 0" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("rect", { x: "254", y: "250", width: "24", height: "32", rx: "4" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M260 259h12M260 265h12M260 271h7" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M403 279h26" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M404 269c4-14 8 4 12-6c3-7 7 9 12 1" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("rect", { x: "554", y: "250", width: "24", height: "32", rx: "4" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M560 258h12M560 264h12M560 274h12" })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M150 266h34" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M184 262l6 4-6 4" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M300 266h34" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M334 262l6 4-6 4" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M450 266h34", stroke: "var(--teal-2, #22d3ee)" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M484 262l6 4-6 4", stroke: "var(--teal-2, #22d3ee)" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "rect",
            {
              x: "52",
              y: "224",
              width: "36",
              height: "24",
              rx: "6",
              fill: "var(--surface, #0e1e2a)",
              stroke: "var(--teal-2, #22d3ee)"
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx("circle", { cx: "64", cy: "236", r: "3", fill: "var(--teal-2, #22d3ee)", stroke: "none" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M72 236h10", stroke: "var(--teal-2, #22d3ee)" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "circle",
            {
              cx: "600",
              cy: "234",
              r: "13",
              fill: "var(--surface, #0e1e2a)",
              stroke: "var(--teal-2, #22d3ee)"
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M594 234l4 5 9-10", stroke: "var(--teal-2, #22d3ee)" })
        ] })
      ]
    }
  ) });
}
const COPY$2 = {
  pl: {
    title: "Trzy wersje tej samej liczby kontra jedno źródło",
    desc: "Po lewej arkusz, czat i notatka pokazują trzy różne kwoty, a osoba przepisuje je między nimi; po prawej jedna baza zasila telefon i ścieżkę etapów zakończoną potwierdzeniem."
  },
  en: {
    title: "Three versions of one number versus one source",
    desc: "On the left a spreadsheet, a chat thread and a paper note each show a different amount while a person retypes between them; on the right one database feeds a phone and a stage rail ending in a check mark."
  }
};
function SystemyDlaFirm({ lang }) {
  return /* @__PURE__ */ jsxRuntimeExports.jsx(Frame, { id: "systemy-dla-firm", copy: COPY$2[lang], children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
    "g",
    {
      fill: "none",
      strokeWidth: "1.5",
      strokeLinecap: "round",
      strokeLinejoin: "round",
      fontFamily: "inherit",
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("g", { stroke: "var(--text-2, #94a3b8)", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("rect", { x: "24", y: "44", width: "104", height: "60", rx: "8", fill: "var(--surface, #0e1e2a)" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M24 64h104M24 84h104M58 44v60", strokeOpacity: ".5" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("rect", { x: "24", y: "150", width: "104", height: "60", rx: "8", fill: "var(--surface, #0e1e2a)" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("rect", { x: "36", y: "160", width: "46", height: "16", rx: "8", strokeOpacity: ".5" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("rect", { x: "52", y: "182", width: "28", height: "15", rx: "7.5", strokeOpacity: ".5" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("rect", { x: "24", y: "256", width: "104", height: "60", rx: "8", fill: "var(--surface, #0e1e2a)" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M38 270h50M38 282h64M38 294h28", strokeOpacity: ".5" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("circle", { cx: "236", cy: "139", r: "13", fill: "var(--surface, #0e1e2a)" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M212 178c0-13 10.7-24 24-24s24 11 24 24" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M216 170l-14 16M256 170l14 16" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("rect", { x: "196", y: "186", width: "80", height: "11", rx: "4", fill: "var(--surface, #0e1e2a)" })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("g", { stroke: "var(--text-2, #94a3b8)", strokeDasharray: "5 5", className: "ill-flow", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M134 74C176 78 196 92 221 124" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M134 183h54" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M134 286c42-6 54-40 62-80" })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("g", { stroke: "var(--text-2, #94a3b8)", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M212 120L221 124 219 114" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M182 178L188 183 182 188" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M190 214L196 206 199 216" })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("g", { fill: "var(--text-2, #94a3b8)", fontSize: "14", textAnchor: "end", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("text", { x: "118", y: "98", children: "4800" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("text", { x: "118", y: "204", children: "4300" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("text", { x: "118", y: "310", children: "4080" })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("g", { stroke: "var(--teal-2, #67e8f9)", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M290 180h38" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M322 174L328 180 322 186" })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "rect",
          {
            x: "348",
            y: "44",
            width: "268",
            height: "272",
            rx: "8",
            fill: "var(--surface, #0e1e2a)",
            stroke: "var(--teal, #22d3ee)",
            strokeOpacity: ".55"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("g", { stroke: "var(--teal-2, #67e8f9)", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M372 86v30a24 8 0 0 0 48 0V86" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("ellipse", { cx: "396", cy: "86", rx: "24", ry: "8", fill: "var(--surface, #0e1e2a)" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M372 100a24 8 0 0 0 48 0", strokeOpacity: ".5" })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "rect",
          {
            x: "524",
            y: "72",
            width: "58",
            height: "112",
            rx: "10",
            fill: "var(--surface, #0e1e2a)",
            stroke: "var(--teal-2, #67e8f9)"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "rect",
          {
            x: "532",
            y: "84",
            width: "42",
            height: "88",
            rx: "6",
            stroke: "var(--text-2, #94a3b8)",
            strokeOpacity: ".45"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx("text", { x: "553", y: "118", fontSize: "14", textAnchor: "middle", fill: "var(--teal-2, #67e8f9)", children: "4800" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M542 142l7 8 14-16", stroke: "var(--teal-2, #67e8f9)", strokeWidth: "2" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M540 160h28", stroke: "var(--text-2, #94a3b8)", strokeOpacity: ".45" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("g", { stroke: "var(--teal-2, #67e8f9)", strokeDasharray: "5 5", className: "ill-flow", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M426 100h90" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M396 126C396 180 382 196 374 230" })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("g", { stroke: "var(--teal-2, #67e8f9)", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M510 94L516 100 510 106" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M380 224L374 230 371 221" })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M372 246h88", stroke: "var(--teal-2, #67e8f9)" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M460 246h119", stroke: "var(--text-2, #94a3b8)", strokeOpacity: ".45" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("g", { fill: "var(--teal-2, #67e8f9)", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("circle", { cx: "372", cy: "246", r: "5.5" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("circle", { cx: "416", cy: "246", r: "5.5" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("circle", { cx: "460", cy: "246", r: "5.5" })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("circle", { cx: "460", cy: "246", r: "11", stroke: "var(--teal-2, #67e8f9)", strokeOpacity: ".6" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("g", { fill: "var(--surface, #0e1e2a)", stroke: "var(--text-2, #94a3b8)", strokeOpacity: ".6", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("circle", { cx: "504", cy: "246", r: "5.5" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("circle", { cx: "548", cy: "246", r: "5.5" })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "circle",
          {
            cx: "592",
            cy: "246",
            r: "13",
            fill: "var(--surface, #0e1e2a)",
            stroke: "var(--teal-2, #67e8f9)"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M585 246l5 6 10-12", stroke: "var(--teal-2, #67e8f9)", strokeWidth: "2" })
      ]
    }
  ) });
}
const COPY$1 = {
  pl: {
    title: "Od nieużywanego systemu do zespołu, który pracuje",
    desc: "Trzy etapy: gotowy system stoi nieużywany, a człowiek wraca do arkusza; potem nauka na własnych danych z instrukcjami, które zostają; na końcu cały zespół pracuje w jednym systemie oznaczonym znakiem zgodności."
  },
  en: {
    title: "From an unused system to a working team",
    desc: "Three stages: a finished system sits unused while a person goes back to the spreadsheet; then training on your own data with short materials that stay; finally the whole team works in one system marked with a check."
  }
};
function WdrozenieISzkolenie({ lang }) {
  return /* @__PURE__ */ jsxRuntimeExports.jsx(Frame, { id: "wdrozenie-i-szkolenie", copy: COPY$1[lang], children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
    "g",
    {
      fill: "none",
      strokeWidth: "1.5",
      strokeLinecap: "round",
      strokeLinejoin: "round",
      fontFamily: "inherit",
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "rect",
          {
            x: "24",
            y: "64",
            width: "176",
            height: "232",
            rx: "8",
            fill: "var(--surface, #0e1e2a)",
            stroke: "var(--border, #1f2f3d)"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "rect",
          {
            x: "232",
            y: "64",
            width: "176",
            height: "232",
            rx: "8",
            fill: "var(--surface, #0e1e2a)",
            stroke: "var(--border, #1f2f3d)"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "rect",
          {
            x: "440",
            y: "64",
            width: "176",
            height: "232",
            rx: "8",
            fill: "var(--surface, #0e1e2a)",
            stroke: "var(--border, #1f2f3d)"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("g", { stroke: "none", fill: "var(--text-2, #94a3b8)", fontSize: "13", textAnchor: "middle", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("text", { x: "112", y: "92", children: "1" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("text", { x: "320", y: "92", children: "2" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("text", { x: "528", y: "92", children: "3" })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("g", { stroke: "var(--text-2, #94a3b8)", transform: "translate(12,8)", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("rect", { x: "52", y: "104", width: "96", height: "60", rx: "8" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M68 126H118M68 142H104M100 164v12M80 176h40" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("circle", { cx: "62", cy: "206", r: "8" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M49 230a13 13 0 0 1 26 0" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("rect", { x: "96", y: "196", width: "56", height: "44", rx: "8" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M115 196v44M134 196v44M96 212h56M96 226h56" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("path", { className: "ill-flow", strokeDasharray: "4 4", d: "M140 168c4 12 -4 18 -14 22" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M132 182l-6 8l10 1" })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("g", { stroke: "var(--teal, #22d3ee)", transform: "translate(0,8)", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("rect", { x: "260", y: "104", width: "96", height: "60", rx: "8" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M308 164v12M288 176h40" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("circle", { cx: "272", cy: "206", r: "8" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M259 230a13 13 0 0 1 26 0" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("circle", { cx: "310", cy: "206", r: "8" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M297 230a13 13 0 0 1 26 0" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("g", { stroke: "var(--teal-2, #67e8f9)", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M276 122H330M276 134H318M276 146H326" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("rect", { x: "332", y: "192", width: "48", height: "54", rx: "6" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M342 210h28M342 224h20" })
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("g", { stroke: "var(--teal, #22d3ee)", transform: "translate(12,8)", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("rect", { x: "468", y: "104", width: "96", height: "60", rx: "8" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M516 164v12M496 176h40" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("path", { stroke: "var(--teal-2, #67e8f9)", strokeWidth: "2", d: "M492 134l13 14l23-27" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("circle", { cx: "478", cy: "206", r: "8" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M465 230a13 13 0 0 1 26 0" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("circle", { cx: "516", cy: "206", r: "8" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M503 230a13 13 0 0 1 26 0" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("circle", { cx: "554", cy: "206", r: "8" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M541 230a13 13 0 0 1 26 0" })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("g", { stroke: "var(--teal, #22d3ee)", strokeWidth: "2", transform: "translate(0,8)", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("path", { className: "ill-flow", strokeDasharray: "4 4", d: "M202 180h28" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M225 175l6 5l-6 5" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("path", { className: "ill-flow", strokeDasharray: "4 4", d: "M410 180h28" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M433 175l6 5l-6 5" })
        ] })
      ]
    }
  ) });
}
const BY_SLUG = {
  "administracja-i-dokumenty": AdministracjaIDokumenty,
  "ai-w-procesach": AiWProcesach,
  "automatyzacja-procesow": AutomatyzacjaProcesow,
  "dane-i-raporty": DaneIRaporty,
  "doradztwo-ai": DoradztwoAi,
  "hr-i-rekrutacja": HrIRekrutacja,
  integracje: Integracje,
  "nietypowe-procesy-ai": NietypoweProcesyAi,
  "obsluga-klienta": ObslugaKlienta,
  "sprzedaz-i-marketing": SprzedazIMarketing,
  "systemy-dla-firm": SystemyDlaFirm,
  "wdrozenie-i-szkolenie": WdrozenieISzkolenie
};
function Illustration({ slug, lang }) {
  const Draw = BY_SLUG[slug];
  if (!Draw) return null;
  return /* @__PURE__ */ jsxRuntimeExports.jsx("figure", { className: "sl-hero-art", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Draw, { lang }) });
}
const COPY = {
  pl: {
    ctaPrimary: "Umów bezpłatną konsultację",
    processEyebrow: "WSPÓŁPRACA",
    processTitle: "Jak wygląda współpraca",
    processLead: "Cztery kroki. Pierwszy jest bezpłatny i często wystarcza, żeby wiedzieć, czy w ogóle jest o czym rozmawiać.",
    steps: [
      {
        meta: "30 minut · bez zobowiązań",
        title: "Bezpłatna konsultacja",
        body: "Rozmawiamy o jednym procesie: co się w nim dzieje, ile razy w miesiącu i gdzie ucieka czas. Jeśli nie ma tu czego automatyzować, powiem to na tej rozmowie."
      },
      {
        meta: "Bez zobowiązania do budowy",
        title: "Mapa procesu i wycena",
        body: "Dostajesz proces opisany z zaznaczonymi miejscami strat, proponowany zakres, widełki kosztu i szacowany czas, razem z listą rzeczy, których nie warto ruszać."
      },
      {
        meta: "Korzyść po każdym etapie",
        title: "Budowa etapami",
        body: "Każdy etap kończy się czymś, co da się włączyć do pracy i ocenić w liczbach, zanim ruszy kolejny. Zamiast kwartału ciszy i jednego dużego uruchomienia."
      },
      {
        meta: "Materiały zostają u Was",
        title: "Szkolenie, przekazanie i wsparcie",
        body: "Zespół uczy się na Waszych danych, dokumentacja i dostępy zostają po Waszej stronie. Jestem przy pierwszych nietypowych przypadkach, bo te pojawiają się po starcie, nie w dniu uruchomienia."
      }
    ],
    faqEyebrow: "WĄTPLIWOŚCI",
    finalTitle: "Zacznijmy od jednego procesu",
    finalLead: "Trzydzieści minut wystarczy, żeby powiedzieć, czy jest tu co automatyzować. Jeśli nie ma, usłyszysz to wprost, zanim powstanie jakakolwiek oferta.",
    finalNote: "Bez zobowiązań. Bez oferty, zanim zrozumiem proces.",
    casesLink: "Zobacz, co już zbudowałem",
    usesEyebrow: "PRZYKŁADY",
    usesTitle: "Co da się tu zautomatyzować",
    usesLead: "Kilka typowych zastosowań w tym obszarze. Twój proces może wyglądać inaczej, dlatego zaczynam od rozmowy o nim.",
    midTitle: "Widzisz tu coś ze swojej firmy? Opisz to w dwóch zdaniach.",
    midButton: "Przejdź do formularza"
  },
  en: {
    ctaPrimary: "Book a free consultation",
    processEyebrow: "WORKING TOGETHER",
    processTitle: "How we work together",
    processLead: "Four steps. The first one is free and is often enough to know whether there is anything here worth doing.",
    steps: [
      {
        meta: "30 minutes · no obligation",
        title: "A free consultation",
        body: "We go through one process: what happens in it, how many times a month, and where the time goes. If there is nothing here worth automating, I will say so on that call."
      },
      {
        meta: "No obligation to build",
        title: "Process map and a quote",
        body: "You get the process written down with the losses marked, a proposed scope, a cost range and a time estimate, together with the list of things not worth touching."
      },
      {
        meta: "A benefit after every stage",
        title: "Built in stages",
        body: "Every stage ends with something that can go into use and be judged in numbers before the next one starts. Instead of a quiet quarter and one large launch."
      },
      {
        meta: "The materials stay with you",
        title: "Training, handover and support",
        body: "Your team learns on your own data; documentation and access stay on your side. I am there for the first unusual cases, because they show up after launch, not on launch day."
      }
    ],
    faqEyebrow: "SECOND THOUGHTS",
    finalTitle: "Let us start with one process",
    finalLead: "Thirty minutes is enough to tell you whether there is anything here worth automating. If there is not, you will hear it plainly, before any proposal exists.",
    finalNote: "No obligation. No proposal before I understand the process.",
    casesLink: "See what I have built",
    usesEyebrow: "EXAMPLES",
    usesTitle: "What can be automated here",
    usesLead: "A few typical uses in this area. Your process may look different, which is why I start by talking it through.",
    midTitle: "See something from your own company here? Describe it in two sentences.",
    midButton: "Go to the form"
  }
};
const ICONS = {
  data: /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("ellipse", { cx: "12", cy: "5.5", rx: "7.5", ry: "2.8" }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M4.5 5.5v13c0 1.55 3.36 2.8 7.5 2.8s7.5-1.25 7.5-2.8v-13" }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M4.5 12c0 1.55 3.36 2.8 7.5 2.8s7.5-1.25 7.5-2.8" })
  ] }),
  speed: /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M3.2 18a8.8 8.8 0 1 1 17.6 0" }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M12 18l4.2-5.4" }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M3.2 18h3M17.8 18h3" })
  ] }),
  flow: /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("circle", { cx: "5.2", cy: "6", r: "2.2" }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("circle", { cx: "5.2", cy: "18", r: "2.2" }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("circle", { cx: "18.8", cy: "12", r: "2.2" }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M7.4 6h4.4a3 3 0 0 1 3 3v.8" }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M7.4 18h4.4a3 3 0 0 0 3-3v-.8" })
  ] }),
  risk: /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M12 3.6 2.9 19.6h18.2L12 3.6Z" }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M12 9.6v4.2" }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M12 17.2h.01" })
  ] }),
  tool: /* @__PURE__ */ jsxRuntimeExports.jsx(jsxRuntimeExports.Fragment, { children: /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M15.4 3.4a5.2 5.2 0 0 0-6.6 6.6L3 15.8V21h5.2l5.8-5.8a5.2 5.2 0 0 0 6.6-6.6l-3.3 3.3-2.9-.7-.7-2.9 3.3-3.3Z" }) }),
  people: /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("circle", { cx: "9", cy: "8", r: "3.3" }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M2.6 20.2a6.4 6.4 0 0 1 12.8 0" }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M16.2 5.2a3.3 3.3 0 0 1 0 5.9" }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M17.6 14.4a6.4 6.4 0 0 1 3.8 5.8" })
  ] }),
  team: /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("circle", { cx: "12", cy: "6.4", r: "2.9" }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("circle", { cx: "5", cy: "16.4", r: "2.6" }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("circle", { cx: "19", cy: "16.4", r: "2.6" }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M9.6 8.6 6.6 13.9M14.4 8.6l3 5.3M7.6 17.6h8.8" })
  ] }),
  target: /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("circle", { cx: "12", cy: "12", r: "8.4" }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("circle", { cx: "12", cy: "12", r: "4.4" }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M12 12h.01" })
  ] }),
  book: /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M4 4.6h5.2a2.8 2.8 0 0 1 2.8 2.8V21a2.4 2.4 0 0 0-2.4-2.4H4V4.6Z" }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M20 4.6h-5.2A2.8 2.8 0 0 0 12 7.4V21a2.4 2.4 0 0 1 2.4-2.4H20V4.6Z" })
  ] }),
  spark: /* @__PURE__ */ jsxRuntimeExports.jsx(jsxRuntimeExports.Fragment, { children: /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M12 3.4 13.9 9 19.6 12 13.9 15 12 20.6 10.1 15 4.4 12l5.7-3L12 3.4Z" }) })
};
const TAG_ICONS = {
  dane: "data",
  data: "data",
  efektywnosc: "speed",
  efficiency: "speed",
  procesy: "flow",
  process: "flow",
  ryzyko: "risk",
  risk: "risk",
  technologia: "tool",
  technology: "tool",
  tooling: "tool",
  narzedzia: "tool",
  zasoby: "people",
  resources: "people",
  people: "people",
  ludzie: "people",
  zespol: "team",
  team: "team",
  strategia: "target",
  strategy: "target",
  wiedza: "book",
  knowledge: "book"
};
const normalizeTag = (tag) => normalizeText(tag).trim();
function TagIcon({ tag }) {
  const key = TAG_ICONS[normalizeTag(tag)] ?? "spark";
  return /* @__PURE__ */ jsxRuntimeExports.jsx(
    "svg",
    {
      className: "sl-ico",
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      strokeWidth: 1.6,
      strokeLinecap: "round",
      strokeLinejoin: "round",
      "aria-hidden": "true",
      focusable: "false",
      children: ICONS[key] ?? ICONS.spark
    }
  );
}
function Chevron() {
  return /* @__PURE__ */ jsxRuntimeExports.jsx(
    "svg",
    {
      className: "sl-chev",
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      strokeWidth: 2,
      strokeLinecap: "round",
      strokeLinejoin: "round",
      "aria-hidden": "true",
      focusable: "false",
      children: /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "m6 9 6 6 6-6" })
    }
  );
}
const REVEAL_MS = 700;
const STAGGER_MS = 70;
const MAX_STAGGER = 5;
const FOLD = 0.92;
const SAFETY_MS = 1600;
const useIsoLayoutEffect = typeof window === "undefined" ? reactExports.useEffect : reactExports.useLayoutEffect;
const clearReveal = (el) => {
  el.classList.remove("sl-hidden", "sl-in");
  el.style.removeProperty("--sl-d");
};
function useReveal(rootRef) {
  const nodesRef = reactExports.useRef([]);
  useIsoLayoutEffect(() => {
    nodesRef.current = [];
    const root = rootRef.current;
    if (!root) return;
    if (typeof IntersectionObserver === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const nodes = Array.from(root.querySelectorAll("[data-sl-reveal]")).filter(
      (el) => el.getBoundingClientRect().top > window.innerHeight * FOLD
    );
    nodes.forEach((el) => el.classList.add("sl-hidden"));
    nodesRef.current = nodes;
    return () => {
      nodes.forEach(clearReveal);
      nodesRef.current = [];
    };
  }, [rootRef]);
  reactExports.useEffect(() => {
    const nodes = nodesRef.current;
    if (nodes.length === 0) return;
    const timers = [];
    const reveal = (el, batchIndex) => {
      if (!el.classList.contains("sl-hidden") || el.classList.contains("sl-in")) return;
      const delay = Math.min(Math.max(batchIndex, 0), MAX_STAGGER) * STAGGER_MS;
      el.style.setProperty("--sl-d", `${delay}ms`);
      el.classList.add("sl-in");
      timers.push(
        window.setTimeout(
          () => {
            clearReveal(el);
          },
          REVEAL_MS + delay + 80
        )
      );
    };
    const io = new IntersectionObserver(
      (entries) => {
        entries.filter((entry) => entry.isIntersecting).forEach((entry, batchIndex) => {
          io.unobserve(entry.target);
          reveal(entry.target, batchIndex);
        });
      },
      { threshold: 0, rootMargin: "0px 0px -8% 0px" }
    );
    nodes.forEach((el) => io.observe(el));
    timers.push(
      window.setTimeout(() => {
        nodes.filter((el) => el.classList.contains("sl-hidden") && !el.classList.contains("sl-in")).forEach(reveal);
      }, SAFETY_MS)
    );
    return () => {
      io.disconnect();
      timers.forEach((id) => {
        window.clearTimeout(id);
      });
      nodes.forEach(clearReveal);
    };
  }, [rootRef]);
}
function useFaqHash() {
  reactExports.useEffect(() => {
    const openFromHash = () => {
      openStudy(hashToId(window.location.hash), document);
    };
    openFromHash();
    window.addEventListener("hashchange", openFromHash);
    return () => {
      window.removeEventListener("hashchange", openFromHash);
    };
  }, []);
}
function ReadingProgress() {
  const barRef = reactExports.useRef(null);
  reactExports.useEffect(() => {
    let frame = 0;
    const paint = () => {
      frame = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = max > 0 ? Math.min(Math.max(window.scrollY / max, 0), 1) : 0;
      if (barRef.current) barRef.current.style.transform = `scaleX(${ratio})`;
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(paint);
    };
    paint();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      cancelAnimationFrame(frame);
    };
  }, []);
  return /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "sl-prog", "aria-hidden": "true", children: /* @__PURE__ */ jsxRuntimeExports.jsx("span", { ref: barRef, className: "sl-prog-bar" }) });
}
const pad2 = (n) => String(n).padStart(2, "0");
function ServicePageBody({ s, lang, others, othersTitle, othersTo }) {
  const rootRef = reactExports.useRef(null);
  const t = COPY[lang];
  useReveal(rootRef);
  useFaqHash();
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "sl", ref: rootRef, children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx(ReadingProgress, {}),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "sl-hero", "aria-labelledby": "sl-hero-h", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "sl-wrap sl-hero-head", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "sl-eyebrow", children: s.eyebrow }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "sl-h1", id: "sl-hero-h", children: s.h1 })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "sl-wrap sl-hero-grid", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "sl-hero-copy", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "sl-lead", children: s.lead }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("ul", { className: "sl-chips", children: s.micro.map((m, i) => /* @__PURE__ */ jsxRuntimeExports.jsxs("li", { className: "sl-chip", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "sl-chip-dot", "aria-hidden": "true" }),
            m
          ] }, `${String(i)}-${m}`)) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "sl-actions", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("a", { href: "#sl-cta", className: "sl-btn", children: [
            t.ctaPrimary,
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "sl-btn-arrow", "aria-hidden": "true", children: "→" })
          ] }) })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Illustration, { slug: s.slug, lang })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("main", { className: "sl-main", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("section", { className: "sl-sec", id: "sl-problems", "aria-labelledby": "sl-problems-h", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "sl-wrap", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "sl-sec-head", "data-sl-reveal": true, children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "sl-eyebrow", children: s.problemsEyebrow }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "sl-h2", id: "sl-problems-h", children: s.problemsTitle }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "sl-sec-lead", children: s.problemsLead })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "sl-grid", children: s.problems.map((p, i) => /* @__PURE__ */ jsxRuntimeExports.jsxs("article", { className: "sl-card", "data-sl-reveal": true, children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "sl-card-top", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "sl-ico-box", "aria-hidden": "true", children: /* @__PURE__ */ jsxRuntimeExports.jsx(TagIcon, { tag: p.tag }) }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "sl-card-n", "aria-hidden": "true", children: pad2(i + 1) })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "sl-tag", children: p.tag }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "sl-card-h3", children: p.title }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "sl-card-p", children: p.body })
        ] }, `${String(i)}-${p.tag}`)) })
      ] }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("section", { className: "sl-sec", id: "sl-answer", "aria-labelledby": "sl-answer-h", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "sl-wrap", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "sl-sec-head", "data-sl-reveal": true, children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "sl-eyebrow", children: s.answerEyebrow }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "sl-h2", id: "sl-answer-h", children: s.answerTitle }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "sl-sec-lead", children: s.answerLead })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("ol", { className: "sl-flow", children: s.points.map((p, i) => /* @__PURE__ */ jsxRuntimeExports.jsxs("li", { className: "sl-step", "data-sl-reveal": true, children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "sl-step-badge", "aria-hidden": "true", children: pad2(i + 1) }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "sl-step-body", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "sl-step-h3", children: p.title }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "sl-step-p", children: p.body })
          ] })
        ] }, `${String(i)}-${p.title}`)) })
      ] }) }),
      s.uses && s.uses.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsx("section", { className: "sl-sec", id: "sl-uses", "aria-labelledby": "sl-uses-h", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "sl-wrap", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "sl-sec-head", "data-sl-reveal": true, children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "sl-eyebrow", children: t.usesEyebrow }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "sl-h2", id: "sl-uses-h", children: t.usesTitle }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "sl-sec-lead", children: t.usesLead })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("ul", { className: "sl-uses", children: s.uses.map((u) => /* @__PURE__ */ jsxRuntimeExports.jsxs("li", { className: "sl-use", "data-sl-reveal": true, children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "sl-use-h3", children: u.title }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "sl-use-p", children: u.body })
        ] }, u.title)) })
      ] }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("aside", { className: "sl-mid", "aria-label": t.midButton, children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "sl-wrap sl-mid-in", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "sl-mid-p", children: t.midTitle }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("a", { href: "#sl-cta", className: "sl-btn", children: t.midButton })
      ] }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("section", { className: "sl-sec", id: "sl-process", "aria-labelledby": "sl-process-h", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "sl-wrap", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "sl-sec-head", "data-sl-reveal": true, children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "sl-eyebrow", children: t.processEyebrow }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "sl-h2", id: "sl-process-h", children: t.processTitle }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "sl-sec-lead", children: t.processLead })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("ol", { className: "sl-proc-grid", children: t.steps.map((step, i) => /* @__PURE__ */ jsxRuntimeExports.jsxs("li", { className: "sl-proc", "data-sl-reveal": true, children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "sl-proc-badge", "aria-hidden": "true", children: pad2(i + 1) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "sl-proc-meta", children: step.meta }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "sl-proc-h3", children: step.title }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "sl-proc-p", children: step.body })
        ] }, `${String(i)}-${step.title}`)) })
      ] }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("section", { className: "sl-sec", id: "sl-faq", "aria-labelledby": "sl-faq-h", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "sl-wrap", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "sl-sec-head", "data-sl-reveal": true, children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "sl-eyebrow", children: t.faqEyebrow }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "sl-h2", id: "sl-faq-h", children: s.faqTitle })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "sl-faq", children: pageFaq(s, lang).map((f, i) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "details",
          {
            id: `faq-${String(i + 1)}`,
            className: "sl-faq-item",
            open: i === 0,
            "data-sl-reveal": true,
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("summary", { className: "sl-faq-q", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "sl-faq-q-text", children: f.q }),
                /* @__PURE__ */ jsxRuntimeExports.jsx(Chevron, {})
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "sl-faq-a", children: f.a })
            ]
          },
          `${String(i)}-${f.q}`
        )) })
      ] }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("section", { className: "sl-sec sl-sec-last", id: "sl-cta", "aria-labelledby": "sl-cta-h", children: /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "sl-wrap", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "sl-cta sl-cta-form", "data-sl-reveal": true, children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "sl-cta-copy", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "sl-cta-h2", id: "sl-cta-h", children: t.finalTitle }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "sl-cta-p", children: t.finalLead }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "sl-cta-note", children: t.finalNote }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(Link, { to: "/case-studies", className: "sl-cta-cases", children: [
            t.casesLink,
            " →"
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "kontakt-card sl-cta-card", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
          ConsultForm,
          {
            lang,
            source: othersTo.replace("$slug", s.slug),
            idPrefix: `consult-${s.slug}`
          }
        ) })
      ] }) }) })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("nav", { className: "sl-more", "aria-label": othersTitle, children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "sl-wrap", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "sl-more-h2", children: othersTitle }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "sl-more-grid", children: others.map((o) => /* @__PURE__ */ jsxRuntimeExports.jsx(Link, { to: othersTo, params: { slug: o.slug }, className: "sl-more-link", children: o.navLabel }, o.slug)) })
    ] }) })
  ] });
}
export {
  ServicePageBody as S
};
