import {
  favouriteSong,
  githubProfile,
  nowCard,
  sideProjects,
  site,
  skills,
  techQuotes,
  work,
} from "@/lib/content";
import type { PanelId } from "@/lib/content";
import type { Mood } from "@/components/mascot/Mascot3D";

export type ChatAction = { label: string; panel?: PanelId; href?: string };
export type ChatReply = {
  text: string;
  /** How the robot reacts once it has finished answering. */
  mood: Mood;
  actions?: ChatAction[];
  chips?: string[];
};

export const STARTER_CHIPS = [
  "What does Shivam do?",
  "Show me his projects",
  "What's his tech stack?",
  "How can I contact him?",
];

export const WELCOME =
  "Hey! I'm Shivam's robot sidekick. Ask me about his work, projects or skills, or just say hi. I answer from what's on this site, so I won't make things up.";

const JOKES = [
  "Why do programmers prefer dark mode? Because light attracts bugs.",
  "There are 10 kinds of people: those who understand binary and those who don't.",
  "A SQL query walks into a bar, walks up to two tables and asks: can I join you?",
  "I'd tell you a UDP joke, but you might not get it.",
  "!false. It's funny because it's true.",
  "To understand recursion, you must first understand recursion.",
];

const escapeRegExp = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

function normalise(input: string) {
  return input.toLowerCase().replace(/[^a-z0-9.+# ]/g, " ").replace(/\s+/g, " ").trim();
}

function has(query: string, keyword: string) {
  if (keyword.includes(" ")) return query.includes(keyword);
  return new RegExp(`(^| )${escapeRegExp(keyword)}( |$)`).test(query);
}

function score(query: string, keywords: string[]) {
  return keywords.reduce((total, keyword) => total + (has(query, keyword) ? (keyword.includes(" ") ? 2 : 1) : 0), 0);
}

const pick = <T,>(items: T[]) => items[Math.floor(Math.random() * items.length)];

function localTime() {
  try {
    return new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit", hour12: true, timeZone: nowCard.timeZone }).format(new Date());
  } catch {
    return null;
  }
}

const contactActions = (): ChatAction[] => {
  const actions: ChatAction[] = [{ label: "Open contact form", panel: "contact" }];
  if (site.email) actions.push({ label: "Email", href: `mailto:${site.email}` });
  if (site.linkedin) actions.push({ label: "LinkedIn", href: site.linkedin });
  if (site.whatsapp) actions.push({ label: "WhatsApp", href: site.whatsapp });
  return actions;
};

function projectReply(index: number): ChatReply {
  const project = work[index];
  return {
    text: `${project.title}: ${project.blurb} Built with ${project.stack.join(", ")}. ${project.outcome}.`,
    mood: "thumbs",
    actions: [{ label: "Open Work", panel: "work" }, ...(project.repo ? [{ label: "GitHub repo", href: project.repo }] : [])],
    chips: ["Show me his projects", "What's his tech stack?"],
  };
}

function skillDetail(name: string, level: number, learning: boolean): ChatReply {
  const text = learning
    ? `${name} is on Shivam's currently-learning list, so he's still early on it and enjoying it.`
    : level >= 85
      ? `${name} is one of Shivam's strongest tools. He reaches for it all the time.`
      : `Shivam uses ${name} regularly and is comfortable shipping with it.`;
  return {
    text,
    mood: "thumbs",
    actions: [{ label: "See the toolbox", panel: "skills" }],
    chips: ["What's his tech stack?", "Show me his projects"],
  };
}

type Intent = { keywords: string[]; reply: () => ChatReply };

const INTENTS: Intent[] = [
  {
    keywords: ["who are you", "are you a bot", "are you ai", "are you real", "chatgpt", "robot", "your name", "what are you"],
    reply: () => ({
      text: "I'm Shivam's robot sidekick. I'm not a big AI model: I answer from what's on this site, so I know his work, projects, skills and how to reach him.",
      mood: "wave",
      chips: ["What does Shivam do?", "How can I contact him?"],
    }),
  },
  {
    keywords: ["hi", "hello", "hey", "yo", "hola", "namaste", "sup", "good morning", "good evening", "good afternoon"],
    reply: () => ({
      text: "Hey there! Good to see you. What would you like to know about Shivam?",
      mood: "wave",
      chips: STARTER_CHIPS.slice(0, 3),
    }),
  },
  {
    keywords: ["thanks", "thank you", "thank", "thx", "cool", "nice", "great", "awesome", "love it", "amazing"],
    reply: () => ({ text: "Anytime! Ask me anything else you're curious about.", mood: "thumbs", chips: ["Tell me a joke", "How can I contact him?"] }),
  },
  {
    keywords: ["bye", "goodbye", "see you", "cya", "later", "good night"],
    reply: () => ({ text: "See you around! Come back any time.", mood: "wave" }),
  },
  {
    keywords: ["help", "what can i ask", "what can you do", "options", "topics", "menu", "ask you"],
    reply: () => ({
      text: "You can ask about Shivam's work, projects, skills, what he's learning, his community work, GitHub, how to contact him, his resume, or what he listens to. I also tell jokes.",
      mood: "talk",
      chips: STARTER_CHIPS,
    }),
  },
  {
    keywords: ["what does shivam do", "what do you do", "what does he do", "job", "role", "company", "eliya", "experience", "career", "occupation", "work", "working", "profession", "do for a living"],
    reply: () => ({
      text: `Shivam is a ${site.role.toLowerCase()} with a founder's mindset: he cares about the product and the business, not just the code. Right now he's a founding engineer at Eliya, and he leads Cloud Native Indore, a community for people into cloud-native tech.`,
      mood: "talk",
      actions: [{ label: "Open Work", panel: "work" }, { label: "His journey", panel: "journey" }],
      chips: ["Show me his projects", "What's his tech stack?"],
    }),
  },
  {
    keywords: ["about", "who is shivam", "who is he", "yourself", "introduce", "background", "story", "tell me about"],
    reply: () => ({
      text: "Shivam got hooked on the web the first time he changed a page and watched it change back at him. He builds full-stack web apps that feel quick and kind to use, and likes work that sits between engineering and design.",
      mood: "talk",
      actions: [{ label: "Read his story", panel: "about" }],
      chips: ["What does Shivam do?", "Show me his projects"],
    }),
  },
  {
    keywords: ["project", "projects", "built", "build", "portfolio", "apps", "made", "created", "shipped", "side project", "side projects"],
    reply: () => ({
      text: [
        "Some of what Shivam has built:",
        ...work.map((p) => `• ${p.title}: ${p.blurb}`),
        `He also keeps a shelf of side projects, like ${sideProjects[0].name} and ${sideProjects[1].name}.`,
      ].join("\n"),
      mood: "celebrate",
      actions: [{ label: "Open Work", panel: "work" }, { label: "Side projects", panel: "projects" }],
      chips: [`Tell me about ${work[0].title}`, "What's his tech stack?"],
    }),
  },
  {
    keywords: ["skill", "skills", "stack", "tech stack", "tech", "technologies", "tools", "languages", "frameworks", "expertise", "good at", "know"],
    reply: () => {
      const groups = skills.filter((g) => !g.learning);
      return {
        text: groups.map((g) => `${g.group}: ${g.items.map((i) => i.name).join(", ")}`).join("\n"),
        mood: "thumbs",
        actions: [{ label: "See the toolbox", panel: "skills" }],
        chips: ["What is he learning?", "Show me his projects"],
      };
    },
  },
  {
    keywords: ["learning", "learn", "studying", "currently learning", "next", "growing"],
    reply: () => {
      const learning = skills.find((g) => g.learning);
      return {
        text: `Shivam is currently learning ${learning ? learning.items.map((i) => i.name).join(", ") : "new things"}. He enjoys learning in public, one commit at a time.`,
        mood: "thumbs",
        actions: [{ label: "See the toolbox", panel: "skills" }],
        chips: ["What's his tech stack?", "How can I contact him?"],
      };
    },
  },
  {
    keywords: ["community", "cloud native", "indore", "meetup", "meetups", "hackathon", "hackathons", "organizer", "events", "talks", "speaking"],
    reply: () => ({
      text: "Shivam leads Cloud Native Indore, bringing his love of tech and community together. Over the years that has meant hackathons, a first lightning talk, running a coding club desk, and a first merged open-source PR.",
      mood: "celebrate",
      actions: [{ label: "Meet the community", panel: "community" }],
      chips: ["What does Shivam do?", "Show me his GitHub"],
    }),
  },
  {
    keywords: ["github", "git", "repo", "repos", "repositories", "open source", "opensource", "commits"],
    reply: () => ({
      text: `On GitHub (@${githubProfile.username}) Shivam has ${githubProfile.repos} repos and ${githubProfile.followers} followers. Popular ones: ${githubProfile.popular.map((r) => r.name).join(", ")}.`,
      mood: "thumbs",
      actions: [{ label: "Peek at GitHub", panel: "github" }, { label: "Open profile", href: `https://github.com/${githubProfile.username}` }],
      chips: ["Show me his projects", "How can I contact him?"],
    }),
  },
  {
    keywords: ["resume", "cv", "curriculum", "curriculum vitae"],
    reply: () => ({
      text: "Here's Shivam's resume. It opens as a PDF.",
      mood: "thumbs",
      actions: [{ label: "Open resume", href: "/Shivam-Joshi-Resume.pdf" }],
      chips: ["How can I contact him?"],
    }),
  },
  {
    keywords: ["contact", "email", "mail", "reach", "hire", "hiring", "freelance", "collaborate", "collab", "get in touch", "message", "linkedin", "whatsapp", "phone", "available", "availability", "connect", "talk to"],
    reply: () => ({
      text: "The easiest way is the contact form, and Shivam replies to everyone. You can also email or find him on LinkedIn.",
      mood: "celebrate",
      actions: contactActions(),
      chips: ["Show me his resume", "Show me his projects"],
    }),
  },
  {
    keywords: ["fun", "hobby", "hobbies", "music", "song", "songs", "listen", "listening", "chai", "coffee", "favourite song", "favorite song", "playlist", "free time", "interests", "headphones"],
    reply: () => ({
      text: `Fun fact: Shivam debugs best with lo-fi playlists and a very strong chai. Right now "${favouriteSong.title}" by ${favouriteSong.artist} is on repeat. The cassette at the top of the page plays it.`,
      mood: "celebrate",
      chips: ["Tell me a joke", "Give me a quote"],
    }),
  },
  {
    keywords: ["where are you", "where do you live", "where does he live", "location", "located", "city", "based", "country", "timezone", "time zone", "what time", "live in"],
    reply: () => {
      const time = localTime();
      return {
        text: `Shivam is based in ${nowCard.place}.${time ? ` It's ${time} there right now.` : ""}`,
        mood: "talk",
        chips: ["How can I contact him?", "What does Shivam do?"],
      };
    },
  },
  {
    keywords: ["joke", "jokes", "funny", "laugh", "humor", "humour", "make me laugh"],
    reply: () => ({ text: pick(JOKES), mood: "celebrate", chips: ["Another joke", "Give me a quote"] }),
  },
  {
    keywords: ["quote", "quotes", "motivation", "motivate", "inspire", "inspiration", "wisdom", "advice"],
    reply: () => {
      const q = pick(techQuotes);
      return { text: `"${q.text}" — ${q.author}`, mood: "thumbs", chips: ["Another quote", "Tell me a joke"] };
    },
  },
];

const FALLBACK_CHIPS = ["What does Shivam do?", "Show me his projects", "How can I contact him?"];

export function answer(raw: string): ChatReply {
  const query = normalise(raw);

  if (!query) {
    return { text: "Go ahead, ask me something about Shivam.", mood: "talk", chips: STARTER_CHIPS };
  }

  // Specific projects and skills first
  const projectIndex = work.findIndex((p) => has(query, normalise(p.title)) || has(query, normalise(p.title).split(" ")[0]));
  if (projectIndex >= 0) return projectReply(projectIndex);

  const sideProject = sideProjects.find((p) => has(query, normalise(p.name)));
  if (sideProject) {
    return {
      text: `${sideProject.name}: ${sideProject.blurb} (${sideProject.tag})`,
      mood: "thumbs",
      actions: [{ label: "Open Projects", panel: "projects" }, { label: "View on GitHub", href: sideProject.href }],
      chips: ["Show me his projects", "What's his tech stack?"],
    };
  }

  for (const group of skills) {
    for (const item of group.items) {
      const name = normalise(item.name);
      if (name.length > 2 && (has(query, name) || has(query, name.replace(/\./g, "")))) {
        return skillDetail(item.name, item.level, !!group.learning);
      }
    }
  }

  let best: Intent | null = null;
  let bestScore = 0;
  for (const intent of INTENTS) {
    const s = score(query, intent.keywords);
    if (s > bestScore) {
      best = intent;
      bestScore = s;
    }
  }
  if (best) return best.reply();

  return {
    text: "Hmm, I'm not sure about that one. I only know what's on this site. Try asking about Shivam's projects, skills, community work or how to get in touch.",
    mood: "think",
    chips: FALLBACK_CHIPS,
  };
}
