import {
  siPython,
  siDjango,
  siHtml5,
  siCss,
  siJavascript,
  siPhp,
  siC,
  siOpenjdk,
  siMysql,
  siSqlite,
  siLinux,
  siGit,
  siDocker,
  siOwasp,
} from "simple-icons";

export type CapabilityCategoryId = "development" | "data" | "systems" | "security";

export interface CapabilityCategory {
  id: CapabilityCategoryId;
  code: string;
  label: string;
  items: string[];
}

export interface TechTileSpec {
  id: string;
  name: string;
  category: CapabilityCategoryId;
  categoryLabel: string;
  description: string;
  svgPath: string;
  brandColor: string;
  /** Optional dark tile surface (e.g. Django plaque matching reference) */
  darkSurface?: boolean;
  /** Optional monogram text fallback/overlay */
  badgeText?: string;
  /** Final 3D position relative to the ecosystem center */
  orbitPos: [number, number, number];
  /** Initial tilt [rx, ry, rz] */
  baseRot: [number, number, number];
  /** Orbit float phase */
  phase: number;
  /** Tile scale */
  scale: number;
  /** Visibility on tablet/mobile */
  showOnTablet?: boolean;
  showOnMobile?: boolean;
}

export const CAPABILITY_CATEGORIES: CapabilityCategory[] = [
  {
    id: "development",
    code: "01 / DEVELOPMENT",
    label: "Development",
    items: ["Python", "Django", "HTML", "CSS", "JavaScript", "PHP", "C", "Java"],
  },
  {
    id: "data",
    code: "02 / DATA",
    label: "Data",
    items: ["MySQL", "SQLite", "Database fundamentals"],
  },
  {
    id: "systems",
    code: "03 / SYSTEMS",
    label: "Systems",
    items: ["Linux", "Git", "Docker", "Computer Networking"],
  },
  {
    id: "security",
    code: "04 / SECURITY",
    label: "Security",
    items: [
      "Cybersecurity fundamentals",
      "CTF",
      "Web security learning",
      "Bug bounty learning",
    ],
  },
];

export const TECH_TILES: TechTileSpec[] = [
  {
    id: "python",
    name: "Python",
    category: "development",
    categoryLabel: "01 / DEVELOPMENT",
    description: "Programming language used in my development work and scripting.",
    svgPath: siPython.path,
    brandColor: "#3776AB",
    orbitPos: [-1.18, 1.18, 0.35],
    baseRot: [0.08, 0.22, -0.06],
    phase: 0.2,
    scale: 0.98,
    showOnTablet: true,
    showOnMobile: true,
  },
  {
    id: "django",
    name: "Django",
    category: "development",
    categoryLabel: "01 / DEVELOPMENT",
    description: "Python web framework for structured backend web applications.",
    svgPath: siDjango.path,
    brandColor: "#ffffff",
    darkSurface: true,
    orbitPos: [1.82, 0.88, 0.25],
    baseRot: [0.06, -0.26, 0.05],
    phase: 1.1,
    scale: 0.94,
    showOnTablet: true,
    showOnMobile: true,
  },
  {
    id: "git",
    name: "Git",
    category: "systems",
    categoryLabel: "03 / SYSTEMS",
    description: "Version control for tracking changes and collaborating on code.",
    svgPath: siGit.path,
    brandColor: "#F05032",
    orbitPos: [-1.62, 0.08, 0.15],
    baseRot: [0.05, 0.28, -0.08],
    phase: 2.0,
    scale: 0.82,
    showOnTablet: true,
    showOnMobile: false,
  },
  {
    id: "linux",
    name: "Linux",
    category: "systems",
    categoryLabel: "03 / SYSTEMS",
    description: "Operating system and command-line environment exploration.",
    svgPath: siLinux.path,
    brandColor: "#141418",
    orbitPos: [-1.08, -1.04, 0.42],
    baseRot: [-0.06, 0.2, 0.04],
    phase: 2.9,
    scale: 0.96,
    showOnTablet: true,
    showOnMobile: true,
  },
  {
    id: "docker",
    name: "Docker",
    category: "systems",
    categoryLabel: "03 / SYSTEMS",
    description: "Containerization for packaging and running isolated environments.",
    svgPath: siDocker.path,
    brandColor: "#1D63ED",
    orbitPos: [0.68, -1.28, 0.36],
    baseRot: [-0.08, -0.14, 0.05],
    phase: 3.7,
    scale: 0.92,
    showOnTablet: true,
    showOnMobile: true,
  },
  {
    id: "javascript",
    name: "JavaScript",
    category: "development",
    categoryLabel: "01 / DEVELOPMENT",
    description: "Web scripting language for interactive browser behavior.",
    svgPath: siJavascript.path,
    brandColor: "#D9A800",
    orbitPos: [1.82, -0.68, 0.3],
    baseRot: [-0.04, -0.24, -0.05],
    phase: 4.4,
    scale: 0.88,
    showOnTablet: true,
    showOnMobile: false,
  },
  {
    id: "mysql",
    name: "MySQL",
    category: "data",
    categoryLabel: "02 / DATA",
    description: "Relational database management and SQL querying.",
    svgPath: siMysql.path,
    brandColor: "#1E5B88",
    orbitPos: [0.85, 1.38, -0.05],
    baseRot: [0.1, -0.16, 0.04],
    phase: 5.1,
    scale: 0.9,
    showOnTablet: true,
    showOnMobile: true,
  },
  {
    id: "security",
    name: "Web Security & CTF",
    category: "security",
    categoryLabel: "04 / SECURITY",
    description: "Cybersecurity fundamentals, CTF challenges, web security and bug bounty learning.",
    svgPath: siOwasp.path,
    brandColor: "#1A46F5",
    orbitPos: [2.52, 0.12, -0.12],
    baseRot: [0.04, -0.3, 0.06],
    phase: 1.6,
    scale: 0.86,
    showOnTablet: true,
    showOnMobile: true,
  },
  {
    id: "html",
    name: "HTML",
    category: "development",
    categoryLabel: "01 / DEVELOPMENT",
    description: "Semantic markup and document structure for the web.",
    svgPath: siHtml5.path,
    brandColor: "#E34F26",
    orbitPos: [-0.3, 1.88, -0.35],
    baseRot: [0.12, 0.08, -0.03],
    phase: 0.8,
    scale: 0.74,
    showOnTablet: false,
    showOnMobile: false,
  },
  {
    id: "css",
    name: "CSS",
    category: "development",
    categoryLabel: "01 / DEVELOPMENT",
    description: "Layout, responsive styling, and visual design on the web.",
    svgPath: siCss.path,
    brandColor: "#1572B6",
    orbitPos: [-2.22, -0.78, -0.25],
    baseRot: [-0.05, 0.24, -0.06],
    phase: 3.2,
    scale: 0.74,
    showOnTablet: false,
    showOnMobile: false,
  },
  {
    id: "c",
    name: "C",
    category: "development",
    categoryLabel: "01 / DEVELOPMENT",
    description: "Low-level programming for understanding memory and systems.",
    svgPath: siC.path,
    brandColor: "#283593",
    orbitPos: [-0.32, -1.78, -0.22],
    baseRot: [-0.1, 0.06, 0.04],
    phase: 4.9,
    scale: 0.74,
    showOnTablet: false,
    showOnMobile: false,
  },
  {
    id: "sqlite",
    name: "SQLite",
    category: "data",
    categoryLabel: "02 / DATA",
    description: "Lightweight embedded relational database used in local and Django apps.",
    svgPath: siSqlite.path,
    brandColor: "#0F5E9C",
    orbitPos: [1.96, 1.72, -0.4],
    baseRot: [0.12, -0.2, 0.05],
    phase: 2.4,
    scale: 0.72,
    showOnTablet: false,
    showOnMobile: false,
  },
  {
    id: "php",
    name: "PHP",
    category: "development",
    categoryLabel: "01 / DEVELOPMENT",
    description: "Server-side web scripting and backend fundamentals.",
    svgPath: siPhp.path,
    brandColor: "#5C649E",
    orbitPos: [2.62, -1.32, -0.3],
    baseRot: [-0.08, -0.26, -0.04],
    phase: 5.7,
    scale: 0.72,
    showOnTablet: false,
    showOnMobile: false,
  },
  {
    id: "java",
    name: "Java",
    category: "development",
    categoryLabel: "01 / DEVELOPMENT",
    description: "Object-oriented programming and core software engineering concepts.",
    svgPath: siOpenjdk.path,
    brandColor: "#1A1C22",
    orbitPos: [-2.12, 1.32, -0.35],
    baseRot: [0.09, 0.25, -0.05],
    phase: 1.4,
    scale: 0.72,
    showOnTablet: false,
    showOnMobile: false,
  },
];
