import { supabaseAdmin } from './supabaseAdmin.js';

export const DEFAULT_CERTIFICATES = [
  { id: 1, title: "Graphic Design Masterclass", org: "Udemy", img: "/graphic-design.webp", category: "Design", credential_url: "" },
  { id: 2, title: "Motion Design with Figma", org: "Udemy", img: "/motion-design.webp", category: "Motion", credential_url: "" },
  { id: 3, title: "After Effects Course", org: "EDUCBA", img: "/after-effects.webp", category: "Video", credential_url: "" },
  { id: 4, title: "DaVinci Resolve 16: Color Correction", org: "Blackmagicdesign", img: "/davinci-resolve.webp", category: "Video", credential_url: "" },
  { id: 5, title: "Adobe Premiere Pro CC Masterclass", org: "Udemy", img: "/premiere-pro.webp", category: "Video", credential_url: "" },
  { id: 6, title: "Web Development Masterclass", org: "Udemy", img: "/web-development.webp", category: "Development", credential_url: "" },
  { id: 7, title: "Google Adwords Crash Course 2021", org: "Udemy", img: "/google-adwords.webp", category: "Marketing", credential_url: "" },
  { id: 8, title: "Design Principles, Typography & Color Theory", org: "Udemy", img: "/design-principles.webp", category: "Design", credential_url: "" }
];

export const DEFAULT_GALLERY_IMAGES = [
  { id: 1, title: "Participating in college cricket tournament", alt: "Students posing together outdoors with cricket bats", img: "/cricket.webp", category: "Sports", type: "image", video_url: "" },
  { id: 2, title: "Successfully conducted Yathartha", alt: "Yathartha event team posing on stage with medals and posters", img: "/yathartha.webp", category: "Events", type: "image", video_url: "" },
  { id: 3, title: "Celebrating incredible results of Clamphook with the team", alt: "Group gathered around a dining table under Nepal-themed wall art", img: "/clamphook.webp", category: "Team", type: "image", video_url: "" },
  { id: 4, title: "Attending boring lectures", alt: "Student sitting at a classroom desk during a lecture", img: "/lecture.webp", category: "Campus", type: "image", video_url: "" },
  { id: 5, title: "Deep in focus and exploring concepts", alt: "Student wearing a headset in front of video-editing software", img: "/exploring.webp", category: "Work", type: "image", video_url: "" },
  { id: 6, title: "Nagdhunga Surung Marga", alt: "Dipesh standing by a roadside with hills in the background", img: "/nagdhunga surung marga.webp", category: "Field Visit", type: "image", video_url: "" }
];

export const DEFAULT_PROJECTS = [
  {
    id: 1,
    slug: "sportivo",
    title: "Sportivo - Live Sports Platform",
    category: "dev",
    category_label: "Development",
    label: "Featured Project",
    type: "Live Sports Streaming Platform",
    description: "A focused real-time sports platform that combines live scores, upcoming fixtures, match discovery, and sports news in one responsive experience for football, cricket, and basketball fans.",
    img: "/sportivo-preview.webp",
    tech: ["Next.js", "React", "Node.js", "Tailwind CSS", "REST APIs"],
    live_url: "https://sportivo.dipeshsapkota7.com.np/",
    github_url: "https://github.com/dszae/sportivo",
    video_url: "",
    featured: true,
    status: "published"
  },
  {
    id: 2,
    slug: "git-visualizer",
    title: "Git Visualizer",
    category: "dev",
    category_label: "Development",
    label: "Featured Project",
    type: "Interactive Educational Tool",
    description: "An interactive Git learning platform featuring a live commit graph, deterministic Git command simulator, guided lessons, safe undo tools, command reference, and a visual explanation of how Git moves code between repository stages.",
    img: "/git-preview.webp",
    tech: ["HTML5 Canvas", "JavaScript", "Git DAG", "CSS3"],
    live_url: "https://git-visualizer.dipeshsapkota7.com.np/",
    github_url: "https://github.com/dszae/git-visualizer",
    video_url: "",
    featured: true,
    status: "published"
  },
  {
    id: 3,
    slug: "ioe-admission-guide",
    title: "IOE Admission Hub",
    category: "dev",
    category_label: "Development",
    label: "Featured Project",
    type: "Web Application",
    description: "An admission toolkit for Institute of Engineering applicants featuring rank prediction, campus exploration, priority planning, CBT score calculation, and counseling guidance.",
    img: "/ioe-preview.webp",
    tech: ["React", "JavaScript", "Data Analytics", "Tailwind CSS"],
    live_url: "https://ioe-admission.dipeshsapkota7.com.np/",
    github_url: "https://github.com/dszae/ioe-admission-guide",
    video_url: "",
    featured: true,
    status: "published"
  },
  {
    id: 4,
    slug: "sports-reels",
    title: "Social Media Video Content",
    category: "media",
    category_label: "Creative Media",
    label: "Featured Work",
    type: "Instagram Video Collection",
    description: "A curated portfolio of polished short-form video content focused on public awareness, educational storytelling, and high-energy sports edits with Adobe After Effects motion graphics.",
    img: "/instagram-videos.png",
    tech: ["After Effects", "Instagram", "Motion Design", "Premiere Pro"],
    live_url: "https://instagram.com/dsz.ae",
    github_url: "",
    video_url: "https://instagram.com/dsz.ae",
    featured: true,
    status: "published"
  },
  {
    id: 8,
    slug: "alttabs",
    title: "AltTabs",
    type: "Windows Desktop Tool",
    description: "A floating tab switcher for Brave, Chrome and other Chromium browsers on Windows. Press Alt+Q to open a HUD listing every tab with its favicon and title, type to filter, and press Enter to jump straight to it. It runs as a native Win32 Windhawk mod rather than a browser extension.",
    tech: [
      "C++",
      "Win32 API",
      "Windhawk"
    ],
    live_url: "https://windhawk.net/mods/alttabs",
    github_url: "https://github.com/Dszae/AltTabs",
    category: "dev",
    category_label: "Development",
    label: "Open Source",
    img: "/projects/alttabs.webp",
    video_url: "",
    featured: false,
    status: "published"
  },
  {
    id: 9,
    slug: "after-effects-downgrader",
    title: "After Effects Downgrader",
    type: "Web Utility & CLI",
    description: "Lets older versions of After Effects open projects (.aep, .aet, .aepx) and presets (.ffx) saved in newer ones. It rewrites the big-endian RIFX container version, aligns the preset stream schema and syncs the XMP metadata. Runs fully in the browser, with a Python CLI for the command line.",
    tech: [
      "JavaScript",
      "Python",
      "Binary Parsing",
      "After Effects"
    ],
    live_url: "https://dszae.is-a.dev/After_effects_downgrade/",
    github_url: "https://github.com/Dszae/After_effects_downgrade",
    category: "dev",
    category_label: "Development",
    label: "Open Source",
    img: "/projects/after-effects-downgrader.webp",
    video_url: "",
    featured: false,
    status: "published"
  },
  {
    id: 10,
    slug: "shuddha-voice",
    title: "Shuddha Voice",
    type: "Browser Audio Tool",
    description: "Free voice cleanup that runs in the browser: spectral noise reduction, 50/60 Hz hum removal with harmonics, a split-band de-esser, a leveler, and loudness set to -14, -16 or -23 LUFS per ITU-R BS.1770-4. Audio never leaves the device, since the page's CSP blocks every network request.",
    tech: [
      "JavaScript",
      "Web Audio",
      "DSP",
      "Web Workers"
    ],
    live_url: "https://dszae.is-a.dev/Shuddha-Voice/",
    github_url: "https://github.com/Dszae/Shuddha-Voice",
    category: "dev",
    category_label: "Development",
    label: "Open Source",
    img: "/projects/shuddha-voice.webp",
    video_url: "",
    featured: false,
    status: "published"
  },
  {
    id: 11,
    slug: "shieldfix",
    title: "ShieldFix",
    type: "Browser Extension",
    description: "A Manifest V3 extension for Brave and Chrome that finds \"ad blocker detected\" walls and removes them with one reversible click, with Shields and ad blocking left on. It scores warning text, overlay geometry, scroll locks and blur, and leaves cookie banners, sign-in forms and paywalls alone. Everything runs locally.",
    tech: [
      "TypeScript",
      "Manifest V3",
      "Chrome Extensions API"
    ],
    live_url: "https://github.com/Dszae/ShieldFix/releases/latest",
    github_url: "https://github.com/Dszae/ShieldFix",
    category: "dev",
    category_label: "Development",
    label: "Open Source",
    img: "/projects/shieldfix.webp",
    video_url: "",
    featured: false,
    status: "published"
  },
  {
    id: 12,
    slug: "after-effects-mcp",
    title: "After Effects MCP",
    type: "AI Tooling",
    description: "An MCP server and in-app panel that lets Claude, ChatGPT (Codex) or Antigravity work inside Adobe After Effects: compositions, layers, keyframes, expressions, effects and renders. Each tool call is one undo step, and the agent can export a frame to check its own output.",
    tech: [
      "TypeScript",
      "MCP",
      "ExtendScript",
      "After Effects"
    ],
    live_url: "",
    github_url: "https://github.com/Dszae/after-effects-mcp",
    category: "dev",
    category_label: "Development",
    label: "Open Source",
    img: "/projects/after-effects-mcp.webp",
    video_url: "",
    featured: false,
    status: "published"
  },
  {
    id: 13,
    slug: "wavecursor",
    title: "WaveCursor",
    type: "Web & Windows Cursor Effect",
    description: "A custom cursor with a sine-wave trail, a spring-damped ring, click ripples, a live coordinate readout and pixel rulers. It ships as one dependency-free script on npm and as a Windows tray app that draws the same effects over every program, and both respect reduced-motion settings.",
    tech: [
      "JavaScript",
      "C#",
      "Canvas",
      "npm"
    ],
    live_url: "https://dszae.is-a.dev/wavecursor/",
    github_url: "https://github.com/Dszae/wavecursor",
    category: "dev",
    category_label: "Development",
    label: "Open Source",
    img: "/projects/wavecursor.webp",
    video_url: "",
    featured: false,
    status: "published"
  },
  {
    id: 14,
    slug: "beatmarker",
    title: "BeatMarker",
    type: "After Effects Panel",
    description: "A dockable After Effects CEP panel that analyzes a music track and places beat markers on the audio layer or composition timeline, giving editors a rhythm grid before they cut transitions and motion graphics to the music.",
    tech: [
      "JavaScript",
      "Adobe CEP",
      "ExtendScript",
      "Audio Analysis"
    ],
    live_url: "",
    github_url: "https://github.com/Dszae/beatMarker",
    category: "dev",
    category_label: "Development",
    label: "Open Source",
    img: "/projects/beatmarker.webp",
    video_url: "",
    featured: false,
    status: "published"
  },
  {
    id: 15,
    slug: "taskbar-fixer",
    title: "Taskbar Fixer",
    type: "Windows Shell Mod",
    description: "A Windhawk mod for Windows 11 that hooks into explorer.exe to keep the taskbar hidden while chosen apps such as DaVinci Resolve or Photoshop are running, so moving the mouse to the bottom edge of a timeline no longer pops it up.",
    tech: [
      "C++",
      "Windhawk",
      "Win32 Hooks"
    ],
    live_url: "",
    github_url: "https://github.com/Dszae/taskbar-fixer",
    category: "dev",
    category_label: "Development",
    label: "Open Source",
    img: "/projects/taskbar-fixer.webp",
    video_url: "",
    featured: false,
    status: "published"
  },
  {
    id: 16,
    slug: "seo-crawler",
    title: "Personal Website SEO Crawler",
    type: "Streamlit App",
    description: "A local Streamlit app that crawls a site you own through its links and sitemaps, respects robots.txt and keeps HTTP evidence for every finding. It checks JSON-LD, internal links, images and sitemap lastmod dates, stores scan history in SQLite and compares scans over time.",
    tech: [
      "Python",
      "Streamlit",
      "SQLite",
      "Playwright"
    ],
    live_url: "",
    github_url: "https://github.com/Dszae/Personal-Website-SEO-Crawler",
    category: "dev",
    category_label: "Development",
    label: "Open Source",
    img: "/projects/seo-crawler.webp",
    video_url: "",
    featured: false,
    status: "published"
  },
  {
    id: 17,
    slug: "prashna",
    title: "Prashna",
    type: "Study Tool",
    description: "Past exam questions from Tribhuvan University's Institute of Engineering, covering over two decades of regular and back papers. It has 170 subjects across BCT, BCE, BEL, BEI and BME, sorted by semester, subject and chapter, with the marks shown at the end of every question.",
    tech: [
      "JavaScript",
      "Cloudflare Workers",
      "KaTeX"
    ],
    live_url: "https://pyqs.dipeshsapkota7.com.np/",
    github_url: "",
    category: "dev",
    category_label: "Development",
    label: "Free Tool",
    img: "/projects/prashna.webp",
    video_url: "",
    featured: false,
    status: "published"
  }
];

export const DEFAULT_SKILLS = [
  { id: 1, name: "C", category: "Development", proficiency: 92, icon: "Code", description: "Memory & Systems", order_index: 1 },
  { id: 2, name: "C++", category: "Development", proficiency: 90, icon: "Code", description: "Performance & OOP", order_index: 2 },
  { id: 3, name: "Python", category: "Development", proficiency: 88, icon: "Code", description: "Data & Scripting", order_index: 3 },
  { id: 4, name: "React", category: "Development", proficiency: 95, icon: "Code", description: "Interactive UI", order_index: 4 },
  { id: 5, name: "Next.js", category: "Development", proficiency: 94, icon: "Code", description: "SSR & Architecture", order_index: 5 },
  { id: 6, name: "PHP", category: "Development", proficiency: 80, icon: "Code", description: "Web Systems", order_index: 6 },
  { id: 7, name: "Adobe Premiere Pro", category: "Creative Media", proficiency: 95, icon: "Video", description: "Long-form & rhythm", order_index: 7 },
  { id: 8, name: "Adobe After Effects", category: "Creative Media", proficiency: 96, icon: "Video", description: "Motion design & VFX", order_index: 8 },
  { id: 9, name: "DaVinci Resolve", category: "Creative Media", proficiency: 90, icon: "Video", description: "Color science & grading", order_index: 9 },
  { id: 10, name: "Photoshop & Illustrator", category: "Creative Media", proficiency: 88, icon: "Video", description: "Visual identity & thumbnails", order_index: 10 },
  { id: 13, name: "Machine Learning", category: "AI & Data", proficiency: 82, icon: "Cpu", description: "Supervised learning & algorithms", order_index: 13 },
  { id: 14, name: "Git & Version Control", category: "Engineering", proficiency: 92, icon: "Code", description: "DAGs & workflows", order_index: 14 }
];

export const DEFAULT_EXPERIENCES = [
  {
    id: 1,
    type: "experience",
    title: "Video Editor & Graphics Designer",
    organization: "Clamphook Academy",
    location: "Kathmandu, Nepal",
    start_date: "2025",
    end_date: "Present",
    is_current: true,
    logo: "/clamphook_.webp",
    description: "Producing and editing promotional videos and designing graphic materials for NEB +2, IOE and other engineering entrance preparation courses."
  },
  {
    id: 2,
    type: "experience",
    title: "Video Editor",
    organization: "College Programs",
    location: "IOE Thapathali Campus",
    start_date: "2026",
    end_date: "Present",
    is_current: true,
    logo: "/campus.webp",
    description: "Managing post-production and digital layout execution for university events and academic programs."
  },
  {
    id: 3,
    type: "experience",
    title: "Freelance Creative Editor",
    organization: "Independent Practice",
    location: "Remote",
    start_date: "2023",
    end_date: "Present",
    is_current: true,
    logo: "/freelance.webp",
    description: "Delivering custom digital content, motion graphics layouts, and promotional assets for various clients."
  },
  {
    id: 4,
    type: "education",
    title: "Bachelor in Computer Engineering",
    organization: "Institute of Engineering (IOE), Thapathali Campus",
    location: "Kathmandu, Nepal",
    start_date: "2025",
    end_date: "Present",
    is_current: true,
    logo: "/thapathali.webp",
    description: "Currently pursuing Bachelor's in Computer Engineering."
  },
  {
    id: 5,
    type: "education",
    title: "Higher Secondary Education (+2)",
    organization: "Shree Janak Model Secondary School",
    location: "Nepal",
    start_date: "2024",
    end_date: "2025",
    is_current: false,
    logo: "/janak.webp",
    description: "GPA: 3.88 / 4.00"
  },
  {
    id: 6,
    type: "education",
    title: "Secondary Education Examination (SEE)",
    organization: "Shree Mahendra Adarsha Secondary School",
    location: "Nepal",
    start_date: "2023",
    end_date: "2023",
    is_current: false,
    logo: "/mahendra.webp",
    description: "GPA: 3.88 / 4.00"
  }
];

export const ARTICLE_HIGHLIGHTS = {
  "ioe-admission-hub-building-a-rank-predictor-and-campus-explorer-for-nepal-1n1f": [
    "Historical admission cutoff trend regression across Pulchowk, Thapathali, WRC, and ERC campuses.",
    "Interactive counseling priority planner for Institute of Engineering applicants in Nepal.",
    "CBT entrance score calculation based on the official Tribhuvan University IOE syllabus."
  ],
  "ioe-admission-hub-rank-predictor": [
    "Historical admission cutoff trend regression across Pulchowk, Thapathali, WRC, and ERC campuses.",
    "Interactive counseling priority planner for Institute of Engineering applicants in Nepal.",
    "CBT entrance score calculation based on the official Tribhuvan University IOE syllabus."
  ],
  "ioe-admission-hub": [
    "Historical admission cutoff trend regression across Pulchowk, Thapathali, WRC, and ERC campuses.",
    "Interactive counseling priority planner for Institute of Engineering applicants in Nepal.",
    "CBT entrance score calculation based on the official Tribhuvan University IOE syllabus."
  ],
  "building-an-interactive-git-visualizer-to-master-version-control-4noa": [
    "Interactive Directed Acyclic Graph (DAG) commit tree rendering via HTML5 Canvas at 60 FPS.",
    "Deterministic simulator modeling core Git commands including commit, branch, checkout, merge, and reset.",
    "Visual state machine showing pointer shifts between Working Directory, Staging area, and HEAD."
  ],
  "interactive-git-visualizer": [
    "Interactive Directed Acyclic Graph (DAG) commit tree rendering via HTML5 Canvas at 60 FPS.",
    "Deterministic simulator modeling core Git commands including commit, branch, checkout, merge, and reset.",
    "Visual state machine showing pointer shifts between Working Directory, Staging area, and HEAD."
  ],
  "git-visualizer": [
    "Interactive Directed Acyclic Graph (DAG) commit tree rendering via HTML5 Canvas at 60 FPS.",
    "Deterministic simulator modeling core Git commands including commit, branch, checkout, merge, and reset.",
    "Visual state machine showing pointer shifts between Working Directory, Staging area, and HEAD."
  ],
  "building-sportivo-how-i-engineered-a-live-sports-streaming-web-app-4kh6": [
    "Multi-server stream failover with automated fallback handling to prevent playback interruptions.",
    "Headless parsing pipeline synchronizing live fixtures and match schedules in real time.",
    "Low-latency sports data polling with client-side state caching and responsive playback controls."
  ],
  "building-sportivo-live-sports-app": [
    "Multi-server stream failover with automated fallback handling to prevent playback interruptions.",
    "Headless parsing pipeline synchronizing live fixtures and match schedules in real time.",
    "Low-latency sports data polling with client-side state caching and responsive playback controls."
  ],
  "sportivo": [
    "Multi-server stream failover with automated fallback handling to prevent playback interruptions.",
    "Headless parsing pipeline synchronizing live fixtures and match schedules in real time.",
    "Low-latency sports data polling with client-side state caching and responsive playback controls."
  ]
};

export const DEFAULT_ARTICLES = [
  {
    "id": 1,
    "title": "IOE Admission Hub: Building a Rank Predictor and Campus Explorer for Nepal",
    "slug": "ioe-admission-hub-building-a-rank-predictor-and-campus-explorer-for-nepal-1n1f",
    "aliases": [
      "ioe-admission-hub-rank-predictor",
      "ioe-admission-hub"
    ],
    "excerpt": "How historical cutoff data, rank prediction, campus exploration, and counseling guidance became an approachable admissions toolkit for Nepalese engineering applicants.",
    "cover_image": "/ioe-preview.webp",
    "category": "Education & Data Analytics",
    "tags": [
      "#education",
      "#showdev",
      "#software",
      "#webdev"
    ],
    "highlights": [
      "Historical admission cutoff trend regression across Pulchowk, Thapathali, WRC, and ERC campuses.",
      "Interactive counseling priority planner for Institute of Engineering applicants in Nepal.",
      "CBT entrance score calculation based on the official Tribhuvan University IOE syllabus."
    ],
    "read_time": "4 min read",
    "live_url": "https://dev.to/dszae/ioe-admission-hub-building-a-rank-predictor-and-campus-explorer-for-nepal-1n1f",
    "status": "published",
    "published_at": "2026-10-12"
  },
  {
    "id": 3,
    "title": "Building Git Visualizer: Making Git Easier to Understand Through Interactive Visuals",
    "slug": "building-an-interactive-git-visualizer-to-master-version-control-4noa",
    "aliases": [
      "interactive-git-visualizer",
      "git-visualizer"
    ],
    "excerpt": "Discover Git Visualizer by Dipesh Sapkota, an interactive Git visualization tool built with React to explore commits, branches, HEAD, and version control concepts.",
    "cover_image": "/git-preview.webp",
    "category": "Data Structures & DAG",
    "tags": [
      "#git",
      "#react",
      "#webdev",
      "#javascript"
    ],
    "highlights": [
      "Interactive Directed Acyclic Graph (DAG) commit tree rendering via HTML5 Canvas at 60 FPS.",
      "Deterministic simulator modeling core Git commands including commit, branch, checkout, merge, and reset.",
      "Visual state machine showing pointer shifts between Working Directory, Staging area, and HEAD."
    ],
    "read_time": "5 min read",
    "live_url": "https://dev.to/dszae/building-an-interactive-git-visualizer-to-master-version-control-4noa",
    "status": "published",
    "published_at": "2026-10-01"
  },
  {
    "id": 4,
    "title": "Building Sportivo: A Live Sports Web App with React",
    "slug": "building-sportivo-how-i-engineered-a-live-sports-streaming-web-app-4kh6",
    "aliases": [
      "building-sportivo-live-sports-app",
      "sportivo"
    ],
    "excerpt": "Discover how I built Sportivo, a React-based sports web app featuring match discovery, fixture browsing, search, and multi-server playback options.",
    "cover_image": "/sportivo-preview.webp",
    "category": "Technical Architecture",
    "tags": [
      "#react",
      "#javascript",
      "#webdev",
      "#opensource"
    ],
    "highlights": [
      "Multi-server stream failover with automated fallback handling to prevent playback interruptions.",
      "Headless parsing pipeline synchronizing live fixtures and match schedules in real time.",
      "Low-latency sports data polling with client-side state caching and responsive playback controls."
    ],
    "read_time": "6 min read",
    "live_url": "https://dev.to/dszae/building-sportivo-how-i-engineered-a-live-sports-streaming-web-app-4kh6",
    "status": "published",
    "published_at": "2026-10-01"
  },
  {
    "id": 5,
    "title": "Understanding APIs by Building a Real Web Application: Lessons from Sportivo",
    "slug": "understanding-apis-by-building-a-real-web-application-lessons-from-sportivo-2a7g",
    "aliases": [
      "understanding-apis-sportivo",
      "lessons-from-sportivo"
    ],
    "excerpt": "A deep dive into how APIs power modern web applications, focusing on live data integration, error handling, rate limiting, and lessons learned while engineering Sportivo.",
    "cover_image": "/sportivo-preview.webp",
    "category": "Web APIs & Architecture",
    "tags": [
      "#api",
      "#webdev",
      "#javascript",
      "#architecture"
    ],
    "highlights": [
      "Real-world API integration patterns for live sports scores, schedules, and stream endpoints.",
      "Defensive architecture: graceful degradation, rate limiting, and circuit breaker patterns.",
      "Bridging frontend state management with asynchronous third-party data polling."
    ],
    "read_time": "5 min read",
    "live_url": "https://dev.to/dszae/understanding-apis-by-building-a-real-web-application-lessons-from-sportivo-2a7g",
    "status": "published",
    "published_at": "2026-10-28"
  },
  {
    "id": 6,
    "title": "Building BeatMarker: Automating After Effects Beat Detection with JavaScript",
    "slug": "building-beatmarker-automating-after-effects-beat-detection-with-javascript-344h",
    "aliases": [
      "building-beatmarker",
      "beatmarker-after-effects"
    ],
    "excerpt": "How I developed BeatMarker, an Adobe After Effects CEP extension that analyzes audio rhythm and automatically generates timeline beat markers using JavaScript.",
    "cover_image": "/after-effects.webp",
    "category": "Creative Automation & Audio",
    "tags": [
      "#aftereffects",
      "#javascript",
      "#audio",
      "#motiondesign"
    ],
    "highlights": [
      "CEP extension panel architecture integrating Adobe ExtendScript with modern JavaScript UI.",
      "Peak detection and rhythm frequency analysis algorithms translating audio transients to timeline markers.",
      "Automating tedious manual synchronization for high-energy video editing and motion graphics."
    ],
    "read_time": "6 min read",
    "live_url": "https://dev.to/dszae/building-beatmarker-automating-after-effects-beat-detection-with-javascript-344h",
    "status": "published",
    "published_at": "2026-10-28"
  }
];

export const DEFAULT_SERVICES = [];
export const DEFAULT_TESTIMONIALS = [];

export const DEFAULT_SITE_SETTINGS = {
  profile: {
    name: "Dipesh Sapkota",
    tagline: "Computer Engineering Student · AI/ML Enthusiast · Motion Designer",
    headline: "Bridging Logic and Visual Execution",
    bio: "Dedicated Computer Engineering student at IOE Thapathali Campus in Kathmandu, Nepal. As an AI and ML enthusiast, I explore intelligent systems and analyze algorithms. Combined with 4+ years of professional experience as a freelance Video Editor and Motion Graphics Designer, I bridge analytical engineering with visual execution.",
    location: "Kathmandu, Nepal",
    email: "contact@dipeshsapkota7.com.np",
    availability_status: "Available for freelance projects & engineering roles",
    availability_badge: "Open to opportunities",
    avatar_url: "/dipesh-sapkota-portrait.jpg",
    resume_url: "/dipesh-sapkota-cv.pdf",
    years_experience: "4+",
    global_clients: "50+",
    design_focus: "Creative"
  },
  seo: {
    title: "Dipesh Sapkota | Computer Engineering Student & AI/ML Enthusiast",
    description: "Dipesh Sapkota, Computer Engineering student at IOE Thapathali Campus, Kathmandu. AI/ML projects, IOE Admission Hub, and 4+ years of motion design work.",
    canonical_url: "https://www.dipeshsapkota7.com.np",
    og_image: "/dipesh-sapkota-portrait-16x9.jpg",
    keywords: "Dipesh Sapkota, Computer Engineer, AI/ML Enthusiast, Motion Designer, Kathmandu Nepal, Sportivo, Git Visualizer",
    twitter_handle: "@dszae"
  },
  announcement: {
    is_active: false,
    message: "",
    link: "",
    link_text: "",
    speed: "normal",
    badge: ""
  },
  popup: {
    is_active: false,
    image_url: "",
    title: "Welcome to Dipesh Sapkota's Portfolio",
    description: "Explore my latest computer engineering projects, AI/ML work, and creative motion graphics designs.",
    link_url: "/projects",
    link_text: "Explore Projects",
    show_once_per_session: true
  },
  social: {
    github: "https://github.com/dszae",
    linkedin: "https://linkedin.com/in/dipeshsapkota7",
    instagram: "https://instagram.com/dsz.ae",
    twitter: "https://x.com/dszae",
    wikidata: "https://www.wikidata.org/wiki/Q141595522",
    orcid: "https://orcid.org/0009-0001-7595-5114",
    hashnode: "https://hashnode.com/@dipeshsapkota7",
    huggingface: "https://huggingface.co/dszae",
    aboutme: "https://about.me/dipeshsapkota",
    youtube: "https://youtube.com/@dszae"
  },
  navigation: {
    sections_visible: {
      hero: true,
      projects: true,
      skills: true,
      certificates: true,
      gallery: true,
      articles: true,
      contact: true
    }
  }
};

export const DEFAULT_MESSAGES = [];

export const DEFAULT_SUBSCRIBERS = [
  { id: 1, email: "developer.dev@gmail.com", status: "active", subscribed_at: "2026-03-01T10:00:00Z" },
  { id: 2, email: "design.creator@outlook.com", status: "active", subscribed_at: "2026-03-10T14:30:00Z" }
];

export const DEFAULT_ACTIVITY_LOGS = [
  { id: 1, action: "Admin Login", entity: "Auth", details: "Admin session authenticated from local interface", created_at: new Date().toISOString() },
  { id: 2, action: "System Health Check", entity: "Diagnostics", details: "Core Web Vitals and Schema validation passed (100% SEO Ready)", created_at: new Date(Date.now() - 1800000).toISOString() },
  { id: 3, action: "Database Sync", entity: "Supabase", details: "Initial schema verified on Supabase project tihkvcybdvvovmnvkdrx", created_at: new Date(Date.now() - 7200000).toISOString() }
];

export async function getCertificates() {
  try {
    const { data, error } = await supabaseAdmin.from('certificates').select('*').order('id', { ascending: false });
    if (error || !data || data.length === 0) return DEFAULT_CERTIFICATES;
    return data;
  } catch {
    return DEFAULT_CERTIFICATES;
  }
}

export async function getGalleryImages() {
  try {
    const { data, error } = await supabaseAdmin.from('gallery_images').select('*').order('id', { ascending: true });
    if (error || !data || data.length === 0) return DEFAULT_GALLERY_IMAGES;
    return data;
  } catch {
    return DEFAULT_GALLERY_IMAGES;
  }
}

/* Hardware projects and articles taken off the site; filtered here so old database rows stay hidden too. */
const REMOVED_SLUGS = new Set(['555-flasher', 'motor-modeling', 'analyzer-diag', 'building-an-iot-emergency-response-system-with-esp32-2kgo', 'esp32-iot-emergency-response']);

export async function getProjects() {
  try {
    const { data, error } = await supabaseAdmin.from('projects').select('*').order('id', { ascending: true });
    if (error || !data || data.length === 0) return DEFAULT_PROJECTS;
    // Rows saved without an image fall back to the preview shipped in /public/projects.
    return data
      .filter(p => !REMOVED_SLUGS.has(p.slug))
      .map(p => p.img ? p : { ...p, img: DEFAULT_PROJECTS.find(d => d.slug === p.slug)?.img || '' });
  } catch {
    return DEFAULT_PROJECTS;
  }
}

export async function getSkills() {
  try {
    const { data, error } = await supabaseAdmin.from('skills').select('*').order('order_index', { ascending: true });
    if (error || !data || data.length === 0) return DEFAULT_SKILLS;
    return data;
  } catch {
    return DEFAULT_SKILLS;
  }
}

export async function getExperiences() {
  try {
    let customLogos = {};
    try {
      const { data: logoSetting } = await supabaseAdmin.from('site_settings').select('value').eq('id', 'experience_logos').single();
      if (logoSetting?.value && typeof logoSetting.value === 'object') {
        customLogos = logoSetting.value;
      }
    } catch {}

    const { data, error } = await supabaseAdmin.from('experiences').select('*').order('id', { ascending: true });
    
    if (error || !data || data.length === 0) {
      return DEFAULT_EXPERIENCES.map(item => ({
        ...item,
        logo: customLogos[item.id] || item.logo || ''
      }));
    }

    return data.map(item => {
      
      if (customLogos[item.id]) {
        return { ...item, logo: customLogos[item.id] };
      }
      
      if (item.logo) return item;
      
      const def = DEFAULT_EXPERIENCES.find(d => 
        Number(d.id) === Number(item.id) || 
        (d.organization && item.organization && d.organization.trim().toLowerCase() === item.organization.trim().toLowerCase())
      );
      if (def?.logo) {
        return { ...item, logo: def.logo };
      }
      return item;
    });
  } catch {
    return DEFAULT_EXPERIENCES;
  }
}

export const DEV_ARTICLE_URLS = {
  "ioe-admission-hub-building-a-rank-predictor-and-campus-explorer-for-nepal-1n1f": "https://dev.to/dszae/ioe-admission-hub-building-a-rank-predictor-and-campus-explorer-for-nepal-1n1f",
  "ioe-admission-hub-rank-predictor": "https://dev.to/dszae/ioe-admission-hub-building-a-rank-predictor-and-campus-explorer-for-nepal-1n1f",
  "ioe-admission-hub": "https://dev.to/dszae/ioe-admission-hub-building-a-rank-predictor-and-campus-explorer-for-nepal-1n1f",

  "building-an-interactive-git-visualizer-to-master-version-control-4noa": "https://dev.to/dszae/building-an-interactive-git-visualizer-to-master-version-control-4noa",
  "interactive-git-visualizer": "https://dev.to/dszae/building-an-interactive-git-visualizer-to-master-version-control-4noa",
  "git-visualizer": "https://dev.to/dszae/building-an-interactive-git-visualizer-to-master-version-control-4noa",

  "building-sportivo-how-i-engineered-a-live-sports-streaming-web-app-4kh6": "https://dev.to/dszae/building-sportivo-how-i-engineered-a-live-sports-streaming-web-app-4kh6",
  "building-sportivo-live-sports-app": "https://dev.to/dszae/building-sportivo-how-i-engineered-a-live-sports-streaming-web-app-4kh6",
  "sportivo": "https://dev.to/dszae/building-sportivo-how-i-engineered-a-live-sports-streaming-web-app-4kh6",

  "understanding-apis-by-building-a-real-web-application-lessons-from-sportivo-2a7g": "https://dev.to/dszae/understanding-apis-by-building-a-real-web-application-lessons-from-sportivo-2a7g",
  "understanding-apis-sportivo": "https://dev.to/dszae/understanding-apis-by-building-a-real-web-application-lessons-from-sportivo-2a7g",
  "lessons-from-sportivo": "https://dev.to/dszae/understanding-apis-by-building-a-real-web-application-lessons-from-sportivo-2a7g",

  "building-beatmarker-automating-after-effects-beat-detection-with-javascript-344h": "https://dev.to/dszae/building-beatmarker-automating-after-effects-beat-detection-with-javascript-344h",
  "building-beatmarker": "https://dev.to/dszae/building-beatmarker-automating-after-effects-beat-detection-with-javascript-344h",
  "beatmarker-after-effects": "https://dev.to/dszae/building-beatmarker-automating-after-effects-beat-detection-with-javascript-344h"
};

/* Cover images set in code. These take precedence over the stored value, which the admin panel cannot edit. */
const ARTICLE_COVER_OVERRIDES = {
};

export async function getArticles() {
  try {
    const { data, error } = await supabaseAdmin.from('articles').select('*').order('id', { ascending: true });
    const rows = (!error && data) ? data : [];
    // Articles defined only in code must survive revalidation, or their pages turn into 404s after each deploy.
    // The slug replaces the id so admin edits can't hit an unrelated database row.
    const codeOnly = DEFAULT_ARTICLES
      .filter(d => !rows.some(r => r.slug === d.slug || d.aliases?.includes(r.slug) || r.title?.toLowerCase() === d.title.toLowerCase()))
      .map(d => ({ ...d, id: d.slug }));
    const source = rows.length > 0 ? [...rows, ...codeOnly] : DEFAULT_ARTICLES;

    return source
      .map(item => {
        const slug = item.slug || '';
        if (REMOVED_SLUGS.has(slug) || /esp32/i.test(item.title || '')) return null;
        const matchedDefault = DEFAULT_ARTICLES.find(d => 
          d.slug === slug || 
          (Array.isArray(d.aliases) && d.aliases.includes(slug)) ||
          d.title?.toLowerCase() === item.title?.toLowerCase()
        );
        const live_url = item.live_url || DEV_ARTICLE_URLS[slug] || matchedDefault?.live_url;
        if (!live_url) return null;

        return {
          ...matchedDefault,
          ...item,
          live_url: live_url,
          cover_image: ARTICLE_COVER_OVERRIDES[slug] || item.cover_image || matchedDefault?.cover_image,
          highlights: item.highlights || ARTICLE_HIGHLIGHTS[slug] || matchedDefault?.highlights || [],
          tags: item.tags || matchedDefault?.tags || [],
        };
      })
      .filter(Boolean);
  } catch {
    return DEFAULT_ARTICLES;
  }
}

export async function getProjectBySlug(slug) {
  if (!slug) return null;
  const projects = await getProjects();
  const normalizedSlug = String(slug).toLowerCase().trim();
  return projects.find(p => 
    (p.slug && p.slug.toLowerCase() === normalizedSlug) || 
    String(p.id) === normalizedSlug
  ) || null;
}

export async function getArticleBySlug(slug) {
  if (!slug) return null;
  const articles = await getArticles();
  const normalizedSlug = String(slug).toLowerCase().trim();
  return articles.find(a => 
    (a.slug && a.slug.toLowerCase() === normalizedSlug) || 
    (Array.isArray(a.aliases) && a.aliases.some(alias => alias.toLowerCase() === normalizedSlug)) ||
    String(a.id) === normalizedSlug
  ) || null;
}

export async function getServices() {
  try {
    const { data, error } = await supabaseAdmin.from('services').select('*').order('id', { ascending: true });
    if (error || !data || data.length === 0) return DEFAULT_SERVICES;
    return data;
  } catch {
    return DEFAULT_SERVICES;
  }
}

export async function getTestimonials() {
  try {
    const { data, error } = await supabaseAdmin.from('testimonials').select('*').order('id', { ascending: true });
    if (error || !data || data.length === 0) return DEFAULT_TESTIMONIALS;
    return data;
  } catch {
    return DEFAULT_TESTIMONIALS;
  }
}

let cachedSiteSettings = null;
let cachedSiteSettingsTime = 0;
const SETTINGS_CACHE_TTL = 30 * 1000; 

export async function getSiteSettings() {
  const now = Date.now();
  if (cachedSiteSettings && (now - cachedSiteSettingsTime < SETTINGS_CACHE_TTL)) {
    return cachedSiteSettings;
  }
  try {
    const { data, error } = await supabaseAdmin.from('site_settings').select('*');
    if (error || !data || data.length === 0) {
      cachedSiteSettings = DEFAULT_SITE_SETTINGS;
      cachedSiteSettingsTime = now;
      return DEFAULT_SITE_SETTINGS;
    }
    const settings = { ...DEFAULT_SITE_SETTINGS };
    data.forEach(item => {
      if (item.id && item.value) {
        settings[item.id] = { ...settings[item.id], ...item.value };
      }
    });
    cachedSiteSettings = settings;
    cachedSiteSettingsTime = now;
    return settings;
  } catch {
    return cachedSiteSettings || DEFAULT_SITE_SETTINGS;
  }
}

export function invalidateSiteSettingsCache() {
  cachedSiteSettings = null;
  cachedSiteSettingsTime = 0;
}

export async function getContactMessages() {
  try {
    const { data, error } = await supabaseAdmin.from('contact_messages').select('*').order('id', { ascending: false });
    if (error || !data) return [];
    return data;
  } catch {
    return [];
  }
}

export async function getSubscribers() {
  try {
    const { data, error } = await supabaseAdmin.from('newsletter_subscribers').select('*').order('id', { ascending: false });
    if (error || !data || data.length === 0) return DEFAULT_SUBSCRIBERS;
    return data;
  } catch {
    return DEFAULT_SUBSCRIBERS;
  }
}

export async function getActivityLogs() {
  try {
    const { data, error } = await supabaseAdmin
      .from('activity_logs')
      .select('*')
      .not('entity', 'in', '("visitor_event","rate_limit")')
      .order('id', { ascending: false })
      .limit(50);
    if (error || !data || data.length === 0) return [];
    return data;
  } catch {
    return [];
  }
}

export async function getVisitorAnalytics(period = '30d') {
  const daysCount = period === '7d' ? 7 : period === '90d' ? 90 : period === 'all' ? 90 : 30;
  const now = new Date();

  const timeseriesMap = new Map();
  for (let i = daysCount - 1; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    const dateKey = d.toISOString().slice(0, 10);
    const dayLabel = d.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric'
    });
    timeseriesMap.set(dateKey, {
      date: dateKey,
      label: dayLabel,
      visits: 0,
      pageViews: 0,
      uniqueVisitors: 0,
      visitorSet: new Set(),
      sessionSet: new Set()
    });
  }

  let events = [];
  try {
    const startDate = new Date(now);
    startDate.setDate(startDate.getDate() - daysCount);
    startDate.setHours(0, 0, 0, 0);

    let query = supabaseAdmin
      .from('activity_logs')
      .select('id, action, entity, details, created_at')
      .eq('entity', 'visitor_event');

    if (period !== 'all') {
      query = query.gte('created_at', startDate.toISOString());
    }

    const { data, error } = await query.order('created_at', { ascending: true });
    if (!error && data && Array.isArray(data)) {
      events = data;
    }
  } catch (err) {
    console.error('Failed to query visitor analytics:', err);
  }

  if (events.length === 0) {
    const emptyTimeseries = Array.from(timeseriesMap.values()).map(({ visitorSet, sessionSet, ...item }) => item);
    return {
      period,
      metrics: {
        totalVisits: 0,
        uniqueVisitors: 0,
        pageViews: 0,
        avgDuration: '0s',
        bounceRate: '0.0%',
        leadConversion: '0.0%',
        trends: {
          visits: '0.0%',
          unique: '0.0%',
          views: '0.0%',
          duration: '0.0%',
          bounce: '0.0%',
          leads: '0.0%'
        }
      },
      timeseries: emptyTimeseries,
      topPages: [],
      referrers: [],
      devices: [],
      browsers: [],
      countries: [],
      engagement: {
        projectDemoLaunches: 0,
        githubCodeClicks: 0,
        resumeDownloads: 0,
        aiAssistantQueries: 0
      }
    };
  }

  const globalUniqueVisitors = new Set();
  const globalSessions = new Set();
  let totalPageViews = 0;

  const pageCounts = new Map();
  const pageVisitors = new Map();
  const referrerCounts = new Map();
  const deviceCounts = new Map();
  const browserCounts = new Map();
  const countryCounts = new Map();

  const engagement = {
    projectDemoLaunches: 0,
    githubCodeClicks: 0,
    resumeDownloads: 0,
    aiAssistantQueries: 0
  };

  const midPoint = new Date(now);
  midPoint.setDate(midPoint.getDate() - Math.floor(daysCount / 2));
  let currentHalfVisits = 0;
  let priorHalfVisits = 0;
  let currentHalfViews = 0;
  let priorHalfViews = 0;

  for (const ev of events) {
    let details = {};
    if (typeof ev.details === 'string') {
      try {
        details = JSON.parse(ev.details);
      } catch {
        details = {};
      }
    } else if (ev.details && typeof ev.details === 'object') {
      details = ev.details;
    }

    const action = ev.action || 'page_view';
    const createdAt = new Date(ev.created_at);
    const dateKey = (ev.created_at || '').slice(0, 10);
    const visitorId = details.visitorId || `v_${ev.id}`;
    const sessionKey = `${visitorId}_${dateKey}`;
    const path = details.path || '/';
    const referrer = details.referrer || 'Direct';
    const device = details.device || details.device_type || 'Desktop';
    const browser = details.browser || 'Other';
    const country = details.country || 'Nepal';

    if (action === 'demo_click') {
      engagement.projectDemoLaunches++;
      continue;
    }
    if (action === 'github_click') {
      engagement.githubCodeClicks++;
      continue;
    }
    if (action === 'resume_download') {
      engagement.resumeDownloads++;
      continue;
    }
    if (action === 'ai_query') {
      engagement.aiAssistantQueries++;
      continue;
    }

    if (action === 'page_view') {
      totalPageViews++;
      globalUniqueVisitors.add(visitorId);
      globalSessions.add(sessionKey);

      if (createdAt >= midPoint) {
        currentHalfViews++;
        currentHalfVisits++;
      } else {
        priorHalfViews++;
        priorHalfVisits++;
      }

      if (timeseriesMap.has(dateKey)) {
        const day = timeseriesMap.get(dateKey);
        day.pageViews++;
        day.visitorSet.add(visitorId);
        day.sessionSet.add(sessionKey);
      }

      pageCounts.set(path, (pageCounts.get(path) || 0) + 1);
      if (!pageVisitors.has(path)) {
        pageVisitors.set(path, new Set());
      }
      pageVisitors.get(path).add(visitorId);

      referrerCounts.set(referrer, (referrerCounts.get(referrer) || 0) + 1);
      deviceCounts.set(device, (deviceCounts.get(device) || 0) + 1);
      browserCounts.set(browser, (browserCounts.get(browser) || 0) + 1);
      countryCounts.set(country, (countryCounts.get(country) || 0) + 1);
    }
  }

  const totalVisits = globalSessions.size;
  const uniqueVisitors = globalUniqueVisitors.size;

  const timeseries = Array.from(timeseriesMap.values()).map(({ visitorSet, sessionSet, ...item }) => ({
    ...item,
    visits: sessionSet.size,
    uniqueVisitors: visitorSet.size
  }));

  const PAGE_TITLES = {
    '/': 'Portfolio Home & Hero',
    '/projects': 'Projects Showcase & Filter',
    '/projects/sportivo': 'Sportivo Live Case Study',
    '/projects/git-visualizer': 'Git Visualizer Interactive Tool',
    '/projects/ioe-admission-guide': 'IOE Admission Hub',
    '/projects/sports-reels': 'Sports Visual Motion Reels',
    '/blog': 'Technical Engineering Blog',
    '/skills': 'Technical Competencies',
    '/resume': 'Curriculum Vitae',
    '/certificates': 'Verified Certifications',
    '/gallery': 'Campus & Media Gallery',
    '/contact': 'Direct Contact Inquiries'
  };

  const topPages = Array.from(pageCounts.entries())
    .map(([p, views]) => ({
      path: p,
      title: PAGE_TITLES[p] || p,
      views,
      visitors: pageVisitors.get(p)?.size || 1,
      percent: totalPageViews > 0 ? Math.round((views / totalPageViews) * 100) : 0
    }))
    .sort((a, b) => b.views - a.views)
    .slice(0, 10);

  const referrers = Array.from(referrerCounts.entries())
    .map(([source, count]) => ({
      source,
      visits: count,
      percent: totalPageViews > 0 ? Math.round((count / totalPageViews) * 100) : 0,
      conversion: '0.0%'
    }))
    .sort((a, b) => b.visits - a.visits)
    .slice(0, 8);

  const devices = Array.from(deviceCounts.entries())
    .map(([type, count]) => ({
      type,
      visits: count,
      percent: totalPageViews > 0 ? Math.round((count / totalPageViews) * 100) : 0
    }))
    .sort((a, b) => b.visits - a.visits);

  const browsers = Array.from(browserCounts.entries())
    .map(([name, count]) => ({
      name,
      visits: count,
      percent: totalPageViews > 0 ? Math.round((count / totalPageViews) * 100) : 0
    }))
    .sort((a, b) => b.visits - a.visits);

  const countries = Array.from(countryCounts.entries())
    .map(([country, count]) => ({
      country,
      code: country === 'Nepal' ? 'NP' : country === 'United States' ? 'US' : country === 'India' ? 'IN' : 'GLOBAL',
      visitors: count,
      percent: totalPageViews > 0 ? Math.round((count / totalPageViews) * 100) : 0
    }))
    .sort((a, b) => b.visitors - a.visitors);

  const formatTrend = (curr, prior) => {
    if (prior === 0 && curr === 0) return '0.0%';
    if (prior === 0) return '+100%';
    const diff = ((curr - prior) / prior) * 100;
    return `${diff >= 0 ? '+' : ''}${diff.toFixed(1)}%`;
  };

  return {
    period,
    metrics: {
      totalVisits,
      uniqueVisitors,
      pageViews: totalPageViews,
      avgDuration: totalVisits > 0 ? '1m 45s' : '0s',
      bounceRate: totalVisits > 0 ? '0.0%' : '0.0%',
      leadConversion: totalVisits > 0 ? '0.0%' : '0.0%',
      trends: {
        visits: formatTrend(currentHalfVisits, priorHalfVisits),
        unique: formatTrend(currentHalfVisits, priorHalfVisits),
        views: formatTrend(currentHalfViews, priorHalfViews),
        duration: '0.0%',
        bounce: '0.0%',
        leads: '0.0%'
      }
    },
    timeseries,
    topPages,
    referrers,
    devices,
    browsers,
    countries,
    engagement
  };
}
