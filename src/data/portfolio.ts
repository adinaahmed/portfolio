// All site content lives here. Edit freely: every section of the page reads from this file.
// Anything marked TODO is a placeholder waiting for real content. Empty fields are hidden.

export type KoiPattern = "kohaku" | "showa" | "asagi" | "ogon" | "tancho";

// ---------------------------------------------------------------------------------------------
// Page title and link previews (used in index.html when the site is built)
// ---------------------------------------------------------------------------------------------

export const site = {
  title: "Adina Ahmad | Data Science Student & AI Engineer",
  description:
    "Portfolio of Adina Ahmad, a Data Science student at FAST-NUCES Islamabad who builds AI systems, hardware, backends and 3D web experiences.",
  shareDescription:
    "Data Science student and AI engineer who turns ideas into things you can see, click and use, presented as an interactive koi pond.",
  imageAlt: "A cel-shaded koi pond with lily pads, koi and a little rowing boat, from Adina Ahmad's portfolio",
  // Shown only if JavaScript is off; followed by a link to the CV.
  noScript: "This portfolio is an interactive koi pond and needs JavaScript. You can still download my CV:",
};

// ---------------------------------------------------------------------------------------------
// Profile and hero
// ---------------------------------------------------------------------------------------------

export const profile = {
  name: "Adina Ahmad",
  title: "Data Science Student & AI Engineer",
  tagline: "I turn ideas into things you can see, click and use.",
  // TODO: add a photo to /public (e.g. /adina.jpg) and put its path here. Leave "" to hide it.
  photo: "",
  photoAlt: "Portrait of Adina Ahmad",
  location: "Rawalpindi, Pakistan",
  email: "adinaawanahmad@gmail.com",
  github: "https://github.com/adinaahmed",
  githubUsername: "adinaahmed",
  linkedin: "https://www.linkedin.com/in/adinaahmad",
  cv: "/Adina_Ahmad_CV.pdf",
};

// ---------------------------------------------------------------------------------------------
// About me
// ---------------------------------------------------------------------------------------------


export const about = {
  hook: "Calm on the surface, a lot going on underneath.",
  bio: [
    "I always wanted to do something in art. Then I picked a tech degree anyway, and plot twist: they turned out to be the same thing.",
    "Data science is basically art with a stricter dress code. You start with a messy blank canvas of numbers, find the patterns hiding in it, and shape them into something people can actually see and use. A good model, like a good photo, is all about framing, light, and knowing what to leave out.",
    "I like to build across the whole stack, and below it too. I've built AI systems that reason over code, hardware that reacts to the real world, backends and databases, and programs written all the way down in assembly. If it's a new kind of problem, I'm probably curious about it.",
    "Off the keyboard, I'm behind a camera, editing photos, building 3D worlds for the web (yes, like this pond 🐟), lost in a book, deep in a movie binge, or in the kitchen baking something sweet.",
  ],
  lovesHeading: "Things I love",
  loves: [
    "Photography",
    "Editing",
    "Web & 3D web dev",
    "Community service",
    "Books",
    "Movie binges",
    "Baking",
    "Cooking",
    "Chocolate (obviously)",
  ],
  funFactHeading: "Fun fact",
  funFactHint: "Tap for another",
  currentlyHeading: "Currently",
  // TODO: fill in what you're reading, watching and baking. Empty items are hidden.
  currently: {
    reading: "",
    watching: "",
    baking: "",
    building: ["RepoMind", "AI Business Agent"],
    almostComplete: ["Parho"],
  },
  currentlyLabels: {
    reading: "Reading",
    watching: "Watching",
    baking: "Baking",
    building: "Building",
    almostComplete: "Almost complete",
  },
};

// Shown on the fun-fact card in About, and by the frog in the pond.
export const funFacts = [
  { icon: "🍫", text: "Chocolate is my love language. It also counts as a debugging strategy." },
  { icon: "🧁", text: "Certified foodie: I cook and bake mostly so I have an excuse to eat it." },
  { icon: "🐟", text: "This whole pond is my art side sneaking into my tech life." },
  { icon: "🎬", text: "I don't watch a movie. 'Binge' is the unit of measurement." },
];

// ---------------------------------------------------------------------------------------------
// At a glance
// ---------------------------------------------------------------------------------------------

export const atAGlance = {
  name: "Adina Ahmad",
  university: "FAST-NUCES (National University of Computer and Emerging Sciences), Islamabad",
  degree: "BS Data Science",
  currently: "5th semester",
  graduation: "2028",
  age: "20",
  mainDirection: [
    "AI & Machine Learning",
    "Data Science",
    "RAG systems",
    "AI agents & multi-agent systems",
    "LLM applications",
    "LLM evaluation & benchmarking",
    "Computer vision",
  ],
  alsoBuildsWith: [
    "Hardware & embedded systems (ESP32)",
    "Systems programming in C (threads, IPC)",
    "C++",
    "x86 Assembly",
    "Backend & APIs (FastAPI, Node.js)",
    "Algorithms & data structures",
    "Databases",
    "Web & 3D web development",
    "Game development",
  ],
  labels: {
    name: "Name",
    university: "University",
    degree: "Degree",
    currently: "Currently",
    graduation: "Expected graduation",
    age: "Age",
    mainDirection: "Main direction",
    alsoBuildsWith: "Also builds with",
  },
};

// ---------------------------------------------------------------------------------------------
// Projects
// ---------------------------------------------------------------------------------------------

export type ProjectStatus = "Completed" | "Almost Complete" | "In Progress";

export interface Project {
  id: string; // unique, lowercase, no spaces
  name: string;
  tagline: string;
  summary?: string; // 1–2 sentences shown on the project tile
  description?: string; // overview used when there is no problem/solution
  problem?: string;
  solution?: string;
  highlights?: string[]; // short bullet list, for projects without featureGroups
  featureGroups?: { title: string; items: string[] }[];
  howItWorks?: { title: string; text: string }[];
  decisions?: { decision: string; problem: string; algorithm: string; baseline: string }[]; // shown as a table
  resultsIntro?: string; // one line above the results, e.g. how they were measured
  results?: { metric: string; value: string }[];
  resultsHeading?: string; // optional title for the results block (default "Results")
  challenges?: string[];
  challengesHeading?: string; // optional title for the challenges block (default "Challenges I solved")
  inProgress?: string[];
  learned?: string[];
  tech: string[]; // chips on the tile (the first 6 are shown)
  techGroups?: { title: string; items: string[] }[]; // grouped stack in the detail view
  context: string; // where/with whom it was built
  status: ProjectStatus;
  github?: string; // leave out if private / not public yet
  demo?: string;
  role?: string; // what I did, shown as a highlighted "My role" block
  video?: string; // link to a demo video (folder or page); opens in a new tab
  videoEmbed?: string; // optional YouTube embed URL, played inside the project card
  privateNote?: string; // e.g. "Source code private · demo available on request"
  demoOnRequest?: boolean; // shows a "Request a demo" button that leads to the contact form
  image?: string; // e.g. "/projects/contextcore.png" in /public; without one, a koi cover is drawn
  koi: KoiPattern; // the koi that swims for this project in the pond (see koiLegend)
  featured?: boolean;
}

// To add a project, copy one of these blocks and change the fields. It appears in the grid
// and as a new koi in the pond automatically.
export const projects: Project[] = [
  {
    id: "repomind",
    name: "RepoMind",
    tagline: "Agentic AI assistant for codebases",
    summary:
      "An AI assistant that answers questions about Python codebases with cited, self-verified answers, and proves claims by running tests in a secure sandbox.",
    problem:
      "Developers lose hours trying to understand code they didn't write, and AI tools often give confident answers that are wrong.",
    solution:
      "RepoMind reads a GitHub repository and answers questions in plain English. Every answer points to the exact file and lines it came from, and is checked against the real code before it's shown. If it can't find an answer, it says so instead of guessing.",
    featureGroups: [
      {
        title: "What I built",
        items: [
          "Code understanding pipeline: clones a repository, splits the code into functions and classes, and indexes it for semantic and keyword search",
          "Multi-agent system: cooperating AI agents that route questions, search the codebase with tools, write answers, and review each other's work",
          "Self-verification layer: a two-stage reviewer combining rule-based checks with AI review to catch wrong citations and invented code before an answer reaches the user",
          "Sandboxed test generation: an agent writes unit tests, runs them in an isolated cloud sandbox, and fixes its own mistakes from the error output",
          "Real-time chat interface that streams each agent step live",
          "Observability: every agent step, prompt and API call is traced for debugging and measurement",
          "Evaluation framework: a custom benchmark with automatic scoring, configuration comparisons and charts",
          "Containerised with Docker for one-command setup",
        ],
      },
    ],
    resultsIntro:
      "Measured on a 52-question benchmark across two open-source repositories, including multi-step and trap questions",
    results: [
      { metric: "Hallucinated answers", value: "Cut to 0%, catching every trap question" },
      { metric: "Complete answers vs standard RAG", value: "62% → 75% on a larger, unfamiliar codebase" },
      { metric: "Citation validity", value: "100%, every citation pointed to real code at the correct lines" },
    ],
    inProgress: [
      "Code knowledge graph and interactive map: a clickable visual map of how functions and files connect, also used by the agents for multi-step questions",
      "Security scanner agent: detects vulnerabilities and leaked secrets, explains each issue and suggests a fix",
      "Automated pull request reviewer: reviews new pull requests on GitHub and posts comments automatically",
    ],
    techGroups: [
      { title: "AI and agents", items: ["LangGraph", "Google Gemini", "RAG", "Multi-agent systems"] },
      { title: "Search", items: ["Qdrant", "fastembed code embeddings", "BM25", "Hybrid search"] },
      { title: "Code analysis", items: ["Tree-sitter"] },
      { title: "Backend", items: ["Python", "FastAPI", "Server-Sent Events"] },
      { title: "Testing and sandboxing", items: ["pytest", "E2B sandboxes"] },
      { title: "Observability and evaluation", items: ["Langfuse", "Custom benchmark", "matplotlib"] },
      { title: "DevOps", items: ["Docker", "Docker Compose", "Git", "GitHub"] },
    ],
    tech: ["Python", "LangGraph", "Gemini", "Qdrant", "FastAPI", "Tree-sitter", "Docker"],
    context: "Internship project at Ascend Tower (NESCOM)",
    status: "In Progress",
    privateNote: "Source code private · demo available on request",
    demoOnRequest: true,
    koi: "ogon",
    featured: true,
  },
  {
    id: "contextcore",
    name: "ContextCore",
    tagline: "An AI assistant that answers questions from your own documents, and shows exactly where each answer came from.",
    summary:
      "A RAG system that reads your documents in 9 formats and answers in plain language, citing the document and page for every answer.",
    problem:
      "AI chatbots don't know your private documents, and when they don't know something, they often make up a confident answer. For students searching through hundreds of lecture slides, or teams working with internal documents, that makes them hard to trust.",
    solution:
      "ContextCore is a Retrieval-Augmented Generation (RAG) system. Users upload their own documents and ask questions in plain language. Before answering, it searches the documents for the most relevant passages, and the AI answers only from those passages, citing the document and page number. If the answer isn't in the documents, it says so instead of guessing.",
    featureGroups: [
      {
        title: "Document understanding",
        items: [
          "Reads 9 file formats: PDF, Word, PowerPoint, Excel, CSV, JSON, HTML, TXT and Markdown",
          "OCR (Tesseract) for scanned pages, plus detection of corrupted symbol fonts in slide exports",
          "Handles multi-column layouts, tables and headings; charts and images are described by a vision model",
          "Incremental indexing: re-uploading an edited file only re-processes the parts that changed (SHA-256 hashing)",
        ],
      },
      {
        title: "Search and answers",
        items: [
          "Hybrid search: semantic embeddings (meaning) combined with BM25 (exact keywords)",
          "Cross-encoder reranking to pick the five most relevant passages",
          "Query rewriting to fix typos and resolve follow-ups like \"what are its disadvantages?\"",
          "Adaptive routing: simple questions stay fast, complex ones get multi-query search and context compression",
          "Answers with page-level citations and a confidence indicator",
          "Conversation memory with automatic summarisation of long chats",
          "LLM tool calling: a safe calculator for math questions",
        ],
      },
      {
        title: "Reliability and security",
        items: [
          "Automatic failover from Google Gemini to a local model (Ollama) when the API is down or out of quota",
          "JWT authentication and bcrypt password hashing",
          "Per-user data isolation, enforced at three layers of the search pipeline",
        ],
      },
      {
        title: "Product and API",
        items: [
          "Full web app with chat, document management, chat history, a pipeline trace view and light/dark themes",
          "Simple mode for everyday users and Advanced mode for technical controls",
          "REST API documented in Swagger, tested with Postman, packaged with Docker",
        ],
      },
    ],
    howItWorks: [
      {
        title: "Ingestion",
        text: "File → text extraction (with OCR) → ~500-character chunks → local embeddings (all-MiniLM-L6-v2) → stored in ChromaDB and a BM25 index, with metadata in PostgreSQL.",
      },
      {
        title: "Answering",
        text: "Question → routing → query rewriting → hybrid search (filtered to the user's own documents) → cross-encoder reranking → Gemini writes a grounded answer with citations.",
      },
    ],
    results: [
      { metric: "Retrieval accuracy", value: "12/12 correct passages (MRR 1.0)" },
      { metric: "Search speed", value: "~130 ms for search + reranking" },
      { metric: "Grounding", value: "2/2 out-of-scope questions correctly declined" },
      { metric: "Testing", value: "41 automated tests passing" },
      { metric: "Chunking comparison", value: "Recursive beat semantic chunking (100% vs 92%)" },
    ],
    challenges: [
      "API limits: the free Gemini tier allowed only 20 requests a day, so I redesigned around it with local embeddings and reranking, an instant rule-based router and automatic failover to a local model, making the system faster and more resilient.",
      "A privacy gap found through testing: a two-account test showed one user could retrieve another's documents, so I added owner filtering at every search stage.",
      "Silent failures: two features were failing invisibly because a broad exception handler hid the errors. Behaviour-based tests caught it, and all fallbacks now log warnings.",
      "Messy real-world files: scanned pages, multi-column papers and broken symbol fonts in PowerPoint exports, each handled with targeted parsing and OCR fallbacks.",
    ],
    learned: [
      "\"It runs\" isn't the same as \"it works\": testing real behaviour catches bugs that error-free runs hide.",
      "Constraints drive better design: working within free-tier limits led to a faster, more reliable architecture.",
      "Measuring beats guessing: I compared chunking strategies with real numbers before picking a default.",
    ],
    tech: ["Python", "FastAPI", "PostgreSQL", "ChromaDB", "LangChain", "Google Gemini", "Ollama", "Docker"],
    context: "Built at Thecodepower",
    status: "Completed",
    github: "https://github.com/adinaahmed/ContextCore",
    video: "https://drive.google.com/file/d/1wB87tId0dpr-ktkvVSBr4UYaSwXYfUXp/view?usp=sharing",
    koi: "ogon",
    featured: true,
  },
  {
    id: "visionguide",
    name: "VisionGuide AI",
    tagline: "Smart assistive glasses for the visually impaired",
    description:
      "A wearable smart-glasses system that helps visually impaired people move around safely and independently, combining computer vision, sensors and voice feedback.",
    highlights: [
      "Real-time obstacle and face detection from an ESP32-CAM video stream, with YOLOv8 naming objects aloud through text-to-speech",
      "Fall detection using an accelerometer",
      "An emergency button that sends the user's GPS location to a caregiver by SMS",
      "Software-based indoor mapping that gives spoken directions around a home",
    ],
    role: "Built the emergency alert system end to end. I integrated the GPS module with an external antenna for real-time location tracking, wired the emergency button, and set up the SIM/GSM module to send the user's live location to a caregiver by SMS. I also worked across the hardware build, assembling and integrating the system's modules.",
    tech: ["ESP32", "ESP32-CAM", "Python", "YOLOv8", "OpenCV", "Text-to-speech", "GPS", "GSM/SIM module", "Accelerometer"],
    context: "Team project · Artificial Intelligence semester project, FAST-NUCES",
    status: "Completed",
    video: "https://drive.google.com/drive/folders/1CJGzqGoZvgFLff8OHAFEGuECLEuQpgwH",
    koi: "asagi",
  },
  {
    id: "minisched",
    name: "MiniSched",
    tagline: "A live multithreaded CPU scheduler in C",
    description:
      "A Linux CPU scheduler where every job runs as a real POSIX thread and a central dispatcher hands out CPU time using semaphores. It shows how an operating system decides which program gets the CPU, for how long, and what happens when it switches, with the system split across three processes that talk through a pipe and shared memory.",
    highlights: [
      "Five scheduling algorithms: FCFS, SJF, SRTF (preemptive), Round Robin with a configurable quantum, and Priority",
      "Jobs run live, one thread each, with an arrival thread releasing them at their arrival times",
      "Text Gantt chart, turnaround, waiting and response times, context switches, and a side-by-side comparison of all algorithms",
      "A logger process fed through a pipe, and a report process reading results from POSIX shared memory",
      "Live starvation detection and strict input validation with line-numbered errors",
      "Deterministic, race-free output: zero data races under ThreadSanitizer and zero compiler warnings",
    ],
    tech: ["C", "Linux", "POSIX threads", "Semaphores", "Mutexes", "fork/exec", "Pipes", "Shared memory", "Make"],
    context: "Operating Systems Lab project",
    status: "Completed",
    github: "https://github.com/adinaahmed/minisched",
    koi: "asagi",
  },
  {
    id: "rush-hour",
    name: "RUSH HOUR",
    tagline: "An arcade taxi game written entirely in x86 assembly",
    summary:
      "A full-colour arcade taxi game in 32-bit MASM assembly for the Windows console: deliver passengers through a randomly generated city while dodging traffic, managing fuel, chaining combos and chasing high scores across four game modes.",
    description:
      "A real-time arcade game built from scratch in x86 assembly, with no game engine, no high-level language and no graphics library. You drive a taxi through a busy city, pick up passengers and deliver them before the clock runs out, while avoiding traffic, pedestrians and roadblocks. Every road, car, menu and sound comes from low-level assembly routines writing directly to the Windows console. It started as my final project for the Computer Organization and Assembly Language (COAL) course, and I later extended it with new gameplay systems, a redesigned interface and persistent high scores.",
    featureGroups: [
      {
        title: "Gameplay",
        items: [
          "Four game modes: Career (deliver 5 passengers as traffic speeds up), Time Attack, Endless, and a Daily Challenge with the same city for every player all day",
          "Three difficulty levels that change NPC speed and time limits (180, 120 or 90 seconds)",
          "Two playable taxis: a fast yellow taxi with heavier crash penalties, and a slower but tougher red one",
          "Combo system: quick back-to-back deliveries multiply points up to x4",
          "Power-ups: Shield absorbs a crash, Speed Boost, and Freeze stops all traffic for a few seconds",
          "Fuel that drains while driving, with refills on the road",
          "Hazards: moving NPC cars, wandering pedestrians, trees and boxes, each with its own penalty",
        ],
      },
      {
        title: "Interface and presentation",
        items: [
          "Full-colour console city with roads, dashed lanes, zebra crossings, buildings with windows and parks",
          "Framed stats panel: score, combo, delivery progress bar, fuel gauge, active power-up, and a direction arrow with distance to the next target",
          "Floating score pop-ups, crash flash, blinking destination, a \"YOU\" marker at spawn and a countdown before each round",
          "Animated main menu with ASCII title art and a taxi driving across the screen",
          "Sound effects and jingles for pickups, deliveries, bonuses, crashes and wins",
          "Top-5 high score tables per mode and a lifetime statistics screen",
        ],
      },
    ],
    howItWorks: [
      { title: "Map", text: "The city is a byte array in row-major order (row × width + column); each cell's terrain type drives both rendering and collision." },
      { title: "Procedural generation", text: "Every round builds a new city from randomly placed road segments, then spawns passengers, NPCs, obstacles and pickups on valid road cells." },
      { title: "Real-time game loop", text: "Non-blocking keyboard input, frame-based timing, a separate movement counter per NPC, and frame-skipping to give the two taxis different speeds." },
      { title: "Collision detection", text: "The taxi's next cell is checked against walls, NPCs, pedestrians, obstacles, bonuses and power-ups before each move, each with its own scoring rule." },
      { title: "Dynamic layout", text: "Reads the real console size at runtime with the Win32 API (GetConsoleScreenBufferInfo), so the board and stats panel grow to fill any window and menus stay centred." },
      { title: "Unicode rendering", text: "Switches the console to UTF-8 (SetConsoleOutputCP) to draw box-drawing characters and symbols, while keeping every game object exactly one cell wide." },
      { title: "Persistent data", text: "High scores and statistics are read and written with low-level file I/O, including parsing and sorting the top-5 entries in assembly." },
      { title: "Daily Challenge", text: "Seeds the random generator from the system date (GetLocalTime), so everyone gets the same city that day." },
      { title: "Audio", text: "Short sound effects through the Win32 Beep API, so the game loop isn't interrupted." },
    ],
    learned: [
      "Structuring a large program (4,000+ lines) in assembly with procedures, shared state and careful register and stack handling",
      "Building a real-time game loop without threads, timers or an engine",
      "Working directly with memory layouts, array indexing and data structures at the instruction level",
      "Calling the Windows API from assembly, and handling console quirks like scrolling, colour attributes and character encoding",
      "Balancing gameplay values (speeds, penalties, timers, combos) so the game stays fun",
    ],
    tech: ["x86 Assembly (MASM)", "Irvine32", "Win32 Console API", "Visual Studio 2022"],
    context: "COAL course project, later extended",
    status: "Completed",
    github: "https://github.com/adinaahmed/rush-hour-x86-assembly",
    koi: "asagi",
  },
  {
    id: "parho",
    name: "Parho",
    tagline: "An AI-powered, gamified study website",
    summary:
      "A pixel-art study website for university students that turns exams into boss battles and uses AI to turn your own notes and lecture slides into flashcards, quizzes and answers.",
    problem:
      "University students juggle their studies across too many tools: deadlines in Google Classroom, notes in Word or on paper, flashcards in Quizlet, CGPA in a spreadsheet, and reminders in WhatsApp groups. Nothing connects, so it's easy to fall behind without noticing. Studying also feels like a chore, and generic productivity apps don't fit how Pakistani universities actually work: the grading scale, Classroom-heavy courses and exam-driven semesters.",
    solution:
      "Parho puts a student's whole academic life in one website and makes it feel like a game. Everything lives in one place (subjects, assignments, notes, flashcards, calendar, focus timer, CGPA and Google Classroom sync); the AI works from the student's own material instead of generic internet answers; and every exam becomes a pixel-art boss, with XP, streaks, quests and leaderboards to keep students coming back.",
    featureGroups: [
      {
        title: "AI features",
        items: [
          "AI flashcard generator: upload a PDF, Word or text file and Google Gemini writes question-and-answer flashcards, with a strict JSON schema and server-side validation of every card",
          "Quiz me: one click turns any note into a 5-question multiple-choice quiz with explanations, checked on the server so scores and XP can't be faked",
          "Ask your notes (RAG): a chat that answers using only the student's own notes and links to the notes each answer came from",
          "Fair-use limits of 10 AI requests per student per day",
        ],
      },
      {
        title: "Smart study tools",
        items: [
          "Spaced repetition (SM-2): each flashcard comes back just before you'd forget it",
          "Smart Study Coach: a rules-based engine that weighs deadlines, exam dates and weak flashcards to suggest what to study next",
          "Academic Health score (0–100) built from assignments, consistency, deadlines and revision",
          "Google Classroom sync for courses, coursework, materials, announcements and grades, with announcements auto-sorted into exams, deadlines and schedule changes",
        ],
      },
      {
        title: "Study management",
        items: [
          "Subjects with topics, exam dates and progress bars; assignments with priority and risk levels",
          "Rich-text notes and handwritten notes on an HTML5 Canvas (pens, highlighter, shapes, eraser, zoom), exportable to PDF and Word",
          "Calendar, a Pomodoro timer with a full-screen pixel-art focus mode, and study analytics",
          "CGPA tracker using the local A+ to F grading scale, with a what-if calculator",
        ],
      },
      {
        title: "Gamification",
        items: [
          'Exam boss battles with six pixel monsters drawn entirely in code, and a "Game Over" screen if the exam arrives first',
          "XP, levels, streaks, 21 achievements, and 3 daily quests drawn from a pool of 7",
          "A daily XP cap of 1,000 to stop leaderboard farming",
          "The Parho cat, a pixel companion that cheers you on",
          "Leaderboards (global, university, semester, friends), friend requests and profiles",
        ],
      },
      {
        title: "Platform",
        items: [
          "Demo mode: visitors explore a ready-made account instantly, no sign-up; it resets nightly",
          "Email/password and Sign in with Google",
          "Admin panel for feedback, notices, database backups and user management",
          "Privacy controls: data export, account deletion, hiding from leaderboards",
          "Light and dark themes, responsive layout and reduced-motion support",
        ],
      },
    ],
    howItWorks: [
      {
        title: "Architecture",
        text: "Browser (vanilla JS single-page site) → Express REST API → SQLite, with Gemini, Google Classroom and Google Sign-In as optional integrations. One server delivers both the API and the website, with no build step.",
      },
      {
        title: "AI flashcards and quizzes",
        text: "Extract the text → build the prompt → call Gemini with a JSON schema → validate the response → save it → schedule it with SM-2.",
      },
      {
        title: "Ask your notes (RAG)",
        text: "Notes are split into overlapping ~500-character chunks and embedded into SQLite. A question is embedded, the 5 most similar chunks from that student's notes only are retrieved, and Gemini answers from those chunks, showing the source notes.",
      },
    ],
    resultsHeading: "By the numbers",
    results: [
      { metric: "AI features", value: "3 (flashcards, quizzes, RAG chat)" },
      { metric: "Gamification", value: "21 achievements, 6 boss monsters, 7 daily-quest types" },
      { metric: "Google integrations", value: "3 (Gemini, Classroom, Sign-In)" },
      { metric: "Showcased at", value: "NUMAISH 2026, FAST-NUCES AI project exhibition" },
    ],
    challengesHeading: "Engineering highlights",
    challenges: [
      "Reliable LLM output: JSON schemas and server-side validation make malformed AI responses fail gracefully instead of breaking the site",
      "Grounded AI: quizzes and the RAG chat use only the student's own text, which reduces hallucinations",
      "Privacy by design: every query, including AI retrieval, is scoped to the signed-in student; Google tokens are encrypted at rest and Classroom access is read-only",
      "Cheat-resistant game design: server-side quiz checking and a daily XP cap",
      "Graceful degradation: every integration is optional, so a missing API key shows a friendly message while everything else keeps working",
    ],
    learned: [
      "Taming LLM output with strict schemas, validation and fallback messages",
      "How OAuth consent screens, test users and token encryption work in practice",
      "RAG design: balancing chunk size and overlap, skipping re-embedding of unchanged notes, and keeping retrieval private per user",
      "Game balance: designing rewards that motivate without being exploitable",
      "Team workflow with Git branches, pull requests and merge conflicts",
      "Shipping to Railway with a persistent database, environment secrets and auto-deploys from GitHub",
    ],
    techGroups: [
      { title: "Languages", items: ["JavaScript", "HTML5", "CSS3", "SQL"] },
      { title: "Back end", items: ["Node.js", "Express.js", "Multer", "dotenv"] },
      { title: "Database", items: ["SQLite (better-sqlite3)"] },
      { title: "Front end", items: ["Vanilla JavaScript SPA", "HTML5 Canvas", "Quill.js"] },
      {
        title: "AI / LLM",
        items: ["Google Gemini API", "Gemini embeddings", "Prompt engineering", "Structured output", "RAG", "Cosine-similarity search"],
      },
      { title: "Algorithms", items: ["SM-2 spaced repetition", "Rules-based recommendation engine", "Regex classification"] },
      { title: "Integrations", items: ["Google Classroom API", "Google OAuth 2.0", "Resend"] },
      { title: "Documents", items: ["pdf-parse", "mammoth", "PDFKit", "docx", "json2csv"] },
      {
        title: "Security",
        items: ["bcrypt", "JWT access and refresh tokens", "AES-256-GCM", "Helmet (CSP)", "Rate limiting", "Role-based access"],
      },
      { title: "DevOps", items: ["Git & GitHub", "Railway", "Google Cloud Console"] },
    ],
    tech: ["Node.js", "Express", "SQLite", "Gemini API", "RAG", "OAuth 2.0", "JWT"],
    context: "Group project · Showcased at NUMAISH 2026",
    status: "Almost Complete",
    github: "https://github.com/adinaahmed/PARHO",
    koi: "kohaku",
  },
  {
    id: "lifeline",
    name: "Lifeline Relief Engine",
    tagline: "A disaster-relief decision engine built on classical algorithms",
    summary:
      "A Python engine that turns daily disaster-relief decisions into classical algorithm problems, then solves, tests and measures them across a simulated seven-day disaster.",
    problem:
      "After a flood, earthquake or cyclone, a relief command has to make the same hard decisions every day, quickly and under changing conditions: what the truck should carry, which route is cheapest today and whether a place is reachable at all, which overlapping rescue windows to staff, which alarm comes first, how to make sense of a noisy radio, and how to connect every location with expensive cable at minimum cost. Simple rules of thumb get these wrong.",
    solution:
      "The engine maps each decision to a well-known algorithmic problem and solves it with a provably correct algorithm, alongside a baseline for comparison. A coordinator then runs all modules together across a simulated seven-day disaster (storm, food shortage, flood, evacuation), re-checking every decision each day.",
    decisions: [
      { decision: "Truck loading", problem: "0/1 knapsack", algorithm: "Dynamic programming, O(nW)", baseline: "Greedy by value/weight" },
      {
        decision: "Route planning",
        problem: "Shortest paths on a changing graph",
        algorithm: "Dijkstra with a custom binary heap",
        baseline: "Bellman-Ford; fewest-roads BFS",
      },
      {
        decision: "Rescue scheduling",
        problem: "Interval and weighted interval scheduling",
        algorithm: "Earliest-finish greedy; DP with binary search",
        baseline: "Earliest-start greedy; O(n²) DP",
      },
      { decision: "Alarm handling", problem: "Priority queue over time", algorithm: "Custom binary heap", baseline: "Linear scan" },
      {
        decision: "Radio analysis",
        problem: "String matching, edit distance, compression",
        algorithm: "KMP; edit-distance DP; Huffman coding",
        baseline: "Naive search; Shannon-Fano",
      },
      { decision: "Cable layout", problem: "Minimum spanning tree", algorithm: "Prim with custom heap", baseline: "Kruskal with union-find" },
    ],
    results: [
      { metric: "Optimal routing", value: "Route cost 6 vs 128 for the shortest-looking route on a trap scenario" },
      { metric: "Truck loading", value: "200 vs 110 value against the greedy rule" },
      { metric: "Alarm queue", value: "52× faster than a linear scan at 32,000 alarms (0.62 s vs 32.6 s)" },
      { metric: "String search", value: "KMP 8.6× faster than naive search on adversarial text" },
      { metric: "Correctness", value: "Zero constraint violations across six full seven-day campaigns" },
      {
        metric: "Theory vs practice",
        value:
          "Fitted log-log slopes of ~1.1 for O(n log n) and ~2.0 for O(n²) algorithms; measurement also showed Bellman-Ford beating Dijkstra on random graphs and Kruskal beating Prim, both explained with data",
      },
    ],
    challengesHeading: "Engineering highlights",
    challenges: [
      "Algorithms from first principles: binary heap, merge sort and union-find written from scratch, with no library algorithms in measured code",
      "Large-data loader that indexes a 342 MB, 20-file CSV dataset (3,622 cases) by byte offset and loads one case on demand",
      "Validation layer: malformed input is rejected with clear errors, and infeasible situations like an unreachable destination are reported, never hidden",
      "281 automated tests, including brute-force reference checks and fault injection that caught 5 out of 5 planted bugs",
      "Benchmarking framework: 10 experiments at 6 input sizes, each run isolated in its own process, median of 5 timed runs, memory peaks via tracemalloc, and log-log regression with 95% confidence intervals",
      "Reproducibility: fixed seed, dataset checksums, deterministic tie-breaking and predictions committed before every experiment",
      "Interactive web dashboard: every module against its baseline, an animated route map, a seven-day campaign replay and experiment charts, with light and dark themes",
    ],
    techGroups: [
      { title: "Language", items: ["Python 3 (standard library only in the engine)"] },
      {
        title: "Algorithms & data structures",
        items: [
          "Dynamic programming",
          "Greedy algorithms",
          "Dijkstra",
          "Bellman-Ford",
          "BFS",
          "Prim",
          "Kruskal",
          "KMP",
          "Huffman coding",
          "Binary heap",
          "Merge sort",
          "Union-find",
        ],
      },
      { title: "Testing", items: ["pytest", "Brute-force reference checks", "Fault injection"] },
      { title: "Performance analysis", items: ["perf_counter", "tracemalloc", "multiprocessing", "Log-log regression"] },
      { title: "Visualization", items: ["matplotlib", "HTML/CSS/JavaScript", "SVG"] },
      { title: "Tools", items: ["Git & GitHub", "VS Code"] },
    ],
    tech: ["Python", "Dynamic programming", "Graph algorithms", "KMP", "Huffman coding", "pytest"],
    context: "Group project · Design and Analysis of Algorithms, FAST-NUCES",
    status: "Completed",
    github: "https://github.com/hifsakhattak/lifeline-relief-engine",
    koi: "tancho",
  },
  {
    id: "business-agent",
    name: "AI Business Agent",
    tagline: "An AI agent for a business client",
    description: "An AI agent being developed to automate workflows for a business client.",
    highlights: ["Client project, details coming soon"],
    tech: ["AI Agents", "LLM APIs"],
    context: "Client project",
    status: "In Progress",
    koi: "showa",
  },
];

// Koi pattern legend: each pattern stands for a project category.
export const koiLegend: { pattern: KoiPattern; name: string; look: string; category: string }[] = [
  { pattern: "kohaku", name: "Kohaku", look: "Red + white", category: "Web / full-stack" },
  { pattern: "showa", name: "Showa", look: "Red + white + black", category: "AI / LLM / RAG" },
  { pattern: "asagi", name: "Asagi", look: "Blue-grey + orange belly", category: "Hardware & systems" },
  { pattern: "tancho", name: "Tancho", look: "White + one red spot on the head", category: "Algorithms" },
  { pattern: "ogon", name: "Ogon", look: "Glowing gold", category: "Featured project" },
];

// ---------------------------------------------------------------------------------------------
// Education, experience, leadership
// ---------------------------------------------------------------------------------------------

export interface Education {
  degree: string;
  institution: string;
  period: string;
  cgpa?: string;
  courses?: string[];
  awards?: string[];
}

export const education: Education[] = [
  {
    degree: "BS Data Science",
    institution: "FAST-NUCES, Islamabad",
    period: "2024 – 2028 (expected)",
    cgpa: "", // TODO: e.g. "3.6 / 4.0" (leave "" to hide)
    courses: [], // TODO: e.g. ["Machine Learning", "Data Structures", "Databases", "Computer Organization & Assembly"]
    awards: [], // TODO: e.g. ["Dean's List, Fall 2025"]
  },
  {
    degree: "Pre-Engineering (Intermediate)",
    institution: "HCCS, Rawalpindi",
    period: "2022 – 2024",
  },
  {
    degree: "Schooling till Grade 10",
    institution: "Bahria Foundation College, Rawalpindi",
    period: "Completed 2022",
  },
];

export const experience = [
  {
    role: "LLM Engineering Intern",
    org: "Ascend Tower (NESCOM)",
    period: "11/2026 – Present",
    points: ["Building RepoMind, a multi-agent agentic RAG assistant for codebases"],
  },
  {
    role: "AI Engineering Intern",
    org: "Thecodepower",
    period: "08/2026 – 10/2026",
    points: ["Built ContextCore, a RAG-based document assistant with LangChain, ChromaDB and Gemini"],
  },
  {
    role: "Web Development Intern",
    org: "Techora Startup, Islamabad",
    period: "06/2025 – 08/2025",
    points: ["Built and designed frontend web pages"],
  },
];

export interface LeadershipRole {
  title: string;
  period?: string; // leave "" to hide
  description?: string; // leave "" to hide
}

export interface Leadership {
  org: string;
  short: string; // short name for the engraved stone on the pond floor
  roles: LeadershipRole[]; // newest first
  images?: { src: string; alt: string }[]; // files in /public, e.g. { src: "/leadership/fcss.jpg", alt: "..." }
}

export const leadership: Leadership[] = [
  {
    org: "FAST Community Service Society (FCSS)",
    short: "FCSS",
    roles: [
      {
        title: "Vice President",
        period: "09/2026 – Present",
        description: "Leading the society's community service and awareness initiatives.",
      },
      {
        title: "Head of Creatives (Media & Editing)",
        period: "", // TODO: dates
        description: "Led the society's design, media and editing work.",
      },
    ],
  },
  {
    org: "FAST Data Science Society",
    short: "FAST DSS",
    roles: [
      {
        title: "Vice Head Finance",
        period: "", // TODO: dates
        description: "Helped manage the society's budgets and event funding.",
      },
    ],
  },
  {
    org: "NaSCon",
    short: "NaSCon",
    roles: [
      { title: "Vice Head, Logic LockDown", period: "02/2026 – 10/2026" },
      { title: "Officer, Escape 404", period: "02/2025 – 05/2025" },
    ],
  },
];

// ---------------------------------------------------------------------------------------------
// Skills (also engraved on the decorative stones on the pond floor)
// ---------------------------------------------------------------------------------------------

export const skills: Record<string, string[]> = {
  "AI & Machine Learning": [
    "LLM APIs (Gemini)",
    "RAG pipelines",
    "AI agents & multi-agent systems (LangGraph)",
    "LangChain",
    "Prompt engineering",
    "Hybrid search & reranking (BM25, cross-encoders)",
    "Embeddings & vector databases (ChromaDB, Qdrant)",
    "Computer vision (YOLOv8, OpenCV)",
    "OCR (Tesseract)",
    "LLM evaluation & benchmarking",
    "Machine learning (scikit-learn)",
  ],
  "Programming Languages": ["Python", "C", "C++", "x86 Assembly (MASM)", "SQL"],
  "Backend & APIs": ["FastAPI", "Node.js", "Express", "REST APIs", "JWT authentication", "Server-Sent Events"],
  "Systems & Low-Level": [
    "Linux",
    "POSIX threads",
    "Concurrency (semaphores, mutexes)",
    "IPC (pipes, shared memory)",
    "Win32 API",
    "Algorithms & data structures",
  ],
  "Hardware & Embedded": ["ESP32", "ESP32-CAM", "GPS & GSM modules", "Sensors (accelerometer)"],
  "Data & Databases": ["PostgreSQL", "SQLite", "NumPy", "Pandas", "Data analysis", "Data cleaning"],
  "Tools & DevOps": [
    "Git & GitHub",
    "Docker",
    "Docker Compose",
    "pytest",
    "Postman",
    "Langfuse",
    "E2B sandboxes",
    "Make",
    "VS Code",
    "Visual Studio",
    "Jupyter",
    "Google Colab",
  ],
  Creative: ["Photography", "Photo editing", "Canva", "3D web (Three.js)"],
};

// Short labels for the engraved stones on the pond floor (full text stays in the lists above).
export const stoneLabels = {
  about: { title: "Adina Ahmad", subtitle: "Data Science · AI Engineering" },
  experienceShort: ["Ascend Tower", "Thecodepower", "Techora"],
};

// ---------------------------------------------------------------------------------------------
// Achievements & certifications (the whole section hides itself while both lists are empty)
// ---------------------------------------------------------------------------------------------

export interface Award {
  title: string;
  issuer?: string;
  date?: string;
  description?: string;
  link?: string;
}

// TODO: add competitions, prizes, scholarships, hackathons...
// e.g. { title: "Winner, ...", issuer: "...", date: "2026", description: "..." }
export const awards: Award[] = [];

// TODO: add courses and certificates, e.g. { title: "...", issuer: "Coursera", date: "2026", link: "https://..." }
export const certifications: Award[] = [];

// ---------------------------------------------------------------------------------------------
// Page sections: navigation labels and headings
// ---------------------------------------------------------------------------------------------

export const sections = {
  hero: { label: "Home", scrollCue: "Scroll to dive in" },
  about: { label: "About", heading: "About me" },
  glance: { label: "At a glance", heading: "At a glance" },
  projects: {
    label: "Projects",
    heading: "Projects",
    intro: "Ideas I've turned into things you can see, click and use.",
    koiNote: "Every koi in the pond is one of these projects. Tap one at the surface to bring it up.",
  },
  education: { label: "Education", heading: "Education", cgpaLabel: "CGPA", coursesLabel: "Courses", awardsLabel: "Awards" },
  experience: { label: "Experience", heading: "Experience" },
  leadership: {
    label: "Leadership",
    heading: "Leadership & activities",
    hook: "Koi swim in schools. So do I.",
    intro:
      "Outside of class, a lot of my time goes into people: planning events, managing budgets, designing for good causes and leading teams. Societies taught me things no course could, like how to work with very different people, build a team from scratch, and turn a room full of strangers into friends (and a pretty solid network).",
  },
  skills: { label: "Skills", heading: "Skills" },
  achievements: {
    label: "Awards",
    heading: "Achievements & certifications",
    awardsHeading: "Achievements",
    certificationsHeading: "Certifications",
    viewLabel: "View",
  },
  contact: {
    label: "Contact",
    heading: "Let's make some ripples\u00A0🌊", // non-breaking space keeps the wave with the words
    intro:
      "I'm always up for something new: internships, freelance work, collaborations, or a project you need brought to life. Whether it's an AI system, a backend, a piece of hardware or something that doesn't have a name yet, I'd love to hear about it. Drop me an email and I'll get back to you as soon as I can.",
    openToLabel: "Open to",
    openTo: ["Internships", "Freelance projects", "Collaborations", "Part-time roles"],
    emailButton: "Email me",
    nameLabel: "Name",
    emailLabel: "Email",
    messageLabel: "Message",
    send: "Send as a lantern",
    sending: "Folding your lantern…",
    sentHeading: "Your lantern is on its way",
    sentBody: "Thank you! I'll reply as soon as it reaches me.",
    sendAnother: "Send another message",
    error: "The lantern couldn't take off. Please try again, or email me directly:",
    notConfigured: "The contact form isn't set up yet. You can email me directly:",
    otherWays: "Or find me here",
  },
};

export const footer = {
  note: "Made with code, curiosity and a pond full of koi 🐟 · © 2026 Adina Ahmad",
};

// ---------------------------------------------------------------------------------------------
// The pond: characters, the turtle's card, badges
// ---------------------------------------------------------------------------------------------

// What the pond characters say.
export const characters = {
  boatGreeting: "Hi, I'm Adina!",
  boatLabel: "Adina rowing her boat: say hi",
  turtleLabel: "The turtle: what I'm building now",
  frogLabel: "The frog: hear a fun fact",
};

// What I'm working on right now (shown when you click the turtle). Edit freely.
export const now = {
  title: "Currently building",
  motto: "Slow and steady",
  // Everything in progress right now; `progress` lines are optional.
  building: [
    {
      name: "RepoMind",
      status: "In progress at Ascend Tower (NESCOM)",
      progress: [
        "Multi-agent orchestration with LangGraph is in place",
        "Every answer is backed by verified file and line citations",
        "Retrieval accuracy raised from 88% to 100% on a custom benchmark",
      ],
    },
    {
      name: "AI Business Agent",
      status: "In progress · client project",
      progress: [] as string[],
    },
  ],
  almostCompleteHeading: "Almost complete",
  almostComplete: [{ name: "Parho", status: "AI-powered gamified study website" }],
  learningHeading: "What I'm learning",
  learning: ["Agentic RAG design patterns", "Evaluating LLM systems with custom benchmarks", "Vector search with Qdrant"],
};

// Pond badges: small rewards collected by exploring the pond (shown in the menu).
export const pondBadges = [
  { id: "fed", icon: "🍙", title: "Fed the koi", hint: "Tap the water to drop some food." },
  { id: "turtle", icon: "🐢", title: "Met the turtle", hint: "Someone slow and steady swims here." },
  { id: "frog", icon: "🐸", title: "Talked to the frog", hint: "Someone hops between the lily pads." },
  { id: "golden", icon: "✨", title: "Found the golden koi", hint: "A rare golden koi passes by now and then." },
  { id: "depths", icon: "🌊", title: "Explored every depth", hint: "Dive all the way to the pond floor." },
  { id: "night", icon: "🌙", title: "Visited at night", hint: "See the pond after dark." },
  { id: "rain", icon: "🌧️", title: "Rain dancer", hint: "Be here when it rains." },
] as const;

export type BadgeId = (typeof pondBadges)[number]["id"];

// Unlocked when every badge is collected.
export const thankYouNote = {
  title: "A note from me",
  body: [
    "You found everything in the pond. Thank you for taking the time to explore it so carefully!",
    "I built this place to show my work in a way that feels calm and playful. If it made you smile, I'd love to hear from you.",
  ],
  signature: "Adina",
};

// ---------------------------------------------------------------------------------------------
// Small interface labels
// ---------------------------------------------------------------------------------------------

export const ui = {
  viewWork: "View my work",
  github: "GitHub",
  linkedin: "LinkedIn",
  githubAria: "Adina's GitHub (opens in a new tab)",
  linkedinAria: "Adina's LinkedIn (opens in a new tab)",
  emailAria: "Email Adina",
  newTab: "(opens in a new tab)",
  backToTop: "Back to the surface",
  mainNav: "Sections",
  // Project cards
  legendTitle: "Koi guide",
  projectsHeading: "Projects",
  openProject: "Details",
  closeProject: "Close project",
  githubLabel: "GitHub",
  demoLabel: "Live demo",
  privateLabel: "Private / coming soon",
  watchDemo: "▶ Watch demo",
  roleHeading: "My role",
  videoTitle: "demo video", // read as "<project name> demo video"
  highlightsHeading: "Highlights",
  // Project detail view: section headings, in the order they appear
  overviewHeading: "Overview",
  problemHeading: "The problem",
  solutionHeading: "The solution",
  featuresHeading: "Features",
  howItWorksHeading: "How it works",
  decisionsHeading: "Decisions → algorithms",
  decisionsColumns: { decision: "Decision", problem: "Problem", algorithm: "Algorithm", baseline: "Baseline" },
  resultsHeading: "Results",
  challengesHeading: "Challenges I solved",
  inProgressHeading: "In progress",
  learnedHeading: "What I learned",
  requestDemo: "Request a demo",
  demoOnRequestPill: "Demo on request",
  techHeading: "Tech stack",
  featured: "Featured",
  moreTech: "more",
  hint: "Tap a koi to open its project · tap the water to feed them · hold to call them",
  // Menu
  menuOpen: "Open menu",
  menuClose: "Close menu",
  menuTitle: "Menu",
  menuJump: "Jump to",
  menuExtras: "Pond extras",
  menuBadges: "Pond badges",
  cv: "Download CV",
  // Menu switches: the label stays the same, the switch shows whether it is on.
  night: "Night",
  sound: "Sound",
  rain: "Rain",
  zen: "Zen mode (H)",
  // Zen mode
  zenOn: "Zen mode. Press any key or tap to bring the page back.",
  zenOff: "Zen mode off.",
  // Badges
  achievementUnlocked: "Badge collected",
  achievementsProgress: "collected",
  lockedBadge: "Not found yet",
  secretUnlocked: "You collected every badge! A secret note is waiting in the menu.",
  // GitHub
  githubStars: "stars",
  githubStar: "star",
  githubUpdated: "Updated",
  githubLanguages: "Languages",
  // Easter egg, loading, misc
  goldenKoiCaught: "You caught the golden koi! My CV is downloading.",
  loading: "Filling the pond",
  skipToContent: "Skip to content",
  close: "Close",
};
