import { type Lang } from "../i18n";
import { GURU } from "../lib/guru/settings";

/**
 * The privacy policy (/polityka-prywatnosci), as data.
 *
 * Written from what the code actually does, checked on 2026-09-21 (YouTube
 * player after a click added 2026-11-15, ADR 0009):
 * - the consultation form and the chat's lead step send name, email, company
 *   and message to the server, which asks Anthropic for a short summary and
 *   emails both to Kamil through Resend (src/server/lead.server.ts); nothing
 *   is written to a database;
 * - the chat sends messages to Anthropic to get answers and keeps the history
 *   in the browser's sessionStorage (src/lib/chatStore.ts);
 * - the rate limiters of the forms and of the chat keep the IP address in server memory for 10
 *   minutes after the last request they counted, then drop it (src/server/rateLimit.ts, used by
 *   lead.server.ts, waitlist.server.ts, slowniczekSuggest.server.ts and bot.server.ts);
 * - the guru of the books sends the question, the last turns and the place in the book to Anthropic
 *   and stores none of it; the talk lives in the memory of the open page (src/lib/guru/talk.ts), the
 *   ledger gets keyed hashes of the network and of a random number for a day (src/server/guru.guard.ts,
 *   ADR 0020); the number sits in localStorage until midnight UTC (src/lib/guru/visitor.ts); the consent
 *   is asked for before the first question and kept in localStorage (src/lib/guru/consent.ts);
 * - the language choice sits in localStorage (src/hooks/useLang.ts);
 * - the reader of the books keeps the place and the look in localStorage (src/lib/reader/storage.ts), the
 *   bookmarks, marked words and notes there too (src/lib/reader/notes.ts), and a
 *   copy of the book and its pages in the browser's cache (src/lib/reader/held.ts, public/ksiazki-sw.js);
 * - fonts load from Google Fonts; the site runs on Vercel;
 * - the /slowniczek form mails suggestions to Kamil; a given email is stored in Resend only after
 *   the ticked consent is confirmed by a click (src/server/slowniczekSuggest.server.ts, ADR 0013);
 * - no analytics, no advertising cookies, no newsletter in use.
 * - the forms of the AI services ask their own questions (src/data/serviceForms.ts) and go the same
 *   way as the consultation form;
 * If any of that changes, this file has to change in the same PR.
 *
 * Controller: Kamil personally (his answer, 2026-09-21).
 */

export type PrivacySection = { h: string; p: string[] };

export type PrivacyDoc = {
  title: string;
  lead: string;
  /** "Ostatnia zmiana" / "Last updated"; the date itself is PRIVACY_UPDATED */
  updatedLabel: string;
  sections: PrivacySection[];
};

/** The one place the policy date lives; the page formats it per language. */
export const PRIVACY_UPDATED = "2026-12-26";

export const PRIVACY: Record<Lang, PrivacyDoc> = {
  pl: {
    title: "Polityka prywatności",
    lead: "Co dzieje się z danymi, które zostawiasz na tej stronie. Krótko, bo strona zbiera ich niewiele.",
    updatedLabel: "Ostatnia zmiana",
    sections: [
      {
        h: "Kto jest administratorem",
        p: [
          "Administratorem danych jest Kamil Jan Włodarczyk, osoba fizyczna, Reykjavík, Islandia. Kontakt w każdej sprawie dotyczącej danych: hello@kamiljan.com.",
        ],
      },
      {
        h: "Formularze konsultacji i usług",
        p: [
          "Formularz na stronach usług, obszarów i w zakładce Kontakt zbiera imię i nazwisko, adres e-mail, opcjonalnie nazwę firmy i treść wiadomości. Formularze szkoleń z AI, systemu AI na miarę, własnego modelu i silników treści pytają zamiast wiadomości o szczegóły zlecenia, na przykład liczbę osób, miejscowość szkolenia, używane programy, rodzaj danych, sprzęt albo link do przykładu. Nie wpisuj tam samych danych firmy ani haseł. Te dane służą wyłącznie do odpowiedzi na Twoje zgłoszenie i rozmowy o ewentualnej współpracy.",
          "Po wysłaniu formularza serwer przygotowuje krótkie podsumowanie zgłoszenia przy pomocy modelu AI (Anthropic) i wysyła zgłoszenie razem z podsumowaniem na mój adres e-mail przez usługę Resend. Adres e-mail, imię, źródło (formularz albo czat), stronę, z której przyszło zgłoszenie, i datę zapisuję też na liście kontaktów w usłudze Resend (Resend, Inc., USA), żeby żadne zgłoszenie nie zginęło. Ten wpis jest oznaczony jako wypisany z wysyłek: nie wysyłam na niego newslettera. Treść wiadomości zostaje tylko w mojej skrzynce pocztowej. Strona nie ma własnej bazy danych.",
          "Podstawa prawna: art. 6 ust. 1 lit. b RODO (działania na Twoje żądanie przed zawarciem umowy) oraz art. 6 ust. 1 lit. f RODO (odpowiedź na wiadomość). Podanie danych jest dobrowolne, ale bez adresu e-mail nie mogę odpowiedzieć.",
        ],
      },
      {
        h: "Asystent na czacie",
        p: [
          "Wiadomości wpisane w czacie trafiają do modelu AI (Anthropic), który przygotowuje odpowiedź. Historia rozmowy jest przechowywana tylko w Twojej przeglądarce (sessionStorage) i znika po zamknięciu karty.",
          "Jeśli w czacie zostawisz dane kontaktowe, rozmowa trafia do mnie tak samo jak zgłoszenie z formularza, a adres e-mail, imię i datę zapisuję na liście kontaktów w Resend (jak wyżej, bez newslettera). Podstawa prawna: art. 6 ust. 1 lit. f RODO.",
          "Nie wpisuj w czacie danych wrażliwych, na przykład o zdrowiu.",
        ],
      },
      {
        h: "Guru przy książkach",
        p: [
          "Przy książkach (/ksiazki) możesz zapytać Guru, czyli czat AI o ich treści. Gdy książka czegoś nie rozstrzyga, model AI może odpowiedzieć własnym domysłem. Nad każdą taką odpowiedzią strona pisze, skąd ona jest: że to domysł Guru, nie z książki, że to pytanie do specjalisty albo że brakuje wskazania miejsca w książce. Pytanie, ostatnie wypowiedzi rozmowy i miejsce w książce, które czytasz, trafiają do modelu AI (Anthropic, USA), który przygotowuje odpowiedź. Strona nie zapisuje rozmowy, także w przeglądarce: znika po odświeżeniu albo zamknięciu karty, a logi serwera nie zawierają jej treści. Anthropic usuwa pytania i odpowiedzi do 30 dni, a dłużej trzyma tylko to, co narusza jego zasady albo czego wymaga prawo.",
          "Pytania o wiarę, zdrowie i życie wewnętrzne mogą być danymi wrażliwymi (art. 9 RODO). Decydujesz, co piszesz; nie podawaj nazwisk ani danych, po których można rozpoznać Ciebie albo kogoś innego. Podstawa prawna: art. 6 ust. 1 lit. f RODO (odpowiedź na Twoje pytanie), a dla danych wrażliwych Twoja wyraźna zgoda, art. 9 ust. 2 lit. a RODO. Guru pyta o nią przed pierwszym pytaniem, a bez niej nic nie wysyła. To, że zgoda padła, pamięta tylko Twoja przeglądarka (localStorage). Cofniesz ją w oknie Guru przyciskiem „Cofnij zgodę”. Do zamknięcia karty przeglądarka pamięta też, że podpowiedź przy przycisku już się pokazała (sessionStorage, kj-guru-hint, a przy czacie na stronie głównej kb_nudge_seen_v1); ta informacja nigdzie nie wychodzi.",
          "Pytanie, które brzmi jak kryzys, na przykład o samobójstwie albo przemocy, strona rozpoznaje jeszcze w przeglądarce. Zwykle nigdzie go nie wysyła, tylko pokazuje telefony pomocy.",
          `Żeby jedna osoba dostawała ${GURU.visitor.day} odpowiedzi dziennie i nikt nie nadużywał Guru, serwer liczy pytania. Przy pierwszym pytaniu daje Twojej przeglądarce losowy numer i zapisuje przy nim, ile odpowiedzi zostało na dziś, o której wrócą i czy skończyły się Tobie, czy całej sieci (localStorage, kj-guru-visitor). Numer nie mówi nic o Tobie ani o pytaniach i służy tylko do liczenia. Działa do północy czasu UTC, a przy następnym wejściu do Guru przeglądarka go usuwa; wcześniej usuniesz go, czyszcząc dane tej strony w przeglądarce. Z jednej sieci (dom, biuro, telefony jednego operatora) można dostać ${GURU.network.answers} odpowiedzi dziennie. Do liczenia serwer zapisuje na Vercelu zaszyfrowane skróty numeru i adresu sieci, inne każdego dnia. Skróty tracą ważność po 24 godzinach i znikają przy następnym pytaniu, które ktokolwiek zada. Odpowiedzi na często powtarzane pytania trzyma w pamięci do 24 godzin, bez pytania i bez informacji, kto pytał.`,
        ],
      },
      {
        h: "Lista oczekujących na kurs",
        p: [
          "Formularz na stronie kursu (/kurs) zbiera adres e-mail, opcjonalnie imię, odpowiedź, do czego chcesz używać Claude, i opcjonalnie, czy już go używasz. Używam ich, żeby wysłać Ci podziękowanie za zapis, dać znać, gdy kurs ruszy, i wiedzieć, dla kogo go przygotowuję.",
          "Po wysłaniu formularza dostajesz mail z linkiem potwierdzającym; do tego czasu strona niczego nie zapisuje. Po kliknięciu zapis trafia na listę kontaktów w usłudze Resend (Resend, Inc., USA) oraz mailem do mojej skrzynki pocztowej. Strona nie ma własnej bazy danych.",
          "Podstawa prawna: art. 6 ust. 1 lit. a RODO (Twoja zgoda, wyrażona zapisem i potwierdzona kliknięciem linku). Możesz ją wycofać w każdej chwili, pisząc na hello@kamiljan.com; wtedy usuwam Twój adres z listy. Dane z listy usuwam najpóźniej 2 lata po zapisie, jeśli kurs do tego czasu nie ruszy.",
        ],
      },
      {
        h: "Propozycje słów do słowniczka",
        p: [
          "Formularz pod słowniczkiem (/slowniczek) zbiera słowo, nazwę hasła z błędem albo propozycję nowej kategorii, opcjonalnie opis (gdzie usłyszałeś słowo albo co jest nie tak) i opcjonalnie adres e-mail. Zgłoszenie trafia od razu mailem do mojej skrzynki przez usługę Resend; jeśli podasz e-mail, jest w tym mailu, żebym mógł Ci odpisać w sprawie zgłoszenia.",
          "Jeśli podasz e-mail, musisz zaznaczyć zgodę i dostajesz mail z podziękowaniem i linkiem do potwierdzenia; do kliknięcia nie dopisuję Cię do listy kontaktów. Po kliknięciu przeglądam zgłoszenie i, jeśli je przyjmę, zapisuję adres, zgłoszone słowo, datę i wersję treści zgody na liście kontaktów w usłudze Resend (Resend, Inc., USA). Piszę, gdy Twoje słowo trafi do słowniczka, i w innych ważnych sprawach, na przykład gdy wypuszczam nowy produkt (kurs, narzędzie) albo gdy coś ważnego się zmienia. Nie wysyłam newslettera.",
          "Podstawa prawna: art. 6 ust. 1 lit. a RODO (zgoda zaznaczona w formularzu i potwierdzona kliknięciem w mailu). Możesz ją wycofać w każdej chwili linkiem w każdym mailu albo pisząc na hello@kamiljan.com; wtedy usuwam Twój adres z listy. Adres usuwam najpóźniej 2 lata po ostatnim kontakcie.",
        ],
      },
      {
        h: "Dane techniczne",
        p: [
          "Żeby chronić formularz i czat przed automatycznym zalewaniem, serwer pamięta adres IP przez 10 minut, tylko w pamięci, bez zapisu na dysk. Serwery hostingu (Vercel) prowadzą standardowe logi techniczne.",
          "Czcionki ładują się z Google Fonts, więc Twoja przeglądarka łączy się z serwerami Google, które widzą adres IP.",
          "Niektóre wpisy na blogu pokazują moje filmy z YouTube. Dopóki nie klikniesz w film, strona nie łączy się z YouTube. Po kliknięciu odtwarzacz ładuje się z youtube-nocookie.com (tryb rozszerzonej prywatności YouTube, usługa Google), który może zapisać w przeglądarce własne dane i widzi adres IP.",
          "W przeglądarce zapisuję wybrany język strony (localStorage), a gdy czytasz tu książkę, także miejsce, w którym kończysz, przeczytane rozdziały, wybrany wygląd tekstu, Twoje zakładki, zaznaczenia i notatki oraz kopię książki do czytania bez internetu; nic z tego nie trafia do mnie. Strona nie używa narzędzi analitycznych ani ciasteczek reklamowych.",
        ],
      },
      {
        h: "Komu przekazuję dane",
        p: [
          "Dane przetwarzają w moim imieniu dostawcy usług: Vercel (hosting), Resend (wysyłka e-maili), Anthropic (model AI) i Google (czcionki, filmy z YouTube po kliknięciu). Mają siedziby w USA. Przekazanie danych poza Europejski Obszar Gospodarczy odbywa się na podstawie mechanizmów przewidzianych w RODO, czyli decyzji Komisji Europejskiej o adekwatności (EU-US Data Privacy Framework) albo standardowych klauzul umownych.",
          "Nie sprzedaję danych i nie przekazuję ich nikomu w celach marketingowych.",
        ],
      },
      {
        h: "Jak długo",
        p: [
          "Wiadomości z formularza i czatu przechowuję tak długo, jak trwa rozmowa o współpracy. Jeśli do współpracy nie dojdzie, usuwam je najpóźniej 2 lata po ostatnim kontakcie. Jeśli dojdzie, obowiązują okresy wynikające z przepisów, na przykład podatkowych.",
        ],
      },
      {
        h: "Twoje prawa",
        p: [
          "Masz prawo dostępu do swoich danych, ich sprostowania, usunięcia, ograniczenia przetwarzania, przeniesienia oraz prawo sprzeciwu. Wystarczy napisać na hello@kamiljan.com.",
          "Możesz też złożyć skargę do organu nadzorczego, na przykład do Prezesa Urzędu Ochrony Danych Osobowych w Polsce albo do Persónuvernd na Islandii.",
          "Nie podejmuję wobec Ciebie decyzji opartych wyłącznie na automatycznym przetwarzaniu. Podsumowanie od AI pomaga mi tylko szybciej przeczytać zgłoszenie.",
        ],
      },
    ],
  },
  en: {
    title: "Privacy policy",
    lead: "What happens to the data you leave on this site. Short, because the site collects very little.",
    updatedLabel: "Last updated",
    sections: [
      {
        h: "Who is responsible",
        p: [
          "The data controller is Kamil Jan Włodarczyk, a private individual, Reykjavík, Iceland. For anything about your data: hello@kamiljan.com.",
        ],
      },
      {
        h: "The consultation and service forms",
        p: [
          "The form on the service, area and contact pages collects your name, email address, optionally your company, and your message. The forms for AI training, the made-to-measure AI set-up, your own model and content engines ask for details of the job instead of a message, for example the number of people, the town of the training, the programs you use, the kind of data, your hardware or a link to an example. Please don't put the company data itself or passwords there. I use them only to reply to your request and to talk about working together.",
          "When you send the form, the server asks an AI model (Anthropic) for a short summary and emails your request with that summary to me through Resend. Your email address, name, the source (form or chat), the page the request came from and the date are also saved to a contact list at Resend (Resend, Inc., USA), so no request gets lost. That entry is marked as unsubscribed from mailings: I do not send newsletters to it. The message itself stays only in my inbox. The site has no database of its own.",
          "Legal basis: Art. 6(1)(b) GDPR (steps taken at your request before a contract) and Art. 6(1)(f) GDPR (replying to your message). Giving the data is voluntary, but without an email address I can't reply.",
        ],
      },
      {
        h: "The chat assistant",
        p: [
          "Messages you type in the chat go to an AI model (Anthropic) that writes the reply. The conversation history is kept only in your browser (sessionStorage) and disappears when you close the tab.",
          "If you leave contact details in the chat, the conversation reaches me the same way a form request does, and your email address, name and the date are saved to the contact list at Resend (as above, no newsletter). Legal basis: Art. 6(1)(f) GDPR.",
          "Please don't type sensitive data, such as health information, into the chat.",
        ],
      },
      {
        h: "The guru next to the books",
        p: [
          "Next to the books (/ksiazki) you can ask the Guru, an AI chat about what they say. Where the book leaves something open, the AI model may answer with a thought of its own. Above every such answer the site says what it is: a thought of the Guru and not from the book, a question for a professional, or an answer without a known place in the book. Your question, the last few turns of the talk and the place in the book you are reading go to an AI model (Anthropic, USA) that writes the reply. The site does not store the talk, not even in your browser: it is gone when you reload or close the tab, and the server logs hold none of its words. Anthropic deletes questions and answers within 30 days and keeps longer only what breaks its rules or what the law requires.",
          "Questions about faith, health and inner life can be sensitive data (Art. 9 GDPR). You decide what you write; leave out names and anything that identifies you or somebody else. Legal basis: Art. 6(1)(f) GDPR (answering your question) and, for sensitive data, your explicit consent, Art. 9(2)(a) GDPR. The Guru asks for it before the first question and sends nothing without it. That you agreed is remembered only by your browser (localStorage). You take it back in the window of the Guru with the button “Take back my consent”. Until you close the tab, your browser also remembers that the hint beside the button was shown (sessionStorage, kj-guru-hint, and kb_nudge_seen_v1 for the chat on the home page); this is sent nowhere.",
          "A question that sounds like a crisis, for example about suicide or violence, is recognised in your browser. As a rule it is sent nowhere, the page shows help lines instead.",
          `So that one person gets ${GURU.visitor.day} answers a day and nobody abuses the Guru, the server counts questions. With your first question it gives your browser a random number and notes next to it how many answers are left today, when they come back, and whether it is you or your network that has run out (localStorage, kj-guru-visitor). The number says nothing about you or your questions and serves only to count. It works until midnight UTC, and your browser removes it when you next come to the Guru; to delete it earlier, clear the data of this site in your browser. One network (a home, an office, the phones of one operator) can get ${GURU.network.answers} answers a day. To count, the server stores keyed hashes of the number and of the network address on Vercel, different ones every day. The hashes expire after 24 hours and are gone with the next question that anybody asks. Answers to questions that are asked often stay in memory for up to 24 hours, without the question and without a trace of who asked.`,
        ],
      },
      {
        h: "Course waitlist",
        p: [
          "The form on the course page (/kurs) collects your email address, optionally your first name, what you want to use Claude for and, optionally, whether you already use it. I use them to send you a thank-you for signing up, to tell you when the course opens, and to know who I am preparing it for.",
          "After you send the form you get an email with a confirmation link; until you click it the site stores nothing. After the click the signup is saved to a contact list at Resend (Resend, Inc., USA) and sent to my inbox by email. The site has no database of its own.",
          "Legal basis: Art. 6(1)(a) GDPR (your consent, given by signing up and confirmed by clicking the link). You can withdraw it at any time by writing to hello@kamiljan.com, and I remove your address from the list. If the course has not opened within 2 years of your signup, I delete it.",
        ],
      },
      {
        h: "Word suggestions for the dictionary",
        p: [
          "The form under the dictionary (/slowniczek) collects a word, the name of an entry with an error or an idea for a new category, optionally a note (where you heard the word or what is wrong) and optionally your email address. The suggestion is emailed straight to my inbox through Resend; if you give an email address, it is in that email so I can reply about your suggestion.",
          "If you give an email address, you must tick the consent, and you get a thank-you email with a confirmation link; until you click it I do not add you to the contact list. After the click I review the suggestion and, if I accept it, save the address, the word, the date and the version of the consent text to a contact list at Resend (Resend, Inc., USA). I write when your word is added to the dictionary and about other important things, for example when I release a new product (a course, a tool) or when something important changes. I do not send newsletters.",
          "Legal basis: Art. 6(1)(a) GDPR (consent ticked in the form and confirmed by clicking the link). You can withdraw it at any time with the link in every email or by writing to hello@kamiljan.com, and I remove your address from the list. I delete the address at the latest 2 years after our last contact.",
        ],
      },
      {
        h: "Technical data",
        p: [
          "To protect the form and the chat from automated floods, the server remembers the IP address for 10 minutes, in memory only, never written to disk. The hosting servers (Vercel) keep standard technical logs.",
          "Fonts load from Google Fonts, so your browser connects to Google's servers, which see your IP address.",
          "Some blog posts show my YouTube videos. Until you click a video, the page does not connect to YouTube. After the click the player loads from youtube-nocookie.com (YouTube's privacy-enhanced mode, a Google service), which may store its own data in your browser and sees your IP address.",
          "The site saves in your browser the language you picked (localStorage) and, when you read a book here, the place where you stop, the chapters you have read, the look of the text you chose, your bookmarks, marked words and notes, and a copy of the book for reading without a connection; none of this is sent to me. It uses no analytics tools and no advertising cookies.",
        ],
      },
      {
        h: "Who else processes the data",
        p: [
          "Service providers process data on my behalf: Vercel (hosting), Resend (email delivery), Anthropic (AI model) and Google (fonts, YouTube videos after a click). They are based in the USA. Transfers outside the European Economic Area rely on the mechanisms the GDPR provides: the European Commission's adequacy decision (EU-US Data Privacy Framework) or standard contractual clauses.",
          "I don't sell data and don't pass it to anyone for marketing.",
        ],
      },
      {
        h: "How long",
        p: [
          "I keep messages from the form and the chat for as long as we are talking about working together. If we don't end up working together, I delete them no later than 2 years after the last contact. If we do, the periods required by law, such as tax law, apply.",
        ],
      },
      {
        h: "Your rights",
        p: [
          "You have the right to access your data, to have it corrected or deleted, to restrict its processing, to data portability, and to object. Just write to hello@kamiljan.com.",
          "You can also complain to a supervisory authority, for example the President of the Personal Data Protection Office (UODO) in Poland or Persónuvernd in Iceland.",
          "I make no decisions about you based solely on automated processing. The AI summary only helps me read your request faster.",
        ],
      },
    ],
  },
};
