"use client";

import { useState } from "react";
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
 * Ready for real screenshots, descriptions, tech tags, GitHub repo URL, Live URL,
 * and optional one-click copyable Live Demo credentials.
 */
export function ProjectInfoPanel({ project, onClose }: ProjectInfoPanelProps) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const handleCopy = async (key: string, value: string) => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(value);
      } else {
        const ta = document.createElement("textarea");
        ta.value = value;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
      }
      setCopiedKey(key);
      window.setTimeout(() => {
        setCopiedKey((cur) => (cur === key ? null : cur));
      }, 1400);
    } catch {
      // Ignore clipboard failure silently
    }
  };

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
          className="pointer-events-auto absolute right-4 bottom-16 z-40 flex max-h-[80vh] w-[calc(100%-2rem)] max-w-[420px] flex-col overflow-hidden rounded-2xl border border-black/14 bg-white/94 shadow-[0_18px_48px_rgba(14,14,22,0.14)] backdrop-blur-md sm:right-6 lg:right-[4.3%] lg:bottom-[10%]"
        >
          {/* Mini browser header bar */}
          <div className="flex shrink-0 items-center justify-between border-b border-black/8 bg-white/85 px-4 py-2.5">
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

          <div className="overflow-y-auto">
            {/* Preview Area (placeholder or real screenshot when provided) */}
            <div className="relative h-[138px] w-full overflow-hidden border-b border-black/8 bg-gradient-to-br from-[#f3f5fa] via-[#e4e9f5] to-[#d6e0f8]">
              {project.previewImage ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={project.previewImage}
                  alt={project.title}
                  className="h-full w-full object-cover object-top"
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

            {/* Metadata, Demo Accounts & Working Actions */}
            <div className="p-5">
              <h3 className="text-xl font-bold tracking-[-0.025em] text-[#0c0c0e]">
                {project.title}
              </h3>
              <p className="mt-1 text-[13px] leading-relaxed text-[#4f525a]">
                {project.description}
              </p>

              {/* Technology tags */}
              {project.technologies.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1.5">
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

              {/* Optional Live Demo Credentials (shown cleanly after clicking the card) */}
              {project.demoInfo && (
                <div className="mt-4 rounded-xl border border-black/10 bg-[#f6f7fb] p-3">
                  <div className="flex items-center justify-between gap-2 border-b border-black/8 pb-2">
                    <span className="font-mono-tech text-[10px] font-semibold uppercase tracking-[0.08em] text-[#1a46f5]">
                      {project.demoInfo.title}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        handleCopy("password", project.demoInfo!.password)
                      }
                      className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-black/10 bg-white px-2 py-0.5 font-mono-tech text-[10px] font-medium text-[#111114] transition-colors hover:border-[#1a46f5] hover:text-[#1a46f5]"
                      title="Copy shared demo password"
                    >
                      <span>
                        {copiedKey === "password"
                          ? "Copied!"
                          : `Pass: ${project.demoInfo.password}`}
                      </span>
                    </button>
                  </div>

                  <ul className="mt-2 space-y-1.5">
                    {project.demoInfo.accounts.map((acc) => (
                      <li
                        key={acc.role}
                        className="flex items-center justify-between gap-2 text-[11px]"
                      >
                        <span className="truncate text-[#4a4d57]">
                          {acc.role}
                        </span>
                        {acc.email ? (
                          <button
                            type="button"
                            onClick={() => handleCopy(acc.email!, acc.email!)}
                            className="shrink-0 cursor-pointer rounded bg-white px-1.5 py-0.5 font-mono-tech text-[10px] font-medium text-[#111114] ring-1 ring-black/8 transition-colors hover:text-[#1a46f5] hover:ring-[#1a46f5]/40"
                            title={`Copy ${acc.email}`}
                          >
                            {copiedKey === acc.email ? "Copied!" : acc.email}
                          </button>
                        ) : acc.href ? (
                          <a
                            href={acc.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex shrink-0 items-center gap-1 font-mono-tech text-[10px] font-medium text-[#1a46f5] hover:underline"
                          >
                            <span>{acc.linkLabel ?? "Visit"}</span>
                            <ArrowUpRightIcon className="h-3 w-3" />
                          </a>
                        ) : null}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Independently configurable action links */}
              <div className="mt-4 flex flex-wrap items-center gap-2.5">
                {project.liveUrl &&
                  (/^https?:\/\//.test(project.liveUrl) ? (
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#0d0d0f] px-4 text-xs font-medium text-white transition-colors hover:bg-[#1a46f5]"
                    >
                      <span>Live Preview</span>
                      <ArrowUpRightIcon className="h-3.5 w-3.5" />
                    </a>
                  ) : (
                    <Link
                      href={project.liveUrl}
                      className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#0d0d0f] px-4 text-xs font-medium text-white transition-colors hover:bg-[#1a46f5]"
                    >
                      <span>Live Preview</span>
                      <ArrowUpRightIcon className="h-3.5 w-3.5" />
                    </Link>
                  ))}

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
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
