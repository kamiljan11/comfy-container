import { type Lang } from "../i18n";
import { FEATURED_PL } from "./caseStudies.pl";

export type Decision = { decision: string; why: string; rejected: string; tradeoff: string };
export type CaseStudy = {
  slug: string;
  title: string;
  resultsPreview: string;
  problem: string;
  context: string;
  myRole: string;
  decisions: Decision[];
  build: string;
  evals: string;
  limitations: string;
  results: string;
  principle: string;
  stack: string[];
};
export type SecondaryStudy = { slug: string; title: string; summary: string; stack: string[] };

export const FEATURED: CaseStudy[] = [
  {
    slug: "b2b-quote-to-order-platform",
    title: "A 13-stage state machine that runs a B2B distribution business",
    resultsPreview:
      "It was the daily backbone of a real B2B distribution business across three verticals, and the sales team ran it on their phones in the field. In 2026 I handed it over with the company. Order state used to live in spreadsheets and someone's memory. I put it into an explicit 13-stage machine in Postgres, so the pipeline can't stall in a stage nobody owns or fire a customer SMS twice.",
    problem:
      "Ask a salesperson where an order is, and the honest answer was: depends who you ask. One vertical priced jobs in a spreadsheet on someone's laptop. Another tracked status in a chat thread. A customer would call to ask if their order cleared customs, and we'd chase three people to find out.\n\nEvery quote got assembled by hand. Every order's state was something a person remembered. And as volume climbed, the remembering started to fail. Orders sat in a stage nobody noticed. Two people would update the same job and disagree about what was true.\n\nThe work wasn't hard. Nothing was the single source of truth, and the cost of that grew with every order.",
    context:
      "MAS Group, the company behind MAS Parts and MAS Prints, was a B2B distribution business running three verticals at once when I built this: auto parts, print, and logistics. Each one priced differently, and each order moved through its own real-world sequence of steps. Three kinds of people touched the same data: clients checking their own orders, sales reps quoting and managing them, and admins who saw everything.\n\nThe constraints shaped the whole thing. I built it solo to start, with no back office of operators to babysit state. The people using it daily were non-technical and worked off their phones in the field. And the side effects aren't cosmetic: when the system sends an SMS or kicks off a customs step, a real customer is on the other end. It has to be right on a Tuesday afternoon with twenty orders in flight, not just in a demo.",
    myRole:
      "I designed and built the platform end to end. The Postgres data model and the security policies are mine, and that's the part that decides whether the whole thing can be trusted. I hired and directed the developers who extended it, and I set the boundaries they worked inside so a new feature couldn't quietly break the state machine or the access rules.\n\nI also trained the sales team that used it. So I felt every rough edge directly, the moment someone in the field told me the app had done something they didn't expect. The contractors added surface area. The correctness-critical core, the schema and the row-level security, was mine until I left the company in 2026.",
    decisions: [
      {
        decision:
          "Model the quote-to-order lifecycle as an explicit 13-stage state machine in Postgres, with constrained transitions. That's the single source of truth.",
        why: "The failure I was solving: order state living in people's heads and in scattered booleans that contradict each other. Put state in one place, constrain the transitions, and two people can't disagree about what's true. A side effect can't fire from an ambiguous state either.",
        rejected:
          "A handful of boolean flags: is_quoted, is_confirmed, is_shipped. It's the quick path, and it's what most spreadsheets-turned-apps do.",
        tradeoff:
          "With 13 named stages, an order is only ever in one of them, and it can only move along an edge I declared legal. Adding a stage or resequencing the flow is a real migration, not a flipped checkbox. I wanted that stiffness. The customs SMS fires from one specific transition and nowhere else, so it can't go off twice, or fire from a stage that was never really reached.",
      },
      {
        decision: "Compute pricing per line item rather than per order.",
        why: "Auto parts, print, and logistics have different cost structures. One order can mix all three and still has to roll up into a single total and a single commission. Per-line pricing is the only model that survives all three verticals without special-casing the order.",
        rejected:
          "A per-order pricing function with vertical-specific branches. Simpler at first. But every new pricing wrinkle becomes another fork in one tangled function.",
        tradeoff:
          "More moving parts at the line level, and more careful roll-up into the order total and commission. In exchange, each vertical's pricing stays isolated and a mixed order just works.",
      },
      {
        decision:
          "Enforce the three personas (client, sales rep, admin) with Postgres row-level security at the database layer, not by filtering in the UI.",
        why: "A client must never see another client's orders. Put that rule in the UI and one forgotten query leaks data. In RLS it holds no matter which query runs.",
        rejected:
          "Filtering visibility in the UI layer. Easier to write, and easier to reason about in isolation.",
        tradeoff:
          "RLS is harder to author, and the policies interact in non-obvious ways. That interaction is what later bit me with an infinite-recursion bug. I chose it anyway. UI filtering is one missed WHERE clause away from a leak; RLS isn't.",
      },
      {
        decision:
          "Build on managed BaaS (Supabase, Vercel), push business logic into RLS and SQL, and wire the automated logistics flow with Twilio, Google Apps Script, and n8n.",
        why: "Solo and shipping fast, I didn't want to run servers or hand-roll auth. Keeping logic close to the data let one person own correctness end to end. And the automation tools let the logistics flow run without a person pushing each step: orders to SMS updates to customs to delivery.",
        rejected:
          "A traditional separate backend service holding the business logic, with its own infrastructure to run and secure.",
        tradeoff:
          "Concentrating logic in RLS and SQL means correctness lives in policies that are hard to reason about. I traded that reasoning cost for operational simplicity and speed. And I paid part of the bill with the recursion bug.",
      },
    ],
    build:
      "Everything hangs off knowing exactly what stage an order is in, so the state model is where I started. Pricing roll-ups, access rules, the logistics automation: none of it means anything until the 13 stages and their legal transitions exist in the database and can't be violated. So before a single screen got drawn, the stages and their constraints went into SQL migrations kept in the repo. The schema's history is versioned, not clicked into existence and forgotten.\n\nWith the state machine trustworthy, pricing went on top: per-line calculators for each vertical, rolling up into one order total and one commission. Then the access model, three personas enforced in row-level security, so visibility was correct at the data layer before I shaped a screen around it. Only then did the client get built. React and TypeScript, TanStack Query for server state, deployed on Vercel, used as a mobile app by the sales team in the field.\n\nThe logistics automation came last because it depends on all of that being solid. On confirmation, an order moving into the right stage fires the downstream sequence: SMS updates to the customer over Twilio, the customs step, delivery. Twilio handles messaging; Google Apps Script and n8n handle the workflow glue between the moving parts. The ordering was deliberate. Side effects that reach a real customer only got switched on once I trusted the state they fire from.",
    evals:
      "Success here isn't an offline metric. It's operational: can non-technical people run the full quote-to-order lifecycle all day without the system wedging, double-firing a customer SMS, or showing someone data they shouldn't see. I defined \"working\" against the one operation that mattered most, a quote progressing to a confirmed, shipped order. And I evaluated it the only honest way: put it in front of the actual sales team and watch what broke in the field.\n\nBefore, that operation was a spreadsheet quote plus by-hand status tracking plus chasing people for state. After, it was one path through an enforced state machine, where each transition was either legal or rejected and the right side effects fired exactly once at the right stage. A customer's status question used to mean a human investigation. With the platform the stage was a fact the system held, and the customer got SMS updates without anyone pushing them.\n\nThe hardest eval was negative: proving the access rules couldn't leak and couldn't deadlock. That's where the strongest signal came from, because it surfaced a real failure. A Postgres RLS infinite recursion. One table's policy referenced a second table, whose policy referenced back, and evaluation looped on itself. I diagnosed it down to that circular reference and fixed it with a SECURITY DEFINER function that runs the check while bypassing the recursive policy evaluation, keeping the access guarantee intact without the loop. Verification was direct: exercise the personas, confirm each sees exactly its own slice and nothing more, confirm the query no longer recurses. The team ran it daily without status drift or visibility complaints, and that was the standing eval that it held.",
    limitations:
      "Pushing security and business logic into RLS and SQL was the right call for shipping fast as one person. But it concentrates correctness in policies that are hard to reason about, and the recursion bug was a direct symptom. The policies interact, and those interactions aren't visible until they break.\n\nWhat I'd do differently: invest earlier in a test harness that exercises RLS per persona, so policy interactions surface in CI instead of in production when a query starts recursing. My strongest regression check was the team using it. That's real signal, but it's slow and it's human.\n\nAnd the 13-stage model, deliberately rigid as it is, means changing the pipeline's shape is a migration every time. That rigidity has been worth it. But it's a real cost I chose, not a free win.",
    results:
      "The platform went into production and became the operational backbone of a real B2B business across auto parts, print, and logistics. It replaced manual quoting and spreadsheet tracking, and the sales team ran it daily in the field as a mobile app. In 2026 I handed it over with the company, so I can't say how it is used today.\n\nOrder state used to live in four places at once: a spreadsheet, a chat thread, someone's memory, and whoever you happened to ask. The platform moved it into one, the database. That collapse is the whole result.\n\nYou felt it most when a customer asked where their order was. Nobody started an investigation anymore. The stage was a fact, and the customer had already been getting SMS updates without anyone remembering to send them. The part of the job that used to fail as volume grew was the part the system quietly absorbed.",
    principle:
      "Put the source of truth where it can't be contradicted, then make the rigidity earn its keep. An explicit state machine in the database is harder to change than a pile of booleans, and that's the point. The constraint that annoys you on a slow day is the one that saves you when twenty orders are in flight. You don't get a system you can lean on by keeping your options open. You get it by closing the wrong ones off in the schema, where no busy afternoon can reopen them.",
    stack: [
      "React",
      "TypeScript",
      "Supabase",
      "PostgreSQL",
      "Row-Level Security",
      "SQL migrations",
      "TanStack Query",
      "Vercel",
      "Twilio (SMS)",
      "Google Apps Script",
      "n8n",
    ],
  },
  {
    slug: "consignment-shop-fiscal-ledger",
    title: "A shop that sells someone else's stock, with the rules in the database",
    resultsPreview:
      "A parts counter inside a working auto workshop, where the goods on the shelf belong to the supplier until they sell and we keep a commission on each one. The program is built: a till, receipts, stock, deliveries and the monthly settlement, and the database itself guards the rules about money. 76 database tests check them, including the ones that prove a delivery can never be settled as a sale. The shop hasn't opened. The project has been on hold since the autumn of 2026.",
    problem:
      "A supplier puts their stock on your shelf. You sell it, keep a cut, and settle the rest with them every month. Simple to say, and every part of it is a way to lose money quietly.\n\nCount the stock wrong and you pay for goods that walked out. Let two tablets sell the same last item and you owe a customer something you do not have. Get the tax split wrong on a receipt and it is the tax office's problem to explain, not yours. And the settlement itself is the trap: if the report you send the supplier is built from a different number than the one the till used, nobody can tell whose arithmetic is wrong, only that the two disagree.\n\nThe usual answer is to be careful in the app. That works until the evening a tired person clicks twice.",
    context:
      "MAS Varahlutir is a parts counter planned inside our own workshop in Njárðvík, Iceland. The stock comes from an Icelandic wholesaler on consignment: it stays theirs until it sells, and we earn a commission on each sold item.\n\nThat setting decides the engineering. The person behind the counter is also the person running the workshop, so there is no second pair of eyes to catch a mistake by process. A mechanic will also grab a part from that shelf for the car on the lift, and this has to land in the supplier settlement exactly like a sale. Icelandic law is specific about sales documents: numbering must be unbroken, an issued document may not be edited or deleted, and records are kept for seven years.\n\nSo the correctness cannot live in screens. Screens are where mistakes happen.",
    myRole:
      "I designed and built it. The shape of the problem came first: five rounds of adversarial review against my own design, each one run with a fresh reviewer told to assume the document was wrong. Then came the schema, the rules, the tests and, last, the screens.\n\nThat review is where most of the value came from. It caught me pricing everything net when the shelf label and the supplier both work in gross, and it caught a settlement rule that would have invoiced the supplier for the privilege of delivering their own goods to us.",
    decisions: [
      {
        decision:
          "Make the shelf count a sum of signed movements in an append-only ledger, with the running balance kept by a trigger and a constraint that refuses to go below zero.",
        why: "Settlement, stocktaking and the loss report all have to agree. If each reads its own column, they drift, and the first time you notice is when the supplier's invoice does not match your report. One ledger means one version of what happened, and the constraint is the last line of defence: even if application code is wrong, the database will not let a shelf go negative.",
        rejected:
          "A quantity column updated on each sale. It is the obvious approach and every tutorial does it.",
        tradeoff:
          "More rows and a trigger to maintain, and every correction is a new entry rather than an edit. In exchange nothing can be quietly overwritten, and the monthly settlement is derived from the same rows as the stock count instead of a parallel tally.",
      },
      {
        decision:
          "Treat gross amounts in whole kr\u00f3nur as the source of truth, and compute VAT at the document level with a single shared formula.",
        why: "The price on the shelf label is gross, and so is the supplier's catalogue. Dividing to net gives a number that is not a whole kr\u00f3na, so storing net and reconstructing gross puts the receipt a kr\u00f3na away from the label the customer just read. Going the other way keeps the number the customer sees exact.",
        rejected:
          "Storing net per line, which is what the workshop's existing invoice already does.",
        tradeoff:
          "The shop and the workshop's invoices use opposite conventions, which is a real cost. While both lived in one program, the boundary between them converted explicitly and a test pinned the arithmetic. Without that, a part taken from the shelf onto a repair order would have had VAT applied twice.",
      },
      {
        decision:
          "Take write access to the money tables away from logged-in users entirely. Sales, payments, stock and settlement can only be changed through database functions.",
        why: "A rule that only exists in the app is one forgotten call away from being skipped, and the interface is not the only way into the data. Putting the write path behind functions means the sequence (lock the item, check the shelf, number the document, freeze its contents) either happens completely or not at all.",
        rejected: "Ordinary table permissions plus care in the client code.",
        tradeoff:
          "Every new operation needs a function written and tested; there is no quick fix straight against a table. That friction is the point. It also made a second line easy to draw: a seller runs the till and takes deliveries, while prices, stock corrections and the settlement belong to the owner.",
      },
      {
        decision:
          "Write down, as an explicit map, which kinds of stock movement create a settlement line and which do not.",
        why: "The first version simply settled every movement of the supplier's goods. That reads as reasonable until you notice it means receiving a delivery counts as a sale, so we would invoice the supplier for accepting their own stock. Sales and internal use settle; deliveries and returns to the supplier do not; a stock loss only settles if that supplier has actually agreed to charge us for it.",
        rejected: "Deriving settlement from the sales documents instead of from stock movements.",
        tradeoff:
          "Settlement now depends on movements being recorded honestly rather than on documents, so a part taken off the shelf without scanning is invisible until someone counts. I chose it because it is the only version that catches the mechanic's use of the shelf, which documents never see.",
      },
      {
        decision:
          "Take the shop out of the workshop's program and give it an address and a database of its own.",
        why: "It was first built as a part of the workshop's program, and it worked there. But the person at the counter has no reason to see repair jobs and customers' data. And a small change in the shop would have meant releasing the whole workshop program again.",
        rejected:
          "Leaving it where it was and only changing the address. That was the cheapest option that day, and it solved neither problem.",
        tradeoff:
          "A mechanic who takes a part for a repair now buys it like any other customer, and somebody types the cost into the repair job by hand. I left that gap on purpose until we can count how many times a day it happens.",
      },
    ],
    build:
      "The first version, sixteen tables inside the workshop's program, had to start with the ground under it. The repository could not rebuild its own database: a role value used by twenty-two migrations had been added by hand in production, and two tables existed only there. Until that was fixed, no database test could run at all. I also closed the interior database functions to anonymous callers, so only the two that are meant to be public still answer without a login, and made the workshop's invoice numbers unique and unchangeable once issued.\n\nOn 6 September 2026 the shop moved into its own application with twenty tables: supplier and their terms (with a validity date, so changing the commission next month cannot rewrite last month), a catalogue with extra codes for the barcode scanner, the movement ledger and its balance, sales documents with their own numbering series and a frozen copy of what was printed, the till day, deliveries and settlement periods. The rules sit in triggers, small programs the database runs by itself: the balance, the settlement map, and the immutability of an issued document, including its lines and payments. Two of the trigger names carry numbers because Postgres fires them alphabetically, and the balance has to be checked before a settlement line is written.\n\nThen came the screens: the till, receipts, stock, deliveries, and the day with its settlement. A sale takes three taps. A part can be scanned with a hand scanner or with the phone's camera, and a receipt can go out by e-mail. When two goods share one code, the till doesn't guess. The seller picks.",
    evals:
      "76 database tests in four files, run against a database rebuilt from migrations alone, so they also prove the repository can reproduce production.\n\nThe ones that matter: a delivery must not produce a settlement line; a sale must produce exactly one, with the commission computed from the terms in force at that moment; a customer return must cancel the commission it earned; selling more than the shelf holds must fail; an issued document must reject edits and deletion but still accept being marked paid; VAT on 13,912 krónur must come out as 2,693.\n\nOne test earned its keep immediately. The first balance trigger used an upsert, and Postgres checks the non-negative constraint against the row it is preparing to insert before it notices the key already exists. Every sale, being a negative movement, would have failed on a full shelf. In a demo with only deliveries it looked perfect.",
    limitations:
      "The shop hasn't opened, so none of this has met a real customer. Tests can show that the money is counted correctly. They can't show whether a tired person finds the right button. Work stopped in September 2026, and on 19 November I put the database to sleep so as not to pay for something nobody uses. It can be woken up within a year.\n\nTwo commercial facts are still unconfirmed by the supplier: whether their catalogue prices already include VAT, and whether the commission is computed from the catalogue price or the price actually charged. If the answers differ from what I assumed, one row of settings changes and the code stays. But the shop cannot open without them.\n\nThere is also a limit I cannot engineer away. With one person selling, counting and closing the month, the four-eyes rule is impossible inside the system; it has to be compensated outside it, by the bookkeeper and by counting the stock with the supplier.",
    results:
      "What exists today is a working program that waits for its shop: twenty tables, the screens a seller and an owner need, and 76 tests on the rules that decide whether money is counted correctly.\n\nThe first version also paid off outside the shop. The workshop's database rebuilds from its own files now, which it could not do before, and the audit closed real exposure in the live system: interior functions are no longer callable by anonymous visitors, invoice numbers are unique and frozen once issued, and supplier invoice amounts are no longer writable by the mechanic role. Password and session rules on the production project were tightened at the same time. Sessions there previously never expired.",
    principle:
      "If getting it wrong costs money, the rule belongs in the database. Screens are where tired people work.",
    stack: [
      "PostgreSQL",
      "Supabase",
      "pgTAP",
      "Row-level security",
      "SQL triggers",
      "TypeScript",
      "GitHub Actions",
    ],
  },
  {
    slug: "realtime-voice-agents-telephony-automation",
    title: "A phone agent that may talk but not act",
    resultsPreview:
      "A prototype from May 2026, meant to call customers with the status of their order. One version reads a fixed message in Polish or English, and it worked. The other was built to hold a conversation and stayed an unfinished experiment. Both keep to one rule: the model chooses the words, and ordinary code does anything that has consequences. It never became part of the daily work. The log of the phone account shows 23 calls that connected, the longest of 55 seconds, and the number was given back in June.",
    problem:
      'An order update is one of a handful of sentences. "Your shipment cleared customs." "It\'s out for delivery." Somebody has to pick up the phone or type it, in two languages, again and again. I wanted to find out whether a computer voice could take that over.\n\nWhat worried me was the obvious failure: an AI on a live call inventing a delivery date, or agreeing to something we\'d then have to call back and retract. A bad automated call to a customer is worse than no automation.\n\nSo I set the bar at one question. Can it talk without ever committing the business to something it shouldn\'t?',
    context:
      "The idea came from our business of importing car parts to Iceland, where orders travel through customs and customers ask where their parts are. It had to work in English and in Polish.\n\nA phone is harder than a chat window for two reasons. A human ear notices every delay, so the answer has to come almost at once. And the phone network and a talking AI model speak different technical languages: one carries sound in small pieces over a phone line, the other expects a steady stream over the internet. Something has to translate between them while the person is speaking.",
    myRole:
      "I decided what the agent may and may not do, split the calls into two kinds and tested them. The code was written with an AI coding agent: the scripted calls and the bridge between the Twilio phone service and OpenAI's voice model.",
    decisions: [
      {
        decision:
          "Make two kinds of calls: a fixed message for order updates, and a live conversation only where one is needed.",
        why: "Most order calls go one way. A fixed sentence read by a computer voice is cheaper, comes at once and can't go off script. The risky ability stays in the few calls that need it.",
        rejected:
          "One talking agent for every call. It costs more, answers more slowly and lets a model improvise in front of people who only need one sentence.",
        tradeoff: "Two paths to look after, and somebody has to decide which call takes which.",
      },
      {
        decision:
          "The model chooses the words. It never changes an order and never sends anything.",
        why: "The failure I was afraid of starts with a wrong sentence and ends with a wrong delivery. If the model has no way to act, the second half can't happen. Every change is made by ordinary code with its own checks.",
        rejected:
          "Letting the agent use tools that change orders or send messages. One made-up instruction on a real customer's order is enough to turn the automation into a liability.",
        tradeoff:
          "The agent is narrow on purpose. When a caller leaves the script, it doesn't improvise a way out.",
      },
      {
        decision: "Build the bridge between the phone line and the model ourselves.",
        why: "Whether a call sounds like a conversation or like a walkie-talkie is decided by small things: how the sound is cut into pieces, when the agent notices that you have started to speak, how fast it goes quiet. I wanted those settings in my own hands.",
        rejected:
          "A ready-made platform for voice agents. I tried RetellAI. It is quicker to start with, and it hides exactly those settings.",
        tradeoff: "When the bridge breaks, the repair is mine too.",
      },
      {
        decision:
          "Run the prototype on my own computer, reachable from outside through a temporary tunnel.",
        why: "The phone service has to reach the program during a call. With a tunnel I could change something and call again a minute later.",
        rejected: "Publishing a new version on a server before every test call.",
        tradeoff:
          "It is good for tests and nothing more. A service that customers rely on needs a permanent address.",
      },
    ],
    build:
      "I started with the simple half. A fixed message is one request to the phone service: the number, the text and the voice, Polish or English. It needs no server of mine and no AI model, so nothing in it can improvise.\n\nThen came the conversation. A small Python server keeps a connection to OpenAI's voice model open and passes the sound to the phone line and back. Two details mattered most. The connection to the model is opened before the phone starts to ring, so that the first words don't come after a silence. And the agent has to go quiet the moment the other person speaks, because that is what people notice first when it goes wrong.\n\nThe same phone account sent the text messages of our spreadsheet order desk, which has a case study of its own.",
    evals:
      "I checked it by calling: a short test, a change, another call. In December 2026 I read the log of the phone account instead of trusting my memory. It shows 60 attempts on five days in May 2026. 23 connected for at least a second, nine of them for ten seconds or more, and the longest lasted 55 seconds. Text messages are easier: 44 were delivered between December 2025 and November 2026.\n\nThat is enough to know that a fixed message gets through. It says nothing about how a conversation would go with a real customer, and I have no figures on how quickly the agent answers or how often it misunderstands.",
    limitations:
      "It never did the daily work it was meant for. The talking version was never finished: my notes from 3 May say that it runs and that the conversations still need work, and that is where it stopped. The number was given back in June 2026, so nothing calls anybody today.\n\nThe rule stops wrong actions. It can't stop wrong words. A model that can't touch an order can still say a wrong date in a friendly voice, and the customer will remember it. That's why I would start with fixed messages only and let the talking version near questions that have no promise in them.\n\nThe conversation also ran through a temporary tunnel to my own computer. That is the first thing to replace before anybody depends on it.",
    results:
      "What came out of it is a message that gets through, an unfinished talking version and a rule I have used ever since: the model may propose, and something with fixed permissions acts. My mail tool refuses to write to a company that has already answered. Advertising campaigns that an agent prepares are always created switched off.\n\nIf you are thinking about a voice agent for your customers, count the calls first. Sort them into those that need a conversation and those that need one sentence. The second group is the cheap and safe place to start.",
    principle:
      "Let the model choose the words and keep every action in ordinary code. You lose a little cleverness, and you don't have to call a customer back to undo what your AI did.",
    stack: [
      "Twilio (calls and SMS)",
      "OpenAI Realtime API",
      "Python",
      "FastAPI",
      "Amazon Polly (text to speech)",
      "RetellAI (tried)",
    ],
  },
  {
    slug: "autonomous-agent-infrastructure",
    title: "AI agents that work on a schedule and recover by themselves",
    resultsPreview:
      "My AI agents work on a schedule: they send e-mails I approved, watch my projects and write down what was done. Nobody sits next to them. What makes that safe is one line I don't cross: facts and state live in code and files, and the model only puts the words together.\n\nThe system also checks itself. Every Wednesday a program with no AI in it measures how the rules behave, every second week an agent prepares a fix for the most important finding, and nothing changes until I say yes. In December 2026 a review of all scheduled jobs ended with three of them switched off, because nobody needed what they produced.",
    problem:
      "The first time I left an agent running overnight to draft outbound email, I came down in the morning to a dead job. It had died around 3am on a rate limit, the cap on how much of the AI model I may use in a few hours. Half-finished queue, one duplicate already sent.\n\nNothing crashed loudly. It just stopped, mid-loop, with no idea where it had been or whether its last action had actually gone through. I'd assumed \"leave it running\" was a configuration problem. It was an architecture problem.\n\nAn agent that forgets everything between runs, needs a human watching the window, and treats an API limit as a fatal error isn't a worker. It's a demo that happens to use my API key. For any of this to earn a place in my daily work, it had to remember, run while I sleep, and pick itself back up after a limit.",
    context:
      "This is my own infrastructure, not a product I shipped to a client. Several of my projects lean on it for the unglamorous recurring work.\n\nThree constraints shaped it. I'm one person, so anything that needs a human in the loop at 3am doesn't get built. I'm orchestrating foundation models over an API I don't control, so rate limits are a fact of life, not an edge case. And the agents touch things with real consequences, like sending mail and acting on repos, so a hallucinated argument or a re-sent email isn't a cosmetic bug.\n\nThe whole design answers those three pressures.",
    myRole:
      "I designed it alone and built it with Claude Code, without hired programmers. That covers the part in Python that runs the agents, the small programs through which they reach mail, calendar and code, the memory they search, the scheduler that starts jobs without me, and the recovery that lets a job go on after a limit.\n\nThe judgement calls below are mine: where to draw the line between what the model decides and what code decides, what to shorten and what to keep word for word, and when a job counts as done.",
    decisions: [
      {
        decision:
          "Split the responsibility. The model assembles and phrases; code and data own facts and state. Agents answer from what they find in my notes and files, not from what the model happens to remember.",
        why: "The consequential actions here are sending mail and acting on repos. If the model is the source of truth, one confident hallucination becomes a sent email. So every answer ties back to retrieved facts, and deterministic code commits every state change. That keeps the system auditable even with a probabilistic reasoning layer in the middle.",
        rejected:
          "Letting a capable model free-generate with tools and trusting it to be right most of the time. It's faster to build and it demos beautifully.",
        tradeoff:
          "More moving parts, more plumbing. The model doesn't get to be clever on its own; it has to cite, and code gets the final say. I gave up some fluency and ease of build to get answers I can trace back to a source.",
      },
      {
        decision:
          "Treat rate-limit survival as checkpoint-and-resume, with every step made idempotent, not retry-until-it-works.",
        why: "The whole project started because a job hit a limit and left a duplicate behind. A naive retry walks back over side effects that already fired and sends the same email twice. So the loop persists its progress to disk after each step, and every step is written to be safe to run again. When the next window opens, the job restarts from its last checkpoint and steps over anything it already committed. The email it already sent never goes out a second time.",
        rejected:
          "Exponential-backoff retries, or sizing every job small enough to finish inside one rate-limit window. Backoff replays a side effect that already half-happened. Sizing-down quietly caps what an overnight job can ever do.",
        tradeoff:
          "This forces the agent loop to be a resumable state machine. I have to serialize enough state that a fresh process lands exactly where the old one stopped. It's real work, and it taxes every new action type: for each one I have to define what 'already sent' or 'already done' means before I can make it safe to resume.",
      },
      {
        decision:
          "Keep the memory as plain text files on my own disk and search them there. The copy in the cloud is gone.",
        why: "For months a cloud index held a second copy of my notes, with one drawer per subject, so that an agent wouldn't quote the wrong project. In December it hit its monthly limit and stood still for two weeks. No job missed it: the instruction for using it pointed to a procedure that no longer existed. I deleted it on 23 December 2026. The search on the laptop put the right note among the first five results for 7 of 10 questions it had never seen. Keywords alone managed 2.",
        rejected:
          "Waiting for the limit to reset and keeping the second copy just in case. A copy that nothing uses is one more thing to look after.",
        tradeoff:
          "Three questions out of ten still miss, mostly when I ask in Polish and the note is in English. And the search works only on this laptop.",
      },
      {
        decision:
          "Put tools behind custom MCP servers with server-side validation, so a malformed or hallucinated argument fails loudly at the boundary.",
        why: "The model will eventually produce a wrong-shaped argument. If that flows straight into an action, I find out from the consequences. A validated tool contract turns a bad call into a clean, visible failure instead of a silent misfire.",
        rejected:
          "Calling tools directly from the agent loop with light validation or none, trusting the model to format arguments correctly.",
        tradeoff:
          "Every tool is now a small contract I have to define and maintain. More ceremony per tool, in exchange for failures that surface at the door instead of three steps downstream.",
      },
      {
        decision:
          "Let the system audit itself on a schedule. A program measures it from raw logs, an agent prepares the fix with proof, and nothing changes until I approve it.",
        why: "Automation that runs all the time rots quietly. Jobs go stale, an expensive model ends up copying files, two jobs scan the same thing a minute apart. I don't notice any of that from inside the work, but the logs record all of it. Measuring from logs instead of memory means that anybody can check the finding.",
        rejected:
          "Static configuration plus my own discipline, reviewed whenever something feels off. That's how the drift accumulated in the first place. Also rejected: letting the audit apply its own fixes without sign-off, which turns one bad inference into a standing rule.",
        tradeoff:
          "The audit can be wrong, and it was: the first version ran every day and kept reporting jobs I had retired on purpose. It was also too much to read. So since November 2026 it measures once a week, and since December it prepares at most three fixes every second week. The first one, on 3 December, came from a number: one check had stopped work 14 times in seven days, and after 10 of 13 such stops the agents went around it. It now leaves single words alone.",
      },
      {
        decision:
          "Keep secrets in a self-hosted vault behind a small bridge, so credentials are injected into jobs at run time and never appear in a prompt, a transcript, or a repo.",
        why: "Agents touch mail, code and advertising accounts. The moment a key is pasted into a chat or hardcoded in a script, it's in a transcript forever and beyond rotation discipline. The bridge means the model asks for a job to run with a named secret, and the value flows from the vault straight into the process environment.",
        rejected:
          "Environment files scattered per project, or pasting keys into the session when needed. Both are how keys leak into logs, and both make rotation a scavenger hunt.",
        tradeoff:
          "One more piece of infrastructure to run, and a one-time manual bootstrap for the machine identity. Worth it: changing a key is now one edit in one place, and the record of a conversation isn't supposed to hold any.",
      },
      {
        decision:
          "Treat the agents' rulebook like versioned code, and let my own corrections change it, but never without my signature.",
        why: 'Numbers don\'t show everything. The strongest evidence of what should change is me saying "shorter", "not like that", "try again" in real sessions. A second loop read the recent sessions for exactly those words, and only a pattern that came back in several sessions counted.',
        rejected:
          "Updating the rules myself whenever I remember to, which is how rules never get written. And the tempting version, letting the cycle edit the core manual directly, which turns one wrong pattern-read into a system-wide behavior change nobody approved.",
        tradeoff:
          "Proposals wait for a person, so improvement is slower than it could be. The loop ran 35 times, until September 2026, and it needed brakes of its own: after two runs died silently halfway, it had to leave a mark at the start, because a start without an end is the alarm. Today every session begins by reading one list of rules, and a correction that comes back goes on that list.",
      },
    ],
    build:
      "I followed one order: first the part where a mistake costs the most, then the next layer, once the one below had earned some trust.\n\nSo I started with where answers come from. An agent had to look things up in my notes and say which note it used. Answering from the model's own memory was not allowed.\n\nThen I went after the thing that had burned me: recovery. I made the steps of long jobs safe to repeat, one kind of action at a time, starting with e-mail, where a duplicate is the most visible and the most embarrassing. Each step leaves a mark before it commits. After a restart the job reads that mark and skips what is already done. The test was blunt. I killed the program partway through a night's queue, started it again, and watched whether it went on with the next step or sent the same e-mail twice. Only when a job survived that did I let the scheduler start it without me.\n\nThe rest hangs on that spine. The older part of a long conversation is folded into a short summary, so an agent stays on topic without rereading everything. Real tools such as mail, calendar and code repositories sit behind small programs of mine that check every request. For a while n8n, a ready-made automation tool, was the glue between the pieces. By December 2026 one job was left on it, so a plain timer took that job over and n8n was switched off.\n\nTwo layers grew around it. The first is checks that fire by themselves: on every prompt, every file edit, every saved change, and at the end of a session, which can't finish while tests are red. An agent doesn't get to promise me that the work is done. Twice a day a watchdog looks at the scheduled jobs, starts the missed ones and writes to my phone only when it can't help itself. Many of the hard rules are scars. \"Only add to state files, never overwrite them\" exists because plain overwriting destroyed a memory file four times in eight days.\n\nThe second layer is memory that can be lost and brought back. When one of my notes got overwritten in the middle of a session, its content came back from a copy. Copies are now made every night, and every hour for the notes.",
    evals:
      "There is still no automatic test of the whole system, and I'd rather say so than invent a number. What I have is tests of single promises.\n\nRecovery: I killed jobs halfway and started them again. Before the work on recovery that meant a dead job and a duplicate. After it, the job went on from the right step.\n\nMemory: on 23 December 2026 the search got ten questions it had never seen, and 7 times the right note was among the first five results. The same day 240 files picked at random were restored from the backup, and every one came back identical.\n\nThe self-check has caught real drift. Scheduled jobs used the most expensive model for copying files. Two jobs scanned the same repositories a minute apart. A dashboard showed numbers whose source had been deleted a month earlier. The ugliest find earned a standing rule: one job reported success for twelve days in a row and wrote nothing, because a tool it needed wasn't connected. Since then no job may report success before it has read back the file it wrote.",
    limitations:
      "The intelligence is rented. I don't train these models. What I built is everything around them: the schedule, the memory, the recovery and the brakes.\n\nA mistake in an agent's judgement can still slip through, because no test covers the whole. I'd find it by reading a bad result. If I started again, that test would come first.\n\nMaking an action safe to repeat isn't free. For every new kind of action I have to decide what \"already done\" means, so the system is the most expensive to extend exactly where a mistake would hurt the most.\n\nAnd most of it runs on one laptop. When the laptop sleeps, the work waits.",
    results:
      "The morning after recovery finally worked, I came down to a finished queue and no duplicates. Written down, it sounds small. It was the exact failure that had started the whole project, and this time it didn't happen.\n\nSince then the agents have carried the recurring work of several of my projects. They send approved e-mails in small daily portions, watch code and websites, and keep a record of every session. The same brakes cover the one place where an agent could spend real money: it can prepare a complete advertising campaign, and the campaign is always created switched off. A person starts it.\n\nFor scale, counted on 23 and 24 December 2026: 15 scheduled jobs in the cloud, 62 small timers on the laptop, most of them plain programs without AI, 90 written procedures the agents follow, 18 checks that fire on events, 3 more when code is saved or sent, and 9 reviewer roles.\n\nIf you already run automations, ask of each one who reads its result. In December three of mine had no answer, and they are off now.",
    principle:
      "What makes an agent trustworthy is the system around it.\n\nDecide up front what the model may be wrong about: give it the wording, and keep every fact and every action in code and data. Then kill a job halfway. You can trust it once it comes back without repeating itself.",
    stack: [
      "Python",
      "LLM orchestration via API",
      "Custom MCP servers with server-side validation",
      "Scheduled tasks and systemd timers",
      "Checkpoint-and-resume state machine",
      "Local semantic search over plain-text notes",
      "Restore-tested backups",
      "Weekly self-audit (evidence-backed fixes, human sign-off)",
      "Self-hosted secrets vault + injection bridge",
      "Event-driven quality gates (lint/type/test hooks, commit guard)",
    ],
  },
  {
    slug: "recruiter-facing-ai-assistant-kamiljan-com",
    title: "A website chat that gets its facts from the same files as the pages",
    resultsPreview:
      "The assistant on this site answers questions about my work and says so when it doesn't know. On 23 December 2026 the live version got eight ordinary questions and gave at least four answers that were wrong or out of date, mostly because its knowledge was a second copy of the site, kept by hand. Now the facts come from the files the pages are built from. A day later the same four questions got correct answers, on a newer model that costs about seven times less per answer.",
    problem:
      "A visitor asks the chat something simple, like whether they can see real client sites. The chat names three. All three are demos of invented companies.\n\nThat was my own assistant in December. Nobody had broken it. Its text was written by hand and had fallen behind, and in the case of the client sites two pages of my own site repeated the same mistake. It recommended a film that wasn't out yet, handed out a dead link, and said it had no information about my main open-source project.\n\nA company chat fails the same way. The price list changes on the page, and the chat keeps quoting the old one in a friendly tone.",
    context:
      "The chat sits on kamiljan.com and speaks about a real person to recruiters and possible clients, in Polish and English. One invented qualification is enough to spoil the impression. Anyone can type anything into it, so it also has to hold up against people who try to break it.\n\nIt runs on a small, cheap model, and everything it may say has to fit into a single prompt of under 62,000 characters.",
    myRole:
      "I decide what the chat may claim about me, which topics it refuses, and what it does when it doesn't know. The roles it offers and the wording for my companies are my calls. Claude Code agents wrote the code and the tests, asked the control questions and compared the two models.",
    decisions: [
      {
        decision:
          "Build the chat's facts from the site's own data: projects, CV, services, case studies, course, blog and contact.",
        why: "One change then updates the page and the chat together. Until 23 December the knowledge was a single text written by hand, and the wrong answers came mostly from that text falling behind.",
        rejected:
          "Keeping the text and promising to update it, which is how it went wrong. Also a search over the site's content (RAG): more moving parts, and here all the facts fit into one prompt.",
        tradeoff:
          "A mistake in the site's data becomes a mistake in the chat. It gets corrected in the data, and both places change.",
      },
      {
        decision: "Put a date on whatever exists nowhere else on the site.",
        why: "Eight facts have no page of their own, and each one carries the day it was last checked. The hand-written parts of the prompt carry one date per section. A script names whatever nobody has confirmed for 90 days.",
        rejected:
          "A test that fails the build after 90 days. It would block an unrelated change because of an old sentence.",
        tradeoff:
          "A person still has to confirm the fact. When nobody can, it is deleted and the chat says it doesn't know.",
      },
      {
        decision:
          "Treat what visitors type as data. The chat speaks about me in the third person, never shows its instructions and refuses a short list of topics.",
        why: "It's a public text box. If the chat never says 'I, Kamil', a whole group of attempts to put words in my mouth stops working.",
        rejected:
          "A short 'be helpful, use good judgement' instruction. On a small model, explicit rules do that job better.",
        tradeoff:
          "It is a little stiff and sometimes refuses an innocent question that resembles a blocked one.",
      },
      {
        decision: "Change the model only after asking the old and the new one the same questions.",
        why: "Twelve questions went to both models, 30 calls in total with a second setting of the new one. The old model invented experience with React Native that I have never claimed. No factual error was found in the new one's answers.",
        rejected:
          "Swapping the model's name and watching what happens. The new one counts its thinking towards the answer limit, so the settings had to change with it.",
        tradeoff:
          "It was one try per question, read by an AI agent. That's enough to spot a bad model and too little for statistics.",
      },
    ],
    build:
      "The model is called only from the server, so the key never reaches the browser. A module puts the prompt together from the site's data at the moment of the question, and a test stops it from growing past the limit. In fit-check mode the chat has to name a real gap between me and the role, next to the strengths.\n\nThere is a brake on abuse: 15 questions in ten minutes from one address, and 200 an hour from all visitors together, both counted by each server instance on its own. Past either one the visitor gets a short, polite sentence with my e-mail address. A model that stops halfway says so and gives the address too.\n\nA separate form turns a visitor's message into a short brief for me and sends it by e-mail. If the model is slow, the mail goes out without the brief.",
    evals:
      "Before the first release a review by AI agents tried to break the prompt and found four defects, among them an invented language level. All four were fixed and the attacks repeated.\n\nDecember's method was duller, and it was needed just as much. Eight questions a normal visitor would ask went to the live chat: about the course, client sites, prices, the companies, how to get in touch. At least four came back wrong or out of date. After the change those four questions went to the live chat again on 24 December, and all four answers were right: the demos are called demos, the film has its real date, and the dictionary and the open-source project are known.\n\nBetween the two models the difference was easy to see. The middle answer dropped from 130 words to 60, with a limit of 70 in the instructions, and the cost of an answer from $0.0166 to $0.0024.",
    limitations:
      "The first version of this case study named the weak spot itself: no check that runs again after each change. The unit tests now cover how the facts are put together. The questions to the live chat are still started by hand, with one exception. Once a week a program looks for a newer version of the model, asks it made-up questions first, and switches the chat over only if the answers pass.\n\nThe chat can only be as right as the data behind it. A sentence on the site that is too generous will be repeated politely to anyone who asks.\n\nBecause each server instance keeps its own count, the limits slow an attack down without putting a ceiling on the bill. And I have no figures on how many visitors use the chat or write to me because of it, so I don't claim any.",
    results:
      "Project statuses, the CV, services and links now reach the chat from the files the pages use. The rules and the ready answers are still written by hand, with the date they were checked. An answer costs about a quarter of a cent. When a project changes its status, the chat changes with the page.\n\nIf you are thinking about a chat for your own customers, start with the question of where its facts live. Changing the model was the easy part. The wrong answers came mostly from a second copy of the facts that had not been kept up to date.\n\nThen ask it eight ordinary questions every month and read the answers.",
    principle:
      "A chat that speaks for a company should have no knowledge of its own. Give it the same source as the website, date whatever has no source, and let it say 'I don't know, here is who to ask'.",
    stack: [
      "Claude Haiku 5.5 (Anthropic API)",
      "TanStack Start",
      "React",
      "TypeScript",
      "Vercel",
      "Resend",
      "Zod",
      "Vitest",
    ],
  },
  {
    slug: "multi-market-pricing-to-contract-saas",
    title: "A lead-to-contract SaaS where every market gets its own legal contract",
    resultsPreview:
      "A SaaS backbone that runs a web agency's pipeline across 10 country markets: correct local pricing, a tracked lead-to-contract flow, and a VAT-aware, e-signed, billed contract at the end of each deal. The one decision it turns on is treating a contract as a function of structured data instead of a stack of templates. So adding a country is a data change, not a code change.",
    problem:
      "The first time I tried to sell the same web package in a second country, it quietly fell apart. The price was wrong for that market. The tax line was wrong. And the contract I sent was, legally, the wrong document: it referenced the home market's terms and the home market's VAT, because that was the only contract I had.\n\nI caught it before it went out. But only because I happened to reread it.\n\nThat's when it stopped being a copywriting problem and became a systems problem. I was running the whole path from cold enquiry to countersigned deal by hand: a quote in one place, a contract pasted together in another, a payment link improvised after signing. It held while it was one market and a handful of deals. The moment I tried to systematize it across borders, every shortcut I'd been getting away with turned into a way to send a client the wrong, legally binding paper.",
    context:
      "Reykjawwwik is a web and design agency. This is the SaaS platform that runs it end to end: a multi-market pricing engine across 10 countries with geo-detection, a lead-to-contract pipeline with an admin CRM, server-side contract generation with per-country VAT logic, and push notifications. It's built on React, TypeScript, Supabase, and Vercel.\n\nThe stakes are specific. The output isn't a marketing page; it's a binding agreement. Get the VAT treatment or a mandatory clause wrong and you've shipped a defective contract to a real client in a country whose rules you have to respect.\n\nThree constraints drove it. It had to be correct per market, and \"per market\" means different tax handling and different mandatory contract language, not a translated string. It had to be operable by a small team, not a back office. And it had to make adding the next country cheap, because the whole reason to build this instead of doing deals by hand was to make market number eleven nearly free.",
    myRole:
      "I'm the founder and system architect of the agency this platform runs. The architecture was mine: modeling the contract as data, deciding where the state machine lived, choosing what to build versus buy. I directed the developers who implemented it rather than writing every line: my job was the decisions and the boundaries, theirs was the build.\n\nI also ran sales myself. That's the part that mattered most for the design, because it made me the first and harshest user of my own pipeline. Every place the flow was annoying or spat out a wrong document, I hit it on a live deal, and that fed straight back into what we changed.",
    decisions: [
      {
        decision:
          "Model the contract as a function of structured data, not a library of templates. Country, package, and VAT in; a localized PDF/DOCX out, generated server-side.",
        why: "The hard constraint was per-country legal correctness across 10 markets, with the demand that the eleventh be cheap. Templates make the contract a copy you maintain per market, so correctness rots every time the base terms change. Treat it as data keyed by country and a market becomes a row of rules. Adding one is a data change.",
        rejected:
          "A folder of per-country templates with merge fields. It's the obvious first move and the fastest way to ship market one.",
        tradeoff:
          "Heavier upfront modeling of what actually varies between markets: tax treatment, mandatory clauses, formatting, before I could generate a single document. I paid that cost knowing it only pays back across many markets, not the first.",
      },
      {
        decision:
          "Make the lead-to-contract flow an explicit state machine in Postgres, and let the two external providers report into that state instead of being the state.",
        why: "Generate, sign, and bill are irreversible steps, and they depend on systems I don't control. The e-sign provider and the billing provider each fire their own webhooks on their own schedule, and those two events have to add up to one outcome: deal done. Let the providers' callbacks be the truth, and a billing timeout in the seconds after a signature leaves a client signed but never invoiced, with nothing in my system that knows the deal is half-finished.",
        rejected:
          "Inferring deal status from whatever the two vendors reported, stitching their webhook streams together at read time and trusting whichever fired last.",
        tradeoff:
          "I carry a state model that has to be reconciled against two independent external systems. That's more code than reading their dashboards. What it buys: a deal that stalls between signing and billing sits in a known, named state I can resume from, instead of vanishing into the gap between two vendors.",
      },
      {
        decision:
          "Buy auth, payments, and e-signature. Build only the pricing-and-contract engine in-house.",
        why: "The constraint was a small team shipping fast. E-signature and billing are deep, compliance-heavy problems where a vendor is years ahead. The pricing, VAT, and contract logic is the actual product: the part nobody else can get right for my markets. So that's where my engineering went.",
        rejected:
          "Building e-signature and billing in-house for full control over the data model and the webhook behavior.",
        tradeoff:
          "I inherited two vendors' data models and their webhook quirks, and real work went into reconciling their callbacks against my own state. For SME volume that was the right trade. It's the line item I'd revisit at high volume.",
      },
      {
        decision:
          "Detect the market at the edge, default to the inferred country to drive pricing through i18n, and always expose a sticky manual override.",
        why: "Geo-detection has to be right often and never trap anyone. Wrong-market pricing with no escape hatch loses a real lead. Defaulting to the inferred market keeps the common path frictionless. The sticky switch covers the traveler, the VPN, and the expat the automation guesses wrong.",
        rejected:
          "Hard geo-detection with no override. Or an upfront country picker that interrupts every visitor before they see a price.",
        tradeoff:
          "More surface to maintain: detection, override, and making the choice persist, against a single forced behavior. Worth it, because both failure modes of the simpler options cost actual deals.",
      },
    ],
    build:
      "I trusted the premise least, so I started there: that a real legal contract could be generated from a row of structured data instead of assembled from a template someone maintains. The smallest honest unit was one country, one package, one VAT rule, producing one correct server-side document. Until I could regenerate that single contract deterministically and trust both the VAT and the mandatory clauses, nothing downstream deserved to exist. Once the generator held, I widened it across the 10 markets by modeling what actually differs between them as rules keyed by country: tax treatment, required clauses, formatting. The test never changed. The same package in a different market has to produce a correct, market-appropriate document with no per-market code.\n\nThen the part that's the real hard problem here: making two external, webhook-driven providers, one for e-signature and one for billing, collapse into a single \"deal done.\" These are async systems I don't own. The e-sign provider calls me back when a document is signed. The billing provider calls me back when an invoice is raised. Neither knows about the other, and neither guarantees it fires once. So I wired both into the Postgres state machine and made every join idempotent. A signature webhook that arrives twice advances the deal exactly as far as one that arrives once. A billing call that times out in the gap right after a signature doesn't strand the deal: the state records that it's signed-and-awaiting-billing, and the reconciliation closes it when billing confirms, or surfaces it for a human if it never does. The whole point of the explicit state is that no arrangement of duplicate, late, or missing callbacks can produce a client who's signed-but-unbilled or billed-but-unsigned and invisible. The happy path was never the risk. The risk was the two providers disagreeing about whether the deal happened.\n\nGeo-detection and the i18n-driven pricing came after that spine was solid, with sticky manual override built in from the start rather than bolted on later, plus the admin CRM to watch deals move and push notifications so the team knows when one needs a person. What stands on it today is one live client site, journeyiceland.is, and three demo sites of invented companies: cars.reykjawwwik.is, tours.reykjawwwik.is and beauty.reykjawwwik.is.",
    evals:
      "I defined success on one operation: take a single deal from enquiry to a countersigned, correctly billed contract in a chosen market, and check the document is the right legal document for that country. Before, that was manual and serial. I assembled the contract, eyeballed the VAT line, sent a signature request, and improvised billing after, with the wrong-market contract being a real failure I'd caught on a live deal, not a hypothetical. After, the same operation runs from structured data: country and package in, correct VAT and mandatory clauses out, signature and billing reconciled against explicit state.\n\nThe method was adversarial replay against the failure modes I actually feared, not a synthetic metric. The ones I cared about most were the disagreements between the two providers, so I fired those at the pipeline deliberately: a signature webhook arriving twice, a billing call timing out in the seconds after signing. Each eval was binary. Did the deal land in one consistent state, or did it split into signed-but-unbilled or billed-but-unsigned? Idempotent joins meant the duplicate signature advanced nothing extra. Explicit state meant the billing timeout parked the deal as resumable instead of losing it.\n\nThis is a private system, so I won't invent numbers. The honest proxies: the engine spans 10 markets from one rule set; one client site and three demo sites run on the same backbone; and the lead-to-contract flow covers the whole path from an enquiry to a signed, billed contract. The delta that matters is per-market cost. Generating a correct contract for an additional country went from bespoke manual work to a data change: the whole point of the architecture, and the thing I was optimizing for.",
    limitations:
      "The build-lean bet is the honest limitation. Buying e-signature and billing shipped the platform fast, but it imported two vendors' data models and their webhook behavior, and a real share of the engineering became reconciling their callbacks against my own state instead of building product. For SME volume that trade is correct, and I'd make it again. At high volume the cost structure and the dependence on a vendor's webhook reliability change, and I'd reassess taking e-signature in-house.\n\nThe geo-detection is right often, not always. That's why the manual override is sticky and not optional: I treated detection as a helpful default, never as ground truth. That's a design admission, not a bug I fixed.\n\nAnd there's a deeper constraint baked into the model: it encodes the markets I researched. The data-driven approach makes adding a similar country cheap, but a market with a genuinely different contracting or tax regime would send me back into the rule model itself, not just a new row. That's the boundary of \"adding a market is a data change,\" and I'd rather name it than oversell it.",
    results:
      'The outcome is operational, not a launch announcement: a SaaS backbone that turns a services business into a repeatable multi-country pipeline. Correct local pricing across 10 markets, a tracked lead-to-contract flow, and a VAT-aware, e-signed, billed agreement at the end of it. What runs on it today: one rule set that covers 10 country markets, six of them open, one live client site (a tour operator, journeyiceland.is) and three demo sites of invented companies for car rental, tours and beauty.\n\nThere\'s a quieter result I value more, because it\'s the failure that started all this. A deal can no longer end up signed-but-unbilled or billed-but-unsigned. The moment a contract is signed and a billing call stalls, the pipeline holds the deal in a known state and resumes it. Before, a hiccup like that was a client with a signature, no invoice, and nobody the wiser. The agency went from "I can do this deal" to "the system carries this deal by the rules of its market," and it either closes the deal completely or tells me exactly where it stopped.',
    principle:
      "Model the binding artifact as data, not as a document you maintain. Once a contract is a function of structured inputs, correctness stops degrading with every market you add, and a new country is a row instead of a rewrite. And when a deal depends on two outside systems agreeing, make your own state the place they reconcile, idempotent at every join, so no sequence of duplicate or dropped callbacks can leave a client half-closed. Correctness you own beats correctness you hope two vendors deliver in the right order.",
    stack: [
      "React",
      "TypeScript",
      "Supabase (Postgres + Auth)",
      "Vercel",
      "Server-side PDF/DOCX generation",
      "Third-party e-signature provider",
      "Third-party billing/payments provider",
      "i18n / edge geo-detection",
      "Push notifications",
    ],
  },
  {
    slug: "energy-audit-field-crm",
    title: "A field CRM that won't generate a wrong funding contract",
    resultsPreview:
      "Field teams ran their whole pipeline from their phones and generated every government-funding contract straight out of the CRM. Nobody filled the document in by hand. The server built each one from the order data, identical every time. I built the system for a client and don't run it today. The decision that made it work: treat the contract as a deterministic artifact the server builds from structured order data, never a document a person fills in by hand.",
    problem:
      "The workflow was: close an energy-audit job, then sit down and build its government-funding contract by hand. The pipeline lived in spreadsheets. The contract lived in a template someone copied and edited per job. The two only stayed in sync as far as whoever was typing that afternoon kept them there.\n\nA salesperson, an auditor, and an admin all touched the same job. Each needed a different slice of it. The spreadsheet showed all of them everything.\n\nAnd a blank or wrong field on a funding contract doesn't read as a draft. It reads as a real, signed answer on a document that unlocks public money. One mistyped value and the application gets bounced; the money behind it stalls.",
    context:
      "It's a CRM for field-sales teams running government-funded energy-audit programs. A 9-stage order pipeline, three roles, automated contract generation, a map view, push notifications, and a performance leaderboard.\n\nThe output documents are government funding contracts. That's what raises the stakes: 'mostly correct' isn't a typo here, it's a failed application.\n\nThree constraints shaped the build. Three roles (salesperson, auditor, admin) share one underlying dataset, but each may see only its slice. The people using it are out in the field, on phones, with flaky connectivity. And every contract has to come out identical in shape, because a funding reviewer reads it as a legal document, not a form draft.",
    myRole:
      "Sole engineer. All of it was mine: the data model, the Postgres row-level security policies, the server-side document-generation service, and the React frontend the field teams used.\n\nThere was nobody to hand the 'why can't this user see this row' question to, and no separate person owning the document layer. So the correctness of the funding contracts sat with me, end to end. The client isn't named here.",
    decisions: [
      {
        decision:
          "Model the order as one record moving through 9 named pipeline stages, and make that stage the single fact documents, notifications, and visibility all read from.",
        why: "Multiple roles touch the same order over unreliable connections. If each feature kept its own idea of where an order was, those ideas would drift. And on a flaky phone, drift means two people acting on stale state. So: one stage field, one place it changes.",
        rejected:
          "A looser status model with independent boolean flags (is_audited, is_approved, contract_sent) that each feature sets on its own.",
        tradeoff:
          "Nine fixed stages are rigid. A genuinely new step in the sales process is a real schema and logic change, not a flipped flag. I took that on purpose. It's what keeps the derived features honest; they have nothing to read but the stage.",
      },
      {
        decision:
          "Put access control in Postgres row-level security, not the React frontend, and write every policy to fail closed.",
        why: "With three personas sharing one dataset, the live question is which rows a given user may see. The only safe place to answer that is the data layer. Put authorization in the client and one bug, or one direct query, leaks the whole table. Fail closed and a missing policy hides data instead of exposing it.",
        rejected:
          "Filtering by role in frontend queries, or in an API layer that trusts whatever role the caller claims to be.",
        tradeoff:
          "Every new feature that reads order data has to be reasoned about against the policies, and debugging visibility means reading SQL predicates instead of stepping through JS. I'll be plain: unlike a sibling project where composed RLS policies bit me with an infinite-recursion bug, this RLS work was the careful, uneventful kind. No dramatic failure. Just a steady tax I paid writing and re-reading predicates on every feature.",
      },
      {
        decision:
          "Generate funding contracts server-side: map structured order fields into a templated DOCX with explicit field bindings, render to PDF, and treat any unmapped or null required field as a hard failure that refuses to emit the contract.",
        why: "The contract is the deliverable that unlocks the money. A blank on a funding application reads as a signed answer, not a gap someone will obviously catch. Explicit bindings, plus hard-failing on nulls, means the system stops and refuses instead of quietly shipping a half-empty document that looks complete.",
        rejected:
          "A visual / WYSIWYG template editor, so non-engineers could reword contracts without a deploy.",
        tradeoff:
          "Code-managed templates are slower to reword. Changing a clause is a commit, not a click. I took that for determinism and reviewability: the template lives in version control, so every wording change is diffable and the layout can't drift between two generated contracts.",
      },
      {
        decision:
          "Drive push notifications and the leaderboard off pipeline-stage events, not off each individual action.",
        why: "If every place that mutated an order also fired its own notification and recomputed standings, the side effects would tangle. And a retry from a phone that just lost signal would double-fire them. Derive it all from stage transitions and you get one trigger point, one thing to trust.",
        rejected:
          "Imperative side effects scattered at each mutation site: send the push here, bump the leaderboard there.",
        tradeoff:
          "Everything routes through the stage model, so that model carries more weight and has to be the piece I trust most. Concentrating the risk there was the point. It does mean a bug in a stage transition is a bug in three features at once.",
      },
    ],
    build:
      "I built the riskiest piece first, on purpose, so it could be wrong while it was still cheap to fix. That was the order record and its 9 stages. Everything else keys off stage, and I wanted to find out early if that model was wrong, not late.\n\nWith stage transitions established as the source of truth, RLS went on top. I wrote the policies persona by persona and composed them with the stage model: a salesperson sees their own orders, an auditor sees the stages relevant to the audit, an admin sees everything, and a missing policy defaults to no access. Composing three personas across nine stages was the slow, fiddly part. Every policy has to agree on which stage a row is in and which persona is asking. Getting that agreement right took patience, not heroics.\n\nThen the document service, which I treated as the highest-correctness unit in the system. Structured fields into a templated DOCX with explicit bindings, rendered to PDF, hard-failing on any missing required field rather than emitting a contract with a hole in it.\n\nOnly once the spine, the policies, and the documents were solid did I build the parts people see: the mobile-first React frontend (React, TypeScript, TanStack Router, Supabase), the map view, push notifications, and the leaderboard. Every one of them reads from the stage model instead of inventing its own state.\n\nThe artifacts that matter are concrete: a versioned DOCX template with named field bindings, a set of fail-closed RLS policies, and a single stage enum the whole app routes through.",
    evals:
      "Success was defined narrowly: a generated funding contract has to be correct every time, because the failure mode is a rejected application, not a cosmetic glitch. So contract generation was the operation I held the line on.\n\nBefore, the contract was hand-assembled per job. The error rate was whatever the human had left in them that day, and there was no single moment where correctness got checked. After, the check moved into the generator: explicit field bindings plus a hard-fail on any unmapped or null required field, so the system can't emit a contract with a silent blank. The shift on that one operation is from 'a person validates each contract by re-reading it' to 'the generator refuses to produce an invalid one.'\n\nI won't claim a percentage I didn't measure. What I can say: the manual assembly step went away, the teams generated the contracts themselves on their phones as part of daily work, and the access rules were checked for all three roles.\n\nThe leaderboard and notifications I treated as derived correctness. If either ever disagreed with the order's actual stage, that was the signal the stage model had a bug. So they doubled as a cheap consistency check on the spine.",
    limitations:
      "RLS was the right call for correctness, and it carries a cost I won't hide. Every new feature that reads order data has to be reasoned about against the policies. And when someone asks 'why can't this user see this row,' the answer lives in SQL predicates, not in readable application code. For a small team and three personas, that tax is acceptable.\n\nPast three personas, or if the visibility rules turned more conditional, I'd pull authorization out of inline RLS into an explicit, testable policy layer I could unit-test in isolation. Debugging composed predicates by hand doesn't scale.\n\nThe code-managed templates are the other honest trade. When the client wanted a clause reworded, it took a deploy, and I chose that knowingly. If wording started changing often, I'd revisit it, probably toward a reviewed template-data layer rather than a free WYSIWYG editor, so I keep determinism without turning every reword into an engineering ticket.\n\nThere is also no automated test suite. A broken rule would show up in use, and that is late for a document that unlocks money.",
    results:
      "It shipped as a working field CRM that the teams used daily on their phones in 2026. The manual contract-assembly step went away. Instead of closing a job and then hand-building the funding contract, the contract came out of the order data, the same shape every time, and the system refused to emit one with a blank where a signed answer belongs.\n\nThe pipeline went from scattered spreadsheets where everyone saw everything to a single record where each role sees only its slice. The people in the field generated compliant funding contracts themselves, without a desk in the loop.\n\nNo benchmark number here. Just a whole human step the system absorbed, and a source of truth that stopped being everyone's spreadsheet and became one pipeline of record.",
    principle:
      "When the document is the deliverable that unlocks the money, make the system refuse to produce a wrong one rather than trust a human to catch it. Push correctness down to the layer that can fail closed. And pay the tax that buys, without pretending it's free.",
    stack: [
      "React",
      "TypeScript",
      "TanStack Router",
      "Supabase (Postgres)",
      "Postgres row-level security",
      "Server-side DOCX/PDF generation",
      "Map view",
      "Push notifications",
    ],
  },
  {
    slug: "flyt-pooled-container-money-state-machine",
    title: "Pooling buyers into one container without ever stranding a deposit",
    resultsPreview:
      "Flyt is my freight and group-import marketplace for Iceland: carriers bid on posted deliveries, and buyers pool into one shared container to split import costs. On the pooling side I built a deposit that refunds itself if the container never fills, backed by an explicit Postgres state machine. It's built so that nobody is charged twice and no deposit goes missing. Development is paused today: the pages are online, and the database behind them has been asleep since 19 November 2026.",
    problem:
      "Importing a single item to Iceland quietly punishes you. You find the thing you want at an EU retailer, then shipping one small parcel costs nearly as much as the item, customs and VAT land on top, and the price you actually pay looks nothing like the sticker.\n\nEveryone here knows the workaround. Wait until a few people want things from the same region, put it all in one container, split the freight.\n\nBut the moment you organize that pooling for strangers, it stops being a logistics problem and becomes a money problem. Whose deposit are you holding? What happens to it if not enough people join and the container never ships? If someone backs out on day six, who eats the gap?\n\nI kept picturing the same failure, the one that kills schemes like this. A buyer pays to reserve a slot. The campaign quietly fizzles. Three weeks later they email asking where their money is. On a price-sensitive purchase, one stranded refund and the reputation is gone.",
    context:
      "Flyt (flyt.is) is my own venture, a freight and group-import marketplace for Iceland. It has two sides. On the carrier side you post a delivery, verified carriers send their prices, and you pick one. On the group-import side, buyers pool into a shared container under deposit-and-refund logic, with on-demand cross-border VAT import quoting and an admin dashboard for live campaign tracking. This study goes deep on the harder of the two: the money mechanics of pooling.\n\nThe stakes aren't cosmetic. A marketplace like this holds other people's money, in a market where freight is expensive and people are already nervous about import costs.\n\nA few constraints shaped everything. Correctness on the money flow is non-negotiable; a double-charge or a stranded deposit isn't a bug you apologize for, it's trust you don't get back. The landed cost has to be believable enough that a careful buyer commits. The data is messy in the ordinary way: campaigns partially fill, people cancel, timing is awkward. And because it's a marketplace, it only works if campaigns actually reach the threshold to ship.",
    myRole:
      "Solo. My own venture, built end to end: the pooling mechanic, the deposit-and-refund state machine, the landed-cost quoting rules, the admin dashboard, and the data model under all of it. No hired devs, no contractors. The decisions below are mine, including the ones I still argue with myself about.",
    decisions: [
      {
        decision:
          "Run the freight side as a carrier-bidding marketplace. Post a delivery, verified carriers bid, the customer picks.",
        why: "Freight pricing in Iceland is opaque and quote-by-quote. Letting carriers compete on a posted delivery turns an ask-around process into a set of real, comparable prices fast. That's the reason to use a marketplace instead of calling one carrier.",
        rejected:
          "Publishing my own fixed rate card. Simpler for the buyer, but I'd be guessing every lane's true cost, so I'd either overcharge or eat the gap. That's owning pricing risk that isn't mine to own.",
        tradeoff:
          "A bidding marketplace needs enough verified carriers to produce competitive bids, so it carries a cold-start cost on the supply side. I took that trade. Real competing bids are the product; a made-up rate card isn't.",
      },
      {
        decision:
          "Use deposits with conditional refunds as the pooling mechanic: collect a deposit to reserve a slot, refund automatically if the campaign doesn't fill.",
        why: "Pooling only works if commitment is real. A reserved slot has to mean something, or the campaign math is fiction. The deposit is the commitment signal; the automatic refund is what makes committing rational for a nervous buyer.",
        rejected:
          "Two of them. Charging only on confirmation, once the container is confirmed to ship, means nobody is actually committed, so campaigns never reach the threshold and you can't tell a real slot from a maybe. Full upfront payment flips all the risk onto the buyer for a container that might never leave. On a price-sensitive import, that's the friction that kills sign-ups.",
        tradeoff:
          "The deposit model only earns trust if the refund is flawless. So I bought myself a refund state machine that must never double-charge and must never strand a deposit. I traded a simple payment flow for a hard correctness problem, on purpose.",
      },
      {
        decision:
          "Compute landed cost (item + shipping + customs + VAT) from structured per-category rules, with VAT rate and customs treatment encoded per category, instead of a flat percentage markup.",
        why: "The quote is what a buyer commits money against. On a price-sensitive purchase, a flat markup is wrong often enough that the gap between the quote and the real landed cost erodes trust right when you need it most. Per-category rules keep the number close enough to believe.",
        rejected:
          "A flat percentage on top of the item price. Trivial to build, and wrong in both directions across categories. Sometimes it overquotes and scares the buyer off. Sometimes it underquotes and leaves someone angry at delivery. Either way you lose trust.",
        tradeoff:
          "Per-category rules mean ongoing maintenance. Every category I encode is a rule I now own and have to keep correct as treatment changes. I took the maintenance burden in exchange for quotes a careful buyer will actually trust.",
      },
      {
        decision:
          "Make campaign, slot, and deposit state in Postgres the single source of truth, with money events driven by explicit state transitions.",
        why: "On a money flow, the answer to 'what should happen to this deposit right now' has to come from one authoritative place, not from scattered flags or the timing of a webhook. If state is the source of truth, 'refund on no-fill' is a transition I can define, test, and reason about. Not an event I hope fires once.",
        rejected:
          "Letting payment-provider events or ad-hoc booleans drive the money logic directly. That's the path where a retried webhook double-charges, or two flags disagree and a deposit ends up in limbo, owned by no state at all.",
        tradeoff:
          "More upfront modeling, and stricter discipline about what counts as a valid transition. Adding a feature is slower when every money-touching change has to go through the state model. That's the cost of sleeping while you hold other people's deposits.",
      },
    ],
    build:
      "I built the money side smallest-unit-first, because the money side is the part you can't ship hopeful. The first real artifact wasn't the marketplace UI. It was the campaign/slot/deposit model in Supabase Postgres: the states a slot can be in, and the legal transitions between them.\n\nRefund and fill are transitions on that model, not things that happen when a payment event arrives. So the question of what a deposit is owed at any moment is always answerable from the database, never reconstructed from a log.\n\nFrom there I worked outward. First the deposit-to-reserve flow, then the two paths that actually matter: the partial-fill path, where a campaign closes without reaching its threshold and every deposit refunds, and the cancellation path, where a buyer backs out before fill.\n\nThe landed-cost quoter went in as its own piece, with structured per-category rules for VAT and customs instead of a flat percentage, so the number a buyer commits against is computed, not guessed.\n\nThe admin dashboard was the safety net I built for myself: live campaign tracking plus bulk notifications, so a campaign in a wrong state is visible to me right away instead of surfacing through a complaint.\n\nThe stack stayed deliberately boring. React and TypeScript on the front, Supabase (Postgres) as the source of truth, Vercel for deploy. That way my attention went to the state machine, not the infrastructure.",
    evals:
      "Success here had one bar: the money logic is correct on the paths where it's tempting to be wrong. Not \"the happy path works\"; the happy path is never the problem.\n\nI defined success as the partial-fill path and the cancellation path behaving correctly, with no double-charge, no stranded deposit, and every refund owed actually issued. I checked the logic against those cases specifically: a campaign that fills, a campaign that doesn't, a buyer who cancels mid-campaign, and the awkward timing in between.\n\nThe method was to drive those transitions through the state model and confirm the resulting money state matched what the model said it should be. The admin dashboard was the live second check. Because it surfaces campaign and deposit state directly, a wrong state shows up as something visibly wrong the moment it happens, not weeks later in an email.\n\nThere is no transaction count or revenue number here, because I have none I could back up. The bar was zero mistakes with money when a container fills and when a buyer cancels, and that's what I built and tested against.",
    limitations:
      "Four honest ones.\n\nFirst, the landed-cost quoter is built for the common import categories and it's good there, but it doesn't cover every exotic edge case. Some unusual customs treatments fall outside the encoded rules. I'd rather quote well for the cases people actually buy than vaguely for all of them. That's a deliberate choice, not an oversight, but it's a real limit.\n\nSecond, it's built for SME-scale volume. The design assumptions are about that scale, and I haven't stress-proven the money state machine under genuinely high concurrency on a single campaign.\n\nThird, the one I'm least able to engineer my way out of. It's a marketplace, so the cold-start problem is baked in. The whole mechanic depends on enough buyers showing up to fill a campaign, and no amount of correctness in the refund logic creates demand. If I were doing it again I'd think harder about seeding the first campaigns, instead of assuming a clean refund experience alone would pull liquidity.\n\nFourth, it isn't running. The database is asleep, so flyt.is shows its pages and takes no orders.",
    results:
      "What I have is a pooling mechanic where the failure mode that kills these schemes can't happen quietly. If a campaign doesn't fill, the deposits refund automatically, as a consequence of the state model, not because someone remembered to process them.\n\nThe operational value is concrete. Working out who's owed what when a campaign collapses, going down a list issuing refunds by hand while hoping you don't pay someone twice or miss someone entirely, is exactly the kind of manual reconciliation that goes wrong. Here it's a defined transition the system performs. A multi-row manual refund pass becomes an automatic consequence of the campaign's state.\n\nAnd because the admin dashboard surfaces live campaign and deposit state, the human anecdote is the absence of one. Instead of learning a campaign went wrong from a buyer asking where their money is, I'd see the wrong state on the dashboard first. For a one-person venture that would hold strangers' deposits, the system noticing before the customer does is the whole game.",
    principle:
      "On a money flow, model the states first and let the money follow them, never the other way around. If 'what is this person owed right now' can only be reconstructed from logs and timing, you don't have a refund feature. You have a future apology.\n\nThe cold-start problem is the honest counterweight. No state machine solves liquidity for you, so don't let clean correctness convince you you've solved demand.",
    stack: ["React", "TypeScript", "Supabase (Postgres)", "Vercel"],
  },
  {
    slug: "ai-native-workshop-management",
    title: "A workshop AI for a trade I'd never worked in",
    resultsPreview:
      "Live at a real repair shop: quoting, calendar, SMS, and customer approvals, all running in production. I don't come from the mechanic's trade, so I built it on the shop floor and let a working mechanic define what a correct answer is; the hardest lesson landed after launch, when thin usage turned out to be an adoption problem, not a feature one. Underneath it's real engineering too: labor times computed from the shop's own closed jobs instead of a model's guess, about 92% of input tokens served from cache, a 12,857-code diagnostic lookup that answers in zero tokens, and an adversarial multi-agent audit that logged 124 findings and shipped 63 fixes within the week.",
    problem:
      "Ask a small workshop how long a timing-belt job takes on a ten-year-old Yaris and you get an estimate from memory. A different one depending on the day, and on who picks up the phone. Quotes lived in people's heads and chat threads. Bookings lived on paper. Nothing the shop learned on one job made the next quote any smarter.\n\nI don't come from this trade. When I started I couldn't have told a timing belt from a serpentine one, so the first problem wasn't technical at all. I had no standing to guess what a mechanic actually needs.\n\nThe real problem only showed up once I understood it from the floor, and it wasn't 'build a booking app'. A working shop produces precise operational data every day: real labor times, real parts, real outcomes, and all of it was evaporating. Meanwhile every 'AI for workshops' pitch I saw wanted to point a chatbot at that and let it guess.\n\nA guessed price on a real invoice isn't a feature. It's a liability with a chat interface.",
    context:
      "The shop is a real one-lift garage in Keflavík that my company shares infrastructure with. Non-technical owner, phones-first, customers who speak Polish, Icelandic and English.\n\nBecause I don't come from the trade, I did the unglamorous thing first. I spent time on the floor, sat with real jobs as they came through, and worked the problems out next to the mechanic instead of interviewing him once and disappearing to code. The assistant's master-mechanic voice came straight out of that. It's built from a working mechanic's own spec for how a 25-year pro reasons about a fault, not from my idea of one.\n\nI also ran structured research into the trade's real pains: more than sixty documented pain points, narrowed to the ten with the hardest evidence. So the roadmap answered problems mechanics actually have, not the ones I assumed.\n\nThe constraints were the small-business kind, and unforgiving. The system had to be trustworthy enough to send real SMS to real customers with real prices attached. It had to run on managed infrastructure, because nobody babysits servers between oil changes. And it had to be useful to a mechanic mid-job, which means fast, grounded answers, not essays.\n\nI set one design law before writing a line of code, and it shaped everything after: hard facts live in SQL, context lives in vectors, and the model never gets to invent either.",
    myRole:
      "I designed and built the whole system solo: the schema, the row-level security policies, the edge functions, the assistant pipeline, the cost model, and I run it in production.\n\nOne thing I want to be precise about: I'm the engineer, not the mechanic. I didn't fake domain expertise I don't have. I went and got as much of it as an outsider can, by working next to someone who has it, and I let his knowledge define what 'correct' means for the shop-floor answers, not mine.\n\nI also trained the shop on the system and take the support calls myself. So every rough edge comes back to me as a phone call. That feedback loop is what turned the adoption problem from an opinion into a spec.\n\nSince then the immersion has gone further than I planned: when the operation needs cover I run the day-to-day myself: rental and garage both, bookings, customers, coordination. Still not a mechanic. But the business no longer stops when one person is away, and I understand the workflows I'm automating from the inside.",
    decisions: [
      {
        decision:
          "Compute labor-time estimates from the shop's own closed jobs, not the LLM, a live SQL view that falls back three levels: make+model, then make, then global.",
        why: "Every closed job makes the next quote smarter, at zero tokens and with no room to hallucinate. The database learns, so the model doesn't have to pretend it knows.",
        rejected:
          "LLM-generated estimates with a disclaimer, or static industry labor-time tables. The first guesses. The second doesn't know this shop or the mechanic working in it.",
        tradeoff:
          "There's a cold-start problem baked in. With few closed jobs the medians are thin, and that's what the fallback chain handles. Early estimates lean on the broader buckets and say so, instead of faking confidence.",
      },
      {
        decision:
          "Split the assistant into two paths. Bare diagnostic codes and plates skip the LLM entirely and hit a database function over a 12,857-code table; everything else goes to the model.",
        why: "A mechanic typing P0301 doesn't want prose. They want the answer in under a second, and a deterministic lookup shouldn't cost tokens or latency.",
        rejected:
          "Routing everything through the model for a 'consistent experience'. Consistent, yes, but also slower and more expensive at the exact moment speed matters most.",
        tradeoff:
          "Two code paths to maintain, plus a router that has to tell a lookup from a question. The zero-tokens badge in the UI keeps me honest about which path actually fired.",
      },
      {
        decision:
          "Ground the assistant's retrieval in this shop's own history, on Postgres pgvector, isolated from every other system I run, with a hard minimum-similarity threshold.",
        why: "Client-data separation isn't optional. And an audit showed that piling on more knowledge-base documents without a similarity floor made answers worse and costs higher. That's retrieval noise, not knowledge.",
        rejected:
          "One shared vector index across my projects: cheaper, simpler. And thresholdless top-k retrieval, which is the default everyone ships.",
        tradeoff:
          "Sometimes the assistant says it doesn't have enough context, where a looser retriever would have mumbled something plausible. I'll take the honest gap over the confident mumble.",
      },
      {
        decision:
          "Make row-level security the only barrier, and keep prices physically out of the mechanic-facing query paths, behind narrow security-definer functions.",
        why: "If a role should never see pricing, the safest design is a query path that can't return it. Not a UI that politely hides it.",
        rejected: "App-layer filtering. It's one forgotten WHERE clause away from a leak, forever.",
        tradeoff:
          "RLS policies interact in non-obvious ways and are harder to reason about. I paid for that in audit findings. Still the right wall to load-bear.",
      },
      {
        decision:
          "Cache the whole conversation rather than just the system prompt, and route between a light and a heavy model by task weight.",
        why: "Multi-step repair conversations reuse almost all of their context. Moving the cache breakpoint put about 92% of input tokens on cache, measured in production, not estimated. That cut the cost of multi-step replies by roughly 70%.",
        rejected: "Default prompt caching, and a single 'best' model for everything.",
        tradeoff:
          "Cache-aware prompt structure limits how freely I can reorder context, and a model router is one more component to test. Worth it at these margins.",
      },
      {
        decision:
          "Treat adoption as an engineering problem. When the shop barely touched the richer features, I redesigned the workflow down to one tap instead of shipping more capability.",
        why: "A usability pass caught the signal early. The live data was nearly empty: a handful of jobs, no photos, no inspections, barely any mechanic use. The honest read wasn't 'we need more features'. It was a workflow-adoption gap. A mechanic under a car won't fight a buried dropdown or read a long AI answer, however good it is, and unused capability is worth zero. So the leverage was in removing friction, not adding surface.",
        rejected:
          "Reading the thin usage as 'needs more features' and building more, the reflex that makes software look great in a demo and go dead on the floor. And blaming the users, which is the same mistake in a different hat. People don't resist tools, they resist friction.",
        tradeoff:
          "I spent build time collapsing flows instead of shipping new ones. A one-tap next-stage button replaced a status dropdown. Assistant replies dropped from about 3,400 to 1,100 characters, with the detail moved one tap away. Follow-ups became big buttons a greasy thumb can hit first try. It shows up as less visible progress and a slower feature count. But usage is the only thing that turns a build into a system someone actually runs.",
      },
    ],
    build:
      "React 19 and TypeScript with TanStack Router on the front. Supabase underneath: Postgres with pgvector for retrieval, plus auth and storage, and Deno edge functions running the assistant pipeline, SMS and web push. Claude does the reasoning on a light/heavy model split, Voyage does the embeddings, Twilio sends the SMS, Sentry watches production. As of September 2026: about 86 tables, 30 edge functions, 4 roles, 177 migrations. The critical-path bundle went from 780KB to about 140KB gzipped along the way, because a workshop phone on a workshop connection is the real target device.\n\nThe part I'd point at is the assistant's reliability layer. The model's inline links and diagrams get verified after generation with real HTTP checks before they reach the mechanic, since models fabricate video links with total confidence. And when the hosted web-search tool throws an upstream error, the assistant degrades to local tools instead of returning a 500 to someone standing under a car.\n\nThe other half of the build isn't in the stack list, and I underrated it at the start: the work that made a busy shop actually use the thing. Once the usage signal came in, I collapsed the multi-step status change into a single next-stage tap, made the assistant answer short by default with the depth one tap away, and turned its follow-ups into large buttons a greasy thumb can hit first try. None of that ships as a new feature. All of it is the difference between a tool that gets opened and one that gets closed.",
    evals:
      "Three ways, in increasing order of honesty.\n\nFirst, end-to-end security tests run as a user, not as a query. Log in as a mechanic, try to read prices and other people's jobs directly, get zero rows back. Proven, not assumed.\n\nSecond, an adversarial multi-agent audit: eight analyzer agents over the codebase, then parallel fixer agents. It logged 124 findings, 20 of them serious, and 63 fixes shipped within the week, including a real filter-injection bug in customer search that no amount of manual clicking would have surfaced.\n\nThird, the strictest harness I know: the shop uses it every day. A wrong labor estimate or a failed SMS turns into a phone call from the owner within hours.\n\nThere's a fourth eval I didn't plan for and now trust most: whether the shop actually uses the thing. Early on the answer was 'barely'. That was the most useful result the project produced: it told me the gap was adoption, not features, and pointed the next month of work at friction instead of capability. Usage is a harsher grader than any test suite. It can't be gamed, and it doesn't care how elegant the code is.",
    limitations:
      "The audit backlog is honest. A set of lower-severity findings got triaged and deferred rather than fixed in the same week, and it's tracked openly instead of pretended away.\n\nThe learning loop has a built-in cold start. A shop that has closed forty jobs teaches the system far more than one that has closed four, and early estimates show it.\n\nOne meta-lesson cost real money. An agent in the audit fleet defaulted to a heavier model than intended and burned budget on verification passes. So every agent call in my tooling now pins its model explicitly.\n\nTwo more. I'm still an outsider to this trade: I've narrowed the gap by working next to someone who isn't, but there are failure modes a lifelong mechanic would smell that I'd only catch after they bite. That's why the domain answers are grounded in his spec, not my judgment. And adoption is never finished: a habit you engineered once erodes the first time you add friction back, so every new feature now has to justify the taps it costs, not just the capability it adds.",
    results:
      "The shop runs on it daily: quoting, calendar, customer SMS, the approval flow. Every closed job feeds the labor-time view that prices the next one, so the system is measurably smarter this month than last, at zero marginal cost.\n\nThe engineering wins are measured, not vibes. About 92% of input tokens from cache on multi-step conversations. Roughly 70% cost reduction on those replies. Instant zero-token answers for the most common mechanic queries. And a security model that survived an adversarial audit with the serious findings fixed in days. It's also where my 'hard facts in SQL, context in vectors' rule earned its keep: I've reused it in every AI build since.\n\nBut the result I'd put first is the one I didn't expect going in. I built a correct system for a trade I can't work in myself, and it still nearly went unused, until I stopped treating adoption as someone else's job and engineered it like the rest of the stack. A tool a busy shop keeps open, in a domain I had no standing in a year ago, beats any number on the cache hit rate.",
    principle:
      "If you build for a trade you don't come from, your judgment isn't the source of truth. Go stand where the work happens. Let the people who do it define what 'correct' means. Then treat getting them to actually use what you built as the last and hardest engineering problem, not a training afterthought.\n\nThe cleverest system scores zero the day the shop stops opening it. Build for the hands that will use it, ground the facts in something that can't hallucinate, and earn the habit. In that order.",
    stack: [
      "React 19",
      "TypeScript",
      "TanStack Router",
      "Supabase",
      "pgvector",
      "Postgres RLS",
      "Deno Edge Functions",
      "Claude (light/heavy routing)",
      "Voyage embeddings",
      "Twilio SMS",
      "Web Push",
      "Sentry",
    ],
  },
  {
    slug: "autonomous-outreach-agent",
    title: "A cold-email agent built so it could never send twice",
    resultsPreview:
      "For six weeks, from 11 May to 19 June 2026, it ran a real cold-email campaign on business days: it researched companies, wrote and sent the emails, caught replies and bounces, and rewrote its own writing rules as it went. The engineering that mattered was defensive: three independent layers of double-send protection, a bounce and out-of-office sweep before each run, and a self-review that turned each batch's mistakes into permanent rules. It opened real conversations with Icelandic companies and never sent the same email twice. The check for replies failed once, and since September 2026 that check is a program of its own.",
    problem:
      "Cold outreach is easy if you don't care about your name. I did. The sender was my own company's domain, and the market is Iceland, small enough that any recipient might know every other one. And the agent would run with nobody watching.\n\nThe naive build is easy and dangerous: an LLM that writes flattering emails, a cron job that sends them. But the real problem isn't the writing. It's state. How does an unattended system stay sure about who was contacted, who bounced, who replied, and who must never be emailed again, when any of its own writes can fail silently mid-run? Get that wrong once and the same busy person gets the same pitch twice. In a market this size, word travels.",
    context:
      "The campaign sold eco paper cups for MAS Prints to Icelandic cafés, hotels, canteens and attractions. The list was several hundred companies, tiered by value.\n\nThe operating rules were strict. Five new companies a day, business hours only, Icelandic public holidays respected, hard caps per domain. And one line it was never supposed to cross: the moment a real human replies, automation stops and I take over. It crossed it once, and I come back to that below.\n\nNone of it ran on new infrastructure. A scheduled agent, Gmail through a tool integration, the contact queue and daily drafts as plain Markdown files on disk, push alerts to my phone. Things I already had.",
    myRole:
      "I designed the system and its guardrails, wrote the operating prompt it runs on, and read its logs. The agent did the daily work. I did the engineering that made it safe to leave alone.",
    decisions: [
      {
        decision:
          "Make double-send protection three independent layers that must all clear: a permanent block list with per-domain caps, the queue status, and draft files written to disk before sending as the ground truth.",
        why: "Any single record can be wrong. A status write fails silently, and the next run happily re-sends. Independent layers fail independently, so the expensive mistake needs all three to fail at once.",
        rejected:
          "Trusting the mailbox's Sent folder. What killed that idea: the Gmail integration over IMAP never searches Sent. The query returns zero even for mail that definitely went out. If I hadn't tested that assumption, the safety check would have approved every duplicate.",
        tradeoff:
          "More bookkeeping per email, and the occasional false skip. In outreach a skipped email costs a day; a duplicate costs the domain its credibility.",
      },
      {
        decision:
          "Start every run by looking backward: search the previous seven days for bounces and out-of-office replies before doing anything new.",
        why: "The agent doesn't run on weekends. Bounces do. Guessed addresses at small Icelandic firms bounce constantly, and each bounce kicks off a hunt for the company's real general inbox before any resend is allowed.",
        rejected:
          "Handling bounces only right after sending. That catches the fast SMTP rejections. The slow half arrives hours later, when the run is already over.",
        tradeoff:
          "Every session pays a fixed cost reading old mail before it does anything new. Worth it: the bounce-to-alternative-address cycle recovered contacts that would otherwise have been dead ends.",
      },
      {
        decision:
          "Give hook research a quality gate: a nine-step search pipeline to find something real about the company, then a hard green/red call. 'No hook' is an allowed result.",
        why: "The worst cold email opens with a forced compliment. A hook only works if the bridge to the product is one natural, observational sentence: state the fact, ask the question, don't draw the conclusion for the reader.",
        rejected:
          "Letting the model find something nice to say every time. That's how you get 'congratulations on the new hire... anyway, about your cups'.",
        tradeoff:
          "Plenty of emails shipped hookless. A plain opener beats a fabricated one, and the reply log agreed.",
      },
      {
        decision:
          "Make the agent review its own output after every batch and write generalized rules back into its own operating prompt.",
        why: "The same mistakes kept showing up as categories, not one-offs: presumptuous hooks, sales-deck phrasing, idioms a non-native English reader would trip on. So the self-review after each batch has to produce a rule, not a single fix. That compounds.",
        rejected:
          "Me editing every draft, which doesn't scale and defeats the point. Or a static style guide, which goes stale the day it's written.",
        tradeoff:
          "The operating prompt grows and needs occasional pruning, and the self-review costs tokens every batch. That's the difference between an agent that runs and one that gets better.",
      },
    ],
    build:
      "The whole system is a scheduled agent driven by a long operating prompt. No custom backend at all, which was itself a decision. The queue, campaign notes, templates and daily drafts live as Markdown in my knowledge vault, written through a file-access layer. Gmail runs through a tool integration. Company research is web search with site-restricted queries against Icelandic media. Alerts go to my phone.\n\nThe weekday pipeline runs in a fixed order. First the retrospective bounce and out-of-office sweep. Then the holiday and business-hours check, then any drafts left pending from earlier runs. Then reply detection, both thread-based and domain-based, filtered through a multilingual auto-reply list.\n\nOnly then does it pick five new companies by tier, under the domain caps. It hunts down missing general inboxes, researches and gates the hooks, and writes the emails under hard word limits: 120 words cold, 80 for a general inbox, 60 for a follow-up. Drafts get saved to disk, then sent. After that, a post-send bounce check, the self-review, and a line appended to the learnings log.",
    evals:
      "The logs were the eval. Every run recorded what it sent, what it skipped and which layer blocked it, and what the self-review corrected. That's how the real bugs surfaced. A company with two web addresses still had two rows waiting to be written to after it had already answered. A genuine reply was nearly missed because it came from a different person than the one I'd contacted. And the worst one got through: a shop declined on 14 May, the check didn't see it, and two more emails went out. Each became a named rule.\n\nThe metric that actually matters is simpler: real humans replying. The campaign opened conversations with exactly the tier of companies it was built for, including a national attraction and the operations manager of a nationwide franchise. Each landed on my phone within minutes as a hot lead.",
    limitations:
      "Reply detection is only as good as the mailbox's search. The IMAP quirks forced real workarounds: plain keyword queries only, because quoted phrases and OR operators silently break the search.\n\nHook research burned real time for modest hit rates. Most small companies in a small market generate no news, so there's often nothing to find.\n\nAnd the system never crosses the line into replying for a human. The moment someone answers, automation ends. So throughput is capped by me, on purpose.",
    results:
      "Six weeks of sending on business days against a queue of several hundred companies, without a single duplicate. Bounces recycled into corrected contacts on their own, out-of-office replies rescheduled around real return dates, and warm conversations opened with the exact companies the campaign was built to reach.\n\nWhen the campaign wound down, I wrote its rules down as a playbook. In September 2026 the most important one became a program. Before an email leaves, it reads the mailbox, the archive and the spam folder included, and refuses to send if anybody from that company has answered in the last 90 days, from any address. If it can't check, it doesn't send. The smaller campaigns I run now start with that brake in place.",
    principle:
      "In an autonomous system, the writing is the easy 20%. The rest is state discipline. Assume every external check can lie, assume every write can fail, and design so the expensive mistake, emailing a human twice, is structurally impossible instead of merely unlikely.",
    stack: [
      "Claude (scheduled agent)",
      "Gmail integration",
      "Markdown-as-database",
      "Web research pipeline",
      "Multilingual reply detection",
      "Push alerts (ntfy)",
      "Holiday-aware scheduling",
      "Self-amending prompt rules",
    ],
  },
  {
    slug: "reykjawwwik-delivery-machine",
    title: "One engine that turns a brief into a priced, contracted, live site",
    resultsPreview:
      "Nine niche packs, six live markets and a 14-stage pipeline, all reading from one pricing file. A discovery call now ends with a priced, scoped offer on the screen instead of a promise to send something over, and the build starts from a pack that already runs. The delivery half does what I built it to do. It also outran the sales half: one client is live on the subscription and the paid funnel sits paused, so what's short is demand, not throughput.",
    problem:
      "Every new client site started from zero. I'd re-decide which sections the page needed, re-quote from feel, re-write the same contract with different names in it, and re-explain the same process on the same kind of call.\n\nPricing lived in my head and in a spreadsheet. So the number I said on a call and the number in the offer email weren't always the same number, and when I changed one I didn't reliably change the other.\n\nNothing compounded. What I learned building the third site didn't make the fourth one faster, because the fourth one started from a blank editor again. A brief turning into a weekend is fine once. On a monthly subscription, where one price has to cover twelve months, it isn't.\n\nI was the bottleneck at every stage, including the stages that were just typing.",
    context:
      "Reykjawwwik is my own venture: websites on a monthly subscription for small firms in Iceland and Polish-owned firms across the Nordics. Not one-off projects. The client pays monthly, so the margin lives entirely in how repeatable a build is.\n\nThe positioning is the middle gap, above a DIY site builder and well below an Icelandic agency. That sets a hard ceiling on hours. A site that takes an unbounded number of hours is a site I lose money on for a year.\n\nThe team is me and a developer, with an external bookkeeper handling invoices. The clients are non-technical, buy on a call, and want the thing handled rather than explained. Nobody's going to log into a CMS.\n\nThe business also runs in the client's own language across six markets with different currencies, different local booking tools, and different competitive floors. The salon booking system I plug in for Iceland isn't the one a Swedish or Polish salon already uses.",
    myRole:
      "I designed and built the platform. No other developer on it. The data model, the pricing catalog, the offer configurator, the 14-stage pipeline, the contract and e-signature flow, the queued transactional email, the multi-market pricing and attribution: those are mine, and so are the trade-offs below.\n\nWorth being precise about how it's built. The app runs through Lovable's build pipeline on managed Supabase, so plenty of the code is generated rather than typed by me. What I own are the decisions the generator can't make: what the schema looks like, what a stage is allowed to do, where the price comes from.\n\nI also set the catalog itself. What's in each pack, what a block costs, what the delivery promise is, where the scope line sits.\n\nOn an actual client deal I run discovery and the offer. The pipeline hands the build and the client review call to a developer, and my job there is the boundary he works inside. I'm not going to claim those sites as things I coded.",
    decisions: [
      {
        decision:
          "Ship nine fixed niche packs instead of designing each site from the brief. Salon, beauty, restaurant, guesthouse, car rental, tours, tradesperson, auto workshop, coach.",
        why: "Two sites in different trades differ in a handful of decisions, not in everything. Once a pack holds the pages, the default blocks, the local booking tool it plugs into, the discovery questions and the answers to the usual objections, a discovery call turns into a configuration and the build starts from something that already runs.",
        rejected:
          "Designing each site to the brief, which is how the agencies I'm priced against do it. Higher ceiling per deal, and it flatters the client.",
        tradeoff:
          "A business that doesn't fit a pack gets a worse deal than one that does. There's a Custom option and it's the slowest, least profitable path through the system. The pack also shapes the site more than the client's taste does. I say that on the call rather than pretend otherwise.",
      },
      {
        decision:
          "Keep the whole catalog in one code file (packs, blocks, add-ons, hourly rates, delivery days, per-country prices) and generate everything downstream from it, including the reference text the AI assistants answer pricing questions from.",
        why: "The same numbers surface in the configurator, the offer, the contract and the assistants. A second copy goes stale, and it goes stale in front of a client. Building the assistant's price sheet from the same file means it can't quote last month's price.",
        rejected:
          "Prices in the database, edited from the admin UI. Faster to change, no deploy needed, and it's what most people would expect.",
        tradeoff:
          "A price change is a code change and a deploy, not a click. There is a soft override layer in the database for one-off edits, but it sits on top of the code values and there's a reset that drops it back to them, so the file stays the record.",
      },
      {
        decision:
          "Set the base monthly price per market explicitly instead of converting one base price by exchange rate.",
        why: "Conversion produces prices nobody would put on a page, and it moves the price under the client's feet between the call and the invoice. Each market also has its own competitive floor, and the strategy is to enter below it and raise later. That's a positioning number, so a person picks it.",
        rejected:
          "One base price converted at the live rate. Automatic, self-maintaining, one line of code.",
        tradeoff:
          "A hand-maintained table I have to revisit market by market, and prices that drift apart as currencies move. Add-ons, upgrades and hourly work still scale proportionally off each market's base, so only the base needs judgment.",
      },
      {
        decision:
          "Put the operating script inside the pipeline, not just the state. Each of the 14 stages carries what to do now and roughly what to say to the client.",
        why: "The order-of-operations knowledge was the thing living only in my head: when the deposit invoice goes out, what to promise about timing, how to phrase the change-order conversation. State alone doesn't move a deal, and I wanted the process runnable without me in the room.",
        rejected: "A Kanban board with named columns. Standard, free, usable on day one by anyone.",
        tradeoff:
          "The copy is Polish and written for one staffing model: me on discovery and the offer, a developer on build and review, a bookkeeper on invoices. It's an operating manual for this business rather than a CRM anyone could adopt, and changing the flow means changing code.",
      },
      {
        decision:
          "One revision round inside scope. Anything new becomes a signed change order before work starts.",
        why: 'On a subscription the margin is bounded scope. "While you\'re in there" is what turns a 14-day build into a two-month one at the same price for the next twelve months.',
        rejected:
          "Absorbing the small extras to keep the client warm, which is what you want to do and what most people do.",
        tradeoff:
          "You have to say no at the moment the client is most excited about their new site, on the review call. And it puts a signature step in front of something they experience as a small favour. I'd rather have that conversation once than find out in month four that the site is unprofitable.",
      },
    ],
    build:
      "I built in the order of whichever manual step was closest to breaking.\n\nEmail infrastructure went first, at the end of April, because that was the part I was doing by hand in a mail client and the part with deliverability consequences. Two Postgres-backed queues, one for auth mail and one for transactional, each with a dead-letter queue behind it. A send log with real statuses. A retry-after and throughput row so a provider slowdown doesn't turn into a burst. An append-only suppression table with no update or delete policy on it, so a bounce or a complaint can't be walked back, plus unsubscribe tokens.\n\nThe catalog and the offer configurator landed in the second week of May, together with the pipeline: the nine packs with their default blocks, the add-ons, the hourly rates, then 14 stages, an admin inbox, a per-stage action panel, guards that stop and ask before the dangerous jumps (into build without a signed contract, into an active subscription before the client has accepted), and a row written to an events table for every transition, rollback and pause. A priced offer with nowhere to go is just a prettier spreadsheet.\n\nContracts came next, mid-May: change orders, then versioned contract templates in Polish and English, then server-side signing and one-time preview tokens. Late May brought the client questionnaire on tokenized links, so collecting materials stopped being an email thread I had to remember to chase. Early June brought the markets: explicit per-country pricing, country attribution written onto the lead, UTM capture.\n\nAlongside all of it, a scheduled job scans my repos for changed components and keeps two shared documents current, a component library and a build-patterns file. Those are what make a new build start from known-good pieces instead of my memory of how I did it last time.",
    evals:
      "There's no metric here I'd stand behind, so I'll say what I actually have.\n\nThe strongest check is structural. The configurator, the offer, the contract and the assistants all read one file, so a price can't disagree with itself between the call and the invoice. That's a property rather than a measurement, and it's the one I most wanted.\n\nThe operational proxy is that a real deal ran end to end through it: discovery, priced offer, signed contract, deposit, build, review, acceptance, live site on a subscription. When a client signs server-side, the session picks that up over realtime and advances itself, and the guards catch the illegal jumps before someone confirms one by accident.\n\nHuman review is the rest of it. I ran the calls with the stage scripts in front of me, and the parts that made me improvise are the parts I rewrote.\n\nThe most useful eval was negative and it wasn't about the code. Deals stalled before the build stage, not after. The machine was never the constraint.",
    limitations:
      "The engine outran the demand for it. I built a fast, repeatable path from brief to live and then didn't put a queue in front of it. The Meta ad structure across six markets, audience tiers and creative variants, is fully built and fully paused, so nothing is feeding the front of the machine. That's the real limitation of the project and it isn't a technical one.\n\nTest coverage is thin to the point of embarrassing. Vitest and Playwright are wired up and the suite is two files, one of which is a translation-coverage check. The pricing math across seven currencies and the stage guards are exactly what deserves tests, and instead they're checked by me clicking through.\n\nThe jobs that keep those two shared documents current failed in two quiet ways. One reported success every day for twelve days while writing nothing. The other ran fine but wrote its output into an old copy of the vault, so the canonical doc sat stale while the task log stayed green. I found both in a weekly review, not from an alert.\n\nDeployment has a manual seam. Edge functions only deploy through the host's own pipeline, so a git push isn't enough and I have to ask for a redeploy. Forgetting means the live version quietly runs old email templates.\n\nAnd the pipeline is Polish-only and written for one staffing model. Nobody else's agency could pick it up as is.\n\nWhat I'd do differently: build the demand side before the delivery side, and put a test around the price table before adding the fifth market.",
    results:
      "Nine niche packs are live in the configurator, each carrying its pages, default blocks, local booking backend, build-time estimate, discovery questions and objection answers. Six markets are configured with explicit prices and their own VAT and jurisdiction text; four more are built and hidden rather than launched, so opening one is a config change.\n\nA brief is now a configuration. Discovery, priced offer at the table, contract signed electronically, deposit, build from a pack, review, acceptance, subscription. Every transition writes an event, so I can see where a deal is instead of asking.\n\nOne client site is live and running on the subscription, delivered through that path: you can see it at journeyiceland.is, a tour operator's site with booking flow, built and run under this engine. The delivery promise the system is priced around, a first draft in 14 working days, is something I can say on a call now instead of hope for.\n\nWhat didn't change is the number of clients. The machine is faster than the funnel that feeds it, and that gap is mine, not the machine's.",
    principle:
      "Productizing delivery is the half you can finish alone, so it's the half you finish first if nobody stops you. I did, and I got exactly what I built: a fast, repeatable path from brief to live, with almost nothing queued in front of it.\n\nNext time I want evidence that the process I'm about to automate is the thing actually slowing me down.",
    stack: ["React/Vite", "TypeScript", "Supabase (Lovable Cloud)", "Postgres + pgmq"],
  },
  {
    slug: "field-pricing-pwa",
    title: "A pricing calculator reps actually open at the counter",
    resultsPreview:
      "Custom-print pricing used to mean a spreadsheet on someone's laptop and a promise to email a number later. I turned it into an app the reps opened on their own phones, with the supplier's price list wired in and checked line by line against the source documents. Behind the quote sat the orders, where only an admin could move a status and every move was written down. I handed the app over in October 2026.",
    problem:
      'Quoting a print job meant opening a spreadsheet, finding the right tier, doing the VAT and margin arithmetic by hand, converting to Icelandic króna, and then telling the customer you\'d email it later. By the time the email went out, the moment had passed.\n\nWorse, nobody could say with confidence that the numbers in that spreadsheet still matched what the supplier actually charged. Prices came in over email, in offers and attachments, over months. Some of them had been superseded. At one point I was sure the lid prices had drifted, because I was comparing against figures from an older email thread.\n\nAnd once an order existed, its state lived wherever someone put it. Who moved it to "shipped"? When? Nobody had written it down, so the honest answer was that it depended who you asked.',
    context:
      "This was an internal tool for the sales side of MAS Prints, mostly the eco cup and print business. The buyers were Icelandic cafés, hotels and restaurants; the goods were made in Poland and shipped to Iceland, so a price had to cross two tax regimes and a currency before it meant anything to the customer. The same shell also carried a few unrelated price lists the reps needed in the field, for tyres, wipers and workshop chemicals.\n\nThree constraints shaped it. The people using it were salespeople, not engineers, and they used it standing up on their own Android phones, sometimes in front of the customer. The pricing is the product, so a wrong number isn't a cosmetic bug, it's a quote you have to walk back. And the app went live with every push to main, so a syntax error in the wrong file could take it down while someone was trying to quote a job.\n\nI was the only person on it, doing this alongside running the business.",
    myRole:
      "I built all of it. The first version I scaffolded fast in Lovable to get a cart and an orders table in front of the reps within days. Everything after that I did in a normal repo: the Postgres schema and migrations, the row-level security, the status-change trigger, the commission linkage, the PWA setup, and the commit guards. Every commit in the repo is mine. No other developers, no contractors.\n\nThe price audit is also mine. I went through the supplier's spreadsheet and quote emails and checked the calculator's catalogue against them line by line, then wrote the result into the repo, including the things I couldn't source.\n\nThe one thing I want to be exact about: the embedded calculator apps came out of that first fast phase and I kept them rather than rewriting them. That was a decision, and it cost me something later.",
    decisions: [
      {
        decision:
          "Keep the calculators as self-contained HTML apps embedded in the shell, talking to it over a postMessage bridge, instead of porting them into React components.",
        why: "They already priced correctly. A rewrite touches every number in the catalogue, and the failure mode of a rewrite isn't a crash, it's a subtly different price that nobody notices until a customer has it. The bridge let the shell own the parts that actually needed to be shared: auth, cart, orders, currency.",
        rejected:
          "Port each calculator into typed React components so the pricing lives in normal source files under lint and typecheck.",
        tradeoff:
          "The pricing data ended up base64-encoded inside an HTML file. It's invisible to the linter, to the type checker, and to a git diff. That blind spot is real and I had to build custom tooling to cover it, which is a cost I chose rather than one I avoided.",
      },
      {
        decision:
          "Gate commits on a golden snapshot of the cup calculator's prices, its markup expression, and its currency constants.",
        why: "A change that breaks the build announces itself. A change that quietly moves a price does not. The script decodes the calculator out of the HTML blob, pulls the five catalogue objects plus the markup expression, and counts the hardcoded FX constants, then compares all of it against a stored snapshot. Any drift blocks the commit until I explicitly re-bless it.",
        rejected: "Unit tests over the pricing functions, or just being careful in review.",
        tradeoff:
          "The snapshot proves nothing about whether a price is correct, only that it didn't change while I wasn't looking. It also only covers the cup calculator; the other embedded price lists have no snapshot behind them. And every deliberate price change now needs an extra step. That friction is the point, but it is friction.",
      },
      {
        decision:
          "Enforce order status changes in the database with a trigger, not in the UI, and append every transition to a JSONB history column.",
        why: "Reps must not be able to move an order forward, and the audit trail has to survive a change made outside the app. A BEFORE UPDATE trigger raises if a non-admin touches the status, and writes from, to, timestamp and user into the history on every legal move.",
        rejected: "Hiding the status dropdown from non-admins and trusting the UI.",
        tradeoff:
          "A blocked change surfaces as a raised Postgres exception the frontend has to catch and translate into something a salesperson understands. And the stages are an enum, so changing the pipeline is a migration. I've already paid that twice: adding an on-hold state and a return state was its own migration months later.",
      },
      {
        decision:
          "Verify every SKU against the supplier's own documents before changing anything, and refuse to add products where I only had a partial price.",
        why: "The supplier sells a 20oz rPET cup we could resell, but I had exactly one price point for it and the pricing is tiered by carton volume. Filling in the missing tiers by interpolation would have produced a plausible number that was wrong, and the rep would have quoted it in good faith.",
        rejected:
          "Add the missing products with estimated tiers and correct them later, or interpolate from the tiers I did have.",
        tradeoff:
          "The calculator is knowingly incomplete. There are products the supplier sells that a rep cannot quote in the app, and they have to ask. I'd rather have a gap than a confident wrong answer.",
      },
      {
        decision: "Ship it as an installable PWA rather than a native app or a plain mobile site.",
        why: "It goes on the reps' own phones, updates the moment I push, and needs no store, no review, no distribution. For an internal tool used by a handful of people, that's the whole argument.",
        rejected: "A native Android app, or just leaving it as a website they bookmark.",
        tradeoff:
          "Install reliability on Android turned out to be fragile. With no id in the manifest, Chrome falls back to the start URL to identify the installed app, and a periodic manifest re-fetch could re-id it, so the home-screen icon quietly disappeared. The fix was pinning id to the value that already matched the implicit identity, so existing installs weren't duplicated, and splitting the icons so Android gets a guaranteed non-maskable one alongside the maskable variant and builds a durable WebAPK instead of a shortcut it later cleans up.",
      },
    ],
    build:
      "The first version existed within days, because getting something into the reps' hands mattered more than getting the architecture right. Cart, orders table, login. Then partner CRM, commissions and an activity log the following week. That phase was deliberately cheap and deliberately shallow.\n\nThe second phase was the schema. I wrote the migration that turned a five-value status field into the pipeline the business actually runs: new, invoice issued, paid, accepted, in progress, picked, shipped to Iceland, cleared customs, collected, delivered, plus cancelled. The migration had to map the legacy values across without losing an order, so it renamed the old enum, moved the column through text, translated the three old statuses, and swapped the new type in. The status guard trigger and the commission linkage went in the same migration, because a pipeline without an owner for each transition is just a longer list of guesses.\n\nThen I stopped adding features and audited the prices. Every cup, lid, straw and stirrer in the calculator against the supplier's spreadsheet and quote emails, one line at a time, with the result written into the repo including the things I couldn't verify. That's when the suspected lid mismatch turned out to be me reading a stale email.\n\nThe safety net came out of that audit, not before it. Two scripts, both invoked by the hook through bun with no external dependencies, so a node_modules reinstall can't disarm them: one parses every staged source file and also decodes the calculator blobs in the HTML to catch the smart-quote breakage that would otherwise ship and take the live app down; the other is the price snapshot. A pre-commit hook runs both.\n\nOnly after that did I go back to adding products. Straws and ice spatulas, at prices I could point to a source for. Then a 16oz custom-print cup, then the PWA install work. Hardening first, features second, because the features were what kept breaking the thing.",
    evals:
      "There is no accuracy metric here and I'm not going to invent one. What I have is three kinds of check, and they're not equally strong.\n\nThe automated one is real: on every commit, the snapshot script decodes the calculator, pulls every SKU in its catalogue plus the markup expression and the currency constants, and fails the commit on any difference. Alongside it, the encoding guard parses the staged code and the decoded calculator blobs to catch a broken quote character before it reaches a build that deploys on push.\n\nThe second is behavioural, and it's how I check a change did what I intended. When I added the straws and the spatulas, I ran the calculator headless against a test basket and confirmed the total moved by exactly the amount the new prices implied, 4,144 ISK and 1,260 ISK, to the króna. That verifies my arithmetic, not the supplier's.\n\nThe third is human review, and it's the one that carried the pricing claim. I checked the catalogue against the supplier's own price list and offers. Every price I could tie to a source matched, and the gaps I found were missing products rather than wrong numbers. Two questions stayed open and I wrote them down instead of closing them: the rPET lid appears in the spreadsheet under a per-1000 heading but the code charges it per 800-unit carton, which is a small over- or under-charge I haven't resolved; and lids appear in two supplier documents with different numbers, where the calculator uses the newer, higher list without a decision recorded on which one governs a custom-print job.\n\nEverything else is an operational proxy. The reps used it. The clearest example of a bug that only shows up in real use was an auth token refresh flipping a loading flag: every time the tab regained focus the app collapsed to a spinner, remounted the calculator iframe, and wiped whatever the rep had half typed into it. Nothing about that is visible in a test.",
    limitations:
      "An unresolved pricing question sat in the middle of it. The customer price applied Polish VAT, then the margin, then Icelandic VAT. On an export from Poland to Iceland the Polish VAT arguably should be zero, which would drop the customer-facing price by roughly a fifth while leaving the margin untouched. That's an accounting decision, not an engineering one, so the app charged on the cautious side, and I wrote the question down rather than quietly picking an answer.\n\nCurrency handling is split, and it bothers me. The shell fetches the live ISK rate from the Polish national bank's public API and caches it for six hours; the calculator apps still convert with a rate hardcoded in the blob. Two sources of truth for the same conversion is exactly the kind of thing I'd flag in someone else's code.\n\nThe guards are narrower than they sound. The price snapshot only reads the first embedded calculator, so the other price lists in the shell aren't covered by it. And both guards live in a local pre-commit hook, not in the deploy pipeline, so nothing on the build side would catch a price change that arrived another way. The hook depends on a git config setting that resets on a reinstall; the install script puts it back, and it deliberately no-ops where there's no git work tree so it can't break a build, but that means it's a guard that can silently stop protecting you, which is the worst property a guard can have.\n\nKeeping the calculators as base64 blobs was the right call at the time and became the main thing holding the project back. The catalogue belongs in the database or at minimum in a plain JSON file where a diff is readable. The snapshot guard is a workaround for a structural problem, and I know it.\n\nThe catalogue is also incomplete on purpose, as above. If I did it again I'd move the pricing data out of the blob before the second calculator went in, not after the app had half a dozen of them.",
    results:
      "Pricing a job went from a spreadsheet and a callback to a few taps on a phone the rep already carried. The last new product went in on 24 June 2026. On 5 October I handed the app over together with its operating notes.\n\nThe order side changed shape more than the calculator did. An order was in exactly one named stage at a time, only an admin could move it, and every move was stamped with who did it and when. Commissions were attached to the order that generated them instead of being reconstructed at month end.\n\nThe part I didn't expect to matter most was the audit. Being able to say the prices in the app matched the supplier's list, name the two places where the source was ambiguous, and point at the document for the rest, changed how much anyone had to hesitate before sending a quote. That came from a day of unglamorous checking rather than from anything I wrote in code.",
    principle:
      "The dangerous change is the one that quietly returns a different number.\n\nA build failure tells you it happened. A price that shifted during a refactor tells nobody, and it keeps being wrong every day until a customer or an accountant finds it. So the guards I needed weren't tests of whether the code runs. They were checks on whether the numbers moved without me deciding they should.\n\nMost of that work was boring. Reading a supplier spreadsheet next to a decoded blob, line by line, and writing down the two lines I still couldn't settle.",
    stack: ["TanStack Start", "React 19", "Supabase", "Postgres RLS", "PWA", "Cloudflare Workers"],
  },
  {
    slug: "fleet-manager-saas-replacement",
    title: "Replacing a rental SaaS, then auditing my own migration",
    resultsPreview:
      "The rental side ran on a paid SaaS with no export and no API we could reach, so I scraped the data out and built the replacement: one resource timeline for the whole fleet, client records, generated contracts with handover protocols, and alerts before insurance and inspection dates lapse. Then I audited my own migration and found it had silently dropped 32 of 82 calendar entries, five of them live blocks on vans the new app was showing as free. It went live on 1 July and was the rental's daily tool until the rental closed in September 2026. That was about ten weeks, not a season. The biggest thing it never did was track money.",
    problem:
      'Everything the rental knew lived inside a paid SaaS that wouldn\'t give it back. No export, and no API we could reach from outside the product. If we wanted our own booking history, the only route out was reading it off the screen.\n\nThe tool also split reservations and blocks into two separate entities, and the reservations list only showed one of them. So the honest answer to "how many bookings do we have" depended on which screen you were looking at. I thought we had 33 reservations. The calendar held 82 entries.\n\nAnd we were paying monthly for a lot of things we never touched, while missing the only thing that actually mattered day to day: seeing every vehicle as a parallel lane on one timeline, with reservations, blocks and service on the same axis.',
    context:
      "This was the rental arm of the small Icelandic group I ran. About a dozen vehicles, roughly a hundred rentals a year, one person driving it daily with two or three others touching it in season. Camper and 4x4 rentals, mostly summer, so the peak is short.\n\nThree constraints decided the shape of the build. The fleet size means a resource view is the whole point; no free generic calendar shows a dozen vehicles as parallel lanes. The scale is tiny, so anything with queues, caches, microservices or a role system would be theatre. And the running cost had to be zero, because the tool exists to stop paying a subscription.\n\nThe data is real people's data. Names, phones, emails, national ID numbers, driver's licence numbers, prices. That set the bar for the access model, and it's where the build later failed its own audit.",
    myRole:
      "I designed and built it solo, working with Claude Code. The schema, the access model, the timeline, the contract generator and the migration are all mine, and so is the mistake in the migration.\n\nI also did the extraction: driving a browser against the old SaaS to pull the calendar, fleet, clients, reservations and a real contract template out of a product with no export.\n\nAnd I was the support line. The person who ran the rental called me when something looked wrong, so every rough edge came back to me directly.",
    decisions: [
      {
        decision:
          "Put reservations, blocks and service in one `bookings` table with a `type` column, instead of three separate entities.",
        why: "The old tool's worst behaviour came from separating them. A block was invisible on the reservations list, so the number of bookings depended on which screen you asked. One table means one query feeds the whole timeline and nothing can hide from it. The overlap protection also covers all three types at once, for free.",
        rejected:
          "Three tables mirroring the SaaS. It's the tidier data model on paper, and it's what the product we were leaving actually did.",
        tradeoff:
          "Some columns are meaningless for a block and sit empty, and a block's client details live in a free-text notes field rather than a proper customer record. That cost me later during reconciliation, because matching on free text is fiddly. I'd make the same call again. One screen of truth was worth more than clean nullability.",
      },
      {
        decision:
          "Build it as a real code project on Next.js and Supabase rather than assembling it from a no-code tool or moving to another SaaS.",
        why: "The one feature we couldn't lose was the resource timeline, and none of the free generic options do it. Airtable filters per vehicle instead of showing lanes. A shared calendar gives you no structure, no status, no amounts. Another paid product just re-buys the lock-in we were escaping, which is why the migration had to be a scrape in the first place.",
        rejected:
          "Airtable as an interim bridge, a shared calendar with .ics feeds, another paid rental SaaS, a no-code builder, and a paid resource-calendar plugin.",
        tradeoff:
          "Maintenance is mine. There is no vendor to call in August when something breaks in the middle of the season, and I set up the repo, the deploys and the backups myself. Acceptable, because it's essentially one non-trivial screen and I own the data outright.",
      },
      {
        decision:
          "After an architecture audit, move every database call server-side behind a real session check, then lock row-level security back to authenticated only.",
        why: "The audit found five tables: customers, bookings, vehicles, contracts and settings, all readable and writable by the public anon key, with no login. The key ships in every page load by design, so the login page was cosmetic from the database's point of view. That was a live exposure of real customer PII on a system about to become someone's daily tool.",
        rejected:
          "Wiring real Supabase Auth so the browser authenticates properly. More moving parts for exactly one user, when the app already had a working session pattern. Also rejected: tightening the policies first and fixing the code after.",
        tradeoff:
          "Thirteen data functions had to move across a server boundary, which touched most of the data layer. Every read now costs an extra hop, irrelevant at this scale. The real constraint was that both halves had to ship atomically. Flipping the policies first would have taken the live app down instantly, mid-season, for the person depending on it.",
      },
      {
        decision:
          "Enforce no-double-booking with an exclusion constraint in Postgres, not just the check in the app.",
        why: "The app-level overlap check can lose a race between two people saving at once, and it was a soft warning you could click past. A double booking on a camper in July is a phone call I don't want to make. The constraint uses half-open date ranges, so a same-day turnaround (car back in the morning, out again in the afternoon) isn't treated as a conflict.",
        rejected:
          "Keeping the app-side check plus a confirmation dialog. That's what was already there. As far as I know nothing had slipped through it, but nothing stopped it either.",
        tradeoff:
          "The imported 2024 history contains a genuine overlap artefact from the migration: two backfilled bookings on the same vehicle in July 2024, so adding the constraint over all rows would have failed. Rather than rewrite historical records to fit, I floored the constraint at 2026. The guarantee protects everything forward, and the archive stays as it actually was. That's a real hole in the invariant and I wrote it into the migration file as an operator warning so nobody discovers it by surprise.",
      },
      {
        decision:
          "Freeze each signed contract as a stored snapshot of its own text, rather than re-rendering it from the live template.",
        why: "I later rewrote the terms and conditions after researching how Icelandic rental firms and Icelandic law actually handle liability. If contracts rendered from the template, every previously signed document would have silently changed underneath the people who signed it. A signed contract has to be the thing that was signed.",
        rejected:
          "Rendering from the current template with a version number attached, which is less duplication and keeps one source of truth for the wording.",
        tradeoff:
          "Every contract stores its full text, so the same paragraphs are duplicated across rows, and fixing a typo doesn't reach old documents. When I replaced the terms I checked the documents already in the database, two signed and one sent, and confirmed they render from their stored text and were untouched.",
      },
    ],
    build:
      "The data model came first, because everything else is a view over it. One `bookings` table with a type column, plus vehicles, customers, contracts and a single settings row. Schema in migrations in the repo from day one rather than clicked into a dashboard and forgotten. There is no payments table; money was cut from scope on the first day and never came back. Then the timeline: vehicles as rows, days as columns, coloured bars for reservations, blocks and service, overlapping entries stacking into sub-rows. That single screen is the app.\n\nThe security work came before the features, in the order the audit dictated. The data layer moved server-side behind a session check, the service key stayed server-only, the browser lost its direct path to the database entirely, and only then did the row-level policies close. I verified with the public key against the live database before and after: real rows before, permission denied after, app still rendering.\n\nThen the reconciliation, which is the part I'd point at. A deterministic diff of the scraped CSV against the live database, matching on type and dates as a multiset so it survived the fleet split and the restored Polish diacritics. It found 32 entries in the source with no counterpart in the database. The backfill went in as a migration with external-ref-guarded inserts and id-scoped updates, so re-running it can't duplicate anything. I have not rebuilt the database from the migration chain to prove the whole thing replays from empty, and I doubt it does as written: the backfill inserts two overlapping 2024 rows that the initial migration's own overlap constraint would reject.\n\nSeason features came after that, in the order the person using it hit them: pickup and return times, the hard overlap guard, a dashboard tile for insurance and inspection dates expiring within 30 days, per-vehicle handover checklists, self-service booking links with a request queue. Contracts with automatic unique numbering, handover and return protocols carrying odometer readings, then e-signature. An invoicing screen came last and is the one piece I can't call live; see the limitations.\n\nThe quality pipeline went in on 18 July, seventeen days after the first commit and after most of the features. That ordering was wrong and I'd put it earlier next time.\n\nIt's a PWA because the people using it are standing next to a van with a phone, not sitting at a desk.",
    evals:
      "Three kinds of evidence, and I'd rank them by how much I trust them.\n\nThe reconciliation is the one real number. 82 rows in the source, 50 matched, 32 missing, 2 surplus in the database, and the arithmetic balances both ways. After the backfill, 82 of 82 reconcile with nothing missing, and the only surplus is a service entry I deliberately split across two physical vehicles. That's a verified claim. I was careful about what it doesn't prove, and wrote that down too: it verifies the CSV against the database, not the old SaaS against the CSV. Closing that last gap needs the SaaS itself.\n\nThe access model was checked adversarially rather than assumed. The audit didn't read the migration file, it queried the live policies and then hit the REST API with the same public key the browser ships. That's how it found the hole, and the file and the live database turned out to disagree. The negative control mattered as much as the finding: one table that was still scoped correctly refused the write, which proved the mechanism worked and the other five had simply been opened up to unblock development and never revisited.\n\nEverything else is weaker than I'd like, and writing this up made that worse rather than better. CI runs lint, typecheck, a build, a dependency audit and a Semgrep scan on every push and pull request. There is also a Playwright smoke test in the repo that asserts the app boots with a clean console, but the CI job that runs it is gated on a Playwright config the repo doesn't have, and Playwright isn't even a dependency, so it has never run. I found that while checking this case study, not while building. Which leaves the honest eval: one person ran the rental on it from 1 July until the rental closed in September 2026, and called me when something was off. That catches real problems. It's slow, it's human, and ten weeks is not a season.",
    limitations:
      "The migration is the thing I got wrong. I did the first pass by eye, in two visual sweeps, and it dropped 32 of 82 entries without erroring. The source CSV was complete and valid the whole time. Five of the missing entries were future blocks, so vans showed as free in the new app on dates that were genuinely booked, and nobody would have known until two customers turned up for the same camper. I only caught it because I went back and reconciled programmatically instead of trusting that it looked right. That check should have been part of the migration, not an audit three days later.\n\nMoney was the largest gap. The terms defined a 30% reservation fee, the remaining 70% seven days before pickup, and the security deposit returned seven days after return. The app tracked none of that. Nobody could see who hadn't paid or whose deposit was due back, so it lived outside the system until the end. There's an invoicing screen, but its table migration was flagged as not yet applied to production and I have no record of applying it, so I won't claim invoicing was ever used.\n\nThere was no error monitoring in production. The audit flagged it, and it stayed a line in the notes. If something broke for the person using the app, I found out from a phone call.\n\nInsurance and inspection dates were typed in by hand. The alert worked, but it was only as good as whoever last updated the field. A lookup in the national vehicle registry was the obvious fix, the access was already paid for, and it never got built.\n\nThere was one shared login and one linked Google account, so the app couldn't tell who did what. That's fine for one main user and gets worse with every extra pair of hands.\n\nThe contract terms are in Polish and English. Icelandic regulation wants rental terms available in Icelandic too, and that needs a proper legal translation rather than a machine one, so it stayed open rather than being quietly shipped. The backup settings were never verified either, a two-minute check I kept putting off.",
    results:
      "The subscription went away and the rental ran on the app until it closed: the timeline, client records, contracts with handover protocols and e-signature, expiry alerts, self-service booking requests. It ran on the free tiers of the host and the database, and the data sat in a database we controlled, with an export a query away.\n\nThe reservations-versus-blocks confusion was gone with it. Every entry that occupied a vehicle for a date range was the same kind of row, on the same timeline, under the same overlap rule. You couldn't lose a block by looking at the wrong screen.\n\nThe result I'd put first is the 32 recovered entries, and specifically the five future blocks. That wasn't a feature. It was catching my own quiet failure before it turned into two customers standing in a car park in front of one van.",
    principle:
      "A migration isn't finished when the new screen looks right. It's finished when you can prove, row by row, that nothing was left behind, and the proof has to be mechanical, because your eyes will pass a screen that's missing a third of the data.\n\nSame goes for access rules. I read my own migration file and believed it; the live database said something different. Check the running system, not the artefact you think produced it. Writing this case study turned up one more instance of exactly that: a CI job I'd have told you was running.",
    stack: ["Next.js", "TypeScript", "Supabase", "Postgres RLS", "Vercel", "PWA"],
  },
  {
    slug: "cold-outreach-lead-engine",
    title: "A cold-outreach engine that guards the sending domain",
    resultsPreview:
      "I built the outreach engine for my own print venture. It finds the companies, verifies every address, scores them by what they'd plausibly buy, then sends from one inbox on a throttled cadence. It ran on business days from 11 May to 19 June 2026 at five new companies a day, working a scored database of 811 Icelandic contacts, and surfaced a handful of real buying conversations. A geothermal spa asked for a sample and a full ISK price and booked a meeting. A fast-food franchise operator came back with a monthly case volume.\n\nNo deal closed while the engine was running, and I never measured inbox placement. What I can show is the operational record: bounces caught the same day, dead addresses never retried, and no recipient domain ever sent a fourth email.",
    problem:
      "The venture had a product to sell into Iceland and no pipeline. I was doing outreach the way everyone does it at the start. Open the browser, find a company, work out who buys, write the email, send it. It stops the first week something else gets busy.\n\nThe obvious fix is worse. Buy a list, load it into a sending tool, blast. Iceland is a small market, so you can burn the whole addressable list in a few weeks. And the domain you'd be blasting from is the same domain the business sends quotes and invoices from.\n\nSo I had two failure modes to avoid at once. A campaign that stalls because it needs me to have a free afternoon. And a campaign that runs beautifully for a week, then quietly stops landing and takes the company's mail down with it.\n\nThere was a third problem underneath both, and it turned out to be the expensive one. The address data is bad. Scraped firstname@company addresses on Icelandic domains bounce a lot, and at the small end of the market they bounce most of the time. Every bounce is a small deposit into exactly the reputation account I was trying to protect.",
    context:
      "This was for my own venture, not a client. MAS Prints brokers print work in Iceland, and the thing being sold here was compostable printed cups.\n\nThe market set the constraints. Iceland is small, and the companies that buy cups in volume are a short list. You can't A/B your way through that. Each company is one shot, and there's no larger pool sitting behind it.\n\nOne sending identity, on the business domain. No burner domain to fall back on if it went bad. The emails go out in plain English written for non-native readers, with an Icelandic greeting and sign-off. And the context that actually decides who to write to, who owns which chain and which office does the buying, isn't in any database. It's on the companies' own websites, if it's anywhere.\n\nI ran it alone, alongside everything else. Anything that needed me at a keyboard at 10am on a Tuesday was going to fail on the first busy week.",
    myRole:
      "Sole builder. No devs on this one.\n\nI designed the pipeline and wrote it. The discovery and scraping pass, the verification and the confidence label on every address, the scoring model that puts each company in a tier, and the send rules: per-domain caps, daily volume, tier rotation, business-hours and public-holiday gating. The queue schema and the three-touch sequence are mine.\n\nThe daily run is a scheduled agent task I authored and kept rewriting. It reads the queue, picks the day's companies, researches one specific hook per email, writes them, sends, checks for bounces, and writes back a log of what it did and why. I wrote the rules it follows and revised them roughly weekly as it found new ways to be wrong.\n\nEvery reply was mine. The engine never answered anybody. It flagged the reply and I wrote back personally, which is also how I found out what it was getting wrong.",
    decisions: [
      {
        decision:
          "Every address gets found on a real page and carries an honest confidence label: SCRAPED, SMTP_VALID, CATCH_ALL, DNS_VERIFIED, VERIFIED, down to CONSTRUCTED. Nothing enters the queue as an unlabelled guess.",
        why: "Bounces are the cheapest way to wreck a sending domain, and a guessed firstname@company address is a bounce with extra steps. Labelling the confidence also changes behaviour downstream. The engine can prefer a verified general inbox over a scraped person address instead of treating them as equal.",
        rejected:
          "Constructing addresses from patterns, or buying a list. Both give you a much bigger database in an afternoon, and the pattern guesses do work often enough to be tempting.",
        tradeoff:
          "The honest database is smaller than the market. Of the 811 rows that made it in, 427 came off a page I could actually read, and only 89 had a named decision-maker behind them. Four addresses were constructed, and they carry that label so nothing downstream treats them as real. The verification pass is also slow: Icelandic mail servers block cloud sandbox IPs, so the SMTP check has to run locally, and roughly 95 rows were still sitting on DNS-only evidence when sending started.",
      },
      {
        decision:
          "A hard ceiling of three emails per recipient domain, ever, on top of five new companies a day and no more than two from the same tier in one batch.",
        why: "The failure I was protecting against isn't one bad email. It's volume concentrated on a few recipient domains. A chain with a dozen locations can look like a dozen prospects and still be one mail server forming one opinion about me. Cap the domain and that can't happen, no matter how the queue is sorted.",
        rejected:
          "Per-contact sequences with no domain-level ceiling, which is what most sending tools do by default. It's simpler and it sends far more mail.",
        tradeoff:
          "This locked me out of real leads. One hotel group had around a dozen rows in the queue all sitting behind one shared address, and once that domain hit three, every one of them was permanently unreachable through the engine. Same for a supermarket group's procurement arm and a hospital. I still think it's the right cap, but the cost was concrete.",
      },
      {
        decision:
          "Score companies by what they'd plausibly consume rather than by how easy they are to reach, and work the queue strictly top-down. The tier also decides the ask. The top of the list gets an offer to visit in person, everyone else gets a link.",
        why: "A wholesaler supplying the whole hospitality sector and a single café are one row each in a spreadsheet and nothing alike in value. Sorting by estimated volume meant the first weeks of sending went at the companies where one yes covers hundreds of locations.",
        rejected:
          "Working the list flat, or sorting by contact quality so the easy-to-reach companies go first. That produces a much better-looking bounce rate and a much worse pipeline.",
        tradeoff:
          "The top tiers exhaust fast. The first priority list was gone in about three weeks. I imported the rest of the database, and the new top tiers were contacted, capped or replied within another week. After that the daily batch was drawing from small businesses where the scraped person address bounced nearly every time. The engine got slower per useful conversation the longer it ran, by design.",
      },
      {
        decision:
          "Drop the human approval gate. Drafts stopped waiting in the vault for me to say send, and the daily run went out on its own inside business hours.",
        why: "The gate was the thing killing the campaign. Drafts piled up unapproved, the queue stalled for days at a time, and a cadence that only runs when I have a spare morning isn't a cadence. The whole point was outreach that survives a busy week.",
        rejected:
          "Keeping the review step and just being more disciplined about it. I'd already proved I wasn't.",
        tradeoff:
          "This is the decision I'm least comfortable defending. With the gate gone, nothing checks the copy before it reaches a real company. One batch went out with a line saying we supply compostable cups to Icelandic universities, which I couldn't back. That's exactly the sort of thing a human would have caught in five seconds. The automated review found it afterwards, which is too late.",
      },
      {
        decision:
          "Give the run a self-review step. After sending, it audits its own emails against the writing rules and proposes new rules when it finds a violation.",
        why: "The copy rules aren't static. Every batch taught me something. A hook that drew a conclusion on the reader's behalf. A call to action that promised something we only offer after a reply. Writing those lessons back into the rules is the only way the next batch is better instead of differently bad.",
        rejected:
          "A fixed template with variable slots. Consistent and safe, and it produces the kind of email that reads as bulk from the first line. In a market where the buyers talk to each other, that's expensive.",
        tradeoff:
          "It audits after the send, so every violation it catches is already in someone's inbox. And the rule set grows. What started as a page of tone guidance became a long list of specific bans, which is more surface for a run to misread. I chose after-the-fact learning over never learning at all.",
      },
    ],
    build:
      "Address quality came first, because everything downstream inherits it. Discovery by category, starting at wholesalers and chain head offices and working down to individual cafés. Then a scraping pass over the companies' own sites. Then verification and a confidence label on every address. Only after that did anything get scored. A queue built on guessed addresses would have poisoned the domain before a single guard rail mattered.\n\nThe finished database held 811 contacts, 89 of them named decision-makers. It went into a queue I could read with my own eyes. A plain markdown table in my notes vault, one row per company, with the tier, both addresses, and a running status. Every touch appends to it: sent, bounced, replied, cancelled, capped. That choice was about trust more than tooling. When the engine claimed it had contacted someone, I wanted to be able to check by looking.\n\nThe guards went in before the sequence that would use them. Three emails per recipient domain across all history, five new companies a day, no more than two from one tier per batch, business hours only, and a skip list for Icelandic public holidays. Double-send protection ended up as three layers that all have to pass: a permanent block on any address flagged BOUNCED plus the domain cap, the status in the queue row, and the draft files on disk as ground truth. That third layer exists because of one specific discovery. The Gmail integration I was using runs over IMAP and never returns anything for the Sent folder, so the mailbox can't tell you what you already sent. The drafts can.\n\nOn top of that, a three-touch sequence. A first email to the named person. A separate approach to the company's general inbox, written from a different angle. And one follow-up four days later, capped at sixty words, which is never a second pitch.\n\nBounce handling is wired straight into the send loop. Every batch gets checked for hard failures immediately after sending, plus a sweep back over the previous week to catch the delayed ones. A bounce marks that address dead so it's never retried, and the email is resent once to a general inbox found on the company's own contact page. On 11 June all five person addresses bounced and all five general inboxes carried the batch.\n\nReply detection went in last. That was the mistake, and I'll come back to it.\n\nI archived the task in July and kept its rules as a written playbook.",
    evals:
      "I'll be straight about what's measured and what isn't. There is no deliverability number here. I never ran a seed-inbox test and I never pulled provider postmaster data, so any claim about inbox placement would be me inferring from replies, and replies aren't placement.\n\nWhat I do have is an operational record, and it's a detailed one. Every send is checked for a hard failure the same day, with a retrospective sweep behind it for delayed bounces. Every bounce is either resolved to a working inbox or written down as having no alternative, which is what happened with one coffee brand whose person address and general inbox were both dead. Every domain's remaining allowance is tracked. So when I say the domain stayed healthy, what I mean precisely is this: bounces were caught and never repeated against a dead address, no recipient domain ever received a fourth email, and mail was still being delivered and answered in the last week of sending. Three new human replies came in off the sends from 16 June. That's a proxy, not a metric.\n\nThe copy got human review, which is the only honest way to evaluate cold email. I read every reply myself and answered it myself, so I saw directly what landed and what read as bulk. The automated self-review is a second pass against the written rules, and it did catch real problems. A hook that told a company what to conclude about its own brand. The university client claim I couldn't back. Em-dashes the rules banned. It caught all of them after the emails were sent.\n\nThe eval I care most about is negative, and it's the one I failed. The system must never send a second email to a company that has already said no. It did. An electronics retailer declined on 14 May, my reply detection didn't see it, and two more emails went out to them over the following week. That's the clearest signal in the whole project, and it isn't a flattering one.",
    limitations:
      "Reply detection was the weakest part of this build and it broke in three different ways. Date-filtered mailbox queries silently returned nothing while the replies sat right there in the inbox, so a run would report a clean sweep and be wrong. A reply came back from a colleague of the person I'd contacted, at the same company, and didn't match the address the check was keyed on. Another came from a completely different domain than the one I'd mailed. Each one was found by hand, days late. One warm lead asking for a physical sample and a price sat unanswered for twelve days because of it.\n\nKeeping the queue as a markdown table was right for trust and wrong for everything else. It grew to 930 lines, the status column ended up holding several events joined into one cell, and a later batch of imports added columns that pushed the queued dates out of the position the parser looked in. A run misread it, reported nothing due, and missed an eight-email follow-up backlog. That belongs in a database with real columns, and I'd move it there first if I picked this up again.\n\nThe scraped person addresses were a bad bet at the small end of the market. On several days four or five of the five new person addresses bounced on the first send while the general inbox took the mail without complaint. The verified general inbox was doing the actual work the whole time, and I should have sent there first for anything below the top tiers instead of spending the first touch on a dead address.\n\nThe scheduling was softer than it looks on paper too. One run started inside business hours, spent too long parsing a 140 KB queue, and sent at 18:54. I logged the deviation rather than pretend the window held.\n\nAnd the honest headline: no deal closed while the engine was running. It produced qualified conversations and a booked meeting. Turning those into revenue was a manual sales job, and it stayed manual.\n\nWhat I'd change, in order: reply detection built before the first send, not after; the queue in Postgres; and a real deliverability read before scaling volume rather than an inference from bounce logs. The first of the three is done. Since September 2026 a program checks the mailbox before every send and refuses when anybody from that company has already answered.",
    results:
      "It sent on business days from 11 May to 19 June 2026, five new companies a day, from one inbox, with no burner domains and no purchased lists. It did not run cleanly the whole way. The first priority list ran dry after about three weeks and the campaign sat idle for five business days until I imported the rest of the database, then cleared the gap with a fifteen-email catch-up batch.\n\nIt surfaced a handful of genuine buying conversations. A geothermal spa asked for a physical sample and a full ISK price including tax and shipping, and booked a meeting, which they later moved. A national fast-food franchise operator came back with a monthly case volume and asked for pricing. A gym asked for a quote for its coffee and smoothie counters. It also produced clean declines, which I've come to value more than I expected. A company that says it uses reusable glasses closes a row instead of leaving it open forever.\n\nThe sending inbox kept delivering. No provider block appears anywhere in the run log. The failures that are in there are recipient-side: bad addresses, one recipient mail server timing out, one general inbox that turned out to be a no-reply.\n\nIn June I turned the daily sends off deliberately. The high-value tiers were exhausted or domain-capped, the batches were drawing from small businesses with unreliable addresses, and the live work had moved from sending to answering. I archived the task in July. What survived is the playbook: the protection layers, the bounce and out-of-office handling, the reply detection and the follow-up logic, distilled into a document I can point at a different product and a different market. That's the part I'd call the asset. The cups campaign was one application of it.",
    principle:
      "The parts of this system I'd keep are the parts that say no. The per-domain cap, the dead-address block, the tier limit, the holiday skip. None of them send an email. Every one of them stops one.\n\nLeads aren't the scarce thing in a market this small. Second chances are, and there's no second domain to move to when the first one stops delivering. So the brakes have to exist before the engine does.\n\nI got that order right for sending and wrong for listening. Reply detection was the last thing I built, and it's the one that let a company that had already told me no receive two more emails.",
    stack: [
      "Python",
      "Residential/SERP scraping proxy with web-unlocker",
      "Email verification",
      "Scheduled task runner",
    ],
  },
  {
    slug: "ai-ad-creative-trust-pipeline",
    title: "Why my AI ad creatives stopped looking fake",
    resultsPreview:
      "My first AI ad creatives looked like AI, and re-rolling the prompt never fixed it. What fixed it was a research step in front of the image model: a brand brief pulled from the live site, a ranked list of what the buyer is actually afraid of, and a deliberate decision about what that specific audience reads as credible. The drafts came out usable after that, and the same procedure produced creative sets for three of my own ventures in Icelandic, Polish and English. What I can't give you is performance data.",
    problem:
      "The first batch I generated looked like AI. Skin too smooth, light too even, somebody smiling into a camera nobody was holding. Nothing was technically broken about the images. They just didn't read as real, and an ad that reads as fake tells the reader the business behind it isn't real either.\n\nSo I re-rolled. New prompt, new seed, sometimes a different model. The pictures got prettier. They didn't get more believable.\n\nThen I noticed I had decided nothing before typing the prompt. Not who the ad was for, not what they were worried about, not what a person like that reads as honest. I was handing the model an empty brief and then blaming it for filling the gap with stock photography.\n\nThat's a brief problem. Asking the model again doesn't fix a brief problem.",
    context:
      "This was for my own ventures, not a client I could invoice for a photographer. A handyman service in Reykjavík, a print venture selling branded cups to Icelandic cafés, and a web agency selling to Polish tradespeople in Norway and the other Nordic markets. Between them, ads in Icelandic, Polish and English.\n\nNo design budget and no photo library, so every image had to be generated. Generations cost money, which rules out brute force. And the buyers on the other end are small-business owners and renters who see a lot of ads and have gotten good at spotting the ones that aren't real.\n\nThe model has hard edges too. It renders two blocks of text reliably and starts merging or duplicating past that. Icelandic has to stay at a couple of words per text block or it duplicates. And it can't reproduce a company logo cleanly, which matters when every ad needs one.",
    myRole:
      "I built all of it. The written procedure the pipeline runs from, the Python that calls the image API, the audience and trust-profile method, the copy rubric, the QC checklist, the lessons file. No contractors, no designer.\n\nI'm also the last gate. Every generated image gets rated by me, ship or fix or kill, and when I kill one I write down why in a form the next run can use. That part is deliberately not automated.\n\nWhat I didn't build is the image model or the ad platform. I built the process around them. For one multi-market set the production later moved mostly out of generation and into an editable layered design, and there I was laying out and cloning per market rather than writing prompts.",
    decisions: [
      {
        decision:
          "Put a fixed research step in front of generation. Nothing gets prompted until there's a brand brief pulled from the live site, a customer profile with ranked pain points, and a named visual trust profile.",
        why: "My first ads failed for a reason no prompt rewrite touches. I hadn't decided who the ad was for or what that person reads as credible, so the model filled the gap with its defaults, and its defaults are stock photography. Deciding those things first is what turns a vague prompt into a specific one. The brand colours come out of the live CSS as exact hex values rather than my memory of roughly what colour the site is. Close-enough colour is one of the things that makes an ad look like it came from somewhere else.",
        rejected:
          "Keep re-rolling the prompt against the model until something looks right. That's the obvious path, and it's what I did first.",
        tradeoff:
          "Real research time before a single image exists. For a throwaway graphic that's absurd overhead and I skip the whole thing. The cost only earns its place when the creative is going in front of a paying audience.",
      },
      {
        decision:
          "Treat photography style as a decision keyed to the audience, with five named profiles and their explicit trust killers, chosen before any prompt gets written.",
        why: "The style that makes a B2B buyer trust you makes a local B2C buyer suspicious. Clean studio light reads as competence to someone signing a supplier contract and reads as expensive and impersonal to a renter deciding who to let into their flat. So the profile gets picked on purpose, and then it constrains every word of the prompt.",
        rejected:
          "One house style for everything, tuned to look as good as it can. Simpler to run, and the output looks more consistent side by side.",
        tradeoff:
          "For local-services work the pipeline deliberately produces a worse photograph. Imperfect framing, real clutter, harsh overhead light, nobody looking at the lens. Those images look weak next to a glossy one. I still have to stop myself tidying them up.",
      },
      {
        decision:
          "Score the copy against a fixed rubric before generating anything, and lead with the reader's problem rather than the offer.",
        why: "The image is downstream of the message. If the headline is a benefit line any competitor could have written, no amount of photorealism rescues it. Scoring forces one named pain, one trigger and one action per ad, and it stops me shipping the first line that sounded fine. On the Norway set the three pain and loss-framed hooks scored 26, 27 and 28 out of 35 against 21 for the offer-led one, and the offer-led one was rejected.",
        rejected:
          "Write a headline that reads well and go straight to generation. Faster, and it's how my early ads worked.",
        tradeoff:
          "The rubric is mine and I'm the one applying it. It buys consistency and a floor under the bad days. It does not buy market truth. A high score is my own opinion, written down carefully. It isn't a click.",
      },
      {
        decision:
          "Keep a person as the final selection gate, and turn every rejection into a written rule in a lessons file that the next run reads before it writes a prompt.",
        why: "Photoreal generation fails in ways that are obvious to a human and awkward to specify up front. A colour band that came out as a gradient instead of a solid. A caption the model duplicated. Quote marks I put around the text in the prompt that ended up printed on the image. Killing the image is easy. The reason is the part worth keeping, and it's worth nothing sitting in my head, so it goes in the file as a prompt rule with its trigger and its fix.",
        rejected:
          "Have a model score and select its own output. Tempting, because it would take me out of the loop entirely.",
        tradeoff:
          "It doesn't scale past me, and the file encodes my taste including wherever my taste is wrong. Every future run inherits that. I took the trade because the failures I care about are the ones a model doesn't flag in its own work.",
      },
    ],
    build:
      "The first thing I shipped wasn't an image. It was the order of operations, because the order is what fixes the output. Each step constrains the next one. You can't choose a photography style before you know who's buying, and you can't write a usable prompt before you've chosen the style. Skipping straight to the prompt is what produced the fake-looking batch.\n\nSo a run starts on the client's live site. Brand name, offer, tone, the actual call to action, and the exact hex values pulled from the rendered CSS rather than guessed from a screenshot. Then the customer profile: who they are, what's happening in their life right now that makes them need this, their pain points ranked by intensity, and the objections that stop them clicking. Then the visual trust profile, a short written brief naming the photography style, the trust signals to include and the trust killers to avoid.\n\nCopy comes next, and only then the creative format. One pain, one emotional trigger, one action per ad. The format decides the composition before the prompt exists, so I know whether I'm generating a hero shot with a solid colour band, a side-by-side comparison, a bare number on a flat background, or a feed-native photo with no text on it at all. Generation runs at the aspect ratio the placement wants, with the critical text kept inside the safe area so the platform doesn't crop it.\n\nLogos are a separate step on purpose. The model won't reproduce one cleanly, so the ad gets generated without it and the logo goes on afterwards, either through an image edit or placed by hand at an exact pixel offset when it has to be right.\n\nThen the two steps that make it a pipeline instead of a session. A QC checklist covering text legibility at phone size, brand colour accuracy, safe zones and obvious generation artefacts. And the feedback loop: I rate each image, and every rejection is written into the lessons file as a rule with its trigger and its fix. The procedure says to read that file before writing a single prompt. Repeat work gets a saved brand system document, so the research step isn't repeated from scratch every time.",
    evals:
      "There's no click-through number here and I'm not going to invent one. What I have is one before-and-after I watched myself, one operational proxy, and a rubric I should be clear about.\n\nThe before-and-after is what convinced me. Same product, same me, prompting cold versus running the procedure. Cold, I was generating and throwing the results away. Through the pipeline the drafts came out usable. That's my own judgement of usable, applied to both sides, and the gap wasn't subtle. I never counted the generations on either side, so I can't give you a ratio.\n\nThe operational proxy is the lessons file. It only grows when something failed and I understood why, so the rules in it are evidence that specific failure modes got diagnosed rather than re-rolled around. Real entries: put the hex code immediately before the colour word, say the band is completely flat and opaque with no transparency and no gradient, don't wrap the on-image text in quote marks because they sometimes get printed literally, keep Icelandic to a couple of words per block. Polish diacritics turned out to render fine, which was worth writing down too. Each entry exists because an image came out wrong first. It's also a short file, and most of it came out of one session, so it's early evidence rather than a body of it.\n\nThe copy rubric is honest scoring, not market evidence. Seven dimensions out of thirty-five, applied by me, with a pass mark. On the Norway set the pain and loss-framed hooks scored 26 to 28 and the offer-led hook scored 21 and was rejected. That's a consistency mechanism and a written record of my reasoning. It isn't proof the audience agreed.\n\nThe one test anyone else can run is the self-explanatory check: cover the caption and see whether the picture still says what's wrong. A decorative phone mockup with a nice benefit headline fails it. A split showing the same tradesman without a website and with one passes it. That check killed a concept I thought looked good, and it's now a standing rule.\n\nWhat I can't claim is performance. Some of these creative sets were running on Meta when I last checked the ad account, and a per-country structure is built and paused. I've never run a funded head-to-head between pipeline creative and cold-prompted creative, so I have no spend-backed number.",
    limitations:
      "The honest ceiling is the one above. No performance data. I improved how the creative gets made and I never proved it made money.\n\nThe bigger miss is what happened after the creatives were finished. Making creative cheap didn't make me launch faster. It moved the queue. My own weekly system report flagged the same nine finished, undeployed creatives in ten consecutive reports, and a fully built per-country ad structure across six markets, with hot, warm and cold audience tiers, still sits mostly paused. The bottleneck was never generation. I solved the part I found interesting rather than the part that was blocking.\n\nWorse, my tracking of that backlog was wrong. When I finally checked the ad account live instead of trusting my notes, part of that set had been running for a while. So the report I built to catch stalled work was itself repeating a stale claim for weeks.\n\nThe output shape is wrong for variant work. A generated ad is a flat image, so changing one line of localised copy or a price means regenerating and hoping the rest survives. For a per-market set that was the wrong tool, and that production moved into an editable layered design where each element can be nudged independently and one master gets cloned per country. I'd reach for that earlier now, and keep generation for the photograph underneath.\n\nText rendering is still a hard limit. Two text blocks is the practical maximum and strings have to be short. When text really matters I generate without it and place it programmatically.\n\nIt doesn't do print. I tried compositing generated elements into print work and the results were web-grade, so I now have a standing rule for myself not to go down that path, and to get one visual reference up front instead.\n\nAnd the whole thing rests on my read of the audience. Pick the wrong trust profile and the pipeline will confidently produce a very consistent set of wrong-looking ads, faster than before. Nothing in it catches that except me.",
    results:
      "The pipeline exists as a written procedure and runs end to end. It has produced creative sets for three of my own ventures: a handyman service, a branded-cup campaign, and a web agency selling across Nordic markets and Poland. Three languages, with brand colours taken from the live site instead of approximated.\n\nThe change I feel is in the draft. Before, a session meant a pile of pretty images I wouldn't put my own name on. Now the drafts are usually something I'd run, and when one is wrong I can normally say which step upstream produced the wrong thing.\n\nSome of the cup-campaign creatives were live on Meta at the last check. The handyman set sits paused with the venture. The rest sat finished for weeks, which is the real result and not a flattering one. The constraint moved from whether I could produce a usable ad to whether I would launch it. Only the first of those was ever a technical problem.",
    principle:
      "A generative model answers whatever brief it can infer, and if you haven't decided anything, it decides for you. My first ads looked fake because the only instruction in them was make an ad, and the model's honest reading of that is stock photography. Once I made the calls it was making by default, the same model produced work I'd run.\n\nThe other half I learned slowly. Making the expensive step cheap doesn't move the thing that was actually stuck. It shows you where the real queue was.",
    stack: [
      "Python",
      "Generative image model (photoreal)",
      "Site scraping for brand context",
      "ICP + visual trust profile method",
      "Human art-direction selection gate",
      "Meta ads",
    ],
  },
  {
    slug: "photo-to-3d-site-pipeline",
    title: "A scroll-driven 3D starter, and the spec that makes it repeatable",
    resultsPreview:
      "Premium 3D used to start with a blank editor and an hour of hunting for library versions that work together. Now it starts from a written spec that names a verified-compatible version set and a definition of done, a starter built against that spec, and a one-command path from a product photo to an optimized GLB. It's a starter and a demo. No client site runs on it yet.",
    problem:
      "The first version of my 3D-site playbook produced a single HTML file with Three.js off a CDN, plus a list of AI image prompts. It demoed fine. You couldn't build it, version it, or hand it to anyone.\n\nThe prompts were the tell. A premium product page needs a 3D model of the actual product. What a client has is photographs. So the playbook skipped the hard part and generated pictures instead.\n\nAnd every request started the same way: which versions of three, fiber, drei and postprocessing work together this month. That hunt ate the front of every build, and what I learned didn't survive to the next one.",
    context:
      "This is for Reykjawwwik, the web agency I run. It's aimed at premium and luxury brands who've seen an Apple product page and want that feeling on their own site. Nobody has commissioned one yet, so that's a target audience, not a client list.\n\nThe constraints did most of the design work. I'm the only one building, so there's no 3D artist to hand a modelling brief to. The client has product photos, not assets. And these get shown on a laptop in a meeting room where the wifi is whatever it is, so fetching an HDRI or a web font at runtime is a good way to look unprepared in front of someone paying you.\n\nIt also has to work as a business. If the second build costs what the first one did, it's a hobby with extra steps.",
    myRole:
      "Solo. I wrote the build spec and the definition of done, the React Three Fiber scene, the Node script that turns a photograph into an optimized GLB, and the routing rule that decides which of three techniques a given brief gets.\n\nNo contractors, no 3D artist. The version set is mine, and so is the decision to leave the most photoreal technique specified but unbuilt.",
    decisions: [
      {
        decision:
          "Split premium 3D into three tiers with a routing rule written down up front: a scroll-scrubbed video, a React Three Fiber model site, or a Gaussian splat capture. Pick before writing code.",
        why: "The right technique depends on budget, what asset the client actually has, mobile weight and deadline, not on which one is most fun. If there's already good product video, scrubbing it on scroll is lighter and cheaper than anything I'd model. Splats look the most real and are the heaviest thing you can put on a phone. Writing the choice down means it gets argued once, on the brief, instead of discovered halfway through a build.",
        rejected:
          "Defaulting every premium request to the React Three Fiber path, because it's the one I'd built. Simpler to remember, and it would have been fine most of the time.",
        tradeoff:
          "Three techniques to stay current on instead of one, and a decision I have to make before any code exists. I also have to tell a client early which tier their budget and their assets actually buy.",
      },
      {
        decision:
          "Write the stack down once as a verified-compatible version set (vite 6, react 19, three 0.184, fiber 9, drei 10, postprocessing 3) with a binary definition of done: clean install, and npm run build exits 0.",
        why: "The React Three Fiber ecosystem moves fast and the pieces are coupled. Three, fiber, drei and postprocessing each expect a specific major of the others, and getting it wrong throws errors that look like your scene code is broken when it isn't. Naming a set I'd actually built against turns the worst recurring time sink into a lookup. The green build is the gate, not a nice-to-have.",
        rejected:
          "Re-deriving the working combination at the start of every build. That's what I had been doing, and it's what ate the first hours each time.",
        tradeoff:
          "The set names majors with caret ranges, not exact pins, so minor and patch drift is still possible and a bad minor can still break a fresh install. Exact pins would close that and cost me deliberate upgrade work instead. I haven't done it, so the guarantee is weaker than the word 'verified' suggests. The set also goes stale on its own schedule.",
      },
      {
        decision:
          "Light the scene procedurally and fetch nothing at runtime. Lightformers inside drei's Environment with no preset and no HDRI file, a system font stack, no external model.",
        why: "These get demoed in rooms where the network is a coin flip, and a hero that loads as a grey blob because an HDRI didn't arrive is a bad thirty seconds in front of a client. It also removes the heaviest asset from the page. Four hand-placed lights (three rects for key, fill and rim, plus a ring for the top bounce) and one directional light get close enough to a studio look for a single glass object.",
        rejected:
          "drei's Environment with a studio preset, or a real HDRI file. It's one line, it looks better out of the box, and it's what most examples do.",
        tradeoff:
          "I place and tune the lights by hand for every look, and it's less photoreal than a captured environment. For one object turning under bloom that ceiling is fine. For a scene full of reflective surfaces it wouldn't be.",
      },
      {
        decision:
          "Generate the 3D asset from a product photograph through an image-to-3D model, then optimize the mesh automatically in the same script.",
        why: "The client has a photo. Commissioning a model is weeks and real money, and it kills the deal before the site exists. Generation is cheap enough not to think about, roughly five cents a run on Tripo against about sixteen on the sharper-geometry alternative I'd otherwise reach for. And raw output is always too heavy to ship, so dedup, prune, weld and quantize run in the same command and print the before and after byte sizes. An optimization step you have to remember is one that gets skipped.",
        rejected:
          "Hiring a 3D modeller, or buying a stock model that's approximately the product. Both give better geometry. Neither survives a small client's budget or a two-week timeline.",
        tradeoff:
          "You get whatever topology and materials the model decides to give you. Nobody art-directed the mesh. That's fine for a hero object catching light and turning on scroll. It's the wrong tool the moment a client needs the shape to be exactly right.",
      },
      {
        decision:
          "Keep the generated model optional. The starter ships with a procedural glass mesh as the default hero.",
        why: "The scene has to run and build green with zero assets and zero API keys, on a fresh machine, before anyone touches the pipeline. So a new build starts working immediately, and the asset step is something you add when you have a photo worth adding. It also keeps a binary out of the starter repo.",
        rejected:
          "Making the generated GLB the default hero and committing one, so the starter looks like a real product page from the first run. It demos better.",
        tradeoff:
          "Swapping the real model in is a hand edit in App.jsx, documented in the README rather than driven by config. For a project whose whole point is that the next build is a repeat, that's the wrong side of the line, and it's not the only place I ended up on that side.",
      },
    ],
    build:
      "The spec came first, before any scene code, because version drift was what kept killing these builds. It names the version set, the file tree, the brand constants to swap, and a definition of done that can only pass or fail: clean install, build exits 0, no localStorage, no runtime network fetch. Then I built against my own spec to check it was buildable rather than aspirational.\n\nThe scene came next, since that's what decides whether the thing reads premium or reads like a WebGL tutorial. A glass icosahedron under drei's transmission material, procedural studio lighting, contact shadows underneath, bloom and vignette over the top. The scroll choreography couples the object's rotation, vertical position, scale and a little lateral drift to a single scroll offset across four pages, so the object travels and reveals instead of just spinning in place.\n\nGSAP is declared in package.json for DOM timelines and kinetic type. The starter never imports it. The object runs off drei's scroll state and the type effects are CSS, so that dependency is dead weight in the current build.\n\nThen four HTML sections layered over the canvas, on a system font stack so nothing gets fetched. The spec says the brand name, accent colour and background should sit as constants at the top of App.jsx. Only the accent colour actually does. The brand string is hardcoded in two places, and the background is hardcoded inline and duplicated as a CSS variable, so a rebrand is still a find-and-replace.\n\nThe generator script went last, on purpose. I wanted the scene running and building green with no external service in the loop before I let one in. It reads the key from a local env file with a small hand-rolled parser instead of a dependency, uploads the image, runs the image-to-3D model, then finds the GLB in the response. That last part is more defensive than it looks: it checks five known response shapes and then walks the whole object graph for anything that looks like a GLB URL, because I didn't want a provider renaming one field to break the pipeline. It downloads the raw model, optimizes it, and prints raw against optimized with the percentage saved. Every failure path exits with a message that says what to do next: missing argument, missing key, missing file, dead download.\n\nThe routing rule went into the skill file at the end, once the Tier 1 path was real.",
    evals:
      "This isn't a project with a metric, and I'm not going to invent one. What it has is a pass/fail gate and a few honest proxies.\n\nThe gate is the definition of done, and it's binary: a clean install and a green production build. That's the check that catches the failure this whole thing exists to prevent, because a version mismatch shows up there and nowhere else. I verified it when I built the starter and recorded it as known-good in the routing skill. But I can't point at a build log now, there's no CI running it, and nothing re-checks it when the ecosystem moves. It's a gate I passed once, not a gate that stays passed.\n\nThe offline requirement I check by reading the source rather than by measuring. No preset and no files on the Environment, no web font, no external model, no runtime fetch, no storage. Writing it as a rule instead of a preference is what makes it checkable that way. I haven't put it in front of a network-throttling harness.\n\nThe asset pipeline instruments itself: every run prints raw bytes against optimized bytes and the percentage saved. I'm not quoting a figure because I don't have a completed end-to-end run to quote from. There's no generated model sitting in the project. The script is written and its failure paths are handled, but \"working\" here means written and reviewed, not exercised against a real photo.\n\nThe visual half is my eye. Whether a glass object turning under bloom reads as premium or reads as a screensaver is a judgment call, and I made it by looking at it and adjusting. No automated visual regression, no perf budget, no device lab.",
    limitations:
      "It's a starter and a demo. The README says so, and I'll say it here too: I can't point at a live premium client site running on this engine, and nobody has commissioned one.\n\nThe mobile rules are written down and not implemented. The routing doc has hard requirements: reduced 3D under 768px, honour prefers-reduced-motion, a preloader with real progress. The starter has none of them. Its responsive handling is a single media query below 640px that nudges type and spacing, and the transmission material driving the glass look is expensive enough that a weak phone will feel it. That gap is the first thing I'd close, and it matters most because phones are the audience most likely to open the site.\n\nTier 2, the Gaussian splat path, is specified and unbuilt. The technique I'd reach for when a client wants real photorealism is the one where I'd still be starting from scratch. I made that call on purpose, since Tier 1 covers most briefs and splats are the heaviest thing you can put on a phone. It's still a hole in a three-tier system.\n\nThe reusability is thinner than the pitch. The spec describes a scene engine configured per project through a config object, and the starter doesn't have one. Only the accent colour is a constant; the brand name and background are hardcoded. Swapping a generated model into the scene is a hand edit. So a new client is currently a careful edit of one file, not a config swap, which contradicts what the project is for.\n\nGSAP is a declared dependency the starter never imports. Small, but it's exactly the kind of drift a verified stack is supposed to prevent, and I only noticed it reading back over the code.\n\nDistribution is awkward too. The authoritative version of the routing skill is a file on my machine, and the installed copy sits in a plugin cache I don't edit. There's no clean install path.",
    results:
      "What changed is where a premium 3D build starts. It used to start with a blank editor and a compatibility hunt, and it produced a CDN HTML file that couldn't be built, versioned or handed over. Now it starts with a routing decision, a written stack I've built against, and a project that installs and builds green before any client-specific code exists.\n\nThe 3D asset stopped being the thing that ends the conversation. A product photograph goes in and an optimized GLB comes out in one command, for roughly five cents a run. That's the difference between telling a small client their budget doesn't reach 3D and being able to try it.\n\nWhat's reusable is the boring part: the spec, the version set, the definition of done, and a scene whose lighting and scroll choreography I don't have to re-derive. The config layer that would make a new client a true swap isn't built.\n\nSo the result is narrower than a launch, and I'd rather state it at its real size. The next build starts from a decision and a green project instead of a blank editor. I haven't proved that yet on a second build or a paying client.",
    principle:
      "The reusable part of a flashy build is never the flashy part. I can rebuild a glass hero from memory. I couldn't rebuild a working dependency tree from memory, and that was what ate the front of every project.\n\nSo the artifact that made this repeatable wasn't the scene. It was a written spec: a version set I'd actually built against, and a definition of done that can only pass or fail. Install clean, build exits 0, fetch nothing at runtime. Three checks, and the most expensive recurring problem turns into a lookup instead of an afternoon.",
    stack: [
      "React Three Fiber",
      "three.js",
      "GSAP",
      "Vite",
      "AI image-to-3D (tripo3d)",
      "gltf-transform",
    ],
  },
  {
    slug: "sleipnir-glacier-tours-zero-to-one",
    title: "Building a glacier-tour operator from zero, then handing it off",
    resultsPreview:
      "No brand, no booking page, no sales channels. By the time I left it was a well-reviewed glacier-tour operator with more than 1,000 five-star guests over my time there. The call that made it possible was renting the booking and distribution stack instead of building it, so we could sell inside the season instead of after it. It kept running after I moved on, which was the goal.",
    problem:
      "First season, I'm on a glacier in crampons running a tour for guests who found us through someone else's brand. Same week, back at a laptop, I'm trying to work out why we had almost no bookings of our own.\n\nThat was the problem in one image. Starting a tour operation from zero, you don't get to build demand first and the operation second, or the other way round. There's no brand anyone trusts and no page anyone can buy on. No channel pushing customers at you. And no reviews to convert the few people who do find you.\n\nA guest searching for a glacier tour has a dozen operators to pick from and no reason to pick the one nobody has heard of. So you manufacture all of it at once, with the season running, while also delivering the tours that earn the reviews you don't have yet.",
    context:
      "Sleipnir Glacier Tours was a glacier-hiking operation in Iceland, run out of the operating company Jöklaferðir ehf in Hafnarfjörður. I co-built it from scratch and I was there from 2022 to 2024. Everything here is past tense on purpose.\n\nFour constraints set the shape of it. Runway was short, because every month without sales burns cash a new operator doesn't have. The trust deficit was total: in tours the buying decision is dominated by reviews, and we had none.\n\nResellers and online travel agencies move a large share of the volume in Icelandic tourism, and they don't notice a brand with no track record. And the team was thin, so whatever we built had to eventually run without me sitting in every seat at once: the sales desk, the marketing, the glacier.",
    myRole:
      "Co-founder and operator. My title at the operating company was project and marketing manager, and the honest description of the work is that I co-built the commercial side and the operation, then delivered part of it myself.\n\nThat meant the storefront and booking setup on Bokun, the pricing model, the reseller and partner deals, trade-fair representation, influencer deals, the paid acquisition on Meta and Google, the sales newsletters, and the tour products themselves. I also guided on the glacier, with real guests.\n\nI want the boundary clear. This was not a one-person show and it was not a software build, so nobody should read it as evidence of technical depth. What it evidences is taking something from nothing to a running business, and being personally accountable for both the pricing sheet and the rope.",
    decisions: [
      {
        decision:
          "Put the storefront and booking on an established booking platform, Bokun, instead of building our own.",
        why: "The binding constraint was runway, not control. We needed to be taking money and reconciling payments in weeks, not building availability logic, a cart and a channel manager over a quarter. The platform also plugged us into the reseller and OTA network, so it solved the storefront and the distribution problem in one move.",
        rejected:
          "A custom booking stack on our own domain. Full control, lower cut per transaction, and a direct relationship with every customer.",
        tradeoff:
          "We never owned the stack, and we paid platform and channel commission on every sale out of margin. We rented speed and distribution, and we paid for that on every booking for as long as it ran. For zero to one that was the right side of the trade. For a mature operation the math flips, and we never got to the point where it did.",
      },
      {
        decision:
          "Grow through resellers, partners and trade fairs rather than direct-to-consumer ads alone.",
        why: "A new brand cannot manufacture trust fast enough on its own. Resellers and OTAs lend you their audience and their credibility, and trade fairs put us in front of the agents who actually move volume. That borrowed distribution is the one thing a no-name brand can't buy with ad spend.",
        rejected:
          "A direct-only model running on our own Meta and Google ads. Cleaner margins, and you own the customer.",
        tradeoff:
          "Reseller volume comes at a commission and at one remove from the guest. You own less of the relationship and less of the money. We took thinner per-sale economics in exchange for reach and credibility we had no other way to get in season one.",
      },
      {
        decision:
          "Standardize the tour products and the pricing instead of quoting and running each trip bespoke.",
        why: "The thin-team constraint meant the business had to survive me not being there. Fixed products, clear price tiers and written operating detail are what let another guide run a departure and another person work the sales desk without the whole thing depending on what was in my head.",
        rejected:
          "Keeping tours bespoke and pricing negotiated case by case. That squeezes more out of the bookings that would have paid more, and it feels more premium.",
        tradeoff:
          "Productizing flattens the top end. We left money on the table on the trips that could have carried a higher price, and lost some of the hand-made feel. I traded peak revenue per departure for an operation that could outlast me. The handoff was what we were building toward.",
      },
      {
        decision:
          "Hold the paid acquisition until the booking page, the distribution and the first reviews existed.",
        why: "Ads into a zero-review brand convert badly, and the money is gone either way. Every well-run departure produced a review, and the reviews are what make the traffic worth paying for. Spending first would have burned the runway that was buying us time to earn them.",
        rejected:
          "Turning on Meta and Google from day one to buy early volume and learn the channel sooner.",
        tradeoff:
          "We were more dependent on partners and platforms in the early months than I wanted to be, and we started building our own audience and email list later than we should have. That cost shows up again in the limitations.",
      },
    ],
    build:
      "I built it in the order that took risk off the table fastest. The first thing that had to be true was that we could take money for a booking, so the Bokun storefront and a pricing model I could defend came before anything else. No point driving traffic at a funnel that can't close.\n\nOnce we could sell, I went after the distribution a new brand can't generate on its own. Reseller and partner deals, and OTA listings through the platform's channel network, so inventory we listed once showed up where buyers already were. Trade-fair representation ran alongside that as the partner-facing top of the funnel.\n\nOnly then did the paid acquisition go on. Meta and Google, plus a sales newsletter, and influencer deals for reach a cold brand can't buy with credibility attached.\n\nRunning underneath all of it were the tours themselves. Every departure that went well was both the product and the marketing asset, so I treated the guiding as part of the growth engine rather than something separate from it.\n\nThe last piece was the dull one. Standardizing the tour products and writing down how they run, so a departure didn't need me. The artifacts were unglamorous: a live booking page, a pricing sheet, signed reseller agreements, ad accounts and a newsletter list, and tours documented well enough that another guide could take them out.",
    evals:
      "There was no dashboard here worth the name, so I'll be plain about what I actually watched. One operational proxy, one hard cumulative number, and one final test.\n\nThe proxy was channel mix. How much of the volume arrived through resellers and OTAs rather than from someone I'd personally spoken to. That answered the first question, which was whether a stranger could find us, trust us and book with me nowhere in the loop. When that share started carrying real weight, the distribution bet had worked. I tracked it as a shape, not as an instrumented metric, and I won't dress it up as one.\n\nThe number is reviews. We went from nothing at all, no reviews, nothing to convert a cold visitor with, to more than 1,000 five-star guests accumulated over my time there. I'm deliberately not quoting a current rating or review count. I left, and that number isn't mine to claim.\n\nThe last test was the handoff, and it's the only one that can't be talked around. Does it run when I stop holding it up? It kept operating after I moved on.",
    limitations:
      "This is past work, and it's a tourism operation, not an engineering build. Anyone reading for evidence that I can architect a system should look at a different case study.\n\nRenting the stack was right for the cold start and it permanently capped how much of the customer relationship and the margin we owned. We never reached the maturity where building our own would have paid that back, so what I'm describing is a trade I made, not a win I collected.\n\nLeaning on resellers and OTAs is the same coin. It bought reach and credibility we couldn't generate, at the cost of commission and of standing one step behind our own guests. That makes a brand more fragile than it looks from the booking numbers.\n\nStandardizing the tours did leave revenue on the table, and some of the bespoke feel with it. If the goal had been maximum revenue per departure rather than a business that survives a handoff, it was the wrong call.\n\nThe thing I'd change: start the owned channel earlier. A direct booking path and a real email relationship with past guests, built in parallel from month one instead of after the partner channels were working. We ended up more dependent on platforms we didn't control than we needed to be, and that was a sequencing mistake, not an unavoidable one.",
    results:
      "We took it from nothing, no brand, no booking page, no channels, to a well-reviewed glacier-tour operator with more than 1,000 five-star guests over my time there. Then it kept operating after I moved on.\n\nThat last clause is the result. The moment I remember isn't a revenue figure I can't share anyway. It's realising a departure I'd had nothing to do with had gone out that morning: sold through a channel I'd set up, guided by someone I'd trained, on a product standard enough that nobody needed to call me.\n\nA new operator's usual failure mode is being a business that is really just one person, so when that person stops, it stops. What we built was the opposite of that, and the proof only arrived after I left.",
    principle:
      "At zero, speed and distribution beat ownership. Rent the stack, borrow someone else's trust, and standardize the product so it can run without you.\n\nYou pay for all of that out of margin, on every sale, for as long as the business runs. That's a real cost and I'd make the same call again, because the alternative is owning a beautiful stack you built during a season you didn't sell in.\n\nAnd a zero-to-one build gets tested after you let go of it, not while you're holding it together.",
    stack: [
      "Bokun (booking platform and channel manager)",
      "Reseller / OTA distribution network",
      "Meta Ads",
      "Google Ads",
      "Email / sales newsletter",
      "Trade-fair partner sales",
      "Tour productization and pricing",
    ],
  },
  {
    slug: "spreadsheet-order-desk-apps-script",
    title: "An order desk that runs entirely inside a spreadsheet",
    resultsPreview:
      "A consumer parts-import channel needed quoting, invoices, SMS and shipping labels, and the person running it worked in Google Sheets. So the whole back office became a spreadsheet: an Apps Script system with a pricing sidebar, an accept-by-email flow, VAT invoices generated to Drive, and Twilio SMS. It carried about twenty real customer orders in its first quarter, from January to the spring of 2026. Hosting cost nothing, and the phone number for the messages was about a dollar a month.",
    problem:
      "The B2B platform I built for the parts business is the wrong tool for walk-in consumer requests. A private customer sends one plate number and one part request from a landing page. They don't need an account. They need a price, a yes/no, an invoice and a text message when the part lands.\n\nHandling that in the big platform meant forcing a heavyweight flow onto a lightweight channel. Handling it by hand meant re-typing every order into email, invoices assembled in a document editor, and nobody remembering which customer had accepted which price.\n\nAnd the person running this channel day to day isn't a developer. Their whole working world is a spreadsheet.",
    context:
      "This was the consumer side of our Icelandic auto-parts operation: a landing-page funnel fed requests into a back office, parts were sourced from Poland, priced in ISK and delivered locally. Low volume, real money, a non-technical person running the desk.\n\nThe constraints were blunt. Zero budget for infrastructure: this channel had to prove itself before it earned any. The operator must be able to see and fix everything without me. Prices need PLN-to-ISK conversion with shipping and customs baked in. Invoices must carry Icelandic VAT (VSK 24%). And customers expect an SMS, not an email they won't read.\n\nSo the architecture question wasn't 'what's the best stack'. It was 'what's the best system that lives where the operator already works'.",
    myRole:
      "I built all of it: the sheet structure, the seven Apps Script modules, the pricing sidebar, the accept-link web app, the PDF generation, the SMS integration and the automated data-hygiene triggers. I also ran the funnel end of it: the landing page that fed the sheet.\n\nIt's a small system and I want to be honest about its size: this is a few hundred lines of Apps Script, not a platform. The reason it's worth writing up is the judgment call, not the line count.",
    decisions: [
      {
        decision:
          "Use Google Sheets as the entire back office, database, admin UI and operator workflow in one, with Apps Script as the server.",
        why: "The operator already lives in Sheets. Every admin panel I could build would be a worse version of the grid they use daily: filtering, sorting, bulk edits, comments, all free. The database being visible is a feature, not a leak: when something looks wrong, the operator sees it and fixes the cell.",
        rejected:
          "A small web app on the usual stack (Supabase, hosting, auth). Cleaner engineering, and completely wrong for a channel with one non-technical operator and zero proven volume.",
        tradeoff:
          "No real access control inside the sheet, concurrency held together by LockService, and Apps Script quotas as the ceiling. I accepted all three because the volume is dozens of orders, not thousands. If the channel outgrows the sheet, that's a good problem and a planned migration.",
      },
      {
        decision:
          "Make price acceptance a one-click link in the offer email: the click hits an Apps Script web app that flips the order's status and stamps the time.",
        why: "The acceptance moment is the legal and operational pivot: it has to be recorded by the system, not inferred from an email thread. One click writes 'Cennik zaakceptowany' plus a timestamp into the row, and the customer sees a branded confirmation page.",
        rejected:
          "Asking customers to reply to the email, with the operator updating the sheet by hand. That's how orders quietly rot: the reply arrives, the sheet doesn't change.",
        tradeoff:
          "The link is the authentication: anyone holding it can accept that one order. For this risk profile (accepting a quote you were sent), that's proportionate. I wouldn't ship the same trade-off for anything that moves money on click.",
      },
      {
        decision:
          "Generate documents inside Google's own stack: VAT invoices rendered from HTML to PDF into Drive, shipping labels from a Docs template with placeholder replacement.",
        why: "The invoice needs VSK 24%, the company's details and a clean layout; the label needs name, phone and order number in a fixed format. Both are template problems, and Drive gives versioned storage plus sharing for free.",
        rejected:
          "An invoicing SaaS. Monthly cost against zero-budget, another login for the operator, and an API dependency for documents this simple.",
        tradeoff:
          "Layout and tax rules were mine to keep up. When they or the company details changed, I had to edit a template instead of a vendor doing it. At this volume that meant minutes.",
      },
      {
        decision:
          "Clean data at the point of entry with an edit trigger: phone numbers normalized and customer details auto-filled by kennitala the moment a cell changes.",
        why: "SMS delivery dies on badly formatted numbers, and the same repeat customers kept getting re-typed. The trigger fixes both silently, guarded by LockService so two edits can't race.",
        rejected:
          "A validation pass before send, or trusting the operator to format correctly, which just moves the failure to the moment you can least afford it.",
        tradeoff:
          "Logic buried in triggers is invisible until you know it's there, so the sheet behaves 'magically'. I documented it in the script and accepted the surprise factor as the price of clean rows.",
      },
    ],
    build:
      "The system is seven Apps Script modules behind a custom menu in the orders sheet: config, utilities, the web app, triggers and UI, order logic, integrations and a sidebar template.\n\nThe daily flow runs left to right. A request lands from the funnel. The operator opens the pricing sidebar, a small HTML app inside Sheets, which reads the parts database sheet, applies PLN-to-ISK conversion with shipping and customs, and writes the priced lines back to the order. One button sends the offer email with the accept link. The click flips the status and stamps the time. From there: invoice PDF into Drive with VSK 24%, a Twilio SMS to the customer's cleaned-up number, and a shipping label generated from the Docs template.\n\nOrder numbering starts at 1000 and increments per row: boring, visible, and impossible to get confused about. Test rows stay in the sheet, struck through, which is exactly the audit trail a spreadsheet gives you for free.",
    evals:
      "Operationally, the same way every system here gets judged: it ran with real customers, and the operator didn't need me to babysit it. About twenty real orders moved through it in the first quarter: Icelandic customers, real deliveries, with roughly ten struck-through test rows sitting right next to them in the sheet as the manual test log. The volume is small, and I'd rather say that plainly than dress it up: the point of this build was to prove a channel cheaply.\n\nThe text messages are the one part I can count from outside. The phone account shows 33 delivered between January and April 2026, to no more than five numbers. That step worked and was used little.\n\nThere's no automated test suite and I'm not going to pretend otherwise. The honest quality mechanism is visibility: every row, status and timestamp is inspectable by the operator, and a wrong price or a stuck order is caught by the person whose money it is.",
    limitations:
      "The trade-offs are the architecture. Access control is Google-account sharing, not roles: anyone with edit rights can edit anything. The accept endpoint authenticates by unguessable link, which is proportionate here and unacceptable anywhere money moves on click. Apps Script quotas cap daily throughput far below a real backend. And business logic in a spreadsheet's script editor is harder to version and review than code in a repo.\n\nAll of that is fine at dozens of orders and wrong at thousands. The system's job is to prove the channel cheaply; if volume arrives, the exit path is folding it into the main platform, and the sheet becomes the archive.",
    results:
      "The consumer channel ran end to end: request, quote, acceptance, invoice, SMS, label, all of it in the tool the operator already worked in. About twenty real customer orders went through it in its first quarter, from the first request in January 2026 to the spring, quoted, accepted and invoiced without me in the loop. I handed the company over later that year, so I can't say what the desk does today.\n\nThe part I find quietly satisfying: when something did look off, the fix was a person editing a cell, and nobody had to write to me.",
    principle:
      "Architecture is a question of fit. The same business had a 13-stage order system in a database on one side and a spreadsheet on the other, and both were right. The first carried a sales team through its business orders. The second let one person run a small channel from the tool they already trusted. Choosing the boring system that meets the operator where they are takes more experience than choosing the impressive one.",
    stack: [
      "Google Apps Script",
      "Google Sheets",
      "Twilio SMS",
      "Google Drive + Docs (PDF)",
      "Apps Script web app (accept link)",
      "systeme.io funnel",
    ],
  },
  {
    slug: "engineered-learning-system",
    title: "I built my own training system, then made it grade me",
    resultsPreview:
      "Learning by watching tutorials didn't stick, so I built a loop: an agent that prepares one lesson a day, an app that makes me predict the answer before it shows me anything, and a bank of exercises whose answers come from really running the code. The machinery worked. By 23 December 2026 the agent had prepared 158 lessons, and the log of my answers had ended long before. So I switched the daily job off. The lessons, the app and one useful lesson about automation stay.",
    problem:
      "I'd done the tutorial thing. Watch a video, nod along, feel productive, retain almost nothing. The failure was obvious once I named it: I was consuming explanations instead of making predictions, so I never found out what I actually didn't know.\n\nThe second failure was worse. My learning plan was a guess about what the market wants. I was picking topics from intuition while real job listings sat right there, unread, telling me exactly which skills kept showing up.\n\nAnd the third: whatever I did learn evaporated. A lesson happened once, lived in a note, and was never seen again. Forgetting is the default state, and I had nothing engineered against it.",
    context:
      "This is my own learning infrastructure, built for a specific target: moving from AI automation and implementation work toward solutions engineering and eventually a forward-deployed role. It ran on the same agents as the rest of my automations.\n\nThe constraints are personal and unforgiving. Study time is whatever survives the day, and any system that needs an hour of setup gets abandoned in week two. I'm honest that I retain by doing, not by reading. And motivation is unreliable by design, so the system had to keep producing value on the days I don't show up.\n\nOne deliberate scope decision shaped everything: at this stage the goal is reading and understanding code, not writing it from scratch. Prediction is cheap to test and it exposes false confidence immediately.",
    myRole:
      "I designed and built all of it: the daily agent, the training app, the exercise bank format, the grading and scheduling rules, and the market-signal bridge. I also wrote the guardrails that stop the system from wandering off, which turned out to matter more than the features.\n\nI'm the only user, so I'm also the one who finds every flaw the hard way.",
    decisions: [
      {
        decision:
          "Split the system in two: a scheduled agent that only prepares and feeds material, and an app that owns all scoring. The agent is explicitly forbidden from awarding progress.",
        why: "If the thing that writes the lesson also grants the points, it can quietly reward me for showing up instead of for knowing something. Separating them means progress can only be earned live, by typing an answer that gets judged. The agent can run every day whether I show up or not; my score only moves when I actually do the work.",
        rejected:
          "One agent doing everything, which is simpler and what I built first. It made streaks and points meaningless because they accrued from automation, not from recall.",
        tradeoff:
          "Two components that must agree on an exact file format, and a parser that breaks if either side drifts. I keep the format frozen and version it rather than letting each side improvise. The rule paid for itself in the end: because the agent couldn't award points, the score showed plainly that I had stopped playing.",
      },
      {
        decision:
          "Never show the answer before the prediction. The app forces a written guess, then grades it with a model against a verified key.",
        why: "Recognition feels like knowledge and isn't. Forcing a commitment first turns every exercise into a real test of understanding, and the gap between what I predicted and what actually ran is the only useful signal in the whole system.",
        rejected:
          "Reading annotated code with the output alongside it, the way most tutorials work. It's more comfortable and it produces the illusion of competence I was trying to escape.",
        tradeoff:
          "It's slower and it stings. Sessions where I'm wrong three times in a row are the ones that teach most and feel worst, and there's no way to have the first without the second.",
      },
      {
        decision:
          "Execute every code snippet before its output can become an answer key, and re-verify the oldest exercises on a weekly cycle.",
        why: "A training system that teaches wrong answers is worse than none. So the expected output isn't reasoned about, it's produced: the code runs, and the real output is what gets stored. The weekly pass re-runs the oldest exercises and corrects the bank if reality has drifted, logging every correction.",
        rejected:
          "Trusting the model's predicted output. Models are confidently wrong about execution order and edge cases exactly where the interesting exercises live.",
        tradeoff:
          "Every exercise costs an execution step to create and another to maintain, which caps how fast the bank can grow. I'd rather have a smaller bank I can trust than a large one I can't.",
      },
      {
        decision:
          "Bank every lesson as a structured object instead of leaving it in a progress note, and top up the weakest topic by one extra exercise a day.",
        why: "A lesson that only exists in a running log is gone the moment the log rotates. Banked as data, it can be served again in a practice round, upgraded later, or turned into a harder variant. The daily top-up targets whichever topic has the fewest exercises, so coverage evens out instead of pooling around whatever I found interesting that week.",
        rejected:
          "Keeping lessons in the narrative progress file only, which is what I did at first and why early material became unusable.",
        tradeoff:
          "A schema to maintain and a real risk of corrupting a growing JSON file. I write to it only through a script that parses, appends to the right array, re-reads and reports counts, after an incident where lessons landed in the wrong bucket.",
      },
      {
        decision:
          "Let real job listings edit the curriculum, but only through hard guardrails: never a topic from my explicit skip list, at most one new topic a week, mastery gates untouchable, append-only.",
        why: "My plan is a hypothesis about the market; listings are evidence. A separate scanner reads real postings and, when the same requirement keeps appearing, adds it to the curriculum and records why. The guardrails exist because an unconstrained feedback loop would chase every trend and rewrite the plan weekly, which is just a slower way of learning nothing.",
        rejected:
          "Reviewing the market myself every few months. I don't, reliably, and by the time I notice a shift I've spent a quarter on the wrong thing.",
        tradeoff:
          "The curriculum grows from two directions, mine and the market's, so it needs a referee. The rules are that referee: weakest-topic-first ordering and the mastery gates always win over a fresh market signal. I paused the scanner on 30 November 2026.",
      },
    ],
    build:
      "Every morning the agent read where I was, picked the next concept with the weakest topic first and built one exercise: a small story, two pieces of code, a diagram, a prediction question and a quiz with three questions. It ran the code to capture the real output and wrote everything down in a fixed format. Then it put the same exercise into the bank and topped up whichever topic was thinnest.\n\nThe app is where the actual session happens. It reads the prepared lesson, refuses to reveal anything before I commit to a prediction, grades what I typed, and writes back the result itself: points, level, streak, and new cards scheduled by spaced repetition. Six tabs, progress rings, ranks and boss fights, because the boring version is the one I stop opening.\n\nMastery gates sit between phases: every fifth completed session is a mixed checkpoint, and a new phase only opens after it's passed. Advancing a rung on the role ladder requires a real artifact, a link, a repo, something that exists, not a claim that I've learned it.\n\nThe weekly improvement cycle is the part I'd defend hardest. It re-verifies the three oldest exercises, rewrites the weak ones, and promotes anything I've passed twice into a harder variant while keeping the original. Nothing is ever deleted, only versioned.",
    evals:
      "Every lesson was run before it was taught. By 23 December 2026 there were 158 of them, one a day, and the bank held close to 390 exercises in JavaScript and Python.\n\nThe sharper test was the one I didn't design for: the failures it caught. A run once wrote to a progress file in overwrite mode and destroyed hundreds of lines of archive. The game state could be rebuilt, the archived detail could not. Another run put new lessons into the wrong part of the bank, so they surfaced as boss fights instead of practice. Both produced permanent rules: only add to state files, and write through a script that reads the file back and reports the counts.\n\nThen came the comparison that mattered most. A lesson was ready every day, and the log of graded answers had ended long before. A system that counted prepared lessons would have shown me a perfect half year. This one counted answers.",
    limitations:
      "It solved the wrong half. Preparing lessons was never what stopped me, and the system became very good at preparing lessons. A daily job that runs on time looks like progress on every screen.\n\nI should have given it a stop rule on the first day: two weeks without an answer, and the agent pauses by itself and asks. The next one gets that rule before it gets any features.\n\nThe rest is narrower. Grading by a model is good enough to catch a wrong prediction, but it is not an examiner. And the scope was small on purpose: reading and predicting code. Writing it from a blank file is a different skill, and this doesn't cover it.",
    results:
      "What stayed is public. The lessons are at github.com/kamiljan11/code-reading-quest, and a trainer that works without internet, in any browser, is at github.com/kamiljan11/predict-then-verify.\n\nParts of the design I'd use again tomorrow: answers that come from running the code, a prediction before every answer, and state files that can only be added to.\n\nWhat I took from it for other work is one question. Companies have the same thing in their reports, dashboards and newsletters: they go out on time, and often nobody checks whether anybody opens them. Keep the part that produces apart from the part that counts use, and look at the second one first. In December I asked that about all my scheduled jobs, and two more were switched off the same day.",
    principle:
      "Automation can prepare the work. Whether I sit down to it is still up to me.\n\nCount use from the first day, and keep the counter away from the part that produces. Verify before you teach, because a confident wrong answer is worse than no answer. And write your guardrails from the incidents you really had.",
    stack: [
      "Scheduled agent (daily lesson feeder)",
      "Self-built training app (in-app grading)",
      "Spaced repetition (SM-2)",
      "Structured exercise bank (JSON, versioned)",
      "Node / Python execution for verified outputs",
      "Job-market scanner feeding the curriculum",
      "Append-only state files with recovery rules",
    ],
  },
  {
    slug: "fleet-quality-pipeline",
    title: "Quality checks for thirty code projects: one day to set up, five months to get right",
    resultsPreview:
      "In July 2026 about thirty code projects of mine got the same minimum in one day: automatic checks before every change, a review by AI, and a lock that keeps out any change with a failed check. Then reality corrected me three times. One bad line in the shared template broke the checks everywhere at once. The monitor that was meant to look at my websites every ten minutes really looked about three times a day. And the review came too late, so I moved it to the moment the code is written. Reviewers have left 16,965 remarks there since November.",
    problem:
      "Every repo had its own idea of what 'done' meant. Some had tests, some had a linter, most had whatever discipline I remembered to apply the week I built them. One person maintaining that many codebases doesn't review pull requests at 2am, so quality was whatever my past self happened to enforce.\n\nAnd the risk wasn't hypothetical. These repos run real businesses: client sites, an operations platform, a workshop system. A dependency with a known CVE or a sloppy commit doesn't announce itself. It just sits there until it costs something.\n\nThe usual fix is discipline. I don't trust discipline at this scale. I trust defaults.",
    context:
      "The fleet was about thirty repositories (code projects) on one GitHub account, from production platforms to small client builds. In December 2026 the account holds 68, of which 57 are active. One owner, almost no other hands, and agents that commit code daily. No CI standard, no shared review process, no monitoring beyond what individual projects happened to have.\n\nThe constraints: it had to land on every repo without weeks of per-repo work, it had to hold for repos I rarely open, and it had to police AI-generated code as strictly as mine, because most new code here is written by agents, and an agent will happily add three hundred lines where thirty would do.",
    myRole:
      "I designed the pipeline, wrote the rollout tooling and the fleet scripts, and ran the deployment across the fleet in a day. The templates, the gates, the net-negative rule and the audit cadence are my calls. The heavy lifting inside each run, scanning, reviewing, fixing, is done by agents working inside those rules.",
    decisions: [
      {
        decision:
          "Ship the pipeline as versioned templates plus a one-command rollout script, not as per-repo handiwork.",
        why: "Thirty repos means any manual step happens thirty times, badly. A single command copies the workflow files, review config and docs scaffold into a repo and wires branch protection, so a new repo gets the full floor with one command before its first push. That step is manual, written into my rules as mandatory, not automatic. The standard lives in one place and rolls forward from there.",
        rejected:
          "Configuring each repo by hand as it becomes 'important enough'. That's how the fleet got inconsistent in the first place.",
        tradeoff:
          "Template monoculture: one bad line in the shared template ships to every repo at once. I accepted that risk knowingly, and paid it, which the evals section owns in detail.",
      },
      {
        decision:
          "Give the self-improvement loop a hard net-negative rule: its pull requests must remove more code than they add.",
        why: "An unconstrained 'keep improving the code' agent is a code-growth machine: it refactors by addition, pads with helpers, and the fleet gets heavier with every run. Forcing net deletion flips the incentive: the only allowed improvements are simplifications, dead-code removal, and consolidation.",
        rejected:
          "A free-form improvement loop judged on 'quality'. Quality is exactly the thing a model will claim while adding 400 lines.",
        tradeoff:
          "Some genuinely good additive changes don't fit through the gate and have to come from a human-initiated change instead. That's fine. The loop's job is to shrink entropy, not to build features.",
      },
      {
        decision:
          "Enforce the rules server-side, branch protection and required checks on GitHub, instead of trusting local hooks and good intentions.",
        why: "Local hooks can be skipped with one flag, and an agent or a hurried human will eventually skip them. Server-side protection can't be bypassed from a laptop: the merge simply doesn't happen with a red check. I verified the protection held on every active repo I tested: ten out of ten.",
        rejected:
          "Relying on the pre-commit layer alone. It stays, since it gives fast local feedback, but it's the seatbelt, not the wall.",
        tradeoff:
          "Red CI now genuinely blocks work, including mine, including at the worst possible moment. That's the point, and it's also why the fleet-wide CI failure two weeks later actually hurt.",
      },
      {
        decision:
          "Build the website monitor myself instead of buying one, and move it off GitHub once the schedule turned out to be a fiction.",
        why: "A client's site going down is the one failure that a person working alone hears about last. All I needed was something that opens each page on schedule and writes to me when one doesn't answer. GitHub ran it for free, and the alert landed where I already work.",
        rejected:
          "A paid monitoring service. That's another supplier, login and subscription to look after, for something I could own from end to end.",
        tradeoff:
          "GitHub doesn't promise to start free scheduled jobs on time. The schedule said every ten minutes. The log says one to six times a day, about three on average. Since 23 December a small timer on my laptop opens seven sites every ten minutes, and GitHub stays as a second pair of eyes for when the laptop sleeps.",
      },
    ],
    build:
      "The rollout day started with the templates. A change can't go in while the code check, the type check or the tests fail, or when a library it uses has a serious known security hole or a licence that would force me to open my own code. Then a script walked through the projects and put all of it in, one by one, in one sitting. A new project gets the same with one command.\n\nOn top came three jobs for the whole fleet: a loop that may only propose changes that remove more code than they add, the website monitor, and a scan of everything an agent could run on my computer, because agents install things.\n\nThe biggest change came in the autumn. A review on GitHub arrives when the work is already called finished. So the review now happens in the session that writes the code. Several reviewers, each with one job such as code, security, data or operations, read the change with no memory of how it was made. A remark without a command that shows the problem doesn't count, and a separate agent tries to prove the serious ones wrong. The rules, the reviewers and the list of failures behind them are public as Higher Mind, at github.com/kamiljan11/coding-higher-mind.\n\nAnd I stopped pushing rules into old projects. Since October 2026 a new rule starts by only watching, may block after a real incident, and reaches new projects through the template. Old projects change when I ask for it.",
    evals:
      "On the rollout day I checked the lock on ten active projects, and all ten held. The scan went through 1,844 files and raised 51 suspicions. After a review none of them was an attack.\n\nThe real test arrived uninvited. Two weeks later my own scheduled audit reported that every project it had checked was failing. The cause was mine: a security improvement in the shared template was wrong, and because every project uses the same template, every project inherited it at once. One corrected file repaired them all.\n\nSince 1 November 2026 every remark of the reviewers is logged together with what happened to it. By 24 December there were 16,965 from 2,269 reviews. 12,207 were fixed. 298 were serious enough to stop the change, and 282 of those were fixed. The agent whose job is to prove remarks wrong threw out 247. The log is written by the system it measures. It counts work and says nothing about what the reviewers missed.",
    limitations:
      "One shared template means that one mistake reaches every project at once. The same thing that makes a repair cheap makes a mistake expensive. Versions and audits keep that risk in hand. They don't remove it.\n\nThe loop that shrinks code ran every week for only a few weeks. On 9 August 2026 I took it off the schedule, because it also cleaned old projects that nobody had asked it to touch. Today I start it by hand on one project at a time, so I can't say how much it would save in the long run.\n\nThere is also a check of the checks, once a week. In December it was red three Wednesdays in a row, mostly over small things. A warning light that is always on stops meaning anything.\n\nAnd all of this looks after the quality of code. A clean, tested, safe feature can still be the wrong feature.",
    results:
      "38 of the 57 active projects carry the same floor today, and a new one starts from it with one command. The other 19 are mostly write-ups, design files, prototypes and small tools.\n\nThe websites are opened every ten minutes by a monitor I own. The scan of everything agents can run on my computer has been weekly since 23 December. And the one failure that hit every project at once was found by the system's own audit and repaired in one file.\n\nIf you run more than a handful of projects, start with the lock on the server, because a rule that can be skipped on a busy day will be. Then check your schedules against the log. Mine said every ten minutes, and it was wrong for months.",
    principle:
      "With this many projects, quality has to be the starting point and not a decision. Put the rules on the server, where nobody can skip them. Ship them from one place, so that one repair fixes everything. And point an audit at your own checks, because sooner or later the thing that guards your code needs guarding too.",
    stack: [
      "GitHub Actions (CI quality gate)",
      "Claude Code reviewer agents (fresh context)",
      "Server-side branch protection",
      "Semgrep + dependency/license scanning",
      "Net-negative auto-improve loop (on demand)",
      "Self-built website monitor (laptop timer, GitHub as backup)",
      "Weekly scan of agent-executable code",
      "One-command repo bootstrap (fleet templates)",
    ],
  },
  {
    slug: "worktime-human-and-agent-hours",
    title: "Billing by the hour when half the work is done by agents",
    resultsPreview:
      "A tool that counts the hours of people and of their AI agents per client project, from data each machine already has: Claude Code transcripts and git history. Finished days freeze into a hash-chained ledger, only daily totals leave the machine, and a minute that can't be tied to a client with a stated reason is never billed silently. The public version has 764 tests, run on Linux and Windows, and a demo on made-up data that takes a minute.",
    problem:
      "When a client pays by the hour, the fair question is: what happened in those hours? With AI agents, part of the work runs while I'm doing something else, and one Claude Code session can move from one client's code to another's halfway through. A timer I start and stop by hand misses the agent time and catches my coffee breaks. Rebuilding the week from memory on Friday is worse: it produces exactly the number a client trusts least.\n\nI wanted hours that can explain themselves: every billed minute tied to a project, with the reason it was tied there.",
    context:
      "Two people bill client work together: me on Linux and my business partner on Windows. Both of us work with Claude Code agents. The transcripts those agents leave behind hold prompts, file paths and client data, so they must never leave the machine they were written on. One maintainer, no budget for new servers, and the setup on my partner's side has to be one command and a desktop shortcut.\n\nThe tool started on 20 November 2026, built for one client project, with room for more companies from the start.",
    myRole:
      "I set the rules: what counts as work, which signals decide the client, what must never leave the machine, and what a billed hour has to be able to prove. Every one of those calls is written down as a decision record: 15 so far, 12 of them in the public version. Claude Code agents wrote the code and the tests under those rules; I reviewed the decisions and checked the numbers against days I remembered.",
    decisions: [
      {
        decision:
          "Measure from data that already exists, read-only: agent transcripts, git commits, an optional presence log, plus manual entries for meetings and calls.",
        why: "Nobody has to remember to press start, and agent time gets counted at all. A background job measures every 15 minutes whether anyone looks at it or not.",
        rejected:
          "A manual timer, or tagging every session by hand. Both depend on discipline at the end of a long day. Tagging survives only as an override for a session the rules got wrong.",
        tradeoff:
          "The tool depends on the transcript format of software I don't control. So the health check runs a bundled sample transcript with a known result, and fails loudly when the format or the rules change.",
      },
      {
        decision:
          "Assign time to a project per turn of the conversation, as 'certain' or 'probable'. Probable time is shown, but billed only after the person accepts it.",
        why: "A single session can switch clients mid-way, and orchestrator sessions run in a scratch folder that isn't any client's repo. Per-turn evidence (which repo a tool touched, which client domain a page came from) puts each stretch where it belongs, with reason codes attached.",
        rejected:
          "One project per session, decided by the working folder. Simple and explainable, but orchestrator sessions would count as nothing and every mid-session switch would be charged to the wrong client.",
        tradeoff:
          "Some time waits for a human decision instead of being counted automatically. For an invoice, that is the right default.",
      },
      {
        decision:
          "Freeze finished days into an append-only ledger where every record carries the hash of the one before it. A manual entry is never edited or deleted, only cancelled by a new record.",
        why: "A billing question months later needs to show who added or removed what, and when. Any edit to an old record breaks the chain, and the check names the record that broke it.",
        rejected:
          "An editable file, where a change leaves no trace, and a SQLite database, which is solid but binary and editable row by row unless I build the audit trail myself.",
        tradeoff:
          "It is tamper-evident, not tamper-proof: someone with the file can rewrite the whole chain. And corrections pile up as new records instead of tidy edits.",
      },
      {
        decision:
          "Share only per-day totals between the two people, through a 'data' branch of a private git repository.",
        why: "Git gives history, conflict handling and access control for free, and both of us already have it. The exported files are built from an allowlist of fields, so a path or a prompt can't leak by accident.",
        rejected:
          "A shared drive folder, a hosted database, and CSV files by email. Each one either adds infrastructure or loses the history.",
        tradeoff:
          "The second person needs Git and a GitHub account, and totals arrive with up to a 15-minute delay.",
      },
    ],
    build:
      "A command-line tool and a small local window called 'Czas pracy' (a standard-library web server opened as an app window). One setup command configures the machine: on Linux it installs systemd timers, on Windows a Task Scheduler task. A sync runs every 15 minutes, a report at 23:50: daily totals, probable time waiting for review, and a readable summary.\n\nLater additions all follow one rule: they are shown next to the hours, never subtracted from them, and never sent to the other machine. Time lost to network drops, after a day when the Wi-Fi kept failing mid-session. Agent work priced at API list prices and as a share of the weekly subscription limit. GitHub Actions minutes per project at list price.\n\nIn December three things joined my own version and aren't in the public code yet. The first is meetings. Two calls with a client on one day had been measured as zero minutes, because a conversation leaves nothing for the tool to read. Now it takes the date, the length and the project from the meeting note, and nothing else from it. The second is the time the computer works alone: a long test goes on while both I and the agent are silent, so it's shown beside our hours. The third is a file with one project's daily numbers that I can hand to a client. The tool writes it when asked and never sends it.\n\nUpdates are automatic: each sync moves the code forward to a 'stable' branch, so my partner never has to update anything by hand.",
    evals:
      "764 tests in the public version, run on Linux and on Windows at every change, and 873 in my own. Attribution is checked against a labelled set of synthetic sessions: a client switch mid-session, orchestrator sessions, a pasted log that mentions another client, a session for a different company. Each turn has a known correct answer, and the test compares it with what the tool decided.\n\nA 'doctor' command checks source coverage, the ledger chain, the last heartbeat of each person and the sample transcript.\n\nOne number was wrong in an instructive way. A test job that waited in a queue for a day and was then cancelled counted as 1,440 minutes of work. Now a job counts only from the moment a machine takes it.\n\nOne more check came for free. To publish the code I replaced the client's name, its domains and my partner's name with neutral placeholders across the code, the docs and the tests, and the full test suite still passed. That is decent evidence that no client is hard-coded into the logic.",
    limitations:
      "Accuracy is measured on synthetic sessions, not against a real, hand-checked month. That comparison is the next honest step.\n\nThe Windows side is covered by CI, but so far the tool runs daily only on my machine; my partner's first real day on Windows will be the true acceptance test.\n\nIt also measures time, not value. An hour of an agent going in circles counts the same as an hour of good work, and judging that is still my job.",
    results:
      "In daily use since late November 2026: the ledger is written every day, and the report says for each client day how much was certain, how much is waiting for review and how much was lost to the network. Questions like 'what would this project have cost on the API?' are now a report section instead of an afternoon with a calculator.\n\nThe code is public at github.com/kamiljan11/worktime-open, with the client anonymised, so anyone billing agent work can see how the counting is done. The demo there uses invented sessions and changes nothing on your computer.",
    principle:
      "A number that goes on an invoice should be able to explain itself. Count from evidence, not memory; let uncertain time wait for a person instead of guessing; and make the history impossible to edit quietly, because the day someone asks is always months later.",
    stack: [
      "Python 3.11+ (standard library only)",
      "Claude Code transcripts (read-only)",
      "Git data branch for sync",
      "Hash-chained JSONL ledger",
      "systemd timers / Windows Task Scheduler",
      "GitHub Actions (Linux + Windows CI)",
    ],
  },
  {
    slug: "talking-head-video-pipeline",
    title: "One recording in, a long video and shorts out",
    resultsPreview:
      "A local editing system for my YouTube channel: one recording of me talking to the camera goes in, and a long video and vertical shorts come out. It writes down what I say, plans the cuts, keeps my face in the frame, adds animated cards and music, and has an automatic critic between the steps. I review a film the way a viewer would: I pause it and type what is wrong at that second, and the next short waits until the remark has been dealt with. The most useful lesson so far: the first video came out well, and piling on written rules made the next ones worse.",
    problem:
      "Editing a talking-head video takes longer than recording it, and every short cut from it is another small edit. Paying an editor for each one doesn't fit a channel that is just starting. I wanted something that edits the way I would, on my own laptop, and that gets better each time I point out a mistake instead of repeating it.",
    context:
      "Everything runs on my Linux laptop with free, open-source tools: whisper.cpp for the transcript, ffmpeg for the render, headless Chrome for the animated cards. I record with my own teleprompter and camera setup, which has its own case study. Both repositories, the pipeline and its editor, are public on GitHub under the MIT licence.",
    myRole:
      "I decide how the videos should be edited and I review every output. Each correction I give goes on a list, and the next short isn't made until the remark has a check, or a written reason why it needs none. Claude Code agents wrote the scripts and run the edit; my part is deciding what 'good' means, what the critic must catch, and when a rule is doing more harm than good.",
    decisions: [
      {
        decision:
          "Keep the edit as data and render last: the cut is a JSON plan and an edit decision list (EDL), and ffmpeg only turns it into video at the end.",
        why: "Every fix is a change to a file that can be re-rendered from the command line or from the editor. Nothing is hidden inside a project file of some editing app.",
        rejected:
          "Exporting to a classic editor. I checked Kdenlive and the browser editor OpenCut: neither understands our zooms, cards or rules, and changes made there never come back into the plan.",
        tradeoff:
          "I had to build my own editing panel on top of the plan files instead of using a mature editor.",
      },
      {
        decision:
          "Put an automatic critic between the steps, with a mode that fixes what it finds.",
        why: "The critic runs 13 checks: static stretches, cards colliding, hook timing, choppy shots, caption length, loudness at the level YouTube uses, clipped speech, numbers shown on screen without a source, and more. Most problems get caught before anything is rendered.",
        rejected:
          "Watching every render and noting problems by hand. It works for one video, not for a long video plus a set of shorts every time.",
        tradeoff:
          "A critic only finds what it checks for. Once every check was green and the voice was still late against the lips, because nothing compared picture with sound. Lip sync is now measured and gates the render.",
      },
      {
        decision:
          "Guard the boundary to ffmpeg: a plan may pass only numbers, local paths and allow-listed filters into the render command.",
        why: "The plan is written by a model. Without a guard, one odd string in a plan file could become a shell or filter injection on my own machine.",
        rejected:
          "Trusting the plan because I generated it. Generated by a model is not the same as checked.",
        tradeoff: "Every new visual effect needs an entry in the allowlist before it can be used.",
      },
      {
        decision:
          "Shorts first: cut the shorts from the recording first, then assemble the long video from short scenes that already passed review.",
        why: "A short is a small, fast quality gate. A problem found in a 40-second clip is cheaper to fix than the same problem inside a 15-minute video.",
        rejected:
          "Editing the long video first and cutting shorts out of it afterwards, which is how it worked until December 2026.",
        tradeoff:
          "It was a bet, and the next film broke the order. On 14 December its eleven shorts and the long version were drafted side by side, and the long one was finished first, two days later. What stayed is the small gate: what I point out in a short has to become a check before the next one is made.",
      },
      {
        decision: "Measure the sound a viewer hears, in the finished film.",
        why: "The 14 December draft of a long video had sound effects, and I couldn't hear a single one. They sat about 40 decibels below my voice. Every check was green, because the checks asked whether the effects were planned. Now a program measures the finished sound: at least 85% of the effects have to be audible next to the voice, and one sound may make up 40% of them at most.",
        rejected: "Counting the effects in the plan, which is what the first version did.",
        tradeoff:
          "The limits were set by ear, on one speaker and on films in Polish. Another voice would need its own.",
      },
    ],
    build:
      "The steps, in order. The speech is written down with the time of every word. An editing grammar looks for moments worth showing: a hook, a number, a contrast, a list. A plan of cuts is made that keeps words whole and takes out dead pauses. A program follows my face, so the head stays in the frame in the wide and in the vertical version. A browser draws the animated cards. Free stock footage goes in where I name something concrete, music plays quietly under the voice, and at the end one program puts everything together.\n\nOn top sits the editor: a live player of the current plan, a timeline with the critic's marks, a transcript where clicking a word cuts it or brings it back, automatic fixes shown before they go in, a history with undo and a render queue. It changes only the plan, so anything done there can be repeated from the command line.\n\nIn December the public version got more of what I use every day. When I say something that calls for data, the film needs numbers from at least two sources, with their names on the screen. When I talk about a tool of mine, it needs a real recording of that tool and refuses a drawing. A small program reads ten news feeds and shows first the stories that most outlets write about: on 24 December it turned 268 headlines into 217 stories, without any AI model. And a register of my decisions shows which of them the code really keeps.\n\nOn 24 December two more parts were published as proposals (pull requests): a page for judging samples and finished films, and sending a film to YouTube through its official interface. When I wrote this, no real film had gone out through that one.",
    evals:
      "Beyond the critic, the finished video gets checked against what it was supposed to be. It is transcribed again and compared with the script, so a clipped word shows up at once. Sound is checked against the moments planned for captions and cards, and lip sync is measured. After that I still watch the whole thing myself.\n\nThe most valuable result was a failure. The first video from the pipeline came out well. Then I turned each of my corrections into another rule, the rule set grew, and the edits got worse: the model applied the rules selectively. The direction since then: fewer rules written as prose, and more of them turned into checks that measure something. Two of the decision records are about exactly that.\n\nMy remarks are counted now. The public list holds 235 of them, from 31 October to 14 December 2026. 196 are tied to a check. The rest have a written reason or wait for a later stage.",
    limitations:
      "It is built for one channel and one person's style. Long videos still need more of my attention than shorts.\n\nThe review step works now, and it shows how much the system still needs me: between 5 and 8 December 2026 I left 109 notes on nine shorts. It checks what I have pointed out before. A new kind of mistake still has to be seen by a person.\n\nAs of 24 December 2026 the newest public version has been tested part by part, and no whole film has been made from it. Mine come from the copy on my laptop.",
    results:
      "Videos on my channel are edited by it, among them the one about MIT's finding that 95% of companies see no return from AI. By 24 December 2026 the channel had five long videos and more than 40 shorts.\n\nThe system is public at github.com/kamiljan11/video-pipeline, with the editing grammar, the critic, the written decisions and a list of the faults we met, each next to the check that catches it now.\n\nIf you keep giving the same feedback, to people or to a machine, write it down once and ask how it could be measured. A program can watch over the part that can be measured. The rest stays your job.",
    principle:
      "A rule you can't measure is a wish. When the output gets worse as the instructions grow, the answer is rarely another instruction: it's fewer rules, each one with a check that can say no.",
    stack: [
      "Python",
      "ffmpeg",
      "whisper.cpp",
      "YuNet face tracking",
      "Headless Chrome (HTML motion cards)",
      "FastAPI + vanilla JS editor",
    ],
  },
  {
    slug: "voice-teleprompter-recording-setup",
    title: "A teleprompter that listens, and a camera that remembers its settings",
    resultsPreview:
      "My recording setup on a Linux laptop, built around hardware whose makers don't support Linux. A teleprompter scrolls as I speak, with Polish speech recognition running offline. A camera panel keeps one measured settings profile, and a recorder writes 1440p video that survives a crash. The parts talk to each other: one key starts the take, and the prompter shows when the camera has drifted from its profile. Between 4 and 14 December 2026 I recorded 22 takes with it, 4 hours and 41 minutes in all, and since 6 December there is an installer for others.",
    problem:
      "Recording alone means doing the crew's job too. A prompter usually needs someone to scroll it. Camera settings drift between sessions, so footage from Monday doesn't match Thursday's. A recording that crashes at minute twelve is a lost take. And the Elgato Prompter's own app doesn't run on Linux at all.",
    context:
      "The kit: a Razer Kiyo Pro Ultra camera, an Elgato Prompter that works as a small USB monitor in front of the lens, a RODE Wireless ME microphone and an Ubuntu 26.04 laptop. Scripts come from the teleprompter scripts I write for my channel, in Polish. The finished recordings feed my video-editing pipeline.",
    myRole:
      "I decided how each part should behave: what the prompter does when I go off script, which camera settings are right, what must never be lost. I tested everything in real recordings and reported what broke. Claude Code agents wrote the code and its tests.",
    decisions: [
      {
        decision:
          "Run speech recognition offline on the laptop (Vosk with a small Polish model), not in the cloud.",
        why: "The prompter must react while I speak, with no dependency on the network, and no audio has to leave the room. The speech engine sits in one module, so swapping it later touches nothing else.",
        rejected:
          "A cloud speech API. Better accuracy, but latency and a network failure would show up mid-sentence.",
        tradeoff:
          "The small model makes mistakes and doesn't recognise numbers written as digits, so I write numbers out as words in my scripts.",
      },
      {
        decision:
          "Match speech to the script with explicit rules: move word by word while I read, stand still when I improvise, look up to 40 words ahead to find my place again, and step back when I repeat about 4 or more words.",
        why: "Real speaking isn't reading. I add words, skip some and repeat a sentence when I trip. Common Polish words like 'nie' or 'jest' appear everywhere, so they don't count as proof of position.",
        rejected:
          "Scrolling at a fixed speed, which only works if you never pause, and trusting each recognised word on its own.",
        tradeoff:
          "A sentence I add that happens to match a later line can still pull the text forward. Those cases are covered by tests built from synthetic Polish speech.",
      },
      {
        decision:
          "Keep one camera profile, chosen by measurement, and load it automatically every time the camera is plugged in. The panel and the recorder set only the video format, never the image settings.",
        why: "Judging brightness and sharpness by eye on a laptop screen misleads. ffmpeg's signal statistics and blur detection gave numbers to compare, and a service restores the profile on connect, so a reboot doesn't undo it.",
        rejected: "Adjusting the camera by eye before each session.",
        tradeoff:
          "The profile fits one room and one kind of light. A new place means measuring again.",
      },
      {
        decision:
          "Record into a crash-safe file first and keep it until the final MP4 is verified.",
        why: "An MP4 cut off by a crash is often unreadable; a Matroska (MKV) file isn't. At stop, the take is repackaged into MP4, and the MKV is deleted only when the lengths match. A takeover process finishes the file if ffmpeg dies, and orphaned takes are recovered on the next start.",
        rejected: "Writing MP4 directly and hoping nothing crashes.",
        tradeoff: "Extra disk space while recording and a few seconds of work after each take.",
      },
    ],
    build:
      "The teleprompter is a small local server with a browser window on the Elgato screen. Keys handle everything: start listening, jump a word, mirror the text, change font size, open the script list, edit. A status bar shows the loaded script, the microphone and whether the camera is still on its profile; a red record button drives the recorder.\n\nThe recorder writes H.264 at 1440p30 through the laptop's graphics chip, at YouTube's recommended settings. After each take it brings loudness to -14 LUFS in two passes and checks the result. It warns when the camera repeats more than 2% of frames, after I measured that in low light it delivers 25 to 30 frames per second instead of 30.\n\nThe microphone is picked automatically, wireless first, and the prompter switches within seconds when it is plugged in or out. A read-aloud mode uses a synthetic voice to read the script to me before I record it.\n\nOn 6 December the setup became something other people can run. One script installs the parts, another names what is still missing, and a written guide lets Claude Code lead a person through it step by step. Since the same day the prompter takes commands only from its own window, so a website open next to it can't move the text.",
    evals:
      "The prompter's matching is tested with synthetic Polish speech files, so it runs without a microphone. The recorder passed six crash scenarios, from a killed ffmpeg to an MKV without a duration. Loudness was checked on a real recording: from -37.7 LUFS to -15.0 LUFS in 2.7 seconds for a 31-second take, close to the target.\n\nThe real test is the recording itself: I record my YouTube videos with this setup. Between 4 and 14 December 2026 that made 22 takes, all in 1440p at 30 frames per second. The longest single recording is 1 hour and 31 minutes.",
    limitations:
      "It grew around my hardware and has been tested only on Ubuntu 26.04. It doesn't run on macOS or Windows, and the speech recognition understands only Polish.\n\nThe Elgato screen needs a DisplayLink kernel driver that is rebuilt on every kernel update, and a failed rebuild means no prompter until it is fixed. The read-aloud voice needs the internet. Some of the camera's extras, like HDR, are not exposed on Linux.",
    results:
      "One person can record a take without help: the text follows the voice, the camera starts from the same settings every time, the sound arrives at YouTube loudness, and a crash no longer means a lost take. Scripts go from my writing straight into the prompter's list.\n\nThe code is public at github.com/kamiljan11/recording-studio. To try it you need a Linux laptop, a USB webcam and a script in Polish.",
    principle:
      "When you are the whole crew, the tools have to notice what a crew would notice: where you are in the script, whether the camera drifted, whether the file is safe. Make each of those a check, not something to remember.",
    stack: [
      "Python",
      "Vosk (offline Polish speech recognition)",
      "Server-Sent Events",
      "GTK + cameractrls",
      "ffmpeg (VAAPI H.264)",
      "PipeWire",
      "systemd user services",
    ],
  },
  {
    slug: "ai-glossary-written-by-agents",
    title: "666 glossary entries written with AI, and the 566 corrections they needed",
    resultsPreview:
      "A public dictionary of hard AI and IT words in plain Polish and English, merged between 21 and 23 December 2026. AI agents wrote it, and separate agents who had not written a word of it checked it. They made 566 corrections to the Polish entries, 233 of them factual. The second language needed another 1,203. The 566 Polish corrections are listed line by line in the public repository.",
    problem:
      "People hear 'token', 'RAG' or 'webhook' at work and nod. The explanations they find are either written for engineers or so simple that they are false. My video series explains one such word at a time, and I wanted a place where viewers can look up the rest.\n\nWriting hundreds of entries by hand takes months. Asking an AI for them takes an afternoon, and gives you text that sounds right everywhere and is wrong in places you won't notice. A company that wants AI to write its help centre or product descriptions meets the same problem on the first day.",
    context:
      "It is meant for people who come from a video or from the course I am preparing, have no technical background and often read on a phone. The dictionary has to work offline and in two languages, and adding a word must not need a programmer.\n\nOne rule stood above the others: plain, but true. A specialist reading the simple version must not be able to say 'that's not what it is'.",
    myRole:
      "I set the rule, the reading levels, the look and the shape of an entry, and I decided what counts as an error. Claude Code agents wrote the entries, translated them and built the pages. The reviewers were AI agents too, each started with no memory of how the text was made.",
    decisions: [
      {
        decision: "Separate the writer from the reviewer, always.",
        why: "An agent that has just written a sentence tends to agree with it. Reviewers with a fresh start, told to look for what a specialist would object to, found that the entry on GPUs described the whole graphics card and that the one on containers promised too much.",
        rejected:
          "Asking the writer to check its own work, or publishing and waiting for readers to complain.",
        tradeoff: "Every entry is read at least twice, which costs time and usage limits.",
      },
      {
        decision: "Write the rule down, and log what the reviews correct.",
        why: "The rule says what to simplify (the wording) and what to leave alone (the facts). It says an analogy has to admit where it stops working. With a log, a repeated mistake turns into a new line in the rule.",
        rejected:
          "Correcting quietly. The text would be the same and nobody could say how much of the first draft was wrong.",
        tradeoff:
          "The log is public, mistakes included. I think it says more about the quality than a promise would.",
      },
      {
        decision: "Audit a sample after the review, with a stronger model.",
        why: "The English version had passed one full review. A stronger model then read 60 entries and found 49 problems in 40 of them, five misleading. So the other 606 were reviewed again, with those error patterns in the instructions, and 850 more corrections followed.",
        rejected: "Trusting the first review because it had already found 304 things.",
        tradeoff: "No second audit was run, so I can't give an error rate for the final version.",
      },
      {
        decision: "Keep one file per entry, checked by a schema.",
        why: "Adding or fixing a word is one small file. A broken one fails the tests and never reaches a reader.",
        rejected:
          "A database or a content system. That is one more service to run for a few edits a week.",
        tradeoff: "Whoever edits an entry has to go through GitHub.",
      },
    ],
    build:
      "Each entry has a one-line meaning, a longer explanation, a reason to care, a note on what the word changes when you work with AI, and pairs of prompts: a weak one and a better one with the reason. The pages link words to each other, and a map shows all of them as points. The map also gave me a rule for when to stop: a word more than four steps away from everyday AI chat is out of scope.\n\nThe weak prompts were too tidy at first, with a median of 4 words. In 1,026 real Polish messages from a public data set the median was 10. The weak prompt in all 1,420 pairs was then rewritten to sound like something a person would really type.\n\nThe dictionary can be installed on a phone and opened without a connection. A form lets readers suggest a word.",
    evals:
      "The corrections were counted from the logs. On 21 December four reviewers went through the first 304 entries and made 92 fixes. The next day's reviews of new entries and notes added 474, of which 157 were facts.\n\nDo the better prompts really work better? On 20 entries drawn at random, one model answered both versions twice and two judges compared the answers without knowing which was which. The better prompt won 76 of 80 comparisons, lost 3 and drew one. The test leaned a little its way: the judge had been told what the person needed, mostly in words taken from the better version. It was also one model and 20 entries out of 666.\n\nTests watch the structure too: length limits, links between entries, matching numbers of prompts in both languages.",
    limitations:
      "No human specialist has read all 666 entries. The reviewers are AI models, and they can share a blind spot with the writer. The entries about law, such as GDPR and copyright, still wait for a lawyer and tell the reader to ask one.\n\nThe full set went online on 23 December 2026. I have no numbers yet on visitors, returning readers or people who came to the course from it, so I can't say it brings anyone.\n\nThe first draft was quick, and about one entry in four from the first batch had something to correct. I wrote the rule down only after the first entries existed. Next time it comes first.",
    results:
      "The dictionary is live at kamiljan.com/slowniczek with 666 entries in Polish and English. It runs on the site's existing hosting, with no new service to pay for. The rule, the correction logs and the translation report are in the public repository.\n\nFor a company with a help centre, a product catalogue or an onboarding handbook to write, the useful part is the ratio. The first draft was the quick step. Plan the review as the larger half of the work, give it to someone who didn't write the text, and check a sample again after the review says it's done.",
    principle:
      "When a machine writes faster than you can read, the review is the product. Decide what 'wrong' means before the first line is written, and count what you had to fix.",
    stack: [
      "Claude Code (writer and reviewer agents)",
      "JSON entries checked with Zod",
      "TanStack Start",
      "TypeScript",
      "Canvas map",
      "Service worker (offline use)",
      "Vitest",
    ],
  },
  {
    slug: "throwaway-machine-for-tests",
    title: "Code tests on a throw-away machine. The first version was unsafe",
    resultsPreview:
      "Every change to my code is tested by a machine, and I was paying GitHub for those machines by the minute: $110.94 in November 2026. From 5 to 23 December I paid $11.86, against $79.54 for the same dates a month earlier. About $36 of that drop comes from moving the busiest project to my own laptop, where each test job gets a fresh virtual machine that is thrown away afterwards. The rest comes mostly from projects that ran less or ended. The first version ran the tests directly on the laptop I work on. A review had it switched off after 24 minutes and one test job.",
    problem:
      "When AI agents write code, they propose many small changes, and each one starts a full set of tests. In a private repository GitHub charges for the minutes. My bill went from $13.58 in September to $92.15 in October and $110.94 in November, and nothing warned me.\n\nTesting less was not an option. The tests are what lets me accept code I didn't type. I wanted the same checks without the meter.",
    context:
      "One person, a handful of private repositories, one Linux laptop that also does my daily work and renders video.\n\nThat decides everything. A test job runs whatever is in the proposed change, together with every package it pulls in. If one of those packages is hostile, it runs too.",
    myRole:
      "I set the goal, chose the throwaway machine over the other options, and decided which checks may leave GitHub. Claude Code agents built it. A separate security reviewer, also an AI agent, attacked each version, and two of its findings changed the design.",
    decisions: [
      {
        decision: "Read the bill before changing anything.",
        why: "GitHub's billing data lists minutes per repository and per day. It corrected us at once: an agent had written down from memory which project caused October's bill, and the data pointed to a different one.",
        rejected: "Starting with the project that felt heaviest.",
        tradeoff:
          "Somebody has to keep reading it. A small daily check now does, and puts a warning on my task board when a private project uses more than five paid minutes in a day. Since 23 December there is a hard stop as well: at five dollars in a month GitHub stops running paid jobs on Linux.",
      },
      {
        decision: "Give every test job its own virtual machine and throw it away afterwards.",
        why: "The machine starts from a clean image, takes one job and disappears with everything the job wrote. Nothing is left for the next one to trip over.",
        rejected:
          "Two simpler versions. Running tests directly on the laptop was the first one, live for 24 minutes: the code under test could have reached anything on it. A permanent virtual machine was the second: one hostile job could have altered the test program and faked the results of every job after it.",
        tradeoff: "Each job starts cold. Some large files are downloaded again every time.",
      },
      {
        decision: "Keep the guards outside the machine they guard.",
        why: "A firewall outside the virtual machine blocks the laptop and the home network. The laptop also refuses jobs that come from strangers' copies of a repository. That rule used to sit only in the workflow file, and a proposed change can edit that file.",
        rejected:
          "Rules inside the machine or in the repository, where the code under test can reach them.",
        tradeoff:
          "Tests have to download packages, so the machine can't be cut off from the internet completely. That is why these jobs get no passwords or keys.",
      },
      {
        decision: "Leave a few jobs on GitHub on purpose.",
        why: "A nightly backup should not live on the laptop it protects. A check that my sites are up has to work while the laptop sleeps. Jobs that carry secrets stay there too.",
        rejected: "Moving everything for the sake of a round zero.",
        tradeoff:
          "Some minutes remain. By my estimate they fit into the free allowance of my GitHub plan.",
      },
    ],
    build:
      "A small program on the laptop asks GitHub for waiting jobs, requests a registration that works once, and boots the machine. When the job ends, the machine powers off and its disk changes are gone. A second machine can run next to the first.\n\nThe rest is about living with other work on the same computer. A heavy job, such as a video render, can ask for memory, and one of the test machines then takes no new work until it is done. If the laptop was off for too long and GitHub cancelled a waiting job, a script starts it again. One command says in plain words why a test is waiting.",
    evals:
      "The cost comes from GitHub's billing data, read again on 24 December. The comparison covers the same dates in both months, 5 to 23, because the machine started on 5 December and the bill was read on the 24th, before that day was over. The bill fell by $68. About $36 of it comes from the one project that has used the machine since the start, and its tests ran slightly more often than in November. The other $32 comes mostly from projects that ran less or ended.\n\nIn those 19 days the laptop booted a fresh machine 2,311 times.",
    limitations:
      "It leaked money for two more weeks. Tests that run after a change is accepted still went to GitHub, and so did review jobs that started, found nothing to do and stopped. Together they used 1,172 paid minutes between 11 and 18 December. I had moved the obvious part and assumed the rest had followed.\n\nThe laptop is one computer. When it sleeps, tests wait. On the night of 23 December it was rendering video, and one long set of browser tests hit one time limit after another. Each machine also runs one job at a time, so by estimate a set that takes about 3 minutes on GitHub would take around 20.\n\nThere was a cost I hadn't thought of: 17 jobs wrote 33 GB to the laptop's disk, all of it thrown away afterwards. Those writes now go to memory first.\n\nI haven't measured electricity or my own waiting time.",
    results:
      "$79.54 became $11.86 for the same nineteen days. About $36 of that is the machine's doing, and in the project that uses it the tests still run on every change. Two more projects moved to it on 24 December. Once the rest have moved, I expect to stay inside the free minutes, in January at the earliest. That is an estimate, and I'll replace it with the real number.\n\nIf your team pays for test minutes, the order matters more than the machine. Read the bill per project. Look for jobs that start and do nothing. Only then think about using a computer you already own. If it holds passwords, tests must never run on it directly, only in an isolated machine you can throw away.",
    principle:
      "Code that is being tested is code you don't trust yet. Give it a machine you can lose, keep the guards out of its reach, and check the saving against the invoice.",
    stack: [
      "GitHub Actions (self-hosted, single-use runners)",
      "QEMU/KVM",
      "nftables",
      "Python and Bash",
      "systemd",
      "Ubuntu cloud image",
      "GitHub Billing API",
    ],
  },
  {
    slug: "waiting-for-you-decision-list",
    title: "One list of everything that waits for my decision",
    resultsPreview:
      "I work with many AI agents at once, and at some point the slowest part of the whole thing was me: their questions lay scattered over dozens of conversations. I put them on one list, in plain words, with the choices and what each one leads to. The first version showed 93 matters, and of 20 picked at random only 8 were still open. Getting the list to tell the truth took longer than building it. By the afternoon of 24 December 2026, its second day, 168 matters were closed and 12 were open. A simpler version is public, for anybody who works with Claude Code.",
    problem:
      "An agent that needs a decision stops and asks. With one agent that's no trouble. I had dozens of conversations in two weeks, and the questions stayed wherever they had been asked: a closed conversation, a note, the last line of a report.\n\nTo find out what was waiting for me I had to open everything. When a program first collected the questions from two weeks of notes, there were 433. I couldn't have said which of them mattered that day.",
    context:
      "The list runs on my laptop, next to the agents. Two rules shaped it. The program may collect, sort and show, and that's all: it doesn't send, pay or delete anything. And there is no AI model in it, so it can't invent a question or guess what one means.",
    myRole:
      "I decided which matters are always mine and which an agent may settle alone. I asked for cards that somebody without any context can answer, and I went through the whole list the same day, card by card. Claude Code agents wrote the program and its tests.",
    decisions: [
      {
        decision: "Show only what is still open, and look for proof.",
        why: "Of the 433 questions, 310 had already been dropped by newer notes. After a few simple rules 93 were left on the first list, and when 20 of them were checked, 8 were still open. So the program looks for signs that a matter is closed: a change that was accepted, a file that exists, my own answer given in another conversation.",
        rejected:
          'Clever shortcuts. Looking for words like "done" in the log was wrong in 4 of 5 cases, so I threw it out. Reading my later messages for an answer was wrong in 4 of 4, so it was narrowed until it almost never speaks.',
        tradeoff:
          "26 matters had to be closed by hand, each with its proof. And a card without proof stays, so whatever I settle on the phone I have to tick off myself.",
      },
      {
        decision: "Write every card for somebody without any context.",
        why: "The first cards spoke the language of the agents: numbers, abbreviations, names of files. A card now has a question, what it is about, why now, the choices with what each one leads to, and a recommendation. A program checks the wording and refuses trade jargon, a question longer than 12 words and a sentence longer than 25.",
        rejected:
          "An AI model that explains the cards by itself. It would be guessing what somebody else's question means.",
        tradeoff:
          "Whoever asks has more to write, and a card without an explanation waits at the end of the list.",
      },
      {
        decision: "Let Claude decide small things, as long as there is a way back.",
        why: "On the first day 10 of 32 open matters were decided for me. Each of them could be undone, and each stands on a separate list with the reason and the way back.",
        rejected:
          "Treating the recommendation on a card as a decision. That same day I chose something a card had advised against.",
        tradeoff:
          "The line is strict. Money, contracts, clients, anything that leaves the laptop, deleting, permissions, personal data and taste are mine, even when the answer looks obvious.",
      },
      {
        decision: "Keep a card until there is proof that something happened.",
        why: "At first a card disappeared when I clicked an answer, and I couldn't tell whether anybody was working on it. Now it stays and says where the matter stands.",
        rejected:
          "A list that empties itself on a click. It looks tidy, and it hides the case in which nothing was done.",
        tradeoff:
          "The list is longer than it could be, and a matter without progress comes back: after 6 hours when it's urgent, otherwise after a day.",
      },
    ],
    build:
      "The program reads the places where questions already are: the notes every conversation leaves behind, the windows in which agents asked me something, proposed changes on GitHub, reports, and the state of the laptop, such as backups, disks and jobs that didn't run. It looks every ten minutes and after every change. It may show one notice a day, in the morning, and only when something is urgent.\n\nThe cards are sorted by what waiting costs: a deadline, the work standing behind the answer, the minutes it takes me.\n\nThey stand in a panel beside the conversation. I pick an answer or write my own, it lands in the message box, and I press Enter. The conversation I'm in takes the job, so I don't have to look for the one that asked.\n\nOn 23 December a simpler version became public under the name Waiting for you, at github.com/kamiljan11/waiting-for-you. It's an add-on for Claude Code, the program I work in, for Windows, macOS and Linux, in English and in Polish. It has no server and sends nothing by itself.",
    evals:
      "It was measured in the simplest way: 20 cards were picked at random, and an agent compared each one with the later notes, the code and the laptop itself. In the first version 8 of 20 were still open. After one correction to the rules it was 11 of 20, and 8 of the 9 mistakes had the same cause: the matter had been settled somewhere else.\n\nAfter the closing by hand none of the next 20 had already been settled. 14 were confirmed as open, and for 6 there was no proof either way.\n\nThe program has 245 tests. The public add-on has its own and runs them on all three systems.",
    limitations:
      "It sees only what leaves a trace on this laptop. Conversations in the cloud don't, and neither does a phone call.\n\nOn its second day the panel was empty for a while, because two identical entries made it refuse to draw anything. For a list like this that is the worst way to fail: an empty panel looks exactly like a day with nothing to decide. Equal entries are merged now.\n\nWhen I wrote this, on 24 December 2026, the list was two days old and had one user. The public version is younger still. It has been tried by hand once, and I know of nobody who uses it every day.",
    results:
      "On the morning of 23 December it started with 93 matters. Before noon 11 open ones were left for me, and in the evening I went through everything on the list in 23 minutes. By the afternoon of 24 December 168 matters were closed and 12 were open, 2 of them urgent.\n\nIf people or programs wait for your decisions, start by counting. Put the questions in one place and check 20 of them: is this still a question at all? In my case most weren't. Then hand over the ones that can be undone.",
    principle:
      "A list of decisions has to be true before it can be short. Write it for somebody who remembers nothing, and keep for yourself what can't be undone.",
    stack: [
      "Python (standard library only)",
      "Plain-text notes as the source",
      "Claude Code add-on (side panel)",
      "systemd timers",
      "GitHub API (read-only)",
    ],
  },
  {
    slug: "memory-queue-for-heavy-jobs",
    title: "One laptop, heavy AI jobs and a queue for memory",
    resultsPreview:
      "My laptop puts films together, makes music and runs AI models and tests at the same time, and all of it shares one memory. Each job checked for itself whether there was room, so several started at once and some were stopped halfway: 10 of 173 in five days, with more than eleven hours of work lost. Since 15 December 2026 every heavy job asks one small program for a place first. From 18 to 24 December, 264 jobs on the graphics chip ran to the end and none was stopped for lack of memory. On 24 December the laptop ran out anyway, and that is part of this story.",
    problem:
      "The processor and the graphics chip of this laptop share 107 GB of memory. That sounds like a lot until a film, a music model, two test machines and a dozen conversations with AI want it in the same minute.\n\nEvery job looked at the free memory, saw enough and started. A minute later the next one did the same. When the memory ran short, a guard program stopped the job on the graphics chip, and what it had done so far was gone: 68 minutes on average. On 11 December the system even closed the whole desktop, twice, with everything open on it.",
    context:
      "I work with many agents, so films, a course and client work run on one machine, often through the night. Ordinary programs can be moved out to the disk when memory gets tight. What a graphics model holds can't be, so a shortage ends with a stopped job.\n\nTwo limits came first. The queue had to work on the machine I have, and it must never stop a job that is already running.",
    myRole:
      "I set the goal: memory passes from job to job by itself, and I don't have to ask about it. I also said when the queue got in the way. Claude Code agents wrote the program, measured it and kept a record of every decision. The order of importance is a small file that I can change.",
    decisions: [
      {
        decision: "Every heavy job asks for a place before it starts.",
        why: "A job says how much memory it will need at its peak. The program takes what is free, subtracts what the running jobs have been promised and haven't used yet, and lets the new one in when it fits. Otherwise the job waits.",
        rejected:
          "Letting each job check the free memory itself, as before. The number was right when it was read and wrong a minute later.",
        tradeoff:
          "Some jobs wait. Of about 1,600 let in between 15 and 24 December 2026, most started at once, 180 waited for more than a minute, and the longest wait was 1 hour and 48 minutes.",
      },
      {
        decision: "Go by what a job really used, and treat its own estimate as a first guess.",
        why: "One music job asked for 18 GB and took almost 32. In the other direction, two test machines had 44 GB set aside and were using 3. So every finished job leaves its real peak behind, and the next one of the same kind gets a place of that size, with a small margin.",
        rejected:
          "Taking the larger of the two numbers to be safe. One exaggerated guess would have kept that place reserved for good.",
        tradeoff:
          "A job that runs for the first time has no history, and the queue has to believe its guess.",
      },
      {
        decision: "Make jobs wait, and leave a running job alone.",
        why: "A wrong decision then costs waiting time and no finished work. The log says why a job is waiting. If the queue itself breaks, jobs start the way they did before it existed.",
        rejected:
          "Pausing a running job when memory gets short. A paused job can still hold the graphics memory, so little would be gained.",
        tradeoff:
          "When memory runs out for another reason, the queue has no answer. That happened on 24 December.",
      },
    ],
    build:
      "On 15 December the memory ran short three times in one day. The first version of the queue went live the same evening.\n\nThe next day the system still closed programs three times, once 46 seconds after the queue had let a job in. Three rules came out of that day: keep 4 GB in reserve, start nothing large while programs are already waiting for memory, and give background jobs less of the processor than the browser gets.\n\nOn 18 December the queue began to learn from what jobs had really used. The same evening I found it too careful: music for films had waited for up to 65 minutes behind a test machine. Since then that machine pauses between two tests, for an hour at most, when an important job has been waiting for half an hour.",
    evals:
      "The numbers come from the log of the jobs that use the graphics chip.\n\nFrom 11 to 15 December, without the queue, 173 ran, 10 were stopped for lack of memory and 677 minutes of work were lost. From 15 to 18 December, with a queue that believed the estimates, 87 ran, 3 were stopped and 19 minutes were lost. From 18 to 24 December, with a queue that goes by measured use, 264 ran and none was stopped.\n\nThis isn't a controlled experiment. The mix of jobs changed in the same days, so the queue can't take all the credit.",
    limitations:
      "On the morning of 24 December the laptop ran out of memory anyway. The system first closed a small helper program and about a minute later the whole desktop, together with the job that was running. The queue had let that job in less than a minute before the first program was closed. By every number there was room, because the system reported about 21 GB as available. Part of that was a reserve the system had quietly grown for itself, and the rest it couldn't free. Why it couldn't is still not fully explained.\n\nThe check that runs before heavy work now subtracts that reserve. Played back on the recording of that morning, it says \"wait\" about a minute before the first program was closed, which is little. Large background jobs are also marked to go first and the desktop last. In a small test with a real shortage the right program went first 5 times out of 5.\n\nThe queue also sees only the jobs that ask it, and the program isn't public.",
    results:
      "The laptop does the same work on the same hardware. A heavy job either starts or says what it is waiting for, and what may run next to what is no longer planned by hand.\n\nIf your machines fail when everything runs at once, write down for a week how much each job really takes at its peak, and put one queue in front of all of them. It costs less than a bigger machine, and afterwards you know whether you need one.",
    principle:
      "When many jobs share one thing, one place has to hand it out. Go by what was measured, let jobs wait before they fail, and decide in advance what goes first when it runs out anyway.",
    stack: [
      "Python",
      "systemd (timers and resource groups)",
      "Linux memory and pressure statistics",
      "Append-only decision log (JSON lines)",
    ],
  },
];

export const SECONDARY: SecondaryStudy[] = [];

/** The twenty-seven studies per language, same slugs and order in both. English is
 *  the source of truth for facts; ./caseStudies.pl.ts is its translation. */
export const CASE_STUDIES: Record<Lang, CaseStudy[]> = { en: FEATURED, pl: FEATURED_PL };
