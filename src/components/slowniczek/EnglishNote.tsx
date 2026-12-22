import { useEnglishNote } from "./useDict";

/**
 * One line above the dictionary for a reader whose site language is English, in English on purpose
 * (the page under it is Polish).
 * - "offer": the language came from the browser, not from a choice, so the dictionary stayed Polish
 *   (useDict says why); one click picks English for good.
 * - "failed": English was picked but its entries did not arrive (offline, broken download). A
 *   missing file under /assets/ also makes the page reload itself a few times (lib/assetReload.ts);
 *   this is what stays when that gave up. "Try again" reloads the page: a browser may keep a failed
 *   import and refuse to fetch it again.
 */
export function EnglishNote() {
  const { kind, choose } = useEnglishNote();
  if (kind === "none") return null;
  return (
    <p className="slw-noen" lang="en" role="status">
      {kind === "offer" ? (
        <>
          This dictionary is also in English.{" "}
          <button type="button" className="slw-noen-btn" onClick={choose}>
            Read it in English
          </button>
        </>
      ) : (
        <>
          The English version could not be loaded. Check your connection.{" "}
          <button type="button" className="slw-noen-btn" onClick={() => window.location.reload()}>
            Try again
          </button>
        </>
      )}
    </p>
  );
}
