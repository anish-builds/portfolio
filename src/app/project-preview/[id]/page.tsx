import Link from "next/link";
import { notFound } from "next/navigation";
import { getProjectById, PROJECTS } from "@/data/projects";
import { ADMonogram, ArrowUpRightIcon } from "@/components/hero/Icons";

export function generateStaticParams() {
  return PROJECTS.map((p) => ({ id: p.id }));
}

export default async function ProjectPreviewPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const project = getProjectById(id);

  if (!project) {
    notFound();
  }

  return (
    <main className="hero-bg-surface relative flex min-h-[100svh] w-full flex-col justify-between overflow-hidden px-6 py-8 text-[#0d0d0e] sm:px-[5%] sm:py-10">
      {/* Subtle architectural grid lines */}
      <div className="pointer-events-none absolute inset-0 z-0" aria-hidden="true">
        <div className="hero-grain absolute inset-0" />
        <div className="absolute inset-y-0 left-[14%] w-px bg-[var(--grid-line)]" />
        <div className="hidden md:block absolute inset-y-0 left-[86%] w-px bg-[var(--grid-line)]" />
      </div>

      {/* Top Bar */}
      <header className="relative z-10 flex items-center justify-between">
        <Link
          href="/#work"
          className="inline-flex items-center gap-3 text-[#0e0e10] transition-opacity hover:opacity-75"
          aria-label="Return to Anish Dahal Portfolio"
        >
          <ADMonogram className="h-[26px] w-auto" />
        </Link>
        <span className="inline-flex items-center gap-2 font-mono-tech text-[11px] uppercase tracking-[0.08em] text-[#4c4e55]">
          <span className="h-2 w-2 rounded-[2px] bg-[#1a46f5]" />
          {project.indexLabel} — PROJECT PREVIEW
        </span>
      </header>

      {/* Center Editorial Preview Notice */}
      <section className="relative z-10 mx-auto my-auto flex max-w-xl flex-col items-start py-16">
        <p className="font-mono-tech text-[11px] font-medium uppercase tracking-[0.12em] text-[#1a46f5]">
          PROJECT PREVIEW
        </p>

        <h1 className="mt-3 text-4xl font-bold tracking-[-0.04em] text-[#0c0c0e] sm:text-6xl">
          {project.title}
          <span className="text-[#1a46f5]">.</span>
        </h1>

        <p className="mt-5 font-mono-tech text-sm leading-relaxed text-[#45474d] sm:text-base">
          Live project link will be connected soon.
        </p>

        <div className="mt-8 flex flex-wrap items-center gap-3.5">
          <Link
            href="/#work"
            className="inline-flex h-11 items-center gap-2.5 rounded-full bg-[#0d0d0f] px-6 text-sm font-medium text-white transition-colors hover:bg-[#1a46f5]"
          >
            <span aria-hidden="true">←</span>
            <span>Return to Selected Work</span>
          </Link>

          {project.githubUrl && (
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-11 items-center gap-2 rounded-full border border-black/15 bg-white/55 px-5 text-sm font-medium text-[#111114] transition-colors hover:border-[#1a46f5] hover:text-[#1a46f5]"
            >
              <span>{project.temporary ? "GitHub Profile" : "View Repository"}</span>
              <ArrowUpRightIcon className="h-3.5 w-3.5" />
            </a>
          )}
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 flex items-center justify-between border-t border-black/10 pt-5 font-mono-tech text-[11px] text-[#6a6c72]">
        <span>ANISH DAHAL — PORTFOLIO</span>
        <span>TEMPORARY PREVIEW ROUTE</span>
      </footer>
    </main>
  );
}
