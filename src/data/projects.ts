export type ProjectDemoAccount = {
  role: string;
  email?: string;
  href?: string;
  linkLabel?: string;
};

export type ProjectDemoInfo = {
  title: string;
  password: string;
  accounts: ProjectDemoAccount[];
};

export type Project = {
  id: string;
  indexLabel: string;
  title: string;
  description: string;
  technologies: string[];
  previewImage?: string;
  githubUrl?: string;
  liveUrl?: string;
  temporary: boolean;
  /** Abstract visual variant for the temporary chrome-and-cobalt placeholder art */
  placeholderStyle: "chrome-wave" | "cobalt-ribbon" | "glass-prism" | "orbital-mesh";
  /** Optional interactive live demo credentials shown inside ProjectInfoPanel after clicking */
  demoInfo?: ProjectDemoInfo;
};

/**
 * Centralized project configuration for Section 04 — Selected Work.
 * Always contains exactly 4 project slots for the 90-degree circular 3D carousel.
 *
 * When real projects are ready, update title, description, technologies,
 * previewImage, githubUrl, liveUrl, and set `temporary: false`.
 */
export const PROJECTS: [Project, Project, Project, Project] = [
  {
    id: "01",
    indexLabel: "01 / 04",
    title: "GYM OS",
    description: "Fitness business operations platform.",
    technologies: ["Web App", "Fitness OS", "Vercel"],
    previewImage: "/images/projects/gym-os.jpg",
    githubUrl: "https://github.com/anish-builds",
    liveUrl: "https://gym-os-one-gamma.vercel.app/login",
    temporary: false,
    placeholderStyle: "chrome-wave",
    demoInfo: {
      title: "Live Demo Credentials",
      password: "IronPulse@2026!",
      accounts: [
        { role: "Gym Owner (Full Dashboard)", email: "owner@ironpulse.demo" },
        { role: "Branch Manager (Kathmandu)", email: "manager.ktm@ironpulse.demo" },
        { role: "Front Desk / Reception", email: "reception.ktm@ironpulse.demo" },
        { role: "Trainer", email: "trainer@ironpulse.demo" },
        { role: "Member Portal", email: "member@ironpulse.demo" },
        {
          role: "Public Gym Website",
          href: "https://gym-os-one-gamma.vercel.app/sites/ironpulse-fitness",
          linkLabel: "/sites/ironpulse-fitness",
        },
      ],
    },
  },
  {
    id: "02",
    indexLabel: "02 / 04",
    title: "Project 02",
    description: "Project details will be added.",
    technologies: ["Python", "MySQL", "Docker"],
    githubUrl: "https://github.com/anish-builds",
    liveUrl: "/project-preview/02",
    temporary: true,
    placeholderStyle: "cobalt-ribbon",
  },
  {
    id: "03",
    indexLabel: "03 / 04",
    title: "Project 03",
    description: "Project details will be added.",
    technologies: ["HTML", "CSS", "JavaScript"],
    githubUrl: "https://github.com/anish-builds",
    liveUrl: "/project-preview/03",
    temporary: true,
    placeholderStyle: "glass-prism",
  },
  {
    id: "04",
    indexLabel: "04 / 04",
    title: "Project 04",
    description: "Project details will be added.",
    technologies: ["Linux", "Networking", "Security"],
    githubUrl: "https://github.com/anish-builds",
    liveUrl: "/project-preview/04",
    temporary: true,
    placeholderStyle: "orbital-mesh",
  },
];

export function getProjectById(id: string): Project | undefined {
  return PROJECTS.find((p) => p.id === id);
}
