export type Project = {
  title: string;
  blurb: string;
  story?: string;
  stack: string[];
  year: string;
  /** `liveLabel` replaces the default "Live Demo" button text */
  links: { live?: string; liveLabel?: string; source?: string };
  featured?: boolean;
  status?: string;
  image?: string;
  /** Portrait phone screenshots, shown as tilted devices instead of `image` */
  mobileImages?: string[];
  /** Full-resolution images opened when the preview is clicked (defaults to mobileImages / image) */
  screenshots?: string[];
  categories?: ("Frontend" | "Backend" | "Fullstack" | "AI / ML")[];
};

export type Job = {
  company: string;
  role: string;
  period: string;
  blurb: string;
  url?: string;
  stats?: JobStat[];
};

export type JobStat = { value: string; label: string };

export type Post = {
  title: string;
  summary: string;
  date: string;
  url: string;
  readingTime?: string;
};

export const site = {
  name: "Manan Surati",
  firstName: "Manan",
  url: "https://manan-builds.vercel.app",
  quote: {
    text: "Simplicity is prerequisite for reliability.",
    author: "Edsger W. Dijkstra",
  },
  profileImages: [
    "/profile.jpg",
    "/profile2.jpg",
  ],
  bannerImage: "/images/cover.jpg",
  socialBannerImage: "/social-banner.png",
  initials: "MS",
  role: "Full Stack Developer",
  location: "Ahmedabad, Gujarat, India",
  timezone: "Asia/Kolkata",
  email: "manansurti123@gmail.com",
  greeting: "Hey, I'm Manan",
  tagline: "I build products from the ground up, looking beyond the code to solve real problems where design, functionality, and even the smallest details matter.",
  about: [
    "Hey, I'm Manan, a software engineering student and full stack developer with a builder's mentality. I love developing products from the ground up, clean, modern websites and apps where design, functionality, and even the smallest details matter, with a focus on making products that are both practical and visually satisfying.",
    "I spend most of my time in the terminal, the browser, or scribbling on a whiteboard. I like to look beyond the code to the real problem it's solving, and I enjoy making polished things actually hold up.",
    "I don't ship junk. I take ownership of what I build, learn whatever it takes to get it right, and I build best when I'm curious.",
  ],
  tldr: [
    "Building products from the ground up.",
    "Learning technologies.",
    "Shipping consistently.",
    "Obsessed with clean code.",
  ],
  status: {
    available: true,
    availableText: "open to opportunities",
    nowLearning: "LangChain • LangGraph • RAG • System Design",
    nowBuilding: "HR & Payroll Platform",
    nowListening: "focus playlists",
  },
  socials: {
    github: "https://github.com/Manan005",
    twitter: "https://x.com/mananB_S",
    linkedin: "https://www.linkedin.com/in/manan-surati",
    email: "mailto:manansurti123@gmail.com",
    resume: "https://drive.google.com/file/d/1mbQTlvHRmaJXxb8Mm_gEETp_JgVrOz-P/view?usp=sharing",
    discord: "",
    medium: "",
  },
  experience: [
    {
      company: "SWYN Digital",
      role: "Full Stack Developer Intern",
      period: "Aug 2026 – Nov 2026",
      blurb:
        "Built a multi-tenant rental management platform (NestJS, MySQL, Next.js) with tenant isolation, role-based permissions and token auth, and an animated 3D company landing page with Next.js, Three.js and GSAP. Integrated the WhatsApp Cloud API for booking and payment notifications, and redesigned the staff interface with a new design system, dark mode and visual regression testing.",
      url: "",
      stats: [
        { value: "~190", label: "Automated Tests" },
        { value: "22", label: "Screens Redesigned" },
        { value: "19", label: "UI Components" },
        { value: "8", label: "WhatsApp Templates" },
      ],
    },
    {
      company: "Google Gemini",
      role: "Student Ambassador",
      period: "Apr 2026 – Jun 2026",
      blurb:
        "Organized focused, peer-to-peer learning sessions demonstrating Google Gemini's practical applications for software engineering and study workflows. Advocated for AI literacy within targeted student groups and gathered direct user feedback.",
      url: "",
    },
  ] as Job[],
  projects: [
    {
      title: "HR & Payroll Platform",
      blurb:
        "An integrated HR and payroll platform where employees, contracts, attendance and leave feed a payrun that issues validated payslips as PDF and email, with five-role access enforced server-side.",
      story:
        "Built across 18 data models and 40 routes on Next.js App Router with Server Actions. The configurable payroll engine uses a custom Decimal expression interpreter (tokenizer and recursive-descent parser), so user-editable salary formulas run without eval, and every business rule is proven by 12 re-runnable verification scripts. The React Server Components dashboard was optimized from ~40 SQL statements to 27 using relation filters and request-level caching, then streamed with Suspense to render in ~0.5s instead of ~2s.",
      stack: ["Next.js 16", "React 19", "TypeScript", "Prisma", "PostgreSQL (Neon)", "Auth.js", "Tailwind CSS v4", "Recharts"],
      year: "2026",
      links: {
        live: "https://peoplepay360-black.vercel.app/login",
        source: "https://github.com/Manan005/Odoo_Hack_OFF",
      },
      featured: true,
      image: "/project-images/hr-payroll.jpg",
      screenshots: ["/project-images/hr-payroll-full.jpg"],
      categories: ["Fullstack", "Backend"],
    },
    {
      title: "VERITAS: Fake News Detection",
      blurb:
        "A fact-checking web app for English, Hindi and Gujarati news. Give it a headline, link or screenshot and it returns a fake-news score, a credibility rating and the reasons.",
      story:
        "A FastAPI backend reads screenshots with Tesseract OCR and scrapes article links, then matches the text against recent articles from 35 news feeds using multilingual sentence embeddings. Gemini gives the verdict with those matching articles as evidence. When a story can't be confirmed, the app says so instead of guessing.\n\nIf Gemini is unavailable, a fine-tuned MuRIL model takes over for Hindi and Gujarati. On 2026 news it had never seen, it correctly passed 56 of 60 real Hindi items and 48 of 60 Gujarati ones. A second model, XLM-RoBERTa for English, didn't carry over to current news, so it is labelled experimental and never decides a verdict. Both models are published on Hugging Face.",
      stack: ["Python", "FastAPI", "PyTorch", "Hugging Face", "Gemini API", "Tesseract OCR", "React 19", "TypeScript"],
      year: "2026",
      links: {
        source: "https://github.com/Manan005/FNDS_DE",
      },
      featured: true,
      image: "/project-images/veritas.jpg",
      screenshots: [
        "/project-images/veritas-home.jpg",
        "/project-images/veritas-fake.jpg",
        "/project-images/veritas-real.jpg",
        "/project-images/veritas-gujarati.jpg",
      ],
      categories: ["AI / ML", "Fullstack"],
    },
    {
      title: "Heart Disease Risk Prediction",
      blurb:
        "An end-to-end machine learning system that estimates a patient's risk of heart disease from routine clinical data, from exploratory analysis to a deployed web app that explains every prediction.",
      story:
        "Trained on the UCI Heart Disease dataset (920 patients from 4 hospitals). Logistic Regression, Random Forest and XGBoost were compared using grid search and 5-fold stratified cross-validation inside scikit-learn Pipelines. Logistic Regression won and reached 0.89 ROC-AUC on a held-out test set. The decision threshold was tuned on out-of-fold training predictions for at least 90% recall, which cut missed diagnoses from 17 to 11 (89% test recall).\n\nThe analysis uncovered two data-leakage traps. Every Swiss record stored cholesterol as 0, which made cholesterol look protective (correlation −0.23, flipping to +0.12 once fixed). Missing-value patterns also encoded the hospital itself: answering \"unknown\" for blood sugar raised the predicted risk from 50% to 84%. Both were fixed in the preprocessing pipeline, trading about 1 point of AUC for a model that is actually valid.\n\nThe Streamlit app returns a risk probability, a Low / Moderate / High level, and the factors pushing each prediction up or down.",
      stack: ["Python", "Scikit-learn", "XGBoost", "Pandas", "NumPy", "Matplotlib", "Streamlit"],
      year: "2026",
      links: {
        live: "https://heart-disease-risk-manan.streamlit.app/",
        source: "https://github.com/Manan005/heart-disease-prediction",
      },
      featured: true,
      image: "/project-images/heart-disease.jpg",
      screenshots: ["/project-images/heart-disease-full.jpg", "/project-images/heart-disease-eval.jpg"],
      categories: ["AI / ML"],
    },
    {
      title: "Digital Wellbeing for Web Browser",
      blurb:
        "A browser extension that tracks screen time and has a built-in AI chat. Ask \"when do I browse the most?\" and it answers from your own data, with the AI running entirely on your device.",
      story:
        "The chat understands questions in three steps: a fast keyword parser, then Chrome's built-in Gemini Nano where it's available, then a small sentence-embedding model (MiniLM) running in a Web Worker. The embedding model matches each question against 318 example phrasings using k-nearest neighbours.\n\nThe AI only works out what is being asked. Every number is calculated in code from locally stored data, so the model can't make up a figure. The chat never sends your questions or usage data to a server, and it works offline after a one-time model download.\n\nThe extension also has a 7-day dashboard, daily site limits with blocking, and light and dark themes. It runs on Chromium browsers and Firefox, and is covered by 140 automated tests.",
      stack: ["React", "TypeScript", "Transformers.js", "Gemini Nano", "ONNX Runtime Web", "Tailwind CSS", "Vite", "Manifest V3"],
      year: "2026",
      links: {
        source: "https://github.com/Manan005/Digital-Wellbeing-Desktop---Web-Extension",
      },
      featured: true,
      image: "/project-images/digital-wellbeing-chat.jpg",
      screenshots: ["/project-images/digital-wellbeing-chat-full.jpg", "/project-images/digital-wellbeing-full.jpg"],
      categories: ["AI / ML", "Frontend"],
    },
    {
      title: "Zero-Cloud",
      blurb:
        "A privacy-first, 100% offline codebase onboarding and semantic search engine: index any local repository and ask natural-language questions about it without a single line of code leaving your machine.",
      story:
        "Built for the Supermemory Local Hackathon. A Node.js crawler walks the repository (honoring .gitignore and skipping build artifacts), splits files into overlapping chunks tagged with file path, language and line ranges, and indexes them into Supermemory Local running in Docker, which generates BGE-base (768-d) embeddings on-device.\n\nSearch queries the v4 memory layer with a raw v3 vector-search fallback, returning exact file paths, line ranges and relevance scores. Container-tag namespaces keep multiple repositories isolated, and re-indexing a scope automatically flushes its old index.",
      stack: ["React 19", "Vite", "Tailwind CSS v4", "Node.js", "Express.js", "Supermemory Local", "Docker"],
      year: "2026",
      links: {
        source: "https://github.com/Manan005/zero-cloud_sm_67",
      },
      featured: true,
      image: "/project-images/zero-cloud.jpg",
      screenshots: ["/project-images/zero-cloud-full.jpg"],
      categories: ["Fullstack", "Backend"],
    },
    {
      title: "Video Intelligence Pipeline",
      blurb:
        "A modular Python video-intelligence pipeline for transcription and interview-style video insights.",
      story:
        "Built around OpenAI Whisper for speech-to-text and served through FastAPI, with a modular pipeline design that turns raw interview videos into transcripts and structured insights.",
      stack: ["Python", "FastAPI", "OpenAI Whisper"],
      year: "2026",
      links: {
        source: "https://github.com/Manan005",
      },
      featured: true,
      status: "Hackathon Winner",
      categories: ["Backend"],
    },
    {
      title: "Smart Wardrobe Manager",
      blurb:
        "A cross-platform mobile app for wardrobe tracking, with outfit scheduling, a \"Smart Shuffle\" outfit randomizer and live local weather.",
      story:
        "Built a responsive \"Bento Grid\" dashboard with React Native Reanimated animations. Smart Shuffle randomizes tops, bottoms and shoes while keeping locked items. Outfits can be scheduled to dates, weather comes from the Open-Meteo API, and data is stored in Supabase with Supabase Auth and row-level security.",
      stack: ["React Native", "Expo", "TypeScript", "Supabase", "Reanimated", "Weather API"],
      year: "2026",
      links: {
        live: "https://drive.google.com/file/d/1F04bh4r-sIcCBg9qrceWJzXv1Vr7GpxK/view",
        liveLabel: "Download APK",
        source: "https://github.com/Manan005/closet_app_native",
      },
      featured: true,
      mobileImages: ["/project-images/smart-wardrobe-1.jpg", "/project-images/smart-wardrobe-2.jpg"],
      categories: ["Frontend", "Fullstack"],
    },
  ] as Project[],
  skills: [
    "TypeScript",
    "JavaScript",
    "React",
    "Next.js",
    "Node.js",
    "Express.js",
    "Tailwind CSS",
    "Shadcn UI",
    "PostgreSQL",
    "MongoDB",
    "Prisma",
    "Supabase",
    "Firebase",
    "REST APIs",
    "JWT",
    "Git",
    "GitHub",
    "Postman",
    "Vercel",
    "Figma",
    "C++",
    "Python",
    "C",
    "Java",
    "SQL",
    "HTML5",
    "CSS3",
    "React Native",
    "Expo",
    "NestJS",
    "FastAPI",
    "MySQL",
    "Appwrite",
    "LangChain",
    "LangGraph",
    "RAG",
    "NumPy",
    "Pandas",
    "Scikit-learn",
    "XGBoost",
    "Streamlit",
    "Docker",
    "Google Cloud",
    "AWS",
    "n8n",
    "Linux",
  ],
  writing: [] as Post[],
  github: {
    username: "Manan005",
    contributionsLastYear: "",
  },
  footerNote: "Built with ❤️ and hardwork"
} as const;

export type Site = typeof site;
