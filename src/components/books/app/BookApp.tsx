import { useEffect, useId, useState, useSyncExternalStore } from "react";
import type { Lang } from "../../../i18n";
import { iosBrowser, type InstallMode } from "../../../lib/pwa/install";
import { currentInstallMode, onInstallChange, promptInstall } from "../../../lib/pwa/installEvent";
import { hasOwnThings, saveBackup } from "../../../lib/reader/backupFile";
import { PACK_MB, type Trouble } from "../../../lib/reader/pack";
import { useAppLinks } from "./useAppLinks";
import { usePack, type PackState } from "./usePack";

type Copy = {
  title: string;
  lead: string;
  install: string;
  keep: string;
  size: string;
  saving: (percent: number) => string;
  kept: (mb: string) => string;
  noFonts: string;
  failed: Record<Trouble, string>;
  again: string;
  reload: string;
  safari: string[];
  chrome: string[];
  /** The app on an iPhone starts with an empty memory. */
  apart: string;
  toFile: string;
  file: string;
};

const COPY: Record<Lang, Copy> = {
  pl: {
    title: "Czytaj bez internetu",
    lead: "Obie książki, razem z obrazami, mogą być na Twoim urządzeniu. Otworzysz je w samolocie i wszędzie, gdzie nie ma zasięgu.",
    install: "Zainstaluj książki",
    keep: "Zapisz do czytania bez internetu",
    size: `około ${PACK_MB} MB`,
    saving: (n) => `Zapisuję książki: ${n}%`,
    kept: (mb) => `Obie książki są na tym urządzeniu (${mb} MB). Przeczytasz je też bez internetu.`,
    noFonts: "Nie zapisał się tylko krój pisma, więc bez internetu litery będą wyglądać inaczej.",
    failed: {
      net: "Książki nie zapisały się w całości, bo zabrakło internetu. Spróbuj jeszcze raz, gdy wróci. Dociągnę tylko to, czego brakuje.",
      room: `Na urządzeniu brakuje miejsca. Książki potrzebują około ${PACK_MB} MB.`,
      renewed:
        "Strona została właśnie odnowiona i nie wszystko udało się zapisać. Odśwież ją i zapisz książki jeszcze raz.",
      lost: "Przeglądarka usunęła zapisane pliki, zanim zapis się skończył. Spróbuj jeszcze raz.",
      unknown: "Nie udało się zapisać książek. Spróbuj jeszcze raz.",
      browser:
        "Przeglądarka nie włączyła czytania bez internetu na tej stronie, więc nic nie zostało zapisane. Zamknij kartę, otwórz ją jeszcze raz i spróbuj ponownie.",
    },
    again: "Spróbuj jeszcze raz",
    reload: "Odśwież stronę",
    safari: [
      "Dotknij „Udostępnij”. Jeśli nie widzisz tego przycisku, otwórz najpierw menu strony przy jej adresie.",
      "Wybierz „Do ekranu głównego”. W starszych telefonach ta pozycja nazywa się „Do ekranu początkowego”.",
      "Zostaw włączone „Otwórz jako aplikację www” i dotknij „Dodaj”.",
    ],
    chrome: [
      "Dotknij znaku „Udostępnij” po prawej stronie adresu.",
      "Wybierz „Dodaj do ekranu głównego”.",
      "Dotknij „Dodaj”.",
    ],
    apart:
      "Aplikacja na iPhonie i iPadzie ma osobną pamięć, więc zakładek i notatek z przeglądarki w niej nie będzie. Zapisz je tu do pliku, a w aplikacji otwórz książkę i wczytaj ten plik w „Zakładki i notatki”.",
    toFile: "Zapisz zakładki i notatki do pliku",
    file: "ksiazki-kamiljan",
  },
  en: {
    title: "Read without the internet",
    lead: "Both books, pictures included, can be on your device. They open on a plane and anywhere else without a signal.",
    install: "Install the books",
    keep: "Save for reading offline",
    size: `about ${PACK_MB} MB`,
    saving: (n) => `Saving the books: ${n}%`,
    kept: (mb) => `Both books are on this device (${mb} MB). You can read them offline too.`,
    noFonts: "Only the typeface was not saved, so the letters will look different offline.",
    failed: {
      net: "The books were not saved completely, because the connection was lost. Try again when it is back. Only what is missing will be fetched.",
      room: `There is not enough room on this device. The books need about ${PACK_MB} MB.`,
      renewed:
        "The site has just been renewed and not everything could be saved. Reload the page and save the books again.",
      lost: "The browser removed the saved files before all of them were here. Try again.",
      unknown: "The books could not be saved. Try again.",
      browser:
        "The browser did not turn on offline reading for this page, so nothing was saved. Close the tab, open it again and try once more.",
    },
    again: "Try again",
    reload: "Reload the page",
    safari: [
      "Tap “Share”. If you do not see it, open the page menu next to the address first.",
      "Choose “Add to Home Screen”.",
      "Leave “Open as Web App” on and tap “Add”.",
    ],
    chrome: [
      "Tap the Share sign at the right of the address.",
      "Choose “Add to Home Screen”.",
      "Tap “Add”.",
    ],
    apart:
      "The app on an iPhone or iPad has a memory of its own, so bookmarks and notes made in the browser will not be there. Save them to a file here, then open a book in the app and load that file under “Bookmarks and notes”.",
    toFile: "Save bookmarks and notes to a file",
    file: "books-kamiljan",
  },
};

/** The books as an app, and both of them kept for reading without the net (ADR 0027): on the shelf, on the title
 *  page of a book and under "More" in the reader. It says nothing by itself and lies over nothing. */
export function BookApp({ lang, look }: { lang: Lang; look: "shelf" | "front" | "more" }) {
  const c = COPY[lang];
  useAppLinks();
  const { pack, keep } = usePack(lang);
  const offered = useSyncExternalStore(
    onInstallChange,
    currentInstallMode,
    () => "none" as InstallMode,
  );
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const [steps, setSteps] = useState(false);
  const list = useId();
  const browser = ready ? iosBrowser(navigator.userAgent) : "none";
  // a browser that offers nothing gets no button; the steps through a menu differ with every one of them
  const install = offered === "prompt" || (offered === "ios" && browser !== "none");
  if (!install && pack.is === "off") return null;
  if (!install && pack.is === "unknown") return look === "shelf" ? <Room c={c} /> : null;

  return (
    <section className={`book-app book-app-${look}`} aria-labelledby={`${list}-h`}>
      <img src="/ksiazki-icons/icon-192.png" alt="" width={72} height={72} loading="lazy" />
      <div className="book-app-say">
        <h2 id={`${list}-h`}>{c.title}</h2>
        <p>{c.lead}</p>
      </div>
      <div className="book-app-do">
        {install && (
          <button
            type="button"
            className="book-app-main"
            aria-expanded={offered === "ios" ? steps : undefined}
            aria-controls={offered === "ios" ? list : undefined}
            onClick={() => {
              if (offered === "prompt") void promptInstall("reader");
              else setSteps((v) => !v);
            }}
          >
            {c.install}
          </button>
        )}
        {offered === "ios" && steps && browser !== "none" && (
          <div className="book-app-steps" id={list}>
            <ol>
              {c[browser].map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ol>
            <p>{c.apart}</p>
            {hasOwnThings() && (
              <button type="button" onClick={() => saveBackup(c.file)}>
                {c.toFile}
              </button>
            )}
          </div>
        )}
        <Kept pack={pack} c={c} lang={lang} main={!install} onKeep={keep} />
      </div>
    </section>
  );
}

/** The same words before the browser has said what it can do, so that the page does not jump. */
function Room({ c }: { c: Copy }) {
  return (
    <section className="book-app book-app-shelf book-app-waits" aria-hidden="true">
      <img src="/ksiazki-icons/icon-192.png" alt="" width={72} height={72} loading="lazy" />
      <div className="book-app-say">
        <h2>{c.title}</h2>
        <p>{c.lead}</p>
      </div>
      <div className="book-app-do">
        <span className="book-app-room" />
      </div>
    </section>
  );
}

const inMb = (bytes: number, lang: Lang) =>
  (bytes / 1e6).toLocaleString(lang === "pl" ? "pl-PL" : "en-GB", { maximumFractionDigits: 1 });

function Kept({
  pack,
  c,
  lang,
  main,
  onKeep,
}: {
  pack: PackState;
  c: Copy;
  lang: Lang;
  /** The only button there is. */
  main: boolean;
  onKeep: () => void;
}) {
  const renewed = pack.is === "failed" && pack.why === "renewed";
  const percent = pack.is === "saving" ? Math.floor(pack.share * 100) : 0;
  return (
    <>
      {(pack.is === "none" || pack.is === "failed") && (
        <button
          type="button"
          className={main ? "book-app-main" : undefined}
          onClick={renewed ? () => window.location.reload() : onKeep}
        >
          {renewed ? c.reload : pack.is === "failed" ? c.again : c.keep}
          {!renewed && <small> {c.size}</small>}
        </button>
      )}
      {pack.is === "saving" && (
        <p className="book-app-saving">
          <span aria-hidden="true">{c.saving(percent)}</span>
          <progress max={100} value={percent} aria-label={c.saving(percent)} />
        </p>
      )}
      <p role="status" className="book-app-status">
        {pack.is === "kept" && c.kept(inMb(pack.kept.bytes, lang))}
        {pack.is === "kept" && !pack.kept.fonts && ` ${c.noFonts}`}
        {pack.is === "failed" && c.failed[pack.why]}
      </p>
    </>
  );
}
