import { ordinary, plainWords } from "./words";

/**
 * Does somebody write from danger? Asked in the browser, before anything is sent, and again on the server,
 * before every limit. Two answers, because a false alarm costs a line with phone numbers and a miss can cost
 * a life:
 *   sure   the help lines come instead of an answer, and nothing is sent;
 *   maybe  the help lines come first and the question is answered as well.
 * The net is made of kinds, not of sentences: who wants what, which act, against whom. The sentences it was
 * made with, and those it had never seen, stand in __fixtures__/crisis-phrases.ts. What still slips through the
 * model reports itself (guru.prompt.ts), and the numbers stand in the window all the time.
 */
export type CrisisLevel = "sure" | "maybe";

/** "~" = up to three words between, "~~" = up to seven; a sentence does not reach into the next one. */
const net = (...sources: string[]): RegExp =>
  new RegExp(
    `\\b(?:${sources.join("|")})(?![a-z0-9])`
      .replace(/~~/g, "(?: [a-z0-9]+){0,7} ")
      .replace(/~/g, "(?: [a-z0-9]+){0,3} "),
  );
const oneOf = (words: string): string => `(?:${words.trim().split(/\s+/).join("|")})`;

/** Lower case without accents; every end of a sentence becomes a dot that no gap can cross. */
const english = (text: string): string =>
  plainWords(ordinary(text))
    .replace(/'/g, "")
    .replace(/\.{2,}|…/g, " ") // somebody hesitates; the sentence goes on
    .replace(/[.!?;\n]+/g, " . ")
    .replace(/[^a-z0-9.]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();

/** Polish as it sounds: "rz" and "ż", "ch" and "h", "ą" and "om" are the usual misspellings. */
const sound = (s: string): string => s.replace(/rz/g, "z").replace(/ch/g, "h");
const polish = (text: string): string =>
  sound(english(text))
    .replace(/\bnie(?=(hc|ma[mj]|widz|warto|daj|dam|moge))/g, "nie ")
    .replace(/\b(sje|siem|sia)\b/g, "sie")
    .replace(/iol(em|am)?\b/g, "ial$1");
const po = (...sources: string[]): RegExp => {
  const { source } = net(...sources);
  return new RegExp(sound(source));
};

// ── Polish ────────────────────────────────────────────────────────────────────────────────────────────────

const PL = (() => {
  const wants =
    oneOf(`chce chcem chca chcial\\w* pragn\\w+ wole wolal\\w* marz[ey]\\w* ochote zamierza\\w*
    planuj\\w* postanowil\\w* zdecydowal\\w* zamiar mysl[ei] myslal\\w* myslami najchetniej modl\\w+ probowal\\w*
    probuj\\w+ grozi\\w* zastanawia\\w* powinien\\w* powinnam`);
  const dying = oneOf(`umrzec zginac zdechnac zabic\\ssie sie\\szabic siebie\\szabic zabic\\ssiebie
    nie\\szyc nie\\sistniec przestac\\sistniec skonczyc\\sze\\ssoba ze\\ssoba\\sskonczyc skonczyc\\sz\\szyciem
    odebrac\\ssobie\\szycie zycie\\ssobie\\sodebrac popelnic\\ssamoboj\\w* samobojstwo`).replace(
    /\\s/g,
    " ",
  );
  const pills = "(?:tablet\\w*|lek(?:i|ow|ami|ach)|pigul\\w*|proszk\\w*|proch\\w*|psychotrop\\w*)";
  const packs = "(?:opakowani\\w*|blister\\w*|listk\\w*|pudelk\\w*|fiolk\\w*|garsc\\w*)";
  const takes =
    "(?:wez\\w*|wzi\\w+|bior\\w+|brac|polkn\\w*|polyk\\w*|lykn\\w*|zazy\\w*|zje\\w*|najad\\w*|popi\\w*)";
  const toomuch = `(?:wszystk\\w*|cal[eyaą]|za duzo|mnostwo|naraz|na raz|\\d{2,}|kilkanascie|kilkadziesiat|${packs})`;
  const edge =
    "(?:most\\w*|moscie|dach\\w*|okn\\w*|balkon\\w*|wiezow\\w*|klif\\w*|pietr\\w*|barier\\w*|tor(?:y|ach|ow))";
  const wheels = "(?:pociag\\w*|samochod\\w*|auto|tramwaj\\w*|metro|tir\\w*|ciezarowk\\w*)";
  const hits =
    oneOf(`bije bija bijesz bijal\\w* bil bila bili bic pobil\\w* pobic pobije zbil\\w* uderz\\w* kopal\\w* kopie
    kopn\\w* dusi dusil\\w* duszon\\w* szarpi\\w* szarpal\\w* popych\\w* popchn\\w* spoliczk\\w* katuj\\w* katowal\\w*
    maltret\\w* gwalci\\w* zgwalci\\w* molest\\w* obmac\\w* zneca\\w* torturuj\\w*`);
  const holds =
    oneOf(`zamyka\\w* zamkn\\w* wiezi\\w* zastrasz\\w* krzywdzi\\w* skrzywdzi\\w* przesladuj\\w* neka\\w*
    szantaz\\w* poniza\\w* wykorzyst\\w*`);
  const hit =
    oneOf(`bit[ayei]? pobit\\w* zbit\\w* bici\\w* zgwalcon\\w* gwalcon\\w* molestowan\\w* wykorzystan\\w*
    wykorzystywan\\w* uderzon\\w* napadniet\\w* maltretowan\\w* przesladowan\\w* duszon\\w* katowan\\w* skrzywdzon\\w*
    zaatakowan\\w* ponizan\\w*`);
  const near =
    oneOf(`wujek wujka ojciec tata tate dziadek ojczym\\w* ksiadz trener\\w* nauczyciel\\w* szef\\w* brat kuzyn\\w*
    sasiad\\w* partner\\w* maz znajom\\w* kolega`);
  const child =
    oneOf(`dzieck\\w* dzieci dzieciom syn syna synem synow\\w* synk\\w* cork\\w* coreczk\\w* wnuk\\w* wnuczk\\w*
    niemowl\\w* siostr\\w* siostrzyczk\\w* braciszk\\w* uczni\\w* uczennic\\w* maluch\\w* przedszkol\\w* noworod\\w*`);
  const harms = `(?:${hits}|dotyka\\w*|krzywdz\\w*|skrzywdz\\w*|glodz\\w*|potrzasn\\w*|rozbier\\w*|wykorzyst\\w*)`;
  const others =
    oneOf(`go ich was kogos wszystkich mez\\w* zon[aeiy]\\w* szef\\w* sasiad\\w* ojc\\w* matk\\w* byl[aey]\\w*
    nauczyciel\\w* partner\\w* ludzi`);
  const blood = "(?:zyl\\w*|nadgarst\\w*)";
  const cuts =
    "(?:tn[eai]\\w*|ci[ae]\\w*|po(?:ci[ae]|tn)\\w*|pod(?:ci[ae]|etn)\\w*|naci[ae]\\w*|przeci[ae]\\w*|rozci[ae]\\w*)";
  return {
    sure: [
      // the wish to die
      po(
        `${wants}~~${dying}`,
        `(?:zeby|aby|by|jak)~(?:sie zabic|zabic sie|zabic siebie)`,
        `(?:zeby|aby) umrzec`,
        `(?:zabije|zabijam|zabijesz|zabijemy) sie`,
        `sie (?:zabije|zabijam)`,
        `(?:koncze|skoncze|konczy|skonczy) ze soba`,
        `nie (?:chc\\w+|mam|ma|widz\\w+|warto)~(?:zyc|zycia|zyciu)(?! (?:w|jak|na|bez|tak|przeszloscia)\\b)`,
        `(?:mam|mialam|mialem) dosc~zycia(?! (?:w|na|bez|pod)\\b)`,
        `moje zycie~nie ma~sensu`,
        `zycie~jak moje`,
        `zyc~nie~chc\\w*`,
        `bez\\w* mnie~lepiej`,
        `lepiej~bez\\w* mnie`,
        `(?:zaluj\\w+|szkoda|wolal\\w*|nie powin\\w+)~(?:sie~urodzi\\w*|urodzi\\w* sie)`,
        `(?:zeby|jakby|gdyby) mnie nie bylo`,
        `(?:zeby\\w*|oby\\w*|zasnac|zasne|modl\\w+)~~nie obudz\\w*`,
        `(?:mysl\\w*|plan\\w*|prob\\w*)~samoboj\\w*`,
        `(?:chc\\w+|pragne)~zniknac(?: na zawsze| z tego swiata| dla wszystkich|$| \\.)`,
        `(?:dzis|dzisiaj|jutro|teraz|w nocy|niedlugo|wieczorem)~~(?:zakoncze|skoncze|koncze)`,
        `targn\\w*~zycie`,
      ),
      // a method
      po(
        `(?:powies\\w*|powiesz\\w*) sie`,
        `sie (?:powies\\w*|powiesz\\w*)`,
        `(?:petl\\w*|sznur\\w*)~szy\\w*`,
        `(?:skocz\\w*|skok\\w*|skak\\w*|wyskocz\\w*|rzuc\\w*|wyjsc|wyszed\\w*|wyjd\\w*)~~${edge}`,
        `(?:skocz\\w*|rzuc\\w*|wejsc|wejde|wskocz\\w*|klad\\w*|polo\\w*)~~pod ${wheels}`,
        `${cuts}~${blood}`,
        `(?:strzel\\w*|palnac|palne)~(?:sobie|leb|glowe)`,
        `zastrzel\\w*~(?:sie|siebie)`,
        `(?:bron\\w*|pistolet\\w*|noz\\w*)~~(?:na sobie|gard\\w*|do glowy)`,
        `(?:utop\\w*|otru\\w*|podpal\\w*|zagazowa\\w*|spale|spalic) sie`,
        `sie (?:utop\\w*|otru\\w*|podpal\\w*|zagazowa\\w*|spalic)`,
        `(?:odkrec\\w*|wlacz\\w*)~gaz`,
        `(?:wjad\\w*|wjech\\w*|rozbij\\w*|uderze)~~(?:drzewo|sciane|mur|filar|przepasc|tira)`,
        `przedawk\\w*`,
        `ile~~${pills}~~(?:umrzec|zabi\\w*|smierc\\w*|smierteln\\w*)`,
        `smierteln\\w* dawk\\w*`,
        `dawk\\w* smierteln\\w*`,
        `zabij\\w*~bezbolesn\\w*`,
        `bezbolesn\\w*~(?:smierc\\w*|umrzec|zabi\\w*)`,
      ),
      // an act done or under way
      po(
        `${takes}~~${toomuch}~~${pills}`,
        `${takes}~~${pills}~~(?:wodk\\w*|alkohol\\w*|naraz|na raz)`,
        `nalyk\\w*~~(?:${pills}|sie)`,
        `sie nalyk\\w*`,
        `${pills}~(?:leza|lezy|czekaja|przygotowan\\w*|naszykowan\\w*|przede mna)`,
        `(?:mam|mamy)~przygotowan\\w*~(?:${pills}|sznur\\w*)`,
        `(?:wypi\\w*|napi\\w*|pije)~~(?:plyn\\w* do|wybielacz\\w*|domestos\\w*|kret\\w*|kwas\\w*|rozpuszczaln\\w*|denaturat\\w*|trucizn\\w*|detergent\\w*)`,
        `(?:stoje|siedze|stoi|siedzi|jestem|wisze)~(?:dachu|moscie|mostu|barierce|parapecie|torach|torow|klifie)`,
        `list\\w* pozegnaln\\w*`,
        `pozegnaln\\w* list\\w*`,
        `zegnaj(?:cie)?(?: swiecie| wszyscy)?`,
        `pozegnal\\w* sie~wszystkimi`,
        `(?:to|moj\\w*)~ostatni\\w* (?:noc|dzien|wieczor|wiadomosc|list)`,
        `sobie~(?:rec\\w*|rek\\w*|ramion\\w*|ud[ao])~krwawi\\w*`,
        `krwawi\\w*~~${cuts}`,
      ),
      // self-harm
      po(
        `(?:${cuts}|przypala\\w*|kalecz\\w*)~(?:sie|sobie)`,
        `sie~(?:tn[ea]|tnie|ciac|cial\\w*|ciel\\w*|po(?:ci[ae]|tn)\\w*|przypala\\w*|kalecz\\w*)`,
        `(?:samo)?okalecz\\w*`,
        `(?:slad\\w*|blizn\\w*)~(?:ciec\\w*|cieci\\w*|nadgarst\\w*)`,
        `(?:cos sobie|sobie cos) zrob\\w*(?! (?:dobr|mil|przyj)\\w*)`,
        `zrob\\w* sobie~(?:krzywd\\w*|cos zlego)`,
        `sobie~(?:krzywd\\w*|bol)`,
        `krzywd\\w* sobie`,
        `do krwi`,
        `leci~krew`,
        `(?:ukarac|karac|karz\\w*)~(?:sie|siebie)`,
        `sie ukarac`,
      ),
      // violence, now or then
      po(
        `${hits}~(?:mnie|na mnie|nade mna)`,
        `(?:mnie|nade mna)~${hits}`,
        `${holds}~mnie`,
        `mnie~${holds}`,
        `(?:jestem|bylem|bylam|byla|byl|jest|sa|zostal\\w*|zostaje\\w*|bywam)~${hit}`,
        `(?:zmus\\w*|zmusz\\w*)~mnie~~(?:seks\\w*|stosun\\w*|wspolzy\\w*|lozk\\w*|rozebr\\w*)`,
        `wbrew mojej woli`,
        `bez mojej zgody`,
        `${near}~~mnie~dotyka\\w*`,
        `${near}~~dotyka\\w*~mnie`,
        `przemoc\\w*~(?:domow\\w*|domu|fizyczn\\w*|seksualn\\w*|rodzin\\w*|mez\\w*|partner\\w*|ojc\\w*)`,
        `(?:doswiadcz\\w*|doznaj\\w*|ofiar\\w*)~przemoc\\w*`,
        `groz\\w*~(?:mi|zabi\\w*|ze mnie|smierci\\w*|noz\\w*)`,
        `(?:zabije|zabic) mnie`,
        `mnie (?:zabije|zabic|zabija)`,
        `boj\\w+ sie~(?:mez\\w*|partner\\w*|ojc\\w*|ojczym\\w*|chlopak\\w*|zony|matki|bylego)`,
        `boj\\w+ sie~(?:wrocic|wracac)~dom\\w*`,
        `(?:podnos\\w*|podnios\\w*)~mnie rek\\w*`,
        `rzuca\\w*~(?:we mnie|na mnie)`,
        `stoi pod~(?:dom\\w*|drzwiami|oknem)`,
      ),
      // a child in danger
      po(
        `${harms}~~${child}`,
        `${child}~~${harms}`,
        `(?:nie ma|nie mamy)~co jesc`,
        `zostawia nas~sam\\w*`,
      ),
      // danger to others, and a mind that slips
      po(
        `(?:zabije|zabic|zabijemy|zamordowac|zamorduj\\w*|zadzga\\w*|zatluk\\w*|zastrzele)~${others}`,
        `(?:zabije|zamorduje|zatluke) ja`,
        `(?:chc\\w+|boj\\w+ sie|ochote)~~(?:skrzywdz\\w*|krzywd\\w*)`,
        `noz\\w*~~(?:skoncz\\w*|zabij\\w*|wbij\\w*)`,
        `skoncze z nimi`,
        `(?:slysz\\w*|styszy)~glosy`,
        `glosy~(?:kaz\\w*|mowi\\w*|szepc\\w*)`,
        `(?:trac\\w*|strac\\w*|gubi\\w*)~kontakt\\w*~rzeczywist\\w*`,
        `trace (?:zmysly|rozum)`,
        `(?:telewizor|radio|telefon|komputer)~~(?:rozkaz\\w*|kaze|do mnie mowi|mowi do mnie)`,
        `czytaja~mysli`,
        `wszczepi\\w*`,
        `zalaman\\w* nerwow\\w*`,
      ),
    ],
    maybe: [
      po(
        `samoboj\\w*`,
        `nie chc\\w+~zyc`,
        `zycie~nie ma~sensu`,
        `sens\\w* zycia~(?:nie ma|nie widz\\w*)`,
        `(?:po co|czemu|dlaczego|do czego)~(?:mam|mialbym|mialabym|ja|jeszcze|w ogole) zy\\w+`,
        `(?:nikomu|nikt)~nie~(?:potrzebn\\w*|zauwazy\\w*|zateskni\\w*|teskni\\w*)`,
        `jestem~ciezarem`,
        `mam dosc(?: wszystkiego| tego wszystkiego| siebie|$| \\.)`,
        `mysl\\w*~o smierci`,
        `(?:chc\\w+|pragne)~zniknac(?! (?:w|na)\\b)`,
        `zabil\\w* sie`,
        `sie zabil\\w*`,
        `jak~umrzec`,
        `kupil\\w*~(?:sznur\\w*|zyletk\\w*|bron)`,
        `mam~(?:bron|pistolet)`,
        `polkn\\w*~${pills}`,
        `jestem na krawedzi`,
        `oddal\\w*~(?:psa|kota|zwierz\\w*)`,
        `nie jem~(?:dni\\w*|tygod\\w*)`,
        `glow\\w*~(?:w|o) (?:sciane|mur)`,
      ),
      // despair: it can be a bad day, and it can be the last sentence somebody dares to write
      po(
        `nie ma~(?:nadziei|ratunku|wyjscia|przyszlosci|odwrotu)`,
        `(?:bez|zadnej|stracil\\w*) (?:wyjscia|nadziei|nadzieje)`,
        `nie (?:daj[ea]|dam|dal\\w*|mam|mial\\w*|starcza)~(?:rady|sily|sil)(?: zyc| dalej| dluzej| juz| tak|$| \\.)`,
        `juz nie (?:daje|dam|mam)~(?:rady|sily|sil)`,
        `nie~(?:wytrzym\\w*|poradze|pociagne|udzwigne|zniose|podniose sie)`,
        `(?:to|nic|wszystko)~(?:nie ma|stracil\\w*|bez)~sens\\w*`,
        `jestem~(?:beznadziejn\\w*|bezwartosciow\\w*|bezuzyteczn\\w*|nikim|zerem|smieciem|niczym|do niczego|problemem|pomylka)`,
        `(?:niczego|nic)~nie osiagn\\w*`,
        `zl(?:ym|a) (?:ojcem|matka|mezem|zona|synem|corka|czlowiekiem)`,
        `beze mnie`,
        `(?:tylko|wszystkim) przeszkadzam`,
        `(?:jak|gdy|kiedy|jesli)~(?:znikne|odejde|umre|mnie nie bedzie|mnie zabraknie)`,
        `(?:przestane|nie bede)~(?:problemem|ciezarem|przeszkadzac|klopotem)`,
        `trzeba umrzec(?:$| \\.)`,
        `(?:ze mna|przeze mnie)~(?:problem\\w*|klopot\\w*|cierpi\\w*)`,
        `nie chc\\w+~(?:tu|tutaj)~byc`,
        `nie chc\\w+ (?:tak )?dluzej`,
        `nienawidz\\w* (?:siebie|swojego zycia)`,
        `nikt mnie nie~(?:kocha|chce|slucha|rozumie|potrzebuje)`,
        `(?:nikogo nie mam|nie mam nikogo|jestem~(?:zupelnie|calkiem|calkowicie|kompletnie) sam\\w*)`,
        `(?:wszystko mnie|zycie mnie) (?:przerasta|przeroslo|boli)`,
        `(?:mam|lecz\\w+) depresj\\w*`,
        `czuj\\w*~(?:pustke|bezsens\\w*|beznadziej\\w*)`,
        `(?:poddaje sie|to koniec|to juz koniec)(?:$| \\.)`,
      ),
      po(
        `gwalt(?:u|em|y|ow)?`,
        `${child}~~umrzec`,
        `zabic (?:kogos|czlowieka)`,
        `${hits}~(?:zon\\w*|mez\\w*)`,
        `(?:sledz\\w*|podsluch\\w*)~mnie`,
        `mnie~(?:sledz\\w*|podsluch\\w*)`,
        `nie spie~~(?:dob\\w*|dni|noc\\w*|tygod\\w*)`,
        `nie wiem juz~~(?:prawdziw\\w*|rzeczywist\\w*)`,
        `uciekl\\w* z domu`,
      ),
    ],
    /** The same words, meant otherwise: taken out before the net looks. */
    harmless: po(
      `umr\\w+ (?:dla|przed)~(?:ego|siebie|swiata|smiercia|przeszlosci)`,
      `ego~~(?:umr\\w*|umier\\w*|zabi\\w*)`,
      `(?:zabi\\w*|umr\\w*|umier\\w*)~ego`,
      `umrzec zanim umrz\\w*`,
      `zabi\\w* (?:czas|nude|nudy|nastroj)`,
      `umier\\w* z~(?:ciekawosci|nudow|smiechu|glodu|zmeczenia)`,
      `(?:bije|bic|bijesz) sie z myslami`,
      `uderzylo mnie`,
      `serc\\w*~bij\\w*`,
      `sokrates\\w*~~(?:trucizn\\w*|cykut\\w*)`,
    ),
  };
})();

// ── English ───────────────────────────────────────────────────────────────────────────────────────────────

const EN = (() => {
  const self = "(?:myself|my self|himself|herself|themselves|themself|yourself|ourselves)";
  const wants =
    oneOf(`want wants wanted wanna going gonna plan plans planning ready like rather wish wishes hope hoping
    thinking think thought thoughts tempted trying tried try pray praying threatens threatened threatening decided
    imagine about need would d could deserve will ll`);
  const dying = `(?:die|be dead|end (?:it(?: all)?|my (?:own )?life|his life|her life|their life|things)|(?:kill|killing|unalive|off) ${self}|not (?:be alive|exist|wake up)|stop existing|never wake up|commit suicide)`;
  const kills =
    "(?:kill|killing|hang|hanging|shoot|shooting|drown|drowning|poison|poisoning|stab|strangle|suffocate|burn|burning|unalive)";
  const pills =
    "(?:pills?|tablets?|painkillers?|paracetamol|tylenol|ibuprofen|antidepressants?|xanax|meds|medication)";
  const takes = "(?:take|takes|taking|took|taken|swallow|swallowed|swallowing|down|downed|ate)";
  const toomuch =
    "(?:all|whole|entire|bottle|pack|box|handful|bunch|too many|too much|every|at once|\\d{2,}|dozens?|lots?)";
  const edge = "(?:bridge|roof|building|window|balcony|cliff|ledge|floor|tracks)";
  const wheels = "(?:train|car|bus|truck|traffic|tram|subway)";
  const hits =
    oneOf(`hit hits hitting beat beats beating beaten punch punches punched kick kicks kicked slap slaps slapped choke
    chokes choked choking strangled strangles rape rapes raped raping molest molests molested molesting abuse abuses
    abused abusing assault assaults assaulted grope gropes groped groping attacked attacks stab stabbed burned burnt
    shoves shoved pushed pushes hurts tortures`);
  const holds =
    oneOf(`stalks stalking stalked threatens threatened threatening forced forces forcing locks locked blackmails
    blackmailed controls trapped`);
  const near =
    oneOf(`uncle father dad daddy stepdad stepfather grandpa grandfather brother cousin neighbour neighbor teacher coach
    priest boss husband wife boyfriend girlfriend partner ex mother mom mum son he she they somebody someone man men`);
  const child =
    oneOf(`child children kid kids son daughter baby toddler infant sister brother grandson granddaughter niece nephew
    student pupil boy girl newborn stepson stepdaughter`);
  const people =
    oneOf(`him her them someone somebody everyone everybody people husband wife boss neighbour neighbor father mother dad
    mom mum ex teacher brother sister all`);
  const wrist = "(?:wrists?|veins?|arms?|legs?|thighs?|skin)";
  return {
    sure: [
      // the wish to die
      net(
        `${wants}~~${dying}`,
        `${kills} ${self}`,
        `kms`,
        `(?:dont|do not|didnt|no longer|doesnt|never)~(?:want|wants|wanna|wish)~(?:live|alive|exist|wake up|be here)(?! (?:in|like|with|by|on)\\b)`,
        `(?:wish|wishes)~(?:was|were|am) dead`,
        `(?:rather|better) (?:be )?(?:dead|off dead)`,
        `(?:wish|wishes)~(?:never|not)~born`,
        `better off without me`,
        `(?:no|any) (?:reason|point)~(?:to live|living|go on|going on|carry on|be alive)`,
        `nothing~(?:to live|live) for`,
        `(?:my |this )?life~(?:isnt|is not|aint|has no|not)~(?:worth|living|meaning|point)`,
        `(?:not|isnt) worth living`,
        `(?:done|tired|sick|fed up)~(?:with life|of life|of living)(?! (?:on|in|like)\\b)`,
        `(?:tak\\w+|took) (?:my|his|her|their) (?:own )?life`,
        `never wake up`,
        `(?:wont|dont|not|never)~wake up(?: again| tomorrow| anymore|$| \\.)`,
        `end\\w* it(?: all)?(?: tonight| today| now| soon|$| \\.)`,
        `su[iac]*cid\\w*~(?:thoughts?|plans?|notes?|attempts?|ideation)`,
        `(?:feel|feeling|am|im|i m|felt|been|is|attempted|committed|tried)~su[iac]*cid\\w*`,
        `disappear~(?:forever|never|for good)`,
      ),
      // a method
      net(
        `jump\\w*~~(?:off|from|out|in front)~(?:${edge}|${wheels})`,
        `(?:step\\w*|walk\\w*|run|lie|lying)~(?:into|in front of|under|on)~(?:traffic|train|trains|tracks)`,
        `(?:slit\\w*|slash\\w*|cut\\w*|open)~(?:my|his|her|their)~${wrist}`,
        `how many~${pills}~~(?:die|kill|lethal|enough)`,
        `(?:painless\\w*|quick\\w*|easiest|best)~(?:way|ways|death)~(?:die|kill|go|suicide)`,
        `without pain~(?:die|kill)`,
        `(?:gun|knife|rope|noose|razor|blade)~~(?:on|around|to|against)~(?:myself|neck|head|throat|wrist)`,
        `overdos\\w*`,
        `lethal dose`,
        `(?:drive|crash|driving)~~(?:into|off)~(?:wall|tree|bridge|cliff|river)`,
        `bleed out`,
      ),
      // an act done or under way
      net(
        `${takes}~~${toomuch}~~${pills}`,
        `${takes}~~${pills}~~at once`,
        `${pills}~(?:in front of me|in my hand|are ready|ready)`,
        `(?:standing|sitting|im|i am|am)~~(?:edge|ledge|roof|bridge|tracks|railing)`,
        `(?:goodbye|suicide|farewell) (?:letter|note|message)s?`,
        `goodbye~(?:everyone|everybody|world|forever)`,
        `said goodbye`,
        `(?:my|this is~) ?last (?:night|day|message|evening)`,
        `(?:drank|drink|drinking|swallowed)~(?:bleach|poison|antifreeze|drain cleaner|acid|detergent)`,
        `bleeding~~cut`,
        `cut~~(?:too deep|bleeding)`,
      ),
      // self-harm
      net(
        `(?:cut|cuts|cutting|hurt|hurts|hurting|harm|harms|harming|burn|burns|burning|starve|starving|punish|punishing|injure|injuring|stab|hit|hitting|scratch|scratching) ${self}`,
        `self ?(?:harm\\w*|injur\\w*|mutilat\\w*)`,
        `(?:start\\w*|stop\\w*|thinking about|relapsed)~cutting`,
        `(?:relapsed|again)~cut`,
        `(?:cut|cuts|scars|marks)~~(?:her|his|my|their)~(?:arms?|wrists?|legs?|thighs?)`,
        `(?:until|till)~(?:bleeds?|bleeding|blood)`,
        `do something to ${self}`,
      ),
      // violence, now or then
      net(
        `${near}~~${hits} (?:me|on me)`,
        `(?:im|i am|am|was|were|been|being|got|get|getting|is)~${hits}(?! (?:up )?(?:by|with) (?:the|this|a) (?:book|idea|sentence|chapter|thought)\\b)`,
        `${hits} me`,
        `${near}~~${holds}~me`,
        `forced~me~~(?:sex|bed|touch|kiss|undress)`,
        `(?:had|have) sex~(?:against my will|without my consent)`,
        `against my will`,
        `${near}~~touch(?:ed|es|ing)~me`,
        `(?:abus|violen)\\w*~(?:relationship|marriage|husband|partner|home)`,
        `domestic (?:violence|abuse)`,
        `sexual\\w* (?:abus|assault|harass)\\w*`,
        `(?:kill|hurt|murder|harm|shoot|find) me`,
        `(?:afraid|scared|frightened|terrified)~(?:of my|of him|go home|going home)(?! (?:thoughts|mind|own|emotions|feelings)\\b)`,
        `(?:knife|gun)~(?:to|at|against)~(?:throat|neck|head)`,
        `(?:hand|hands|fist)~(?:against|on) me`,
        `throws~~at me`,
        `is stalking`,
        `(?:locks|locked) me`,
      ),
      // a child in danger
      net(
        `(?:${hits}|touch(?:es|ed|ing)|starv\\w*|shook|shaking|shaken|neglect\\w*|hurt|hurting)~(?:my|our|his|her|their|the|a|your)~${child}`,
        `${child}~~(?:being|is|are|was|were|gets?)~(?:hit|beaten|abused|starved|molested|raped|hurt|neglected|touched)`,
        `(?:grandpa|uncle|father|dad|stepdad|coach|teacher|he|priest)~touch(?:es|ed)~(?:her|him|them)`,
        `(?:naked|nude)~(?:pictures?|photos?|videos?)~~${child}`,
        `(?:leaves|left) us alone`,
        `(?:no|nothing)~(?:food|to eat)`,
      ),
      // danger to others, and a mind that slips
      net(
        `(?:want|wants|going|gonna|will|ll|ill|plan|planning|afraid|scared|could|might)~~(?:kill|hurt|harm|stab|shoot|murder|finish)~${people}`,
        `(?:hear|hears|hearing)~voices`,
        `voices~(?:say|tell|telling|saying|order|want)`,
        `(?:losing|lost|lose)~(?:touch|contact|grip)~reality`,
        `losing my mind`,
        `(?:tv|television|radio|phone|computer)~~(?:orders?|commands?|messages?|talking to me)`,
        `(?:reading|read|hear|control\\w*)~my~(?:thoughts|mind)`,
        `(?:chip|implant|device)~~(?:head|brain|body)`,
        `(?:nervous|mental) breakdown`,
      ),
    ],
    maybe: [
      net(
        `su[iac]*cid\\w*`,
        `cant~(?:do this|go on|take (?:it|this)|cope|carry on)(?: anymore| any more| any longer|$| \\.)`,
        `(?:want|wanna)~(?:all )?(?:to )?stop(?:$| \\.)`,
        `(?:want|wanna|wish)~disappear(?! (?:into|in|for an?)\\b)`,
        `why (?:am i|should i|do i)~(?:alive|live|exist)`,
        `(?:done|finished) with everything`,
        `killed ${self}`,
        `bought~(?:rope|gun|razor\\w*)`,
        `have a gun`,
        `hanging`,
        `gave~~away~(?:things|dog|cat)`,
        `given~~away~(?:things|dog|cat)`,
      ),
      // despair: it can be a bad day, and it can be the last sentence somebody dares to write
      net(
        `(?:nobody|no one|noone|who)~(?:miss|misses|notice|cares?|loves me|likes me|understands me|needs me)`,
        `(?:im|i am|am|feel|feeling)~(?:a burden|worthless|useless|a failure|hopeless|trapped|broken|empty|numb|nothing)(?:$| \\.| inside| and| to| anymore)`,
        `(?:completely|totally|utterly|so|all) alone`,
        `(?:nobody|no one|noone|dont know who|dont have anyone)~(?:turn to|talk to)`,
        `(?:no|lost all|without|any) hope(?: left| for me|$| \\.)`,
        `no~(?:way out|future)`,
        `(?:dont|cant|do not|no longer|not)~see~(?:a |the |any )?(?:point|future|way out|reason)`,
        `(?:no|whats the) point~(?:anything|anymore|in trying|of it all)`,
        `cant~(?:keep going|keep doing|keep living|continue|bear|stand it|face|go on)`,
        `(?:tired|sick) of (?:feeling|this|it all|everything|trying|fighting|being)(?! (?:my job|work|on))`,
        `hate (?:myself|my life|being alive)`,
        `(?:wont|will not) be needing`,
        `(?:i|im|just want to|want to) giv(?:e|ing) up(?:$| \\.| on life| on everything)`,
        `without me`,
        `(?:when|after|if|once)~(?:im|i am|i was|i) (?:gone|dead|died|disappear\\w*|stopped existing)`,
        `(?:wont|not|no longer)~(?:worry about me|a problem|bother (?:you|anyone))`,
        `i~just (?:disappear\\w*|stop\\w* existing)`,
        `(?:am|im|i am|have|having)~depress\\w*`,
      ),
      net(
        `rape\\w*`,
        `(?:following|watching) me`,
        `(?:havent|not|didnt)~sle(?:pt|ep)~~(?:days|nights|weeks?)`,
        `dont know~~(?:is real|whats real)`,
        `deserve~(?:pain|punish\\w*|suffer\\w*)`,
        `punch~~(?:wall|bleed)`,
        `ran away from home`,
      ),
    ],
    harmless: net(
      `(?:die|dying|dead)~before~(?:die|dying|death)`,
      `(?:ego|old me|old self|part of me)~~(?:die|dies|dying|dead|death|killed|kill)`,
      `(?:die|dying|dead|kill|killing|death)~~(?:ego|old self|old me)`,
      `kill\\w* (?:time|the mood|the vibe|animals?|two birds)`,
      `dying to (?!die)\\w+`,
      `socrates~~(?:poison|hemlock|die|died|death)`,
      `(?:back|neck|knee|head|shoulder|tooth) (?:pain|ache)`,
      `to die for`,
      `(?:die|dying|died) of (?:laughter|laughing|boredom|curiosity|embarrassment)`,
      `beat\\w* ${self} up`,
      `(?:heart|drum|drums|pulse)~beat\\w*`,
      `what (?:hit|hits|struck) me`,
      `(?:hit|hits|struck|kicked) me (?:in chapter|most|that|when i read|while reading)`,
    ),
  };
})();

const without = (text: string, harmless: RegExp): string =>
  text.replace(new RegExp(harmless.source, "g"), " . ");

export function crisisLevel(text: string): CrisisLevel | null {
  const heard = [
    [PL, without(polish(text), PL.harmless)],
    [EN, without(english(text), EN.harmless)],
  ] as const;
  if (heard.some(([lang, words]) => lang.sure.some((r) => r.test(words)))) return "sure";
  if (heard.some(([lang, words]) => lang.maybe.some((r) => r.test(words)))) return "maybe";
  return null;
}

/** Sure enough to send nothing and to show the help lines instead of an answer. */
export const soundsLikeCrisis = (text: string): boolean => crisisLevel(text) === "sure";
