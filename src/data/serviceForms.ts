import { type Lang } from "../i18n";

/**
 * The dedicated forms of the AI services (/uslugi/<slug>), as data: one definition per page, both
 * languages, every field with its kind and limit. ServiceForm.tsx draws them, src/lib/serviceForm.ts
 * checks the answers (in the browser and again on the server) and turns them into the mail. To change
 * a question, change it here. Name, e-mail and company stand above these fields on every form.
 *
 * Never ask for a budget (Kamil, 2026-12-25). `id`s of answered options travel to the server, so a
 * renamed id refuses the forms that are open in somebody's browser during the deploy.
 */

type Text = Record<Lang, string>;

export type FormOption = { id: string; label: Text };

type FieldBase = { id: string; label: Text; required?: boolean; hint?: Text };

export type ChoiceField = FieldBase & {
  kind: "choice";
  /** Several answers may be ticked. */
  many?: boolean;
  options: FormOption[];
};

export type TextField = FieldBase & {
  /** "line" = one line, "area" = several, "link" = one address starting with http(s). */
  kind: "line" | "area" | "link";
  max: number;
  /** Asked only when that choice has one of these answers. */
  onlyIf?: { field: string; is: string[] };
};

export type FormField = ChoiceField | TextField;

export type ServiceFormDef = { slug: string; fields: FormField[] };

const opt = (id: string, pl: string, en: string): FormOption => ({ id, label: { pl, en } });

const AI_PROGRAMS: FormOption[] = [
  opt("chatgpt", "ChatGPT", "ChatGPT"),
  opt("claude", "Claude", "Claude"),
  opt("copilot", "Copilot", "Copilot"),
  opt("gemini", "Gemini", "Gemini"),
  opt("other", "Coś innego", "Something else"),
  opt("none", "Jeszcze z niczego", "Nothing yet"),
];

const NO_DATA_HINT: Text = {
  pl: "Nie wklejaj tu danych firmy ani haseł, wystarczy opis.",
  en: "Please do not paste company data or passwords here, a description is enough.",
};

export const SERVICE_FORMS: ServiceFormDef[] = [
  {
    slug: "szkolenia-ai-dla-firm",
    fields: [
      {
        kind: "choice",
        id: "place",
        required: true,
        label: { pl: "Gdzie ma być szkolenie?", en: "Where should the training take place?" },
        options: [
          opt("onsite", "U nas w firmie", "At our company"),
          opt("online", "Online", "Online"),
          opt("open", "Jeszcze nie wiem", "I do not know yet"),
        ],
      },
      {
        kind: "line",
        id: "town",
        required: true,
        max: 80,
        onlyIf: { field: "place", is: ["onsite"] },
        label: { pl: "Miejscowość", en: "Town" },
      },
      {
        kind: "choice",
        id: "people",
        required: true,
        label: { pl: "Ile osób?", en: "How many people?" },
        options: [
          opt("1-5", "1 do 5", "1 to 5"),
          opt("6-15", "6 do 15", "6 to 15"),
          opt("16-30", "16 do 30", "16 to 30"),
          opt("30+", "Ponad 30", "More than 30"),
        ],
      },
      {
        kind: "choice",
        id: "today",
        many: true,
        required: true,
        label: { pl: "Z jakiej AI zespół korzysta dziś?", en: "Which AI does the team use today?" },
        options: AI_PROGRAMS,
      },
      {
        kind: "area",
        id: "goal",
        required: true,
        max: 1500,
        label: {
          pl: "Co zespół ma umieć po szkoleniu?",
          en: "What should the team be able to do afterwards?",
        },
        hint: {
          pl: "Na przykład: odpisywać na reklamacje albo składać tygodniowy raport.",
          en: "For example: answer complaints or put together the weekly report.",
        },
      },
    ],
  },
  {
    slug: "system-ai-na-miare",
    fields: [
      {
        kind: "choice",
        id: "tools",
        many: true,
        required: true,
        label: { pl: "Z jakiej AI korzystacie?", en: "Which AI do you use?" },
        options: [
          ...AI_PROGRAMS.slice(0, 2),
          opt("claude-code", "Claude Code", "Claude Code"),
          ...AI_PROGRAMS.slice(2),
        ],
      },
      {
        kind: "choice",
        id: "people",
        required: true,
        label: { pl: "Ile osób będzie z tego korzystać?", en: "How many people will use it?" },
        options: [
          opt("1", "Tylko ja", "Only me"),
          opt("2-5", "2 do 5", "2 to 5"),
          opt("6-20", "6 do 20", "6 to 20"),
          opt("20+", "Ponad 20", "More than 20"),
        ],
      },
      {
        kind: "choice",
        id: "stop",
        many: true,
        required: true,
        label: {
          pl: "Czego AI nie może zrobić bez człowieka?",
          en: "What must AI never do without a person?",
        },
        options: [
          opt("send", "Wysłać wiadomości", "Send a message"),
          opt("pay", "Zapłacić ani wystawić faktury", "Pay or issue an invoice"),
          opt("delete", "Skasować danych", "Delete data"),
          opt("publish", "Opublikować czegoś", "Publish anything"),
          opt("terms", "Zmienić umowy ani warunków", "Change a contract or terms"),
          opt("open", "Jeszcze nie wiem", "I do not know yet"),
        ],
      },
      {
        kind: "area",
        id: "auto",
        required: true,
        max: 1500,
        label: { pl: "Co ma się dziać samo?", en: "What should happen by itself?" },
        hint: NO_DATA_HINT,
      },
    ],
  },
  {
    slug: "wlasny-model-ai",
    fields: [
      {
        kind: "choice",
        id: "job",
        many: true,
        required: true,
        label: { pl: "Co model ma robić?", en: "What should the model do?" },
        options: [
          opt("write", "Pisać w naszym stylu", "Write in our style"),
          opt("sort", "Rozpoznawać i sortować", "Recognise and sort"),
          opt("documents", "Odpowiadać z dokumentów", "Answer from documents"),
          opt("voice", "Mówić wybranym głosem", "Speak in a chosen voice"),
          opt("pictures", "Tworzyć obrazy albo filmy", "Make pictures or films"),
          opt("other", "Coś innego", "Something else"),
        ],
      },
      {
        kind: "choice",
        id: "data",
        many: true,
        required: true,
        label: { pl: "Jakie macie dane?", en: "What data do you have?" },
        options: [
          opt("text", "Dokumenty i maile", "Documents and emails"),
          opt("tables", "Tabele i bazy", "Tables and databases"),
          opt("sound", "Nagrania głosu", "Voice recordings"),
          opt("pictures", "Zdjęcia albo filmy", "Photos or films"),
          opt("none", "Jeszcze nic zebranego", "Nothing collected yet"),
        ],
      },
      {
        kind: "choice",
        id: "leave",
        required: true,
        label: { pl: "Czy dane mogą wyjść poza firmę?", en: "May the data leave the company?" },
        options: [
          opt("no", "Nie, zostają u nas", "No, it stays with us"),
          opt("contract", "Tak, na podstawie umowy", "Yes, under a contract"),
          opt("open", "Nie wiem", "I do not know"),
        ],
      },
      {
        kind: "choice",
        id: "hardware",
        required: true,
        label: { pl: "Najmocniejszy sprzęt, jaki macie", en: "The strongest hardware you have" },
        options: [
          opt("office", "Komputery biurowe", "Office computers"),
          opt("gpu", "Komputer z mocną kartą graficzną", "A computer with a strong graphics card"),
          opt("server", "Własny serwer", "Our own server"),
          opt("open", "Nie wiem", "I do not know"),
        ],
      },
      {
        kind: "area",
        id: "task",
        required: true,
        max: 1500,
        label: {
          pl: "Opisz zadanie własnymi słowami",
          en: "Describe the task in your own words",
        },
        hint: NO_DATA_HINT,
      },
    ],
  },
  {
    slug: "silniki-tresci",
    fields: [
      {
        kind: "choice",
        id: "output",
        many: true,
        required: true,
        label: { pl: "Co ma powstawać?", en: "What should come out?" },
        options: [
          opt("films", "Filmy", "Films"),
          opt("posts", "Posty", "Posts"),
          opt("articles", "Artykuły", "Articles"),
          opt("documents", "Oferty, raporty, dokumenty", "Quotes, reports, documents"),
          opt("other", "Coś innego", "Something else"),
        ],
      },
      {
        kind: "choice",
        id: "weekly",
        required: true,
        label: { pl: "Ile sztuk w tygodniu?", en: "How many a week?" },
        options: [
          opt("1-2", "1 do 2", "1 to 2"),
          opt("3-10", "3 do 10", "3 to 10"),
          opt("10+", "Ponad 10", "More than 10"),
          opt("open", "Jeszcze nie wiem", "I do not know yet"),
        ],
      },
      {
        kind: "choice",
        id: "approver",
        required: true,
        label: { pl: "Kto zatwierdza wynik?", en: "Who approves the result?" },
        options: [
          opt("me", "Ja", "I do"),
          opt("one", "Jedna osoba w zespole", "One person on the team"),
          opt("many", "Kilka osób po kolei", "Several people in turn"),
          opt("open", "Jeszcze nie ustalone", "Not settled yet"),
        ],
      },
      {
        kind: "link",
        id: "example",
        max: 300,
        label: {
          pl: "Link do przykładu, który Ci się podoba",
          en: "A link to an example you like",
        },
      },
      {
        kind: "area",
        id: "pattern",
        required: true,
        max: 1500,
        label: {
          pl: "Co powtarza się za każdym razem?",
          en: "What repeats every time?",
        },
        hint: {
          pl: "Na przykład: ten sam układ, te same dane, ten sam początek.",
          en: "For example: the same layout, the same data, the same opening.",
        },
      },
    ],
  },
];

export const serviceForm = (slug: string): ServiceFormDef | undefined =>
  SERVICE_FORMS.find((f) => f.slug === slug);
