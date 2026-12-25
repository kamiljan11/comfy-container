import { type Service } from "./services";

/** The English twin of aiServices.pl.ts; the rules for both are written there. */
export const AI_SERVICES_EN: Service[] = [
  {
    slug: "szkolenia-ai-dla-firm",
    navLabel: "AI training",
    metaTitle: "AI training for companies, on site and online | Kamil Jan",
    metaDescription:
      "I teach teams to work with AI on their own tasks, at the company's place or online. The programme is put together after a talk about what your people do every day.",
    eyebrow: "AI TRAINING FOR COMPANIES",
    h1: "Your team learns AI on its own work",
    lead: "Somebody at your place is probably pasting emails and quotes into ChatGPT already, only nobody has agreed what is allowed or how to check the result. I come to your company or run the training online. We practise on the tasks your people have on their desks this week.",
    micro: ["At your place or online", "On your own tasks", "No programming"],
    problemsEyebrow: "SOUND FAMILIAR?",
    problemsTitle: "Signs that training would help",
    problemsLead: "One of these is enough to make a talk worth it.",
    problems: [
      {
        tag: "Knowledge",
        title: "Everyone uses AI in their own way",
        body: "One person has a paid plan, another a free one, a third will not admit to using it at all. Nobody passes the good tricks on, so everyone discovers them again.",
      },
      {
        tag: "Risk",
        title: "Nobody knows what may be pasted in",
        body: "A client's contract, the payroll, a complaint with a name in it. Without an agreed rule some people paste everything and others are afraid to paste anything.",
      },
      {
        tag: "Efficiency",
        title: "The answer sounds right and is wrong",
        body: "AI gives an invented amount in the same confident tone as a real one. Whoever cannot catch it sends it on under their own name.",
      },
    ],
    answerEyebrow: "WHAT IT LOOKS LIKE",
    answerTitle: "The programme is made from your tasks",
    answerLead: "Before I show anything, I ask what the team does from Monday to Friday.",
    points: [
      {
        title: "First I collect examples",
        body: "An email that is hard to answer. A report somebody puts together every week. A quote written from scratch. The exercises are made from things like these.",
      },
      {
        title: "On site or online",
        body: "I come over and we sit at your computers, or we meet on video and everyone practises at their own. I split a larger group by the work people do.",
      },
      {
        title: "Everyone practises",
        body: "Each person writes a request, gets an answer, checks it and improves it. Along the way I show where made-up answers come from and how to catch them.",
      },
      {
        title: "One page of rules for the whole company",
        body: "Together we write down what may be pasted into AI, what may not, and who reads the result before a client sees it. The page stays with you, along with the requests your team has tested.",
      },
      {
        title: "The programs you already have",
        body: "We start from what the company uses. My own daily tool is Claude, an assistant similar to ChatGPT. With another program I go through your exercises myself first and check that they can be done in it.",
      },
    ],
    proof: {
      eyebrow: "BEFORE YOU WRITE",
      title: "See how I explain things",
      body: "I make code, articles and films with AI. What I learned on the way I publish free of charge: in the guide “Claude from scratch”, from opening an account to tasks that run at a set hour, and in a dictionary of difficult words. Have a look and judge whether this way of explaining suits your people.",
      links: [
        { label: "The guide “Claude from scratch”", href: "/blog/claude-od-zera-darmowy-kurs" },
        { label: "AI dictionary", href: "/slowniczek" },
      ],
    },
    notFor: {
      title: "When I advise against training",
      items: [
        {
          title: "You need an exam or an accreditation",
          body: "I teach work on real tasks. I do not run courses with a state certificate.",
        },
        {
          title: "Nobody will have time to practise afterwards",
          body: "Without a few tries on their own tasks, most of what people learned fades quickly.",
        },
        {
          title: "It is about operating a new system",
          body: "Learning a system I build for you belongs to the service “System rollout”.",
        },
        {
          title: "The company has not decided whether AI is allowed",
          body: "That decision comes first, the training after it. Otherwise people learn something they may not use.",
        },
      ],
    },
    collab: {
      cta: "Ask about training",
      processTitle: "How we work together",
      processLead: "It starts with the form at the bottom of this page.",
      steps: [
        {
          meta: "The form",
          title: "You write who is going to learn",
          body: "The place, the number of people, the programs and what the team should be able to do. We settle the rest in a talk.",
        },
        {
          meta: "The talk",
          title: "We put the programme together",
          body: "We go through the team's tasks and pick those where AI is of use. You get the programme in writing before you decide.",
        },
        {
          meta: "The training",
          title: "We practise on your examples",
          body: "The requests that worked and the written rules stay with you.",
        },
        {
          meta: "Afterwards",
          title: "We come back to the questions",
          body: "Most questions appear when people first work alone. We agree beforehand how and where I answer them.",
        },
      ],
      midTitle: "Do you already have a task in mind to start with?",
      finalTitle: "Tell me who you want to train",
      finalLead: "A few questions to tick and one open one. They let me come to the talk prepared.",
      finalNote: "The form commits you to nothing.",
    },
    faqTitle: "Questions before the training",
    ownFaqOnly: true,
    faq: [
      {
        q: "What does AI training cost?",
        a: "It depends on the number of people, the place and how much preparation your tasks need. Without those answers any figure would be a guess. Fill in the form and I will come back with questions or with a proposal.",
      },
      {
        q: "Do people need to know programming?",
        a: "No. It is enough to be at ease with email and a browser.",
      },
      {
        q: "What about company data during the exercises?",
        a: "Before the training we agree which examples may be shown to an AI program. We replace names and amounts with invented ones. The first exercise is the privacy settings of the program you use.",
      },
      {
        q: "How is this different from a system rollout?",
        a: "There I teach people to operate a system that was built for you. Here I teach work with ready-made AI programs on ordinary tasks: emails, quotes, reports.",
      },
    ],
  },

  {
    slug: "system-ai-na-miare",
    navLabel: "Made-to-measure AI set-up",
    metaTitle: "AI set-up made to measure: skills, hooks, memory | Kamil Jan",
    metaDescription:
      "I set AI up so that it knows your company's rules, remembers what was agreed and asks a person before an important step. My own open-source system, Higher Mind, works the same way.",
    eyebrow: "MADE-TO-MEASURE AI SET-UP",
    h1: "AI that works by your company's rules",
    lead: "You probably explain the same things to AI as yesterday: who you are, how you write to clients, what must not be promised. I set it up so that all this is written down, important rules are watched over, and it stops where a person decides.",
    micro: ["Knows your rules", "Remembers what was agreed", "Asks before an important step"],
    problemsEyebrow: "SOUND FAMILIAR?",
    problemsTitle: "What a plain chat window lacks",
    problemsLead: "The program itself is good. It lacks what your company knows.",
    problems: [
      {
        tag: "Knowledge",
        title: "A new conversation starts from nothing",
        body: "You paste in the same explanations as yesterday. Forget one and you get a text to correct, without even knowing where the mistake came from.",
      },
      {
        tag: "Risk",
        title: "A ban in a request holds for a while",
        body: "You ask the AI not to promise deadlines. It usually listens, and in a long conversation it can forget, because to it your request is one sentence among many.",
      },
      {
        tag: "Team",
        title: "One person knows the good requests",
        body: "Somebody in the company has excellent requests in private notes. The others do not know about them, and during that person's holiday you are back to doing it by hand.",
      },
    ],
    answerEyebrow: "WHAT IT IS MADE OF",
    answerTitle: "Skills, hooks, permissions, memory and subsystems",
    answerLead:
      "Five words that sound technical and mean simple things. Two of them are often enough to begin with.",
    points: [
      {
        title: "A skill is know-how written down",
        body: "Instructions the AI opens by itself when it meets a given task. For example: what your quote has to contain and in what order. We write it once and the whole team uses it.",
      },
      {
        title: "A hook is an automatic check",
        body: "A small program that starts by itself at a chosen moment, for example just before an email goes out. It checks a condition and can stop the step, even when the AI has forgotten your request.",
      },
      {
        title: "Permissions",
        body: "A list of what the AI does alone, what it has to ask about and what it never touches. It may, for example, read orders but only propose a change to one.",
      },
      {
        title: "Memory",
        body: "Notes the AI comes back to in the next conversation: decisions, agreements, your vocabulary. They sit in ordinary files, so you can read and correct them.",
      },
      {
        title: "A subsystem joins several parts into one run",
        body: "One agent, meaning an AI with one specific job, prepares a quote. Another looks for mistakes in it. A person reads and approves it.",
      },
    ],
    proof: {
      eyebrow: "WHAT RUNS AT MY PLACE",
      title: "Higher Mind, my own system",
      body: "Higher Mind watches over the AI agents that write code for me. It has skills, hooks, memory and separate reviewers, and all of it is open source, so you can look inside. Its page also says what did not work and where it stops making sense. Yours does not have to be this big: I put it together from what is of use in your work.",
      links: [
        { label: "How Higher Mind works", href: "/claude" },
        { label: "The code on GitHub", href: "https://github.com/kamiljan11/coding-higher-mind" },
      ],
    },
    notFor: {
      title: "When it makes no sense",
      items: [
        {
          title: "You use AI a few times a month",
          body: "A file with saved requests is enough. You can make one without my help.",
        },
        {
          title: "Everyone does this task differently",
          body: "AI would make the mess permanent. Agree on one way first, and only then write it down.",
        },
        {
          title: "Nothing may be installed on your computers",
          body: "Hooks and memory in files need something more than a browser window.",
        },
        {
          title: "It is supposed to run without any control",
          body: "A person approves whatever cannot be undone. I make no exceptions to that.",
        },
      ],
    },
    collab: {
      cta: "Ask about an AI set-up",
      processTitle: "How we work together",
      processLead: "We start with one task. The next ones join once the first has proved itself.",
      steps: [
        {
          meta: "The form",
          title: "You write what should happen by itself",
          body: "You tick the programs you use and the things the AI may not do without a person.",
        },
        {
          meta: "The talk",
          title: "We choose one task",
          body: "One that comes back often and where a good result is easy to tell. You get the scope in writing before you decide.",
        },
        {
          meta: "The build",
          title: "I try to break it",
          body: "I set the system up on your examples and then check that the stops really stop what they are supposed to.",
        },
        {
          meta: "The handover",
          title: "The files stay with you",
          body: "Instructions and memory are written in plain language, so you can change them without a programmer. I show you how.",
        },
      ],
      midTitle: "Do you know what AI must not do at your place without a person?",
      finalTitle: "Tell me what should happen by itself",
      finalLead:
        "Tick what you use and where the AI should stop. That is where we will start the talk.",
      finalNote: "The form commits you to nothing.",
    },
    faqTitle: "Questions before the build",
    ownFaqOnly: true,
    faq: [
      {
        q: "What does a made-to-measure AI set-up cost?",
        a: "It depends on the number of tasks, people and programs the AI has to be connected to. Describe it in the form. You get the scope and a quote after a talk, before anything is built.",
      },
      {
        q: "Which AI program does it work with?",
        a: "My own system stands on Claude Code, a program by Anthropic, and that is where I can do the most. Instructions and memory can often be moved elsewhere, hooks less often. That is why the form asks what you use.",
      },
      {
        q: "Is it secure?",
        a: "The AI gets access only to what the task needs. I keep passwords and keys out of its instructions. What it works on goes to the company that provides the model, so before the start we agree what it is not shown. Sending, paying and deleting wait for a person's consent. No system of this kind is certain in every case, so somebody always reads an important result.",
      },
      {
        q: "Do I need to know programming?",
        a: "No. You say what well-done work looks like, and I turn it into settings.",
      },
    ],
  },

  {
    slug: "wlasny-model-ai",
    navLabel: "Your own AI model",
    metaTitle: "Your own AI model on your company's hardware | Kamil Jan",
    metaDescription:
      "I tune an AI model to a company's data or style and run it on the company's own hardware. The page also says when a ready-made model with good instructions is enough.",
    eyebrow: "YOUR OWN AI MODEL",
    h1: "An AI model that runs on your hardware",
    lead: "You have data you do not want to send to the cloud, or a style that ready-made AI cannot catch. It is then possible to download an open model, meaning an AI program for your own use, teach it on your examples and run it in the company. Often something simpler is enough, and that is what I check first.",
    micro: ["Runs on company hardware", "Learns from your examples", "A small trial first"],
    problemsEyebrow: "WHEN IT IS WORTH IT",
    problemsTitle: "Three reasons to have your own model",
    problemsLead: "If none of them fits, ready-made AI will most likely do.",
    problems: [
      {
        tag: "Data",
        title: "Documents may not leave the company",
        body: "A contract, a policy or a client forbids it. The team sees what AI can do and is not allowed to use it.",
      },
      {
        tag: "Process",
        title: "The style keeps drifting",
        body: "You describe the tone, paste in examples, and the text still sounds machine-made. With a long list of similar descriptions, correcting takes as long as writing.",
      },
      {
        tag: "Tooling",
        title: "One simple step, over and over",
        body: "Putting a request into a category does not need the largest model. A small one, taught a single thing, can run at your place even without the internet.",
      },
    ],
    answerEyebrow: "THE ORDER",
    answerTitle: "From the simplest way to your own model",
    answerLead: "I stop at the first step that is enough.",
    points: [
      {
        title: "A ready-made model with good instructions",
        body: "I give it a description of the task and a few examples that may be shown to its provider. If the result is good, we stop there and train nothing.",
      },
      {
        title: "A ready-made model on your computer",
        body: "When only the data is in the way, an open model running in the company is enough. It needs a strong graphics card or a lot of memory; an ordinary office laptop usually will not do.",
      },
      {
        title: "Tuning to your examples",
        body: "Tuning means teaching a ready-made model further on your material. It takes a set of good examples and the right to use them, and for a voice also the consent of the person speaking.",
      },
      {
        title: "A blind comparison",
        body: "I put the results of the plain and the tuned model side by side without labels, and you choose the better one. If there is no visible difference, the simpler one stays.",
      },
      {
        title: "Somebody to look after it",
        body: "The model stands on a machine that needs updates. Before the start we agree who does that and how they will notice that the results are getting worse.",
      },
    ],
    proof: {
      eyebrow: "WHAT RUNS AT MY PLACE",
      title: "A model of my own voice",
      body: "I tuned a voice model for myself. It learned on my laptop from 107 minutes of my recordings and speaks in my films. I compared it blind with a ready-made program that needed only a few seconds of recording. For some of the texts the ready-made one won, which is why I do not open the talk with training.",
      links: [
        { label: "How my films are made", href: "/case-studies#talking-head-video-pipeline" },
        { label: "What a voice clone is", href: "/slowniczek/klon-glosu" },
      ],
    },
    notFor: {
      title: "When your own model makes no sense",
      items: [
        {
          title: "It should answer questions from documents",
          body: "It is better to let a ready-made model look things up in them. Tuning alone is a poor way to teach facts.",
        },
        {
          title: "You have only a few text examples",
          body: "From a set this small a model learns accidental things.",
        },
        {
          title: "Nobody is going to look after it",
          body: "Left alone, it ages together with the programs it stands on.",
        },
        {
          title: "A ready-made service gives a good result",
          body: "And the data may be sent to it. Your own model would only add trouble then.",
        },
      ],
    },
    collab: {
      cta: "Ask about your own model",
      processTitle: "How we work together",
      processLead: "You can stop after every step.",
      steps: [
        {
          meta: "The form",
          title: "You describe the task, the data and the hardware",
          body: "Without pasting the data itself. It is enough to say what kind of material it is and whether it may leave the company.",
        },
        {
          meta: "The talk",
          title: "We check whether training is needed",
          body: "If a ready-made model with instructions is enough, I will say so at this point.",
        },
        {
          meta: "A small trial",
          title: "A piece of the task and a comparison",
          body: "A few of your examples, two models and a blind judgement. After that you decide whether we go on.",
        },
        {
          meta: "The start",
          title: "The model moves in with you",
          body: "Together with a description: what it was taught on, how to switch it on and how to check that it still works well.",
        },
      ],
      midTitle: "Do you know whether your data may leave the company?",
      finalTitle: "Describe the task, the data and the hardware",
      finalLead:
        "Please do not paste the data itself here. Your answers will show me whether you need your own model at all.",
      finalNote: "The form commits you to nothing.",
    },
    faqTitle: "Questions before the training",
    ownFaqOnly: true,
    faq: [
      {
        q: "What does an own AI model cost?",
        a: "It depends on the task, on the material that has to be prepared and on the hardware you already have. The form asks about these three things. After a talk you get the scope and a quote before you decide.",
      },
      {
        q: "What computer does it need?",
        a: "It depends on the model. A small one that sorts texts runs on an ordinary computer. Writing, voice and pictures need a strong graphics card or a computer with a lot of shared memory. We check it in a small trial before you buy anything.",
      },
      {
        q: "Does the data have to leave the company for the training?",
        a: "Not if you have the right hardware. If you do not, the training runs on another machine, and then we first establish whether the data may be moved there.",
      },
      {
        q: "Who owns the finished model?",
        a: "The files of the model and the data stand on your hardware. The model we start from has a licence of its own, though, and some of them forbid use in a company. I check it before choosing.",
      },
    ],
  },

  {
    slug: "silniki-tresci",
    navLabel: "Content engines",
    metaTitle: "Content engines: films, posts and documents to a pattern | Kamil Jan",
    metaDescription:
      "I build programs that make films, posts, articles or documents to a set pattern, and a person approves the result. My own ones are open source on GitHub.",
    eyebrow: "CONTENT ENGINES",
    h1: "Your own program for films, posts and documents",
    lead: "A recording sits there because nobody has time to edit it, and every quote is made by copying the last one. I build a program that does such things to your pattern and hands you a version to approve. I call a program like this an engine.",
    micro: ["To your pattern", "A person approves", "From your material"],
    problemsEyebrow: "SOUND FAMILIAR?",
    problemsTitle: "Where the content backlog comes from",
    problemsLead: "Ideas are usually plentiful. The repetitive part of the work eats the time.",
    problems: [
      {
        tag: "Efficiency",
        title: "More assembling than creating",
        body: "Captions, trimming, the same headings, the same page layout. Hours go into steps that look identical every time.",
      },
      {
        tag: "Process",
        title: "Every piece looks different",
        body: "One person makes posts one way, another in a different way. There is a pattern somewhere, only nobody watches over it.",
      },
      {
        tag: "Risk",
        title: "A generated text you would not sign",
        body: "It is quick to make and sounds like all the others. Sometimes there is also a number in it that nobody has checked.",
      },
    ],
    answerEyebrow: "HOW IT WORKS",
    answerTitle: "Material goes in, a version to judge comes out",
    answerLead: "The material can be a recording, meeting notes or a row in a spreadsheet.",
    points: [
      {
        title: "We start from one good example",
        body: "We take a film, a post or a document you like and write down what is fixed in it and what changes.",
      },
      {
        title: "Ordinary code does the repetitive part",
        body: "Cutting, captions, layout and file format come out the same every time. The AI gets only what needs language or a choice.",
      },
      {
        title: "The program checks what can be measured",
        body: "Length, loudness, words cut in half, numbers without a source. A version with a mistake goes back before you see it.",
      },
      {
        title: "A person approves",
        body: "You watch or read it and write what to correct. Without your consent nothing is ready to publish.",
      },
      {
        title: "A repeated remark becomes a rule",
        body: "There must not be too many rules, though. In my own films I saw how piling them up made the next ones worse, so I remove those that do not help.",
      },
    ],
    proof: {
      eyebrow: "WHAT RUNS AT MY PLACE",
      title: "Three programs I use myself",
      body: "video-pipeline makes a long film and short vertical ones from a single recording. recording-studio moves the text on a teleprompter along with my voice and records. articles-redactor prepares a draft of a how-to article with a table in which every fact has a quote from its source. A long film still needs more of my attention than a short one. The code of all three is open.",
      links: [
        { label: "video-pipeline", href: "https://github.com/kamiljan11/video-pipeline" },
        { label: "recording-studio", href: "https://github.com/kamiljan11/recording-studio" },
        { label: "articles-redactor", href: "https://github.com/kamiljan11/articles-redactor" },
      ],
    },
    notFor: {
      title: "When an engine is of no use",
      items: [
        {
          title: "You make a few things a year",
          body: "A person will finish them sooner than the program would be ready.",
        },
        {
          title: "You do not have a pattern you like yet",
          body: "Begin with a designer, a film editor or a writer. An engine repeats what you show it.",
        },
        {
          title: "You want to publish without reading",
          body: "A person's consent is part of this service and I do not switch it off.",
        },
        {
          title: "The content should pretend to be a real person",
          body: "I do not make invented reviews or forged people.",
        },
      ],
    },
    collab: {
      cta: "Ask about a content engine",
      processTitle: "How we work together",
      processLead: "One thing done well first, the next ones after it.",
      steps: [
        {
          meta: "The form",
          title: "You write what should come out",
          body: "The kind, how many a week, the person who approves, and a link to an example you like.",
        },
        {
          meta: "The talk",
          title: "We take the pattern apart",
          body: "We establish what is fixed, what changes and where the material comes from. You get the scope in writing before you decide.",
        },
        {
          meta: "The first piece",
          title: "From material to a finished file",
          body: "Until this one is good, we do not make more.",
        },
        {
          meta: "The handover",
          title: "The program works at your place",
          body: "With a description of how to start it, how to change the pattern and what to do when it stops.",
        },
      ],
      midTitle: "Do you have an example you want to repeat?",
      finalTitle: "Tell me what should come out",
      finalLead: "A link to an example you like tells me the most. It does not have to be yours.",
      finalNote: "The form commits you to nothing.",
    },
    faqTitle: "Questions before the build",
    ownFaqOnly: true,
    faq: [
      {
        q: "What does a content engine cost?",
        a: "It depends on the kind of content, the number of variants and where the material comes from. A film is different work from a document filled with data. Tick what you need in the form, and after a talk you get the scope and a quote.",
      },
      {
        q: "Can people tell that AI made it?",
        a: "Sometimes they can. That is why the AI does the repetitive part, and what you want to say comes from you. With an artificial voice or face we also check whether the law requires a label.",
      },
      {
        q: "What stays with me?",
        a: "The program, the pattern and the finished files. The pieces the AI works on do go to the model's provider, unless the model runs on your computer. For music, photos and AI models I check the terms of use, because some of them do not allow use in a company.",
      },
      {
        q: "Can I use your programs on my own?",
        a: "Yes, the code is on GitHub. It was made for my hardware and for Polish, so be ready for some setting up.",
      },
    ],
  },
];
