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

/**
 * The inline script for <head>. It is written out as text, not assembled from functions of this
 * module with `toString()`: a bundler or a test tool may rewrite a function's body (the mutation
 * runner adds calls to its own helper), and the page has only this text. Tests run the text itself
 * against a fake page (assetReload.test.ts).
 *
 * What it does:
 * - A failed <script>, stylesheet or module preload of ours (`/assets/` on this origin) starts the
 *   healing. "error" does not bubble, hence the capturing listener.
 * - React moves the stylesheets above this script, so their error events can be gone before it
 *   listens. Once the whole page has loaded (the window "load" event, when every stylesheet has
 *   either arrived or failed) it looks at the stylesheets of ours: one without a single rule has
 *   failed, because for a 404 the browser still creates the sheet object, only empty. One the
 *   script may not read is left alone.
 *   NOT earlier: a stylesheet that is still arriving is empty too. The first version looked at
 *   once, and in a browser that served the styles from the service worker's cache it reloaded a
 *   healthy page four times (2026-12-22, found in the owner's Brave).
 * - `vite:preloadError` covers a lazy chunk that is gone: a tab left open across a deploy, then a
 *   click to another page.
 * - When the delay is over, every file of ours the page names is first fetched again past the
 *   browser's own cache (`cache: "reload"`), and the reload follows when those fetches have all
 *   ended, well or badly (not at the moment of the failure: the deploy window may still be open). The host answers a missing /assets/ file with the same one-year
 *   "immutable" header as a real one, so a browser that asked during the deploy window keeps the
 *   404 and a plain reload gets it again, from its cache (measured 2026-12-22 in the owner's
 *   browser: five scripts "404, from cache" hours after the deploy). The fresh fetch replaces it.
 * - Healing = one reload after the next delay. sessionStorage keeps "count:timeOfFirstFailure";
 *   after the last delay, or without storage to count in, it only logs.
 */
export const ASSET_RELOAD_SCRIPT = `(function(){
var KEY=${JSON.stringify(RELOAD_KEY)},DELAYS=${JSON.stringify(RELOAD_DELAYS_MS)},WINDOW=${RELOAD_WINDOW_MS};
var pending=false;
function assetUrl(t){
if(!t||!t.tagName)return "";
var tag=String(t.tagName).toUpperCase(),url="";
if(tag==="SCRIPT")url=t.src||"";
if(tag==="LINK"&&(t.rel==="stylesheet"||t.rel==="modulepreload"))url=t.href||"";
return url.indexOf(location.origin+"/assets/")===0?url:"";
}
function empty(sheet){try{return !sheet||sheet.cssRules.length===0;}catch(e){return false;}}
function refetch(done){
var els=document.querySelectorAll('link[rel="stylesheet"],link[rel="modulepreload"],script[src]'),left=1;
function one(){left-=1;if(left===0)done();}
for(var i=0;i<els.length;i++){var u=assetUrl(els[i]);if(u&&typeof fetch==="function"){left+=1;fetch(u,{cache:"reload"}).then(one,one);}}
one();
}
function heal(url){
if(pending)return;
var count,since,now=Date.now();
try{
var parts=(sessionStorage.getItem(KEY)||"").split(":");
count=Number(parts[0]);since=Number(parts[1]);
if(!(count>=0)||!(since>0)||now-since>WINDOW){count=0;since=now;}
if(count<DELAYS.length)sessionStorage.setItem(KEY,(count+1)+":"+since);
}catch(e){console.warn("[asset-reload] "+url+" failed; no automatic reload (storage unavailable)");return;}
if(count>=DELAYS.length){console.warn("[asset-reload] "+url+" failed; giving up after "+count+" reloads");return;}
pending=true;
console.warn("[asset-reload] "+url+" failed; reloading in "+DELAYS[count]+" ms");
setTimeout(function(){refetch(function(){location.reload();});},DELAYS[count]);
}
addEventListener("error",function(e){var u=assetUrl(e.target);if(u)heal(u);},true);
function scan(){
var links=document.querySelectorAll('link[rel="stylesheet"]');
for(var i=0;i<links.length;i++){var u=assetUrl(links[i]);if(u&&empty(links[i].sheet)){heal(u);break;}}
}
if(document.readyState==="complete")scan();else addEventListener("load",scan);
addEventListener("vite:preloadError",function(e){heal((e&&e.payload&&e.payload.message)||"a lazy chunk");});
})();`;
