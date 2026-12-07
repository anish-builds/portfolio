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
    title: "Project 01",
    description: "Project details will be added.",
    technologies: ["Python", "Django", "Linux"],
    githubUrl: "https://github.com/anish-builds",
    liveUrl: "/project-preview/01",
    temporary: true,
    placeholderStyle: "chrome-wave",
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
