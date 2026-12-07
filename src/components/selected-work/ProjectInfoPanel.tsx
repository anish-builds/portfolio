"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import type { Project } from "@/data/projects";
import { ArrowUpRightIcon, GitHubIcon } from "@/components/hero/Icons";

interface ProjectInfoPanelProps {
  project: Project | null;
  onClose: () => void;
}

/**
 * Expanded editorial presentation panel when a 3D project browser card is selected.
 * Ready for real screenshots, descriptions, tech tags, GitHub repo URL, and Live URL.
 */
export function ProjectInfoPanel({ project, onClose }: ProjectInfoPanelProps) {
  return (
    <AnimatePresence>
      {project && (
        <motion.aside
          key={project.id}
          initial={{ opacity: 0, y: 18, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 12, scale: 0.97 }}
          transition={{ type: "spring", stiffness: 360, damping: 28 }}
          role="dialog"
          aria-label={`${project.title} details`}
          className="pointer-events-auto absolute right-4 bottom-16 z-40 w-[calc(100%-2rem)] max-w-[390px] overflow-hidden rounded-2xl border border-black/14 bg-white/92 shadow-[0_18px_48px_rgba(14,14,22,0.12)] backdrop-blur-md sm:right-6 lg:right-[4.3%] lg:bottom-[14%]"
        >
          {/* Mini browser header bar */}
          <div className="flex items-center justify-between border-b border-black/8 bg-white/80 px-4 py-2.5">
            <div className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-black/15" />
              <span className="h-2 w-2 rounded-full bg-black/15" />
              <span className="h-2 w-2 rounded-full bg-[#1a46f5]" />
              <span className="ml-2 font-mono-tech text-[10px] uppercase tracking-[0.08em] text-[#63656c]">
                {project.indexLabel}
              </span>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close project details"
              className="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-full text-sm text-black/55 transition-colors hover:bg-black/8 hover:text-black"
            >
              ×
            </button>
          </div>

          {/* Preview Area (placeholder or real screenshot when provided) */}
          <div className="relative h-[132px] w-full overflow-hidden border-b border-black/8 bg-gradient-to-br from-[#f3f5fa] via-[#e4e9f5] to-[#d6e0f8]">
            {project.previewImage ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={project.previewImage}
                alt={project.title}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center px-4 text-center">
                <span className="font-mono-tech text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[#1a46f5]">
                  PROJECT PREVIEW — COMING SOON
                </span>
                <span className="mt-1 font-mono-tech text-[10px] uppercase tracking-[0.08em] text-[#5c606b]">
                  CONTENT WILL BE ADDED
                </span>
              </div>
            )}
          </div>

          {/* Metadata & Working Actions */}
          <div className="p-5">
            <h3 className="text-xl font-bold tracking-[-0.025em] text-[#0c0c0e]">
              {project.title}
            </h3>
            <p className="mt-1.5 text-[13px] leading-relaxed text-[#4f525a]">
              {project.description}
            </p>

            {/* Technology tags */}
            {project.technologies.length > 0 && (
              <div className="mt-3.5 flex flex-wrap gap-1.5">
                {project.technologies.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-full border border-black/10 bg-black/[0.04] px-2.5 py-0.5 font-mono-tech text-[10.5px] text-[#282a30]"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            )}

            {/* Independently configurable action links */}
            <div className="mt-5 flex flex-wrap items-center gap-2.5">
              {project.liveUrl && (
                <Link
                  href={project.liveUrl}
                  className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#0d0d0f] px-4 text-xs font-medium text-white transition-colors hover:bg-[#1a46f5]"
                >
                  <span>Live Preview</span>
                  <ArrowUpRightIcon className="h-3.5 w-3.5" />
                </Link>
              )}

              {project.githubUrl && (
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-9 items-center gap-1.5 rounded-full border border-black/14 bg-white px-4 text-xs font-medium text-[#111114] transition-colors hover:border-[#1a46f5] hover:text-[#1a46f5]"
                >
                  <GitHubIcon className="h-3.5 w-3.5" />
                  <span>{project.temporary ? "GitHub Profile" : "GitHub"}</span>
                </a>
              )}
            </div>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
