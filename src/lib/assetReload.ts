// Self-healing for a page whose own files did not load.
//
// Right after a deploy the host can answer the page from one build and a request for its CSS or JS
// from another for a short while (measured 2026-12-22: 3 s on a small deploy, more than 20 s on a
// large one). The file comes back 404, and the visitor is left with an unstyled or dead page until
// they reload by hand. The inline script built here reloads for them, a few times at most: the four
// delays add up to 53 s, about twice the longest window measured.

/** Delay before each automatic reload; after the last one the visitor is left alone. */
export const RELOAD_DELAYS_MS = [2000, 6000, 15000, 30000];
/** Attempts are counted inside this window; later failures start a new count. */
export const RELOAD_WINDOW_MS = 120_000;
export const RELOAD_KEY = "asset-reload";

export type ReloadDecision = { reload: boolean; delayMs: number; store: string };

/**
 * Decides whether to reload after a failed asset. Pure, and self-contained on purpose: its source
 * text is embedded in the inline script, so it must not use anything from outside its own body
 * except its arguments.
 *
 * `stored` is what the previous decision left in sessionStorage ("count:firstFailureTime").
 */
export function decideReload(
  stored: string | null,
  now: number,
  delays: number[],
  windowMs: number,
): ReloadDecision {
  const parts = (stored || "").split(":");
  let count = Number(parts[0]);
  let since = Number(parts[1]);
  if (!(count >= 0) || !(since > 0) || now - since > windowMs) {
    count = 0;
    since = now;
  }
  if (count >= delays.length) return { reload: false, delayMs: 0, store: count + ":" + since };
  return { reload: true, delayMs: delays[count], store: count + 1 + ":" + since };
}

/** URL of the site's own built file an error event points at, or "" for anything else. */
export function failedAssetUrl(
  target: { tagName?: string; rel?: string; href?: string; src?: string } | null,
  origin: string,
): string {
  if (!target || !target.tagName) return "";
  const tag = target.tagName.toUpperCase();
  let url = "";
  if (tag === "SCRIPT") url = target.src || "";
  if (tag === "LINK" && (target.rel === "stylesheet" || target.rel === "modulepreload"))
    url = target.href || "";
  return url.indexOf(origin + "/assets/") === 0 ? url : "";
}

/**
 * The inline script for <head>. "error" does not bubble, hence the capturing listener.
 *
 * React moves the stylesheets above this script, and a browser runs an inline script only after
 * the stylesheets before it have settled, so their error events are already gone by then. The
 * script therefore also looks at the stylesheets of ours that stand BEFORE it (2 = the
 * DOCUMENT_POSITION_PRECEDING bit): one without a single rule has failed, because for a 404 the
 * browser still creates the sheet object, only empty. A stylesheet after the script may simply
 * not have loaded yet, and one the script may not read is left alone.
 *
 * `vite:preloadError` covers a lazy chunk that is gone: a tab left open across a deploy, then a
 * click to another page.
 */
export const ASSET_RELOAD_SCRIPT = `(function(){
var decide=${decideReload.toString()};
var assetUrl=${failedAssetUrl.toString()};
var pending=false;
function empty(sheet){try{return !sheet||sheet.cssRules.length===0;}catch(e){return false;}}
function heal(url){
if(pending)return;
var d;
try{d=decide(sessionStorage.getItem(${JSON.stringify(RELOAD_KEY)}),Date.now(),${JSON.stringify(RELOAD_DELAYS_MS)},${RELOAD_WINDOW_MS});sessionStorage.setItem(${JSON.stringify(RELOAD_KEY)},d.store);}
catch(e){console.warn("[asset-reload] "+url+" failed; no automatic reload (storage unavailable)");return;}
if(!d.reload){console.warn("[asset-reload] "+url+" failed; giving up after "+d.store.split(":")[0]+" reloads");return;}
pending=true;
console.warn("[asset-reload] "+url+" failed; reloading in "+d.delayMs+" ms");
setTimeout(function(){location.reload();},d.delayMs);
}
addEventListener("error",function(e){var u=assetUrl(e.target,location.origin);if(u)heal(u);},true);
var links=document.querySelectorAll('link[rel="stylesheet"]');
var self=document.currentScript;
for(var i=0;i<links.length;i++){var u=assetUrl(links[i],location.origin);if(u&&self&&(self.compareDocumentPosition(links[i])&2)&&empty(links[i].sheet)){heal(u);break;}}
addEventListener("vite:preloadError",function(e){heal((e&&e.payload&&e.payload.message)||"a lazy chunk");});
})();`;
