export interface NavItem {
  label: string;
  href: string;
  id: string;
}

export interface SocialLink {
  name: "GitHub" | "LinkedIn";
  href: string;
  label: string;
}

export const siteConfig = {
  name: "Anish Dahal",
  monogram: "AD",
  title: "Anish Dahal — Software Developer & Cybersecurity Enthusiast",
  description:
    "Software Developer, Cybersecurity Enthusiast, and Problem Solver based in Kathmandu, Nepal.",
  availability: {
    text: "Available for work",
    isAvailable: true,
  },
  location: {
    label: "Based in Nepal",
    city: "Kathmandu, NP",
  },
  hero: {
    greeting: "Hi, I'm Anish Dahal",
    headlineLine1: "I build things.",
    headlineLine2: "I make them work",
    roles: [
      "Software Developer",
      "Cybersecurity Enthusiast",
      "Problem Solver",
    ],
    primaryCta: {
      label: "Explore My Work",
      href: "#work",
    },
    secondaryCta: {
      label: "Let's Talk",
      href: "#contact",
    },
    index: {
      current: "01",
      total: "04",
      tagline: "Developer. Builder. Learner.",
    },
    aboutCard: {
      title: "About Me",
      descriptionLine1: "Software Developer &",
      descriptionLine2: "Cybersecurity Enthusiast.",
      href: "#about",
    },
    scrollLabel: "Scroll to explore",
    portraitSrc: "/images/anish-portrait.png",
    portraitAlt: "Anish Dahal monochrome portrait",
  },
  navItems: [
    { label: "WORK", href: "#work", id: "work" },
    { label: "ABOUT", href: "#about", id: "about" },
    { label: "PLAYGROUND", href: "#playground", id: "playground" },
    { label: "CONTACT", href: "#contact", id: "contact" },
  ] as NavItem[],
  socials: [
    {
      name: "GitHub",
      href: "https://github.com/anish-builds",
      label: "Anish Dahal on GitHub",
    },
    {
      name: "LinkedIn",
      href: "https://linkedin.com/in/anish-dahal-5b402b394/",
      label: "Anish Dahal on LinkedIn",
    },
  ] as SocialLink[],
  /** Single centralized email configuration */
  email: "a.dahal2007@gmail.com" as string,
  emailSubject: "Let's build something together",
  contactDestination: "#contact",
  footer: {
    marker: "LET'S CONNECT",
    headlineLine1: "Based in Nepal.",
    headlineLine2: "Working everywhere.",
    supportingCopy:
      "Open to collaborations, freelance projects and exciting opportunities.",
    tagline: "DEVELOPER. BUILDER. LEARNER.",
    signatureName: "ANISH DAHAL",
  },
} as const;
