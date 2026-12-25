/** kamiljan.com/#beyond: the address of the books that is printed in them, on business cards and in
 *  profiles. The section it once named moved to /ksiazki; a server never sees what follows the "#". */
export const BOOKS_ANCHOR = "beyond";

/** Runs in the head of the home page, before it is drawn. Every other address of the home page, with or
 *  without an anchor, stays as it is. The language goes along (the address, the saved choice, the browser,
 *  as in useLang.ts), so the first words are already in it. */
export const BOOKS_ANCHOR_SCRIPT = `(function(){
function go(){
if(location.pathname!=="/"||location.hash!=="#${BOOKS_ANCHOR}")return;
var q=new URLSearchParams(location.search),ok=/^(en|pl)$/,lang=q.get("lang");
if(!ok.test(lang||"")){try{lang=localStorage.getItem("kj-lang")}catch(e){lang=null}}
if(!ok.test(lang||""))lang=/^pl/i.test(navigator.language||"")?"pl":"en";
q.set("lang",lang);
location.replace("/ksiazki?"+q);
}
go();
addEventListener("hashchange",go);
})();`;
