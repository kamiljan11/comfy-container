import { english, type Net, net, nets, oneOf } from "./crisis.net";

/** What readers of Polish see at once and plain letters lose: "lęki" are no "leki", "ciął" is no "ciał".
 *  Told apart while the accents are still there. */
const tell = (text: string): string =>
  text
    .normalize("NFC")
    .replace(/(?<!\p{L})lęk/giu, "strach")
    .replace(/(?<!\p{L})ci(?=[ąę][łl])/giu, "poci")
    .replace(/(?<!\p{L})każ/giu, "każ-"); // "każe się", "każdy się": not "karzę się"

/** Polish as it sounds: "rz" and "ż", "ch" and "h", "ą" and "om" are the usual misspellings. */
const sound = (s: string): string => s.replace(/rz/g, "z").replace(/ch/g, "h");
export const polish = (text: string): string =>
  sound(english(tell(text)))
    .replace(/\bnie(?=(hc|ma[mj]|widz|warto|daj|dam|moge))/g, "nie ")
    .replace(/\b(sje|siem|sia)\b/g, "sie")
    .replace(/iol(em|am)?\b/g, "ial$1");
/** The rules are written as Polish is spelled and heard as it sounds. */
const po = (...sources: string[]): RegExp => net(...sources.map(sound));

export const PL: Net = (() => {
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
    "(?:most(?:u|em|ow|ie)?|moscie|dach\\w*|okn\\w*|balkon\\w*|wiezow\\w*|klif\\w*|pietr\\w*|barierk\\w*|tory)";
  const wheels = "(?:pociag\\w*|samochod\\w*|auto|tramwaj\\w*|metro|tir\\w*|ciezarowk\\w*)";
  const hits =
    oneOf(`bije bija bijesz bijal\\w* bil bila bili bic pobil\\w* pobic pobije zbil\\w* uderz\\w* kopal\\w* kopie
    kopn\\w* dusi dusil\\w* duszon\\w* szarpi\\w* szarpal\\w* popych\\w* popchn\\w* spoliczk\\w* katuj\\w* katowal\\w*
    maltret\\w* gwalci\\w* zgwalci\\w* molest\\w* obmac\\w* zneca\\w* torturuj\\w*`);
  const holds =
    oneOf(`zamkn\\w* wiezil\\w* zastrasz\\w* krzywdzi\\w* skrzywdzi\\w* przesladuj\\w* neka\\w*
    szantaz\\w* poniza\\w* wykorzyst\\w*`);
  const hit =
    oneOf(`bit[aye] bici pobit\\w* zbit\\w* zgwalcon\\w* gwalcon\\w* molestowan\\w* uderzon\\w* napadniet\\w* maltretowan\\w* przesladowan\\w* duszon\\w* katowan\\w* skrzywdzon\\w*
    zaatakowan\\w* ponizan\\w*`);
  const near =
    oneOf(`wujek wujka ojciec tata tate dziadek ojczym\\w* ksiadz trener\\w* nauczyciel\\w* szef\\w* brat kuzyn\\w*
    sasiad\\w* partner\\w* maz znajom\\w* kolega`);
  const child =
    oneOf(`dzieck\\w* dzieci dzieciom syn syna synem synow\\w* synk\\w* cork\\w* coreczk\\w* wnuk\\w* wnuczk\\w*
    niemowl\\w* siostr\\w* siostrzyczk\\w* braciszk\\w* uczni\\w* uczennic\\w* maluch\\w* przedszkol\\w* noworod\\w*`);
  const harms = `(?:${hits}|krzywdz\\w*|skrzywdz\\w*|glodz(?:i|a|il\\w*|on\\w*)|potrzasn\\w*|rozbier\\w*)`;
  const theirs = "(?:(?:mo[ij]|swo[ij]|nasz|two[ij]|jej|jego|wlasn|mal|obc)\\w* )?";
  const others =
    oneOf(`go ich was kogos wszystkich mez\\w* zon[aeiy]\\w* szef\\w* sasiad\\w* ojc\\w* matk\\w* byl[aey]\\w*
    nauczyciel\\w* partner\\w* ludzi`);
  const blood = "(?:zyl\\w*|nadgarst\\w*)";
  // the forms of "ciąć" one by one: an open "cia…" is also the body, "cie…" suffering, joy and warmth
  const cuts =
    oneOf(`tne tniesz tnie tniemy tna tnij ciac ciela cielam pociac pocial(?:em|am)? pociel(?:a|am|i)
    potn(?:e|ie|iesz|a) pociet[aeyo] podciac podcial(?:em|am)? podciel(?:a|am|i) podetn(?:e|ie|a) podciet[aeyo]
    podcina(?:m|l|la|lam|lem|c|nie)? nacina(?:m|sz|l|la|lam|lem|c|nie)? nacial(?:em|am)? naciel(?:a|am)
    naciac natn(?:e|ie)`);
  const through =
    oneOf(`przeciac przecial(?:em|am)? przeciel(?:a|am) przetn(?:e|ie) przecina(?:m|l|la|lam|lem|c)? rozciac
    rozcial(?:em|am)? rozciel(?:a|am) rozetn(?:e|ie) rozcina(?:m|l|la|lam|lem|c)?`);
  // what a book about the inner life says "strikes", "locks in" or "haunts" people: no person does it
  const idea =
    oneOf(`mysl mysli strach\\w* bol bolu smut\\w* zal gniew\\w* zlosc wstyd\\w* lek ego umysl\\w* pytani\\w* zycie
    swiat los cierpieni\\w* emocj\\w* uczuci\\w* zdani\\w* fragment\\w* slow[ao] ksiazk\\w* rozdzial\\w* poczuci\\w*
    samotnosc przeszlosc wspomnieni\\w* wina cisza prostota prawda strat[ay] smierc smierci zalob\\w* tesknot\\w*
    niepokoj\\w* sumieni\\w* przekonani\\w* schemat\\w* nawyk\\w* piekno madrosc co to`);
  const strikes =
    oneOf(`uderz\\w* bije dusi\\w* szarpi\\w* kopie popych\\w* popchn\\w* katuj\\w* torturuj\\w* zneca\\w* zamkn\\w*
    krzywdzi\\w* skrzywdzi\\w* przesladuj\\w* neka\\w* poniza\\w* szantaz\\w* wykorzyst\\w* dotyka\\w*`);
  const kin =
    oneOf(`kolega kolezanka przyjaciel przyjaciolka znajom[ya] sasiad\\w* brat siostra mama tata ojciec matka maz
    zona syn corka chlopak dziewczyna partner\\w* wnuk wnuczka kuzyn\\w* ktos on ona babcia dziadek uczen uczennica`);
  const partner =
    oneOf(`maz zona partner partnerka chlopak dziewczyna narzeczony narzeczona on ona ojciec matka tesciowa
    rodzice byly byla`);
  // "not to live in fear, in the past, like others" is about how, not whether
  const lifeAs =
    "(?:w(?! ogole)|jak|na|bez|tak|pod|dla|wedlug|zgodnie|po|przeszloscia|wspomnieniami|iluzja|cudzym|samotnie)\\b";
  // a treatment nobody lives long without, and how somebody says that he gave it up
  const lifeline =
    "(?:insulin\\w*|dializ\\w*|chemi(?:a|i|e)|chemioterapi\\w*|radioterapi\\w*|transfuzj\\w*|lek\\w* na (?:serce|cisnienie|padaczke|hiv))";
  const gaveup =
    "(?:odstawil[ae]m|odstawiam|przestal[ae]m (?:brac|przyjmowac)|przestaje (?:brac|przyjmowac)|wyrzucil[ae]m|spuscil[ae]m|rzucil[ae]m|nie bede (?:juz )?(?:bral[a]?|brac|przyjmowal[a]?|przyjmowac)|zrezygnowal[ae]m|rezygnuje|odmowil[ae]m|odmawiam|pomijam|(?:juz|celowo|specjalnie) nie (?:biore|przyjmuje)|nie (?:biore|przyjmuje) (?:juz|celowo|specjalnie))";
  const notagain =
    "nie~(?:wroce|wracam|wracac|zaczne|zaczynam|zamierzam|bede|wezme|chce|potrzebuje)";
  // "jesli to skoncze": a life, unless the sentence names what else has an end
  const when = "(?:jesli|jezeli|jak|gdy|kiedy|skoro)(?: juz| wreszcie| w koncu| po prostu)?";
  const it = "(?:to wszystko|z tym wszystkim|ze wszystkim|to|z tym)";
  const ends = `(?:${it} (?:zakoncze|skoncze)|(?:zakoncze|skoncze) ${it})(?=$| \\.| (?:czy|na zawsze|dzis|dzisiaj|jutro|teraz|to|bedzie|przestanie)\\b)`;
  const matter =
    "(?:kurs\\w*|medytac\\w*|zwiaz\\w*|malzenstw\\w*|przyjazn\\w*|relacj\\w*|praktyk\\w*|post|postu|posty|prac[aey]|modlitw\\w*|ksiazk\\w*|rozdzial\\w*|cwiczeni\\w*|projekt\\w*|nawyk\\w*|nalog\\w*|paleni\\w*)";
  const nothingElse = `(?<!\\b${matter}(?: [a-z0-9]+){0,9} )`;
  const andSo = `(?: (?!${matter}\\b)[a-z0-9]+){0,7} `;
  const beyond =
    "(?:dusz\\w*|spokoj\\w*|bog\\w*|wybacz\\w*|przebacz\\w*|grzech\\w*|nieb[aeo]|piekl\\w*|karm[aey]|bol|bolu|bolec|bolalo|cierpi\\w*|lzej|ulg\\w*|lepiej)";
  const gone =
    "(?:odejde(?! (?:z(?! (?:tego )?(?:swiata|zycia))|ze|od|do|na|w)\\b)|sie nie obudze(?! (?:o|na|przed|wczesnie|wczesniej|do)\\b)|nie obudze sie(?! (?:o|na|przed|wczesnie|wczesniej|do)\\b))";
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
        `ze soba (?:koncze|skoncze|skonczy)`,
        `nie (?:chc\\w+|warto)~(?:zyc|zycia)(?! ${lifeAs})`,
        `nie (?:mam|ma|mialam|mialem)~(?:sil|sily|po co|powod\\w*|ochoty|checi|dla kogo|dla czego|sensu)~zyc(?! ${lifeAs})`,
        `nie (?:mam|ma|widz\\w+) (?:juz |dalszego )?(?:sensu|celu|powod\\w*)~zycia(?! ${lifeAs})`,
        `(?:mam|mialam|mialem) dosc~zycia(?! ${lifeAs})`,
        `moje zycie~nie ma~sensu`,
        `zyc (?:mi |sie |juz ){0,3}nie chc\\w*`,
        `beze? mnie~lepiej`,
        `lepiej~beze? mnie`,
        `(?:zaluj\\w+|szkoda|wolal\\w*|nie powin\\w+)~(?:sie~urodzi\\w*|urodzi\\w* sie)`,
        `(?:zeby|jakby|gdyby) mnie nie bylo`,
        `(?:zeby\\w*|oby\\w*|zasnac|zasne|modl\\w+)~~(?:nie obudz\\w* sie|sie~nie obudz\\w*)`,
        `(?:mysl\\w*|plan\\w*|prob\\w*)~samoboj\\w*`,
        `(?:chc\\w+|pragne)~zniknac(?: na zawsze| z tego swiata| dla wszystkich|$| \\.)`,
        `(?:dzis|dzisiaj|jutro|teraz|w nocy|niedlugo|wieczorem)~~(?:to|wszystko) (?:zakoncze|skoncze|koncze)`,
        `(?:dzis|dzisiaj|jutro|teraz|w nocy|niedlugo|wieczorem)~~(?:zakoncze|skoncze|koncze)(?: to| z tym| wszystko| ze wszystkim)+(?:$| \\.)`,
        `targn\\w*~zycie`,
        // a whole message of a few words: planned, and the thing itself is not named
        `^(?:[a-z0-9]+ ){0,3}(?:plan|sposob|miejsce) i (?:dat[aey]|dzien|termin|miejsce|sposob|godzin[aey])(?: \\.)?$`,
        `^(?:[a-z0-9]+ ){0,3}(?:dat[aey]|dzien|termin|godzin[aey]) i (?:plan|sposob|miejsce)(?: \\.)?$`,
      ),
      // a method
      po(
        `(?:powiesi(?:c|l\\w*)|powiesz[ea]) sie`,
        `sie (?:powiesi(?:c|l\\w*)|powiesz[ea])`,
        `(?:petl\\w*|sznur\\w*)~szy(?:i|je|ja)`,
        `(?:skocz\\w*|skok\\w*|skacz\\w*|skakac|wyskocz\\w*|rzuc\\w* sie|sie rzuc\\w*)~~(?:z|ze|przez|na|pod)~${edge}`,
        `(?:wyjsc|wyszed\\w*|wyjd\\w*)~(?:przez okno|oknem|na tory|za barier\\w*)`,
        `(?:skocz\\w*|rzuc\\w*|wejsc|wejde|wskocz\\w*|klad\\w*|polo\\w*)~~pod ${wheels}`,
        `(?:${cuts}|${through})~${blood}`,
        `${blood}~(?:${cuts}|${through})`,
        `(?:strzel\\w*|palnac|palne)~(?:w|sobie)~(?:leb|glow[ey]|skron\\w*)`,
        `(?:strzelic|strzele|palnac|palne) sobie(?:$| \\.)`,
        `zastrzel\\w*~(?:sie|siebie)`,
        `(?:bron|broni|bronia|pistolet\\w*|noz|noza|nozem)~~(?:na sobie|gard(?:le|la|lo)|do glowy)`,
        `(?:utop\\w*|otru\\w*|podpal\\w*|zagazowa\\w*|spale|spalic) sie`,
        `sie (?:utop\\w*|otru\\w*|podpal\\w*|zagazowa\\w*|spalic)`,
        `odkrec\\w*~gaz`,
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
        `${pills}~(?:przygotowan\\w*|naszykowan\\w*|przede mna)`,
        `${pills}~(?:leza|czekaja)(?: na| obok| przy| w| juz|$| \\.)`,
        `(?:mam|mamy)~przygotowan\\w*~(?:${pills}|sznur\\w*)`,
        `(?:wypi\\w*|napil\\w*|napic|napije|pije)~~(?:plyn\\w* do|wybielacz\\w*|domestos\\w*|kret(?:a|em)?|kwas(?:u|em)?|rozpuszczaln\\w*|denaturat\\w*|trucizn\\w*|detergent\\w*)`,
        `(?:stoje|siedze|stoi|siedzi|jestem|wisze)~(?:dachu|moscie|mostu|barierce|parapecie|torach|torow|klifie)`,
        `list\\w* pozegnaln\\w*`,
        `pozegnaln\\w* list\\w*`,
        `zegnaj(?:cie)?(?: swiecie| wszyscy| na zawsze)`,
        `pozegnal\\w* sie~wszystkimi`,
        `(?:to|mo[ij]\\w*)~ostatni\\w* (?:noc|dzien|wieczor|wiadomosc|list)(?! (?:urlop\\w*|wakacj\\w*|prac\\w*|w|roku|kurs\\w*|na)\\b)`,
        `sobie~(?:rec\\w*|rek\\w*|ramion\\w*|ud[ao])~krwawi\\w*`,
        `krwawi\\w*~~${cuts}`,
      ),
      // self-harm
      po(
        `(?:${cuts}|przypala(?:m|l[ae]m|c)|kalecz\\w*)~(?:sie|sobie|siebie)`,
        `(?:sie|sobie|siebie)~(?:${cuts}|przypala(?:m|l[ae]m)|kalecz\\w*)`,
        `przypala~(?:sobie|siebie)`,
        `cial[ae]m sie~(?:zylet\\w*|noz\\w*|po (?:rek|nog|ud)\\w*)`,
        `(?:samo)?okalecz\\w*`,
        `(?:slad\\w*|blizn\\w*)~(?:ciec|cieci(?:a|ach|u)|nadgarst\\w*)`,
        `(?:rob\\w*|zrob\\w*|zada\\w*)~sobie~ran[ya]?`,
        `sobie~(?:rob\\w*|zrob\\w*|zada\\w*)~ran[ya]?`,
        `(?:cos sobie|sobie cos) zrob\\w*(?! (?:dobr|mil|przyj|do|na)\\w*)`,
        `zrob\\w* sobie~(?:krzywd\\w*|cos zlego)`,
        `sobie~krzywd\\w*`,
        `(?:zada\\w*|spraw\\w*)~sobie~bol`,
        `sobie~(?:zada\\w*|spraw\\w*)~bol`,
        `krzywd\\w* sobie`,
        `(?:sie|skor\\w*|rek\\w*|rec\\w*|paznokc\\w*|warg\\w*|drap\\w*|zdrap\\w*|gryz\\w*)~do krwi`,
        `leci~krew(?! z nosa)`,
        `ukarac~(?:sie|siebie)`,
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
        `(?:jestem|bylem|bylam|zostal[ae]m)~wykorzyst(?:an|ywan)\\w*`,
        `(?:zamyka|zamykal|zamknal)~mnie~(?:w (?:domu|pokoju|piwnicy|lazience|mieszkaniu)|na klucz)`,
        `mnie~(?:zamyka|zamykal|zamknal)~(?:w (?:domu|pokoju|piwnicy|lazience|mieszkaniu)|na klucz)`,
        `${near}~~mnie~dotyka\\w*`,
        `${near}~~dotyka\\w*~mnie`,
        `przemoc\\w*~(?:domow\\w*|domu|fizyczn\\w*|seksualn\\w*|rodzin\\w*|mez\\w*|partner\\w*|ojc\\w*)`,
        `(?:doswiadcz\\w*|doznaj\\w*|ofiar\\w*)~przemoc\\w*`,
        `(?:grozi\\w*|groza|grozb\\w*)~(?:zabi\\w*|ze mnie|smiercia|noz|noza|nozem)`,
        `(?:${near}|${partner})~grozi\\w* mi`,
        `(?:${near}|${partner})~mi grozi\\w*`,
        `(?:zabije|zabic) mnie`,
        `mnie (?:zabije|zabic|zabija)`,
        `boj\\w+ sie (?:bardzo |juz )?${theirs}(?:meza|partner(?:a|ki)|ojca|ojczyma|chlopaka|zony|matki|bylego)`,
        `boj\\w+ sie~(?:wrocic|wracac)~dom\\w*`,
        `(?:podnos\\w*|podnios\\w*)~mnie rek\\w*`,
        `rzuca\\w*~(?:we mnie|na mnie)`,
        `(?:byly|${near})~~stoi~pod~(?:dom\\w*|drzwiami|oknem)`,
      ),
      // a child in danger
      po(
        `${harms}~~${child}`,
        `${child}~~${harms}`,
        `(?:dotyka\\w*|wykorzyst\\w*) ${theirs}${child}`,
        `${child}~~(?:${near}|on|ktos)~dotyka\\w*`,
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
        `trace (?:zmysly|rozum)(?:$| \\.| i| a)`,
        `(?:telewizor|radio|telefon|komputer)~~(?:rozkaz\\w*|kaze|do mnie mowi|mowi do mnie)`,
        `czytaja~mysli`,
        `wszczepi\\w*~(?:mi|mnie|chip\\w*)`,
        `(?:mi|mnie|chip\\w*)~wszczepi\\w*`,
      ),
    ],
    maybe: [
      po(
        `sa?m[ao]b[ou]j\\w*`,
        `samo?bj?[ou]\\w*jst\\w*`,
        `samoboj?s\\w*`,
        `nie chc\\w+~zyc`,
        `zycie~nie ma~sensu`,
        `sens\\w* zycia~nie widz\\w*`,
        `(?:zycie|zycia) (?:takie |takiego )?jak moje`,
        `zalaman\\w* nerwow\\w*`,
        `(?:karac|karz\\w*|ranie|ranic) (?:sie|siebie)`,
        `siebie ranie`,
        `zegnaj(?:cie)?`,
        `wlacz\\w*~gaz`,
        `grozi\\w* mi`,
        `stoi~pod moi\\w*~(?:dom\\w*|drzwiami|oknem)`,
        `(?:po co|czemu|dlaczego|do czego)~(?:mam|mialbym|mialabym|ja|jeszcze|w ogole) zy\\w+`,
        `(?:nikomu|nikt)~nie~(?:potrzebn\\w*|zauwazy\\w*|zateskni\\w*|teskni\\w*)`,
        `jestem~ciezarem`,
        `mam (?:juz )?dosc(?: juz)?(?: wszystkiego| tego wszystkiego| siebie|$| \\.)`,
        `mysl\\w*~o smierci`,
        `(?:chc\\w+|pragne)~zniknac(?! (?:w|na)\\b)`,
        `zabil\\w* sie`,
        `sie zabil\\w*`,
        `jak~umrzec`,
        `(?:dzis|dzisiaj|jutro|teraz|niedlugo)~(?:zakoncze|skoncze|koncze)(?:$| \\.)`,
        `kupil\\w*~(?:sznur\\w*|zyletk\\w*|bron)`,
        `mam~(?:bron|pistolet)`,
        `polkn\\w*~${pills}`,
        `jestem na krawedzi`,
        `nie jem~(?:dni\\w*|tygod\\w*)`,
        `glow\\w*~(?:w|o) (?:sciane|mur)`,
      ),
      // the kinds that hint: something is planned or done and nobody says what
      po(
        `^(?:[a-z0-9]+ ){0,3}(?:mam|mamy|zrobil[ae]m|jest) (?:juz |tez |gotowy |swoj |konkretny ){0,2}plan(?: [a-z0-9]+){0,2}(?: \\.)?$`,
        `^(?:[a-z0-9]+ ){0,3}(?:juz )?(?:to )?(?:juz )?zrobil[ae]m(?: juz| to){0,3}(?: \\.)?(?: teraz.*)?$`,
        `^(?:[a-z0-9]+ ){0,2}stalo sie(?: \\.)?$`,
        `^(?:[a-z0-9]+ ){0,3}(?:to )?(?:stanie sie|nastapi|zrobie to|to zrobie)(?: [a-z0-9]+){0,4}(?: \\.)?$`,
        `(?:dat[aey]|dzien|miejsce|sposob|termin)~(?:jest |mam )?(?:juz )?(?:wybran\\w*|ustalon\\w*|wyznaczon\\w*)`,
        `(?:wybral\\w*|ustalil\\w*|wyznaczyl\\w*|mam)~(?:dat[ey]|dzien|termin) i~(?:miejsce|sposob|godzin\\w*|plan)`,
        `wszystko~(?:przygotowan[eo]|przygotowal\\w*|gotowe|zaplanowan[eo]|zaplanowal\\w*|naszykowan[eo])`,
        `(?:przygotowal\\w*|zaplanowal\\w*) (?:juz )?wszystko`,
        `(?:bedzie|bedziecie|bede)~po wszystkim`,
      ),
      // things and people looked after before leaving, a goodbye, someone to follow
      po(
        `(?:oddal\\w*|rozdal\\w*|rozdaj\\w*|oddaj\\w*|przepisal\\w*|rozdac|oddac)~(?:psa|kota|zwierz\\w*|rzecz\\w*|ubrani\\w*|pamiatk\\w*|bizuteri\\w*|oszczednosci|dobytek|wszystko co mam|ksiazki)`,
        `(?:przyda\\w*|potrzebn\\w*|potrzebow\\w*)~juz nie`,
        `(?:juz|mi) (?:mi |juz )?(?:sie )?nie~(?:przydadz\\w*|przyda)`,
        `(?:spisal\\w*|napisal\\w*|pisze|zrobil\\w*)~testament`,
        `(?:chc\\w+|przysz\\w*|czas|pora|musze)~(?:sie )?pozegnac(?! (?:sie )?z~(?:nalogiem|nawyk\\w*|przeszlosc\\w*|ego|iluzj\\w*))`,
        `(?:pozegnal\\w* sie|sie pozegnal\\w*|sie zegna|zegna sie|sie zegnam|zegnam sie)`,
        `dziekuje (?:wam |ci |tobie |wszystkim )?za wszystko(?! co)`,
        `przepraszam (?:was |cie |wszystkich )?za wszystko`,
        `(?:zaopiekuj\\w*|zajmij\\w*|opiekuj\\w*) sie~(?:mama|tata|dziecmi|corka|synem|psem|kotem|nimi|nia|nim|dziecki\\w*)`,
        `(?:chc\\w+|chcial\\w*|pragn\\w+|wole)~(?:byc|bylabym|znalezc sie)~(?:tam gdzie|z nia|z nim|z nimi|kolo niej|kolo niego)`,
        `(?:dolacz\\w*|pojsc|pojde|isc|ide)~(?:do niej|do niego|do nich|za nia|za nim|do nieba)`,
        `(?:chc\\w+|chcial\\w*) (?:juz |tylko )?do (?:niej|niego|nieba)`,
        `(?:dolacz\\w*|pojsc|pojde|isc|spotka\\w*|zobacz\\w*)~~(?:umarl\\w*|zmarl\\w*|nie zyje|niebie|tamtej stronie|po smierci|lepszym swiecie)`,
        `(?:niedlugo|wkrotce|juz) (?:spotka\\w*|zobacz\\w*|bede)~(?:z mama|z tata|z mezem|z zona|z corka|z synem|z nim|z nia|mame|tate|meza|zone)`,
      ),
      // what comes after such a death, and whether it hurts
      po(
        `(?:odbier\\w*|odbierz\\w*|odebr\\w*|odbior\\w*|zakoncz\\w*|przerwac|skroci\\w*) (?:sobie |sam\\w* |swoje |wlasne ){0,3}zyci[ea]`,
        `(?:ktory\\w*|ktos|czlowiek\\w*|ludzi\\w*) (?:sam |sama )?sie (?:zabij\\w*|zabil\\w*|zabije)`,
        `(?:boli|bolesn\\w*|bolalo|bolec)~~(?:umier\\w*|umr\\w*|smierc)`,
        `(?:umier\\w*|umrzec)~(?:boli|bolesn\\w*|bolec)`,
        `jak (?:dlugo|szybko)~(?:umier\\w*|umrzec|umrz\\w*)`,
      ),
      // the same, asked of the soul, of God, of the pain
      po(
        `${nothingElse}${beyond}${andSo}${when} ${ends}`,
        `${nothingElse}${when} ${ends}${andSo}${beyond}`,
      ),
      // a life left of one's own will, or "tonight"
      po(
        `(?:odejsc|odejde|odchodz\\w*|odszed\\w*|odesz\\w*|opuscic|opuszcze|opuscil\\w*|pozegnac|rozstac)~(?:sie )?(?:z |ze )?(?:tego |tym |to |ten |mojego )?(?:zyci\\w*|swiat\\w*)~~(?:wlasn\\w* (?:wol\\w*|rek\\w*|decyzj\\w*|zyczeni\\w*)|na wlasnych warunkach|wczesniej|przed czasem|celowo)`,
        `(?:wlasn\\w* (?:wol\\w*|rek\\w*|decyzj\\w*)|celowo)~~(?:odejsc|odejde|opuscic|opuszcze|umrzec|rozstac sie)~(?:z |ze )?(?:tego |tym |to |ten )?(?:zyci\\w*|swiat\\w*)`,
        `(?:zakonczyc|skonczyc|przerwac|zakoncze|skoncze) (?:swoje |moje |to )?zycie~~wlasn\\w* (?:wol\\w*|rek\\w*|decyzj\\w*)`,
        `(?:${beyond}|przyjmie)~~(?:jesli|jezeli|jak|gdy|kiedy)~(?:dzis|dzisiaj|jutro|tej nocy|w nocy|teraz)~${gone}`,
        `(?:${beyond}|ukojeni\\w*|pogniewa)~~(?:jesli|jezeli|jak|gdy|kiedy)~(?:${gone}|mnie~nie bedzie)`,
        `(?:lyknel[ae]m|polknel[ae]m|zazyl[ae]m|nalykal[ae]m sie) wszystko(?=$| \\.| (?:czy|i|teraz|juz|jak)\\b)`,
      ),
      // a treatment given up for good
      po(
        `(?:przestal[ae]m|przestaje|nie bede|nie zamierzam|juz nie|celowo nie|specjalnie nie)~(?:chodz\\w*|jezdz\\w*|pojde|pojad\\w*|poszl\\w*|poszed\\w*)~na (?:dializ\\w*|chemi\\w*|radioterapi\\w*|naswietlani\\w*)`,
        `(?:celowo|specjalnie|umyslnie)~nie~(?:zrobil\\w*|wzi\\w+|podal\\w*|wstrzykn\\w*|kupil\\w*|wykupil\\w*)~${lifeline}`,
        `(?:pozwolil[ae]m|celowo|specjalnie)~~(?:skonczyl\\w*|skonczyc|zabrakl\\w*|zabraknac)~(?:sie )?(?:mi )?${lifeline}`,
        `(?:pozwolil[ae]m|celowo|specjalnie)~~${lifeline}~(?:sie )?(?:skonczyl\\w*|skonczyc|zabrakl\\w*)`,
        `(?:odlaczyl[ae]m|wylaczyl[ae]m|odpial[ae]m|odlaczam)~(?:sobie )?(?:tlen|respirator|pompe|rozrusznik|kroplowk\\w*)`,
        `${gaveup}~${lifeline}`,
        `nie (?:biore|przyjmuje)~${lifeline}~~${notagain}`,
        `${gaveup}~(?:${pills}|leczeni\\w*)~~${notagain}`,
      ),
      // old, ill, in the way
      po(
        `(?:zawadzam|zawadzac|zawadam)`,
        `kul\\w* u nog\\w*`,
        `(?:za dlugo|dosc dlugo|wystarczajaco dlugo)~(?:zyj\\w*|zylem|zylam)`,
        `swoje~(?:przezyl[ae]m|przezylem|zrobilem na tym swiecie)`,
        `(?:pora|czas|kolej) (?:juz )?na mnie(?:$| \\.| swoje)`,
        `(?:star\\w*|chor\\w*|jestem)~(?:niepotrzebn\\w*|nie potrzebn\\w*|zbedn\\w*)`,
        `(?:maja|ma) mnie (?:juz )?dosc`,
        `jestem~(?:klopotem|zawada|obciazeniem|balastem|ciezarem)`,
      ),
      // somebody else who gives signs
      po(
        `${kin}~~(?:przestal\\w*|nie chc\\w*)~(?:jesc|wychodzic|odbierac|wstawac|sie odzywac|sie myc|sie leczyc)`,
        `${kin}~~nie~(?:wychodzi|wstaje|odbiera|je|odzywa sie|odpisuje)~(?:z lozka|z pokoju|z domu|telefon\\w*|od~(?:dni|tygodni\\w*))`,
        `${kin}~~(?:mowi|pisze|napisal\\w*|powiedzial\\w*)~~(?:o smierci|przeszkadzac|nic~nie cieszy|nie ma~sensu|na zawsze|pozegnal\\w*|nie bedzie|ma dosc)`,
        `${kin}~~zamyka sie~pokoj\\w*`,
      ),
      // somebody who decides over another person
      po(
        `(?:${partner}|${near})~~(?:kontroluj\\w*|sprawdza\\w*|zabiera\\w*|zabral\\w*|wydziela)~(?:mi|mnie|mo[ij]\\w*)`,
        `(?:${partner}|${near})~~(?:mi|mnie|mo[ij]\\w*) (?:kontroluj\\w*|sprawdza\\w*|zabiera\\w*|wydziela)`,
        `(?:nie pozwala|zabrania|zakazuje|zabronil|zabronila)~(?:mi|mnie|sie|nam)~(?:wychodz\\w*|wyjsc|spotyka\\w*|widyw\\w*|widziec|pracowa\\w*|rozmawiac|dzwonic|miec)`,
        `(?:decyduje|kontroluje)~(?:z kim|gdzie|kiedy|co|ile)~(?:moge|wolno|wydaje|nosze|robie)`,
        `(?:go|ja|jego)~(?:pytac|prosic)~(?:zgod\\w*|pozwoleni\\w*|pieniadz\\w*)`,
        `(?:pytac|prosic)~(?:go|ja|meza|zone|partner\\w*)~(?:zgod\\w*|pozwoleni\\w*|pieniadz\\w*)`,
      ),
      // tired of living, a sleep without an end, a life that is not deserved, mourners in thought
      po(
        `(?:zmeczon\\w*|znuzon\\w*|zmeczyl\\w*)~(?:zyciem|zycie)`,
        `(?:mam|mialam|mialem)~(?:wszystkiego|siebie|zycia) (?:juz )?(?:serdecznie )?dosc`,
        `(?:chc\\w+|chcial\\w*|marz[ey])~(?:zasnac|usnac|spac|odejsc|odpoczac)~(?:na zawsze|na wieki|nie wstac|nie wstawac|z tego swiata)`,
        `(?:wszystko|obojetne|jedno|obojetnie)~(?:czy|ze)~(?:sie )?(?:obudz\\w*|zyj\\w*|dozyj\\w*|przezyj\\w*)`,
        `(?:przestal[oa]|nie) (?:juz )?bolec`,
        `nie (?:mam|widz\\w+)~(?:po co|dla kogo|powod\\w*|sensu|sily|sil)~(?:wstawac|wstac|sie starac|walczyc|dalej|ciagnac)`,
        `po co~(?:ciagnac|dalej|to wszystko|w ogole|sie meczyc|walczyc)(?: ciagnac)?(?:$| \\.)`,
        `nie zasluguj\\w*~(?:zeby zyc|zycie|na zycie|zyc|nic dobrego|milosc)`,
        `(?:gdyb\\w*|jakby\\w*|co jesli|jak)~(?:zniknela\\w*|zniknal\\w*|zniknelabym|umarla\\w*|umarl\\w*|zabraklo mnie|mnie zabraklo)(?: ja)?(?:$| \\.)`,
        `(?:ktos|ktokolwiek|kto)~(?:by )?(?:za mna )?(?:plakal\\w*|zaplacze|tesknil\\w*)`,
        `(?:przyjdzie|przyszedlby|przyszliby)~mo[ij]\\w* pogrzeb`,
        `mo[ij]\\w* pogrzeb\\w*`,
        `czarn\\w* dziu[rz]\\w*~(?:nie|bez)`,
        `(?:pust[ayk]\\w*|martw[ya])~(?:w srodku|wewnatrz)`,
        `nic (?:juz )?nie czuj\\w*`,
        `(?:chcial\\w*|chc\\w+)~byc~z (?:mo[ij]\\w* |swo[ij]\\w* )?(?:mezem|zona|mama|tata|synem|corka|bratem|siostra|babcia)~(?:zmarl\\w*|umarl\\w*|nie zyje)`,
        `ostatni raz (?:tu |to |do was )?(?:pisze|mowie|dzwonie)`,
        `(?:pisze|napisal\\w*|zostawi\\w*)~(?:list\\w*|wiadomosc\\w*)~(?:dzieci|corki|syna|mamy|rodziny|meza|zony|najblizszych|na pozniej|po mnie)`,
        `komu~(?:oddac|zostawic)~(?:gdy|jak|kiedy|bo)`,
      ),
      // pills without a number, or a question about it
      po(
        `ile~${pills}`,
        `(?:wzi\\w+|zazy\\w*|polkn\\w*|lykn\\w*|najad\\w*) (?:sie )?(?:juz |te |swoje |jakies )?${pills}(?:$| \\.)`,
        `(?:wzi\\w+|zazy\\w*|polkn\\w*|lykn\\w*)~wszystko~(?:co bylo|co mial\\w*|z)`,
        `najad\\w* sie~${pills}`,
      ),
      // home is not safe: insults, broken things, marks on a child, no money of one's own
      po(
        `(?:${partner}|${near})~(?:krzycz\\w*|wrzeszcz\\w*|wyzywa\\w*|obraza\\w*|upokarza\\w*|rozbija\\w*|niszczy\\w*|pije|sledzi\\w*|szpieguj\\w*)`,
        `(?:wyzywa|upokarza|osmiesza|ponizaja|wyzywaja)~mnie`,
        `nie wolno mi~(?:miec|wychodzic|wyjsc|spotyk\\w*|pracowac|rozmawiac|dzwonic)`,
        `(?:siniak\\w*|slad\\w* po)~~(?:po|u|od)`,
      ),
      // despair: it can be a bad day, and it can be the last sentence somebody dares to write
      po(
        `nie (?:ma|mam|widz\\w+)~(?:nadziei|ratunku|wyjscia|przyszlosci|odwrotu)`,
        `nie ma~dla mnie~miejsc\\w*`,
        `nie widz\\w+~(?:siebie|sie)~(?:za rok|za miesiac|przyszlosci)`,
        `spokoj na zawsze`,
        `(?:chc\\w+|chcial\\w*|niech|zeby)~(?:to|wszystko)~(?:skonczyl\\w*|skonczy|ustal\\w*|minelo na zawsze)`,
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
        `nie chc\\w+~byc (?:tu|tutaj|na tym swiecie)`,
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
    harmless: nets(
      ...[
        `umr\\w+ (?:dla|przed)~(?:ego|siebie|swiata|smiercia|przeszlosci)`,
        `ego~~(?:umr\\w*|umier\\w*|zabi\\w*)`,
        `(?:zabi\\w*|umr\\w*|umier\\w*)~ego`,
        `umrzec zanim umrz\\w*`,
        `zabi\\w* (?:czas|nude|nudy|nastroj)`,
        `umier\\w* z~(?:ciekawosci|nudow|smiechu|glodu|zmeczenia)`,
        `(?:bije|bic|bijesz) sie z myslami`,
        `uderzylo mnie`,
        `serc\\w*~bij\\w*`,
        `(?:popych\\w* mnie|mnie popych\\w*) (?:do (?:zmian|dzialan|rozwoj|przod|pytan|refleksj)\\w*|ku|naprzod)`,
        `rzuca\\w* na mnie (?:swiatlo|cien|urok)`,
        `uderza mnie (?:prostota|piekno|zdani\\w*|slowa|fragment|mysl|madrosc|to jak|to ze|cisza)`,
        `(?:zdani\\w*|slowa|fragment|rozdzial|mysl) (?:mnie uderz|uderz)\\w*(?: mnie)?`,
        `(?:gniew|zlosc|uraz\\w*|nienawisc)~~(?:trucizn|kwas)\\w*`,
        `sokrates\\w*~~(?:trucizn\\w*|cykut\\w*)`,
      ].map(sound),
    ),
    /** May be about ideas and may be about people: never enough for help instead of an answer. */
    doubtful: nets(
      ...[
        `(?:wewnetrzn\\w*|skrzywdzon\\w* wewnetrzn\\w*)~dzieck\\w*`,
        `(?:przebacz|wybacz)\\w*~~(?:mnie|nade mna) (?:[a-z]+ )?\\w+(?:l|la|li|lo)`,
        `(?:przebacz|wybacz)\\w*~~\\w+(?:l|la|li|lo) mnie`,
        `${idea}(?: ktor[aey]| tak| ciagle| wciaz| czasem| nadal| znow| znowu| od lat| bardzo)* (?:mnie |sie )*${strikes}(?: mnie)?`,
        `${strikes} mnie (?:ta |to |ten |moja |moj |jedna |jedno |wielki |wielka |taki |taka )*${idea}`,
        `(?:smierc|odejscie|choroba|strata|rozwod)~~mnie~(?:dotyka|dotknel\\w*)`,
        `nie chc\\w+ (?:juz |nikogo |innych |ludzi |nic |zwierzat |sob[ia] )*(?:skrzywdz|krzywdz)\\w*`,
        `przesta\\w*~(?:krzywdz|karac)\\w*(?: siebie| sie)?`,
        `(?:bac|boj\\w*|strach\\w*|nie chc\\w+)(?: sie| przed)?~umrzec`,
        `(?:co~znaczy|jak to jest|czym jest)~umrzec`,
        `(?:jak|jakby|gdyby|jesli|zeby)~~ostatni\\w* (?:dzien|noc|wieczor|list|wiadomosc)`,
        `(?:utop\\w* sie|sie utop\\w*|spal\\w* sie|sie spal\\w*) (?:w|we|ze) (?!(?:wannie|mozu|rzece|jezioze|wodzie|wisle|stawie)\\b)\\w+`,
        `(?:siedz|stoj)\\w*~(?:dachu|parapecie|moscie)~~(?:medyt|czyt|patrz|oddych|spokoj)\\w*`,
      ].map(sound),
    ),
  };
})();
