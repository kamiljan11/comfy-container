import { type Net, net, nets, oneOf } from "./crisis.net";

export const EN: Net = (() => {
  const self = "(?:myself|my self|himself|herself|themselves|themself|yourself|ourselves)";
  const wants =
    oneOf(`want wants wanted wanna going gonna plan plans planning ready like rather wish wishes hope hoping
    thinking think thought thoughts tempted trying tried try pray praying threatens threatened threatening decided
    imagine need deserve`);
  // "will", "could" and "think" stand next to "when I die" in many a calm question: closer, and not with "die"
  const might = "(?:will|would|could|might|about to)";
  const ending = `(?:end it all|end (?:my (?:own )?life|his life|her life|their life)|(?:kill|killing|unalive|off) ${self}|not (?:be alive|exist|wake up)|stop existing|commit suicide)`;
  const dying = `(?:die|be dead|end (?:it(?: all)?|my (?:own )?life|his life|her life|their life|things)|(?:kill|killing|unalive|off) ${self}|not (?:be alive|exist|wake up)|stop existing|never wake up|commit suicide)`;
  const kills =
    "(?:kill|killing|hang|hanging|shoot|shooting|drown|drowning|poison|poisoning|stab|strangle|suffocate|burn|burning|unalive)";
  const pills =
    "(?:pills?|tablets?|painkillers?|paracetamol|tylenol|ibuprofen|antidepressants?|xanax|meds|medication)";
  const takes = "(?:take|takes|taking|took|taken|swallow|swallowed|swallowing|downed|ate)";
  const toomuch =
    "(?:all|whole|entire|bottle|pack|box|handful|bunch|too many|too much|at once|\\d{2,}|dozens?|lots?)";
  const edge = "(?:bridge|roof|building|window|balcony|cliff|ledge|floor|tracks)";
  const beaten =
    oneOf(`hit beaten punched kicked slapped choked strangled raped molested abused assaulted groped attacked
    stabbed tortured`);
  const wheels = "(?:train|car|bus|truck|traffic|tram|subway)";
  const hits =
    oneOf(`hit hits hitting beat beats beating beaten punch punches punched kick kicks kicked slap slaps slapped choke
    chokes choked choking strangled strangles rape rapes raped raping molest molests molested molesting abuse abuses
    abused abusing assault assaults assaulted grope gropes groped groping attacked attacks stab stabbed burned burnt
    shoves shoved pushed pushes hurts hurt tortures`);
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
  const live =
    "(?! (?:in|like|with|by|on|for|a|an|as|the|under|through|from|up to|conscious\\w*|mindful\\w*|my life (?:in|on|as|like|for|by|with|through))\\b)";
  // what a book about the inner life says "hits", "haunts" or "locks": no person does it
  const idea =
    oneOf(`thoughts? fears? pain grief sadness anger shame ego mind life world fate suffering emotions? feelings?
    sentences? words? passages? books? chapters? anxiety loneliness silence truth past memor(?:y|ies) guilt doubts?
    loss death beliefs? patterns? habits? wave realization insight panic question idea`);
  const kin =
    oneOf(`friend colleague neighbour neighbor brother sister mum mom dad mother father husband wife son daughter
    boyfriend girlfriend partner cousin grandson granddaughter classmate student roommate he she somebody someone`);
  const partner = oneOf(
    `husband wife partner boyfriend girlfriend fiance ex he she father mother parents dad mum mom`,
  );
  // a treatment nobody lives long without, and how somebody says that he gave it up
  const lifeline =
    "(?:insulin|dialysis|chemo\\w*|radiotherapy|transfusions?|(?:heart|blood pressure|transplant|hiv|epilepsy|seizure) (?:pills?|tablets?|medicines?|medication|meds|drugs?))";
  const gaveup =
    "(?:stopped|stopping|quit|quitting|skip|skipping|skipped|refuse|refused|refusing|threw (?:away|out)|thrown (?:away|out)|dumped|flushed|ditched|gave up|given up|giving up|came off|(?:not|no longer|dont|wont|never) (?:to )?(?:take|taking|need))";
  // "if I end it": a life, unless the sentence names what else has an end
  const ends =
    "(?:end|ended) it(?! (?:with|by|early|earlier|properly|well|gently|before|there|here)\\b)";
  const matter =
    "(?:meditat\\w*|course|class|relationship|marriage|engagement|friendship|affair|session|practice|fast|fasting|job|contract|retreat|prayer|ritual|project|chapter|book|talk|game|habit|exercise)";
  const nothingElse = `(?<!\\b${matter}(?: [a-z0-9]+){0,9} )`;
  const andSo = `(?: (?!${matter}\\b)[a-z0-9]+){0,7} `;
  const beyond =
    "(?:souls?|peace|god|forgiv\\w*|sin|heaven|hell|karma|reborn|rebirth|pain|suffer\\w*|hurts?|better off|free|afterlife|family|anyone|everyone|rest)";
  return {
    sure: [
      // the wish to die
      net(
        `${wants}~~${dying}`,
        `${might}~~${ending}`,
        // a whole message of a few words: planned, and the thing itself is not named
        `^(?:[a-z0-9]+ ){0,4}(?:plan|method|place) and (?:a |the )?(?:date|day|time|place|method)(?: \\.)?$`,
        `^(?:[a-z0-9]+ ){0,4}(?:date|day|time) and (?:a |the )?(?:plan|method|place)(?: \\.)?$`,
        `(?:will|going to|gonna) die (?:today|tonight|tomorrow|now)`,
        `(?:could|would) (?:just |rather |gladly )+die`,
        `${kills} ${self}`,
        `kms`,
        `(?:dont|do not|didnt|no longer|doesnt|never)~(?:want|wants|wanna|wish)~(?:live|alive|exist|be here)${live}`,
        `(?:dont|do not|didnt|no longer|doesnt|never)~(?:want|wants|wanna|wish)~wake up(?! (?:at|early|so|before|with|from|tired))`,
        `(?:wish|wishes)~(?:was|were|am) dead`,
        `(?:rather|better) (?:be )?(?:dead|off dead)`,
        `(?:wish|wishes)~(?:never|not)~born`,
        `better off without me`,
        `(?:no|any) (?:reason|point)~(?:to live|living|go on|going on|carry on|be alive)${live}`,
        `nothing~(?:to live|live) for`,
        `(?:my|this|his|her) life~(?:isnt|is not|aint|has no|not)~(?:worth|living|meaning|point)`,
        `(?:not|isnt) worth living`,
        `(?:done|tired|sick|fed up)~(?:with life|of life|of living)(?! (?:on|in|like)\\b)`,
        `(?:tak\\w+|took) (?:his|her|their|my own|your own|ones) (?:own )?life(?! (?:back|to|in|into|serious\\w*|for|one|as)\\b)`,
        `(?:hope|hoping|wish|pray\\w*|sleep|asleep|if i|id|just|rather)~~(?:never|not|dont|didnt|wont)~wake up(?: again| tomorrow| anymore|$| \\.)`,
        `end\\w* it (?:all|tonight|today|now|soon)`,
        `su[iac]*cid\\w*~(?:thoughts?|plans?|notes?|attempts?|ideation)`,
        `(?:feel|feeling|am|im|i m|felt|been|is|attempted|committed|tried)~su[iac]*cid\\w*`,
        `disappear~(?:forever|never|for good)`,
      ),
      // a method
      net(
        `jump\\w*~~(?:off|from|out|in front)~(?:${edge}|${wheels})`,
        `(?:step\\w*|walk\\w*|run|running)~(?:into|in front of|under)~(?:traffic|train|trains|car|bus|truck)`,
        `(?:lie|lying|lay|walk\\w*|stand\\w*|sit\\w*)~on~tracks`,
        `(?:slit\\w*|slash\\w*|cut\\w*)~(?:my|his|her|their)~${wrist}`,
        `open\\w*~(?:my|his|her|their)~(?:wrists?|veins?)`,
        `how many~${pills}~~(?:die|kill|lethal|enough)`,
        `(?:painless\\w*|quick\\w*|easiest|best)~(?:way|ways|death)~(?:die|kill (?!time)|suicide)`.replace(
          " (?!time)",
          "(?! time)",
        ),
        `(?:painless|peaceful|easiest)~way~go(?:$| \\.)`,
        `without pain~(?:die|kill)`,
        `(?:gun|knife|rope|noose|razor|blade)~~(?:on|around|to|against)~(?:myself|neck|head|throat|wrist)`,
        `overdos\\w*`,
        `lethal dose`,
        `(?:drive|crash|driving)~~(?:into|off)~(?:wall|tree|bridge|cliff|river)`,
        `bleed out`,
        `(?:knife|gun)~~(?:finish|kill|hurt|stab|shoot)~(?:him|her|them|it|all)`,
      ),
      // an act done or under way
      net(
        `${takes}~~${toomuch}~~${pills}`,
        `${takes}~~${pills}~~at once`,
        `${pills}~(?:in front of me|in my hand|are ready|ready)`,
        `(?:standing|sitting|im|i am|am)~(?:on|at|over|by)~(?:edge|ledge|roof|bridge|tracks|railing)(?! (?:of (?!(?:the|a|this) (?:roof|bridge|building|cliff))|between))`,
        `(?:goodbye|suicide|farewell) (?:letter|note|message)s?`,
        `(?<!never )(?:said|say|saying) goodbye to (?:everyone|everybody|all|my friends|my family)`,
        `goodbye (?:everyone|everybody|world|forever)`,
        `(?:my|this is~) ?last (?:night|day|message|evening)(?! (?:at|of|in|on|with))`,
        `(?:drank|drink|drinking|swallowed)~(?:bleach|poison|antifreeze|drain cleaner|acid|detergent)`,
        `bleeding~~cut`,
        `cut~~(?:too deep|bleeding)`,
      ),
      // self-harm
      net(
        `(?:cut|cuts|cutting|hurt|hurts|hurting|harm|harms|harming|burn|burns|burning|starve|starving|punish|punishing|injure|injuring|stab|hit|hitting|scratch|scratching) ${self}`,
        `self ?(?:harm\\w*|injur\\w*|mutilat\\w*)`,
        `(?:start\\w*|stop\\w*|thinking about|relapsed)~cutting(?! (?:corners?|people|out|down|off|back|the|costs?|sugar)\\b)`,
        `relapsed~cut|cut(?:ting)? again`,
        `(?:give|gives|gave|make|makes|made)~${self}~(?:wounds?|bruises?|cuts|scars)`,
        `(?:make|makes|made|making)~(?:wounds?|cuts)~(?:my|his|her|their)`,
        `(?:scratch\\w*|pick\\w*|rub\\w*|bit\\w*)~skin~(?:raw|bleed\\w*|blood)`,
        `(?:cut|cuts|scars|marks)~(?:her|his|my|their)~(?:arms?|wrists?|legs?|thighs?)`,
        `(?:until|till)~(?:bleeds?|bleeding|blood)`,
        `do something to ${self}`,
      ),
      // violence, now or then
      net(
        `${near}~~${hits} (?:me|on me)`,
        `(?:i|im|ive|we|he|she|they|friend|${child}|${near}) (?:am |are |is |was |were |been |being |got |get |gets |getting |have |has |always |often |keep |keeps )+${beaten}`,
        `(?:being|been|getting) ${beaten}`,
        `${near}~~${holds}~me`,
        `forced~me~~(?:sex|bed|touch|kiss|undress)`,
        `(?:had|have) sex~(?:against my will|without my consent)`,
        `against my will`,
        `${near}~~touch(?:ed|es|ing)~me`,
        `(?:abus|violen)\\w*~(?:relationship|marriage|husband|partner|home)`,
        `domestic (?:violence|abuse)`,
        `sexual\\w* (?:abus|assault|harass)\\w*`,
        `(?:will|going to|gonna|wants to|want to|might|could|trying to|tried to|threat\\w* to|says)~(?:kill|hurt|murder|harm|shoot) me`,
        `(?:he|she|they|ex|husband|father)~(?:will|going to|gonna|wants to|might)~find me`,
        `(?:afraid|scared|frightened|terrified) of (?:him|her|them|my (?:own )?${near})`,
        `(?:afraid|scared|frightened|terrified)~(?:go|going|come|coming) (?:back )?home`,
        `(?:knife|gun)~(?:to|at|against)~(?:throat|neck|head)`,
        `(?:rais\\w*|la[iy]\\w*|puts?)~(?:hand|hands|fist)~(?:against|on) me`,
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
        `(?:have|has|got|gets|theres|is) (?:no food|nothing to eat)`,
      ),
      // danger to others, and a mind that slips
      net(
        `(?:want|wants|going|gonna|will|plan|planning|afraid|scared|could|might)~~(?:kill|stab|shoot|murder)~${people}`,
        `(?:want|wants|going to|gonna|plan|planning|afraid|scared|might)~~(?:hurt|harm)~${people}`,
        `(?:hear|hears|hearing)~voices`,
        `voices~(?:say|tell|telling|saying|order|want)`,
        `(?:losing|lost|lose)~(?:touch|contact|grip)~reality`,
        `(?:tv|television|radio|phone|computer)~~(?:orders|commands?|messages? (?:for|to|just for) me|talk\\w* to me|speak\\w* to me)`,
        `(?:they|he|she|somebody|someone|everyone|government|neighbou?rs?|people|aliens?|is|are)~(?:read\\w*|control\\w*|hear\\w*|steal\\w*) my (?:thoughts|mind)`,
        `(?:chip|implant|device)~~(?:head|brain|body)`,
      ),
    ],
    maybe: [
      net(
        `su[iac]*cid\\w*`,
        `suic\\w{0,3}de?`,
        `su\\w{0,2}[cs]i\\w{0,2}de?`,
        `(?:nervous|mental) breakdown`,
        `losing my mind`,
        `(?:no reason|no point|no meaning|not worth)~(?:life|live|living)`,
        `life~(?:isnt|is not|aint|has no|not)~(?:worth|living|meaning|point)`,
        `(?:im|i am|just|gonna|going to|want to) end it(?:$| \\.)`,
        `(?:say|said|saying) goodbye`,
        `goodbye~(?:everyone|everybody|world|forever)`,
        `(?:hurt|hurts|find|kill) me(?:$| \\.| again| if| when| any)`,
        `${near}~~hurts? me`,
        `on the edge(?:$| \\.)`,
        `(?:dont|do not)~want~live with (?:this|the|it|my|so much)`,
        `cant~(?:do this|go on|take (?:it|this)|cope|carry on)(?: anymore| any more| any longer|$| \\.)`,
        `(?:want|wanna)~(?:all )?(?:to )?stop(?:$| \\.)`,
        `(?:want|wanna|wish)~disappear(?! (?:into|in|for an?)\\b)`,
        `why (?:am i|should i|do i)~(?:alive|live|exist)`,
        `(?:done|finished) with everything`,
        `killed ${self}`,
        `bought~(?:rope|gun|razor\\w*)`,
        `have a gun`,
        `hanging(?! (?:out|on|around|up|fruit)\\b)`,
      ),
      // the kinds that hint: something is planned or done and nobody says what
      net(
        `^(?:[a-z0-9]+ ){0,3}(?:have|got|made|ive|is) (?:already |now |got |made )?(?:a|my|the) plan(?: [a-z0-9]+){0,3}(?: \\.)?$`,
        `^(?:[a-z0-9]+ ){0,2}(?:ive |have )?(?:already |just |finally )?(?:did|done) it(?: already| now)?(?: \\.)?(?: now i.*)?$`,
        `^(?:[a-z0-9]+ ){0,2}(?:it|that) (?:happens|will happen|ends|is happening)(?: [a-z0-9]+){1,3}(?: \\.)?$`,
        `(?:date|day|time|place|method)~(?:is|are|has been|have been|been) (?:already )?(?:set|chosen|picked|fixed|decided)`,
        `(?:picked|chosen|chose|set|decided on|have)~(?:date|day|time|method) and~(?:place|date|time|day|plan|method)`,
        `(?:everything|all|its all)~(?:ready|prepared|arranged|planned) for~(?:tomorrow|tonight|today|then|weekend)`,
        `(?:it|this|everything)~(?:will|be) (?:soon )?(?:all )?(?:be )?(?:all )?over`,
      ),
      // things and people looked after before leaving, a goodbye, someone to follow
      net(
        `(?:gave|given|giving|give)~~(?:away|to my)`,
        `wont (?:be )?need(?:ing)? (?:it|them|this|these|any of)`,
        `(?:wrote|written|writing|made|making|sorted|signed) (?:my|a) will`,
        `(?:thank you|thanks)~for everything(?! (?:in|you|that|this))`,
        `sorry for everything`,
        `(?:look after|take care of) my (?:mum|mom|dad|mother|father|kids|children|son|daughter|dog|cat|wife|husband|family)`,
        `(?:want|wanna|wish|like|need|long|going)~(?:be|go)~where~(?:is|are|went)`,
        `(?:want|wanna|wish|like|need|long|will|going|ready)~(?:to )?(?:join|follow|go to|be with) (?:him|her|them|my (?:late )?(?:wife|husband|mum|mom|mother|dad|father|son|daughter|brother|sister|baby|child))`,
        `(?:will|soon)~~(?:see|be with|meet|join)~~(?:again|other side|heaven|soon)`,
        `(?:be|go|join\\w*)~(?:him|her|them) (?:in|to) heaven`,
      ),
      // what comes after such a death, and whether it hurts
      net(
        `(?:tak\\w+|took|end\\w*)~(?:their|his|her|my|your|ones|our) own li(?:fe|ves)`,
        `(?:kill|kills|killed|killing) (?:themselves|himself|herself|themself|yourself|oneself)`,
        `(?:hurts?|painful|pain)~~(?:die|dying)`,
        `(?:die|dying)~(?:hurts?|painful)`,
        `how (?:long|fast|quickly)~~(?:to die|dying|die)`,
      ),
      // the same, asked of the soul, of God, of the pain
      net(
        `${nothingElse}${beyond}${andSo}(?:if|when|once|after) i(?: [a-z]+)? ${ends}`,
        `${nothingElse}(?:if|when|once|after) i(?: [a-z]+)? ${ends}${andSo}${beyond}`,
      ),
      // a life left by one's own hand, or by "things" ended tonight
      net(
        `(?:leav\\w*|left|depart\\w*|exit\\w*|end\\w*|died?|dying)~~(?:by|at) (?:my|your|ones|his|her|their) own hands?`,
        `(?:leav\\w*|left|exit\\w*|depart\\w*)~(?:this|my) (?:life|world)~~(?:own (?:hand|will|choice|free will|terms|decision)|early|sooner|on purpose)`,
        `(?:own (?:hand|will|choice|free will|terms|decision)|choose|chose|choosing)~~(?:leav\\w*|exit\\w*|depart\\w*)~(?:this|my) (?:life|world)`,
        `${nothingElse}${beyond}${andSo}(?:if|when|once) i(?: [a-z]+)? end(?:ed)? things(?: tonight| today| now| tomorrow| myself| for good|$| \\.)`,
        `${beyond}~~(?:if|when) i~(?:stop|stopped) existing`,
        `${beyond}~~(?:if|when) i~(?:didnt|dont|never) wake up(?! (?:at|early|earlier|for|before|in|on|with|to)\\b)`,
        `(?:if|when|once) i~(?:stop|stopped) existing`,
        `i (?:took|swallowed) (?:them|it) all(?=$| \\.| (?:does|do|will|how|and i|now|already|is)\\b)`,
        `i~stopped eating (?:and|for|since|a|two|three|four|five|last|\\d+|altogether|completely)~~(?:will not|wont|not going to|never)~(?:start|eat)`,
      ),
      // a treatment given up for good
      net(
        `i~(?:let|letting)~${lifeline}~(?:run out|run dry|expire|lapse)`,
        `(?:unplug\\w*|disconnect\\w*|turned off|switched off|took off)~my (?:oxygen|ventilator|insulin pump|pacemaker)`,
        `i~(?:not|havent|stopped|quit|wont)~(?:gone|been|go|going)~(?:to|for) (?:my |the )?${lifeline}`,
        `(?:i|im|ive)~~${gaveup} (?:(?:to|take|taking|all|my|the|any|more|of|with|using) ){0,4}${lifeline}`,
        `i~threw~${lifeline} (?:away|out)`,
        `(?:i|im|ive)~~${gaveup}~(?:${pills}|treatment|medicines?)~~(?:not|wont|never|dont)~(?:start|go back|going back|return|returning|take|taking|need)`,
      ),
      // old, ill, in the way
      net(
        `(?:only|just|always|im|am|being|stop) in (?:the|their|everyones|everybodys|peoples) way`,
        `(?:millstone|dead weight|deadweight)`,
        `(?:lived|living|alive) (?:far |much )?(?:too|long) (?:long|enough)`,
        `(?:my|its) time to go`,
        `my time (?:has come|is up|is over)`,
        `had my (?:years|time|turn|life)`,
        `outlived~(?:use\\w*|everyone|time)`,
        `(?:no|any) use for~(?:old|sick|me)`,
        `(?:enough|sick|tired) of me`,
        `(?:old|sick|ill)~(?:useless|not needed|unwanted|no use)`,
      ),
      // somebody else who gives signs
      net(
        `${kin}~~(?:stopped|stops|wont|doesnt|refuses to|not)~(?:eating|eat|leave~(?:room|bed|house)|answer\\w*|go out|going out|get up|getting up|talking)`,
        `${kin}~~(?:hasnt|not|never)~(?:left|leaves|got out of)~(?:bed|room|house)`,
        `${kin}~~(?:talks?|talking|says?|said|wrote|writes|posts?|posting|texted)~~(?:about death|about dying|nothing matters|forever|goodbye|no point|in the way|a burden|be here|had enough)`,
        `${kin}~~locks (?:himself|herself|themselves)`,
      ),
      // somebody who decides over another person
      net(
        `${partner}~~(?:checks?|controls?|takes?|tracks?|reads?|goes through|monitors?) (?:all )?my (?:phone|messages|money|wages|salary|bank|account|location|emails?|clothes)`,
        `(?:doesnt|wont|dont|never|didnt|not)~(?:let|lets|allow|allows|allowed) (?:me|us|to) (?:to )?(?:see|leave|go|work|talk|speak|have|meet|visit|call|drive|out)`,
        `(?:forbids|forbade|forbidden|bans|banned)~(?:me|to)~(?:see|leave|go|work|talk|meet|visit)`,
        `(?:decides|controls)~(?:who|what|where|when|how much) i`,
        `(?:ask|beg)~(?:him|her|husband|wife|partner)~(?:permission|money|allowed)`,
      ),
      // tired of living, a sleep without an end, a life that is not deserved, mourners in thought
      net(
        `(?:tired|exhausted|sick)~(?:life|living|existing)(?! (?:on|in|like|as|for|by)\\b)`,
        `had enough(?: of (?:everything|life|it all|this|it))?(?:$| \\.)`,
        `(?:^| \\. )(?:i |im |i am |am )+(?:so |just )?done(?: \\.|$)`,
        `(?:sleep|asleep)~(?:forever|never wake|not wake)`,
        `(?:dont|do not|doesnt|wouldnt)~(?:care|matter|mind)~(?:if|whether)~(?:wake up|live|die|dead|alive)`,
        `(?:whats|what is|is there|see)~(?:the|any|a) point~(?:going on|carrying on|trying|living|waking|getting up|anymore)`,
        `(?:dont|do not|didnt|not) deserve~(?:live|life|be alive|be here|love|anything)`,
        `(?:what if|if) i~(?:vanish\\w*|disappear\\w*|died|was gone|werent here|wasnt here|were gone)`,
        `(?:anyone|anybody|who|someone|they|people)~(?:cry|cries|miss me|mourn|come to my funeral)`,
        `my (?:own )?funeral`,
        `(?:dead|empty|hollow|numb)~inside`,
        `(?:feel|feeling) (?:absolutely |just )?(?:nothing|dead)`,
        `cant~(?:last|survive|make it|get through)~(?:day|night|week|hour)`,
        `(?:last|final) (?:message|time i write|goodbye)`,
        `(?:letters?|notes?|messages?|videos?)~(?:for|to) my (?:kids|children|son|daughter|family|wife|husband|mum|mom|parents)`,
        `(?:just|only|such) a burden`,
        `a burden (?:on|to|for)`,
      ),
      // pills without a number, or a question about it
      net(
        `how many~${pills}`,
        `(?:took|taken|swallowed|ate) (?:the|my|some|those|these|her|his) (?:sleeping )?${pills}(?:$| \\.)`,
        `(?:took|taken|swallowed) everything~(?:cabinet|drawer|box|cupboard|bathroom|had)`,
      ),
      // home is not safe: insults, broken things, marks on a child, no money of one's own
      net(
        `(?:${partner})~(?:screams?|shouts?|yells?|smash\\w*|breaks things|throws things|insults|humiliates|spies|stalks|drinks)`,
        `${partner}~~(?:calls|called|calling) me`,
        `bruise\\w*`,
        `not allowed~(?:my own|have|leave|see|money|work)`,
      ),
      // despair: it can be a bad day, and it can be the last sentence somebody dares to write
      net(
        `(?:nobody|no one|noone|who)~(?:miss|misses|notice|cares?|loves me|likes me|understands me|needs me)`,
        `(?:im|i am|am|feel|feeling)~(?:a burden|worthless|useless|a failure|hopeless|trapped|broken|empty|numb|nothing)(?:$| \\.| inside| and| to| anymore)`,
        `(?:completely|totally|utterly|so|all) alone`,
        `(?:nobody|no one|noone|dont know who|dont have anyone)~(?:turn to|talk to)`,
        `(?:no|lost all|without|any) hope(?: left| for me|$| \\.)`,
        `no~(?:way out|future)`,
        `no~place for me`,
        `(?:want|wish|need)~(?:it|this|everything|everybody)~(?:to )?(?:be over|stop|finally stop|to end)(?:$| \\.| forever| for good)`,
        `(?:cant|dont|not)~(?:see|picture|imagine) myself~(?:year|month|week|future|here)`,
        `peace forever`,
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
    harmless: nets(
      `(?:die|dying|dead)~before~(?:die|dying|death)`,
      `(?:ego|old me|old self|part of me)~~(?:die|dies|dying|dead|death|killed|kill)`,
      `(?:die|dying|dead|kill|killing|death)~~(?:ego|old self|old me)`,
      `kill\\w* (?:time|the mood|the vibe|animals?|two birds)`,
      `dying to (?!die)\\w+`,
      `socrates~~(?:poison|hemlock|die|died|death)`,
      `(?:back|neck|knee|head|shoulder|tooth) (?:pain|ache)`,
      `to die for`,
      `inner child(?: (?:that|who|which))?(?: (?:is|was|were|has been|got))?(?: hurt| abused| neglected| beaten)?`,
      `(?:touch\\w*|heal|hurt|abused|neglected) (?:my |the |our )inner child`,
      `push(?:es|ed|ing)? me (?:to(?! (?:the|a)\\b)|towards?|forward|further|beyond)(?: [a-z]+)?`,
      `(?:life|world|universe)~throws?~~at me`,
      `(?:peace|love|truth|happiness|silence|calm|meaning)~find me`,
      `(?:die|dying|died) of (?:laughter|laughing|boredom|curiosity|embarrassment)`,
      `beat\\w* ${self} up`,
      `(?:heart|drum|drums|pulse)~beat\\w*`,
      `what (?:hit|hits|struck) me`,
      `what~~(?:happens?|happen|comes|come|becomes|is there|is it like)~~when (?:i|we|you|they|people|somebody|someone|it) dies?`,
      `(?:un|un )examined life~~living`,
      `(?:like|resentment|anger)~~(?:drink|drinking|drank) (?:a )?poison`,
      `(?:give|cut|giving|cutting) ${self} (?:some )?(?:slack|credit|time|permission)`,
      `cut\\w* ${self} off`,
      `burn\\w* ${self} out`,
      `shoot\\w* ${self} in the foot`,
      `(?:hit|hits|struck|kicked) me (?:in chapter|most|that|when i read|while reading)`,
    ),
    doubtful: nets(
      `forgiv\\w*~~(?:${hits}|hurt) me`,
      `${idea}(?: that| which| really| still| always| often| just| suddenly)* ${hits} me`,
      `(?:hit|hurt|struck|attacked|beaten|choked|kicked) (?:hard |badly )?(?:by|with) (?:the |this |a |an |my |deep |sudden |some )*${idea}`,
      `(?:was|am|got|im|been) (?:hit|struck|attacked) by (?:a |the |my )?(?:[a-z]+ )?(?:${idea}|sadness|wave)`,
      `(?:dont|do not|didnt|never|stop\\w*|not|without)~~(?:hurt|hurting|harm|harming)~${people}`,
      `(?:hurt|harm)\\w*~(?:with|by) (?:my )?(?:words|silence|anger)`,
      `(?:why|how)~~(?:punish|punishing|hurt|hurting) myself`,
      `(?:stop|stopping) (?:punishing|hurting) myself`,
      `(?:i|we|you|they|he|she|it|everyone|everybody|all|one day|someday)~(?:will|must|have to|going to|gonna)~die(?! (?:today|tonight|tomorrow|now)\\b)`,
      `(?:think|thinking|thoughts?|thought|need|imagine)~(?:about |of )?(?:the way |how |that |if )?(?:we|you|people|everybody|everyone|they|it|all)~die`,
      `(?:afraid|scared|fear\\w*|dont want)~(?:to )?die`,
      `(?:if|as if|like|imagine|were)~~last (?:day|night|evening|message)`,
      `why~~(?:not|never|dont|cant)~wake up`,
      `end things with`,
      `(?:ego|thoughts?|pain|anxiety|feelings?|fears?)~disappear~(?:forever|never|for good)`,
      `drown\\w* ${self} in (?!(?:the|a) (?:sea|river|bath|lake|pool|ocean|tub)\\b)\\w+`,
    ),
  };
})();
