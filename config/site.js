// ─────────────────────────────────────────────
//  SITE CONFIG  — edit this file to update the
//  portfolio without touching any component.
// ─────────────────────────────────────────────

export const siteConfig = {
  name: "Dhairya Rupala",
  title: "Senior Software Engineer",
  tagline:
    "Building thoughtful software. Reading good books. Chasing mountains.",
  // Words in the tagline that get a hand-drawn underline.
  highlight: "thoughtful software",

  // Public URL of the site (used for the RSS feed and link previews).
  siteUrl: "https://dhairya-rupala.github.io/portfolio",

  bio: [
    "I'm a software engineer currently working at Sprinklr, where I focus on building scalable systems and meaningful product experiences.",
    "I graduated from DA-IICT in 2023 with a B.Tech in ICT and a Minor in Computational Science. Since then, I've been at Sprinklr — growing from intern to Senior Software Engineer.",
    "Outside of code, I find myself drawn to the silence of mountains, the rhythm of poetry, and the worlds inside books. Music is usually playing somewhere in the background.",
  ],

  interests: ["Books", "Mountains", "Poetry", "Music"],

  education: [
    {
      institution: "DA-IICT",
      degree: "B.Tech in ICT",
      minor: "Minor in Computational Science",
      year: "2019 – 2023",
    },
  ],

  // ── Career Timeline ──────────────────────────
  // To add a new entry, append an object below.
  // Fields: period, role, company, type, description (optional)
  // type: "internship" | "full-time"
  // ─────────────────────────────────────────────
  career: [
    {
      period: "May – July 2022",
      role: "Software Engineering Intern",
      company: "Sprinklr",
      type: "internship",
    },
    {
      period: "Jan 2023 – May 2025",
      role: "Product Engineer",
      company: "Sprinklr",
      type: "full-time",
    },
    {
      period: "Jun 2025 – Present",
      role: "Senior Software Engineer (SDE-2)",
      company: "Sprinklr",
      type: "full-time",
      current: true,
    },
  ],

  // ── Side projects ────────────────────────────
  // Keep this short: the three or four you'd want someone to see.
  projects: [
    {
      name: "BMP Blogify",
      description: "A blog platform for the university community.",
      tech: "JavaScript",
      href: "https://github.com/Dhairya-Rupala/BMP-blogify",
    },
    {
      name: "Chat app",
      description: "A chat app built with React and TypeScript.",
      tech: "TypeScript · React",
      href: "https://github.com/Dhairya-Rupala/chatapp-ts-react",
    },
    {
      name: "Dijkstra GUI",
      description: "An interactive visualisation of Dijkstra's shortest-path algorithm.",
      tech: "Python",
      href: "https://github.com/Dhairya-Rupala/Dijksta-GUI",
    },
    {
      name: "Sudoku solver",
      description: "A Sudoku solver with a Python backend.",
      tech: "Python",
      href: "https://github.com/Dhairya-Rupala/Sudoku-solver",
    },
  ],

  social: {
    github: "https://github.com/Dhairya-Rupala",
    linkedin: "https://www.linkedin.com/in/dhairya-rupala/",
    email: "rupaladhairya@gmail.com",
  },
};
