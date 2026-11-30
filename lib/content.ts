/**
 * Everything personal lives here. Replace the placeholders and the site updates.
 * Placeholder items are marked with "TODO" so they are easy to grep for.
 */

export const site = {
  name: "Shivam Joshi", // TODO
  firstName: "Shivam", // TODO
  role: "Software developer",
  title: "Shivam Joshi — Software developer",
  description:
    "Personal corner of the internet for Shivam Joshi, a software developer who builds useful, delightful digital experiences. Explore work, projects, community and story.",
  url: "https://example.com", // TODO
  email: "hello@example.com", // TODO
  github: "shivamjoshi", // TODO
  linkedin: "https://www.linkedin.com/in/your-handle", // TODO
  whatsapp: "https://wa.me/910000000000", // TODO (set to "" to hide the button)
  // Optional: set NEXT_PUBLIC_FORM_ENDPOINT (Formspree, Getform, …) to POST the
  // contact form. Without it the form opens the visitor's mail app instead.
  formEndpoint: process.env.NEXT_PUBLIC_FORM_ENDPOINT ?? "",
};

/** The song currently on repeat, played from YouTube (youtu.be/<youtubeId>). */
export const favouriteSong = {
  title: "Myself",
  artist: "Post Malone",
  youtubeId: "gqthPT8vK7o",
};

/** The small "desk" widgets beside the robot. Edit freely. */
export const nowCard = {
  place: "India", // TODO
  timeZone: "Asia/Kolkata", // TODO (IANA name)
};

/** Shown at random on the sticky note. Add or swap lines freely. */
export const techQuotes: { text: string; author: string }[] = [
  { text: "Talk is cheap. Show me the code.", author: "Linus Torvalds" },
  { text: "Programs must be written for people to read, and only incidentally for machines to execute.", author: "Harold Abelson" },
  { text: "Premature optimization is the root of all evil.", author: "Donald Knuth" },
  { text: "Simplicity is prerequisite for reliability.", author: "Edsger W. Dijkstra" },
  { text: "Make it work, make it right, make it fast.", author: "Kent Beck" },
  { text: "First, solve the problem. Then, write the code.", author: "John Johnson" },
  { text: "Any fool can write code that a computer can understand. Good programmers write code that humans can understand.", author: "Martin Fowler" },
  { text: "The best way to predict the future is to invent it.", author: "Alan Kay" },
  { text: "Simplicity is the soul of efficiency.", author: "Austin Freeman" },
  { text: "Code is like humor. When you have to explain it, it's bad.", author: "Cory House" },
  { text: "Stay hungry. Stay foolish.", author: "Steve Jobs" },
  { text: "The only way to do great work is to love what you do.", author: "Steve Jobs" },
];

export type PanelId =
  | "work"
  | "projects"
  | "community"
  | "skills"
  | "github"
  | "about"
  | "journey"
  | "contact";

export const hubItems: { id: PanelId; label: string; hover: string }[] = [
  { id: "work", label: "Work", hover: "View Work" },
  { id: "projects", label: "Projects", hover: "Browse Projects" },
  { id: "community", label: "Community", hover: "Meet My Community" },
  { id: "skills", label: "Skills", hover: "See My Toolbox" },
  { id: "github", label: "GitHub", hover: "Peek at GitHub" },
  { id: "about", label: "About", hover: "Read My Story" },
  { id: "journey", label: "Journey", hover: "Explore My Journey" },
  { id: "contact", label: "Contact", hover: "Say Hello" },
];

export const panelTitles: Record<PanelId, { title: string; kicker: string }> = {
  work: { title: "Selected work", kicker: "Things I'm proud of" },
  projects: { title: "Side projects", kicker: "The experiments shelf" },
  community: { title: "My community", kicker: "People make the code better" },
  skills: { title: "Toolbox", kicker: "What I reach for" },
  github: { title: "On GitHub", kicker: "Code in the open" },
  about: { title: "Hi, I'm " + site.firstName, kicker: "The short story" },
  journey: { title: "My journey", kicker: "From curiosity to community" },
  contact: { title: "Say hello", kicker: "I reply to everyone" },
};

/* ------------------------------------------------------------------ Work */

export type Tone = "sun" | "sage" | "sky" | "plum";

export type Project = {
  title: string;
  blurb: string;
  stack: string[];
  outcome: string;
  demo: string;
  repo: string;
  art: { seed: number; tone: Tone };
};

export const work: Project[] = [
  {
    title: "Pulse",
    blurb: "Async stand-ups for small teams, with a live “who's online” board.",
    stack: ["Next.js", "Node.js", "Socket.io", "MongoDB"],
    outcome: "Used by 100+ users",
    demo: "https://example.com", // TODO
    repo: `https://github.com/${site.github}/pulse`,
    art: { seed: 3, tone: "sun" },
  },
  {
    title: "Lumen Docs",
    blurb: "A docs site generator whose search answers before you finish typing.",
    stack: ["React", "TypeScript", "Vite"],
    outcome: "Built for speed",
    demo: "https://example.com", // TODO
    repo: `https://github.com/${site.github}/lumen`,
    art: { seed: 7, tone: "sky" },
  },
  {
    title: "Trailhead",
    blurb: "One place for every campus event, RSVP and volunteer shift.",
    stack: ["Next.js", "Express", "PostgreSQL", "Tailwind"],
    outcome: "Full-stack project",
    demo: "https://example.com", // TODO
    repo: `https://github.com/${site.github}/trailhead`,
    art: { seed: 11, tone: "sage" },
  },
  {
    title: "Sprig",
    blurb: "A study buddy that turns your notes into spaced-repetition flashcards.",
    stack: ["Python", "FastAPI", "React"],
    outcome: "Hackathon finalist",
    demo: "https://example.com", // TODO
    repo: `https://github.com/${site.github}/sprig`,
    art: { seed: 19, tone: "plum" },
  },
];

/* -------------------------------------------------------------- Projects */

export const sideProjects: { name: string; blurb: string; tag: string; href: string }[] = [
  {
    name: "tiny-cli",
    blurb: "A scaffolding CLI that sets up my favourite project starter in one command.",
    tag: "Node.js",
    href: `https://github.com/${site.github}/tiny-cli`,
  },
  {
    name: "regex-garden",
    blurb: "A playground that explains each part of a regex in plain English.",
    tag: "React",
    href: `https://github.com/${site.github}/regex-garden`,
  },
  {
    name: "dotfiles",
    blurb: "My terminal, editor and keyboard setup, documented for future me.",
    tag: "Shell",
    href: `https://github.com/${site.github}/dotfiles`,
  },
  {
    name: "commit-poet",
    blurb: "Writes a gentle first draft of your commit message from the diff.",
    tag: "Python",
    href: `https://github.com/${site.github}/commit-poet`,
  },
  {
    name: "Open-source fixes",
    blurb: "Docs, typos and small bug fixes sent upstream to tools I use daily.",
    tag: "Ongoing",
    href: `https://github.com/${site.github}`,
  },
];

/* ------------------------------------------------------------- Community */

export type Moment = {
  caption: string;
  kind: string;
  ratio: number; // height / width
  seed: number;
  tone: Tone;
  src?: string; // drop a photo in /public/community and set e.g. "/community/hack.jpg"
};

export const moments: Moment[] = [
  { caption: "36 hours, 4 teammates, one very tired demo", kind: "Hackathon", ratio: 1.2, seed: 2, tone: "sun" },
  { caption: "Giving my first lightning talk", kind: "Meetup", ratio: 0.8, seed: 5, tone: "sky" },
  { caption: "Merged! My first open-source PR", kind: "Open source", ratio: 0.95, seed: 8, tone: "sage" },
  { caption: "Freshers' week, running the coding club desk", kind: "College", ratio: 1.0, seed: 13, tone: "plum" },
  { caption: "Whiteboard chaos with the project team", kind: "Team", ratio: 1.3, seed: 17, tone: "sage" },
  { caption: "Post-hackathon chai, no regrets", kind: "Hackathon", ratio: 0.85, seed: 21, tone: "sun" },
];

/* ---------------------------------------------------------------- Skills */

export type SkillGroup = {
  group: string;
  learning?: boolean;
  items: { name: string; level: number }[]; // level 0–100, a gentle sense of comfort
};

export const skills: SkillGroup[] = [
  {
    group: "Frontend",
    items: [
      { name: "HTML", level: 95 },
      { name: "CSS", level: 90 },
      { name: "JavaScript", level: 90 },
      { name: "React", level: 88 },
      { name: "Next.js", level: 82 },
      { name: "Tailwind CSS", level: 90 },
    ],
  },
  {
    group: "Backend",
    items: [
      { name: "Node.js", level: 82 },
      { name: "Express", level: 80 },
      { name: "Python", level: 75 },
      { name: "MongoDB", level: 72 },
      { name: "SQL", level: 70 },
    ],
  },
  {
    group: "Tools",
    items: [
      { name: "Git", level: 88 },
      { name: "GitHub", level: 90 },
      { name: "Figma", level: 70 },
      { name: "VS Code", level: 95 },
      { name: "Vercel", level: 85 },
    ],
  },
  {
    group: "Currently learning",
    learning: true,
    items: [
      { name: "AI / ML", level: 35 },
      { name: "AWS", level: 30 },
      { name: "Docker", level: 45 },
      { name: "System design", level: 40 },
    ],
  },
];

/* ---------------------------------------------------------------- GitHub */

export const githubProfile = {
  username: site.github,
  name: site.name,
  bio: "Building small, useful things for the web. Learning in public, one commit at a time.",
  repos: 32, // TODO
  followers: 48, // TODO
  popular: [
    { name: "pulse", blurb: "Async stand-ups for small teams", lang: "TypeScript", color: "#3178c6", stars: 41 },
    { name: "lumen", blurb: "Docs generator with instant search", lang: "TypeScript", color: "#3178c6", stars: 27 },
    { name: "tiny-cli", blurb: "One-command project scaffolding", lang: "JavaScript", color: "#e5c100", stars: 16 },
    { name: "sprig", blurb: "Notes to flashcards, automatically", lang: "Python", color: "#3572a5", stars: 12 },
  ],
};

/* ----------------------------------------------------------------- About */

export const about: { lead: string; text: string }[] = [
  {
    lead: "Who I am",
    text: "I'm a software developer who got hooked on the web the first time I changed a page and watched it change back at me. I like work that sits between engineering and design.",
  },
  {
    lead: "What I build",
    text: "Full-stack web apps that feel quick and kind to use: dashboards, community tools, and the occasional weird little side project.",
  },
  {
    lead: "What I'm learning",
    text: "Machine learning, cloud infrastructure and how to write code my future self won't sigh at.",
  },
  {
    lead: "Right now",
    text: "I'm a founding engineer at Eliya and lead organizer of Cloud Native Indore.",
  },
  {
    lead: "Fun fact",
    text: "I debug best with lo-fi playlists and a very strong chai. The robot is a hint about my taste in headphones.",
  },
];

/* --------------------------------------------------------------- Journey */

export const journey = [
  {
    stage: "Where it started",
    title: "Curiosity for the web",
    text: "I got hooked on the web by making things and seeing them come to life on the screen.",
  },
  {
    stage: "What I'm building",
    title: "Founding Engineer at Eliya",
    text: "Today, I'm building as a founding engineer at Eliya.",
  },
  {
    stage: "Community",
    title: "Lead Organizer of Cloud Native Indore",
    text: "I also lead Cloud Native Indore, bringing my interest in technology and community together.",
  },
];
