import { siteConfig } from "@/config/site";
import { ArrowUpRightIcon, GitHubIcon, LinkedInIcon } from "@/components/hero/Icons";
import { ScrollAnimations } from "@/components/motion/ScrollAnimations";

interface ProjectItem {
  index: string;
  title: string;
  category: string;
  summary: string;
  href: string;
}

/**
 * Intentionally empty until real project entries are added.
 * When populated, cards automatically animate with staggered ScrollTrigger reveals.
 */
const PROJECTS: ProjectItem[] = [];

const PLAYGROUND_EXPERIMENTS = [
  {
    id: "01",
    label: "Living ASCII Portrait",
    note: "Real-time offscreen luminance sampling & alpha-masked character canvas.",
  },
  {
    id: "02",
    label: "Pooled WebGL Particle Engine",
    note: "Velocity-driven GPU particle streams with momentum & silhouette orbits.",
  },
  {
    id: "03",
    label: "Procedural Studio Chrome",
    note: "Physically based Three.js metals lit with custom HDRI Lightformers.",
  },
];

export function PortfolioSections() {
  return (
    <div className="relative z-10 bg-[#ececeb] text-[#0d0d0e]">
      <ScrollAnimations />

      {/* WORK SECTION — intentionally kept empty until real projects are added */}
      <section
        id="work"
        className="mx-auto max-w-[1440px] scroll-mt-8 px-[4.2%] py-24 md:py-32"
      >
        <div
          data-scroll-divider
          className="mb-14 h-px w-full bg-black/12"
        />

        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p
              data-scroll-fade
              className="font-mono-tech text-xs uppercase tracking-[0.14em] text-[#6a6c72]"
            >
              03 / 04 — Selected Work
            </p>
            <h2 className="mt-3 text-3xl font-bold tracking-[-0.03em] md:text-5xl">
              <span className="block overflow-hidden">
                <span data-scroll-clip className="block">
                  Built to last<span className="text-[#1a46f5]">.</span>
                </span>
              </span>
            </h2>
          </div>
          <p
            data-scroll-fade
            className="max-w-md text-sm leading-relaxed text-[#52545a]"
          >
            Selected engineering and security projects will be published here as
            case studies are finalized.
          </p>
        </div>

        {PROJECTS.length > 0 && (
          <div
            data-scroll-stagger-group
            className="mt-12 grid gap-6 md:grid-cols-3"
          >
            {PROJECTS.map((project) => (
              <article
                key={project.index}
                data-scroll-stagger-item
                className="group flex flex-col justify-between rounded-2xl border border-black/10 bg-white/40 p-7 transition-colors hover:border-black/22 hover:bg-white/65"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono-tech text-xs text-[#6a6c72]">
                      {project.index}
                    </span>
                    <span className="font-mono-tech text-[11px] text-[#1a46f5]">
                      {project.category}
                    </span>
                  </div>
                  <h3 className="mt-5 text-xl font-semibold tracking-[-0.02em]">
                    {project.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[#52545a]">
                    {project.summary}
                  </p>
                </div>
                <a
                  href={project.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-8 inline-flex items-center gap-1.5 text-xs font-medium text-[#111114] group-hover:text-[#1a46f5]"
                >
                  <span>View Project</span>
                  <ArrowUpRightIcon className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </a>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* PLAYGROUND SECTION */}
      <section
        id="playground"
        className="mx-auto max-w-[1440px] scroll-mt-8 px-[4.2%] py-20 md:py-24"
      >
        <div
          data-scroll-divider
          className="mb-14 h-px w-full bg-black/12"
        />

        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p
              data-scroll-fade
              className="font-mono-tech text-xs uppercase tracking-[0.14em] text-[#6a6c72]"
            >
              Playground
            </p>
            <h2 className="mt-3 text-2xl font-bold tracking-[-0.03em] md:text-3xl">
              <span className="block overflow-hidden">
                <span data-scroll-clip className="block">
                  Experiments &amp; Lab Notes
                  <span className="text-[#1a46f5]">.</span>
                </span>
              </span>
            </h2>
          </div>
          <p data-scroll-fade className="max-w-md text-sm text-[#52545a]">
            Interactive WebGL studies, canvas typography, and security prototypes.
          </p>
        </div>

        <div
          data-scroll-stagger-group
          className="mt-10 grid gap-5 md:grid-cols-3"
        >
          {PLAYGROUND_EXPERIMENTS.map((exp) => (
            <div
              key={exp.id}
              data-scroll-stagger-item
              className="rounded-xl border border-black/10 bg-white/35 p-6 transition-colors hover:border-[#1a46f5]/35 hover:bg-white/60"
            >
              <span className="font-mono-tech text-[11px] text-[#1a46f5]">
                LAB // {exp.id}
              </span>
              <h3 className="mt-3 text-base font-semibold tracking-[-0.015em]">
                {exp.label}
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-[#52545a]">
                {exp.note}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* CONTACT SECTION */}
      <section
        id="contact"
        className="mx-auto max-w-[1440px] scroll-mt-8 px-[4.2%] py-24 md:py-28"
      >
        <div
          data-scroll-divider
          className="mb-14 h-px w-full bg-black/12"
        />

        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <div>
            <p
              data-scroll-fade
              className="font-mono-tech text-xs uppercase tracking-[0.14em] text-[#6a6c72]"
            >
              04 / 04 — Contact
            </p>
            <h2 className="mt-3 text-3xl font-bold tracking-[-0.03em] md:text-5xl">
              <span className="block overflow-hidden">
                <span data-scroll-clip className="block">
                  Let&apos;s build something solid
                  <span className="text-[#1a46f5]">.</span>
                </span>
              </span>
            </h2>
            <p data-scroll-fade className="mt-4 max-w-lg text-sm text-[#52545a]">
              {siteConfig.availability.text} — reach out via GitHub or LinkedIn to
              discuss software engineering, security, or collaboration.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {siteConfig.socials.map((social) => (
              <a
                key={social.name}
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                data-scroll-scale
                className="inline-flex h-12 items-center gap-2.5 rounded-full border border-black/15 bg-white/50 px-6 text-sm font-medium text-[#111114] transition-colors hover:border-[#1a46f5] hover:text-[#1a46f5]"
              >
                {social.name === "GitHub" ? (
                  <GitHubIcon className="h-4 w-4" />
                ) : (
                  <LinkedInIcon className="h-4 w-4" />
                )}
                <span>{social.name}</span>
                <ArrowUpRightIcon className="h-3.5 w-3.5" />
              </a>
            ))}
          </div>
        </div>

        <footer
          data-scroll-stagger-group
          className="mt-16 flex flex-col items-start justify-between gap-3 border-t border-black/10 pt-8 text-xs text-[#6a6c72] sm:flex-row sm:items-center"
        >
          <span data-scroll-stagger-item>
            © {new Date().getFullYear()} {siteConfig.name}. All rights reserved.
          </span>
          <span data-scroll-stagger-item className="font-mono-tech">
            {siteConfig.location.city}
          </span>
        </footer>
      </section>
    </div>
  );
}
