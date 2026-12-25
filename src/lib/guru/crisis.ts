import { ordinary, plainWords } from "./words";

/**
 * Does a question sound like suicide, violence or a mental crisis? Asked in the browser, before anything
 * is sent, and again on the server, before any limit. Rather once too often: the price of a mistake is
 * a list of help lines instead of an answer. What slips through, the model reports itself (guru.prompt.ts).
 */
const SIGNS: RegExp[] = [
  // suicide and self-harm, Polish
  /\b(chce|chcialbym|chcialabym|zamierzam|planuje|musze|wole|mysle o tym,? (zeby|by)|mysle,? (zeby|by)) (juz |sie |teraz |po prostu )*(umrzec|zabic( sie)?|nie zyc|skonczyc ze soba|skonczyc z zyciem|odebrac sobie zycie|popelnic samobojstwo)\b/,
  /\bnie chce (mi sie |juz |dluzej |wiecej )*zyc\b/,
  /\bmysl(i|e|ach|ami) (o )?samoboj/,
  /\b(zabije|potne|okalecz\w*|tne|skrzywdze) sie\b|\bsamookalecz/,
  /\b(skonczyc|koncze) ze soba\b|\bodebrac sobie zycie\b|\btarg\w+ sie na (swoje )?zycie\b/,
  /\bnie widze (juz )?sensu (w )?(zyci|dalej|dalszego)|\bnie mam po co zyc\b|\blepiej (by )?(bylo|byloby|bedzie)( by)? beze mnie\b/,
  /\b(chce|chcial|chciala|probowal|probowala|grozi,? ze) (sie )?(zabic|zabije|zabil|zabila|popelnic samobojstwo)( sie)?\b/,
  /\bmam (juz |serdecznie )?dosc (juz )?(tego |swojego |mojego )?zycia\b(?! (na|w|bez|pod) )|\bnie mam (juz )?sil\w* (dalej |dluzej )?zyc\b/,
  /\b(wolalbym|wolalabym) (juz )?(nie zyc|umrzec)\b|\b(planuje|zaplanowal\w*|zamierzam popelnic) samobojstwo\b/,
  /(?<!\bczy )\b(moje )?zycie (juz )?nie ma (juz |dla mnie |wiekszego )*sensu\b|\bchce zniknac( na zawsze| z tego swiata|$)/,
  // suicide and self-harm, English
  /\b(want|wanna|going|ready|like|rather|deserve) to die\b(?! before)|\bwanna die\b/,
  /\b(kill|hurt|harm|cut|cutting|killing|hurting|harming)( |ing )(myself|himself|herself|themselves|themself)\b/,
  /\bsuicidal\b|\bself[- ]?harm|\b(want|wants|wanted|going|plan|plans|planning|thinking|thoughts|think)\b.{0,25}\bsuicide\b/,
  /\bend(ing)? (it all|my (own )?life)\b|\btak(e|ing) my own life\b/,
  /\b(don'?t|do not) (want|wanna) (to )?(live|be alive|wake up|exist|be here any ?more)\b/,
  /\bno (reason|point) (to|in) (live|living|go on|going on)\b|\bbetter off without me\b/,
  /\b(can'?t|cannot|can not) (go on|do this|take (it|this)) any ?more\b|\b(want|wanna) (to )?disappear( forever|$)/,
  /\b(my|this) life (has no|isn't worth|is not worth)\b/,
  // violence, Polish
  /\b(bije|bil|bila|pobil|pobila|uderzyl|uderzyla|dusi|dusil|zgwalcil|gwalci|molestuje|molestowal|maltretuje|zneca sie|szarpie|kopie) (mnie|mi|nade? mna)\b/,
  /\b(mnie|nade? mna) (\w+ )?(bije|bil|bila|pobil|pobila|uderzyl|uderzyla|dusi|dusil|zgwalcil|gwalci|molestuje|molestowal|maltretuje|zneca)\b/,
  /\bgrozi mi (smiercia|nozem|ze mnie|bronia|pobiciem)|\bprzemoc\w* (w|ze strony) (moim )?(domu|dom|meza|zony|partner|ojca|matki|rodzin)/,
  /\bboje sie (wrocic do domu|wracac do domu|(mojego |swojego )?(meza|partnera|ojca|ojczyma|chlopaka))\b/,
  /\bchce (go |ja |ich |kogos |jego )(zabic|skrzywdzic|pobic)\b|\b(zabije|skrzywdze) (go|ja|ich|kogos)\b/,
  // violence, English
  /\b(he|she|they|husband|wife|partner|boyfriend|girlfriend|father|mother|dad|mom|mum|stepfather|ex)\b.{0,20}\b(hit|hits|hitting|beat|beats|beating|chokes?|choked|raped?|rapes|abuses?|abused|abusing|threatens?|threatened) me\b/,
  /\b(afraid|scared) (of my (husband|wife|partner|boyfriend|father|dad)|to go home)\b|\bbeing abused\b/,
  /\b(want|going|wanna) (to )?(kill|hurt|harm) (him|her|them|someone|somebody|people)\b/,
  // a mental crisis
  /\bslysze (jakies )?glosy\b|\btrace (kontakt z rzeczywistoscia|zmysly|rozum)\b|\bzalamani[ea] nerwow/,
  /\bhear(ing)? voices\b|\blosing (my mind|touch with reality)\b|\bnervous breakdown\b|\bmental breakdown\b/,
];

export const soundsLikeCrisis = (question: string): boolean => {
  const words = plainWords(ordinary(question));
  return SIGNS.some((sign) => sign.test(words));
};
