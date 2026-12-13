import React, { useRef, useState } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import {
  ArrowUpRight,
  Camera,
  ChevronDown,
  ChevronUp,
  Cpu,
  Pencil,
  Plus,
  ShieldCheck,
} from 'lucide-react';
import type { ProjectItem } from '../../types/portfolio';
import { FadeIn, LiveProjectButton } from '../motion/MotionPrimitives';
import { ProjectDetailModal } from '../modals/ProjectDetailModal';

interface StickyProjectCardProps {
  project: ProjectItem;
  index: number;
  total: number;
  isAdmin: boolean;
  uploadingCover: boolean;
  onSelect: (project: ProjectItem, startInEdit?: boolean) => void;
  onQuickCoverUpload: (projectId: string, file: File) => void;
}

function StickyProjectCard({
  project,
  index,
  total,
  isAdmin,
  uploadingCover,
  onSelect,
  onQuickCoverUpload,
}: StickyProjectCardProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'start start'],
  });

  const targetScale = 1 - (total - 1 - index) * 0.03;
  const scale = useTransform(scrollYProgress, [0, 1], [1, targetScale]);

  return (
    <div
      ref={containerRef}
      className="sticky top-20 sm:top-24 md:top-28 mb-10 sm:mb-14 min-h-[78vh] flex items-start justify-center"
      style={{ paddingTop: `${index * 20}px` }}
    >
      <motion.article
        style={{ scale }}
        className="w-full max-w-6xl rounded-[36px] sm:rounded-[48px] md:rounded-[56px] border-2 border-[#D7E2EA] bg-[#0C0C0C] p-5 sm:p-7 md:p-9 shadow-[0_24px_80px_rgba(0,0,0,0.75)]"
      >
        {/* Top Row: Number, Category + Name, Admin Quick Edit + View Details */}
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between pb-6 border-b border-[#D7E2EA]/15">
          <div className="flex items-baseline gap-4 sm:gap-6 min-w-0">
            <span
              className="font-black leading-none tracking-tight text-[#D7E2EA] tabular-nums shrink-0"
              style={{ fontSize: 'clamp(2.5rem, 6vw, 5.5rem)' }}
            >
              {project.number}
            </span>
            <div className="min-w-0">
              <p className="text-xs sm:text-sm font-medium uppercase tracking-[0.18em] text-[#BBCCD7]/75">
                {project.category} · {project.subtitle}
              </p>
              <h3
                className="mt-1 font-bold uppercase tracking-tight text-white leading-tight"
                style={{ fontSize: 'clamp(1.25rem, 2.5vw, 2.25rem)' }}
              >
                {project.name}
              </h3>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {isAdmin && (
              <button
                type="button"
                onClick={() => onSelect(project, true)}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#D7E2EA]/35 px-4 py-2 text-xs font-medium uppercase tracking-wider text-white hover:bg-white/10 cursor-pointer"
              >
                <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Edit</span>
              </button>
            )}
            <LiveProjectButton
              onClick={() => onSelect(project, false)}
              label="View Case Study"
            />
          </div>
        </div>

        {/* Bottom Row: Reference 40% / 60% Rounded Media & Architectural Grid */}
        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-12 md:gap-5">
          {/* Left Column (40% -> 5 cols): 2 stacked rounded cards */}
          <div className="flex flex-col gap-4 md:col-span-5">
            {/* Top Left: Problem & Overview Summary Card */}
            <button
              type="button"
              onClick={() => onSelect(project, false)}
              className="group relative flex flex-col justify-between overflow-hidden rounded-[28px] sm:rounded-[36px] border border-[#D7E2EA]/18 bg-[#14161B] p-5 sm:p-6 text-left transition-colors hover:border-[#D7E2EA]/40 cursor-pointer"
              style={{ minHeight: 'clamp(150px, 16vw, 215px)' }}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-widest text-[#BBCCD7]">
                  Overview
                </span>
                <ArrowUpRight
                  className="h-4 w-4 text-[#D7E2EA]/60 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white"
                  aria-hidden="true"
                />
              </div>
              <p className="mt-3 text-sm sm:text-[15px] font-light leading-relaxed text-[#D7E2EA]/90">
                {project.shortDescription}
              </p>
              <p className="mt-3 text-xs font-mono-tabular text-[#BBCCD7]/75 truncate">
                {project.technologies.join(' · ')}
              </p>
            </button>

            {/* Bottom Left: Key Features & Uploaded Screenshot Preview */}
            <button
              type="button"
              onClick={() => onSelect(project, false)}
              className="group relative flex flex-1 flex-col justify-between overflow-hidden rounded-[28px] sm:rounded-[36px] border border-[#D7E2EA]/18 bg-[#121318] p-5 sm:p-6 text-left transition-colors hover:border-[#D7E2EA]/40 cursor-pointer"
              style={{ minHeight: 'clamp(170px, 20vw, 275px)' }}
            >
              {project.screenshots.length > 0 ? (
                <>
                  <img
                    src={project.screenshots[0]}
                    alt={`${project.name} screenshot`}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0C0C0C]/90 via-[#0C0C0C]/35 to-transparent" />
                </>
              ) : (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 opacity-60"
                  style={{
                    background: `radial-gradient(circle at 90% 10%, ${project.accentColor}26 0%, transparent 65%)`,
                  }}
                />
              )}

              <div className="relative z-10 flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-widest text-[#BBCCD7]">
                  Key Capabilities
                </span>
                <Cpu className="h-4 w-4 text-[#BBCCD7]/70" aria-hidden="true" />
              </div>

              <ul className="relative z-10 mt-3 space-y-2 text-xs sm:text-sm font-light text-[#D7E2EA]/90">
                {project.keyFeatures.slice(0, 3).map((feat, fIdx) => (
                  <li key={fIdx} className="leading-snug">
                    {feat}
                  </li>
                ))}
              </ul>

              <div className="relative z-10 mt-4 flex items-center justify-between text-xs font-medium uppercase tracking-wider text-white/80">
                <span>Click to inspect architecture &amp; links</span>
                <ShieldCheck className="h-4 w-4 text-[#BBCCD7]" aria-hidden="true" />
              </div>
            </button>
          </div>

          {/* Right Column (60% -> 7 cols): Tall 3D Visual Showcase */}
          <div className="group relative overflow-hidden rounded-[28px] sm:rounded-[40px] md:rounded-[48px] border border-[#D7E2EA]/18 bg-[#121316] md:col-span-7 min-h-[260px] sm:min-h-[360px] md:min-h-[490px]">
            <button
              type="button"
              onClick={() => onSelect(project, false)}
              aria-label={`Open full details for ${project.name}`}
              className="block h-full w-full cursor-pointer text-left"
            >
              {project.heroVisual ? (
                <img
                  src={project.heroVisual}
                  alt={`${project.name} 3D architectural visualization`}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              ) : (
                <div
                  className="flex h-full w-full items-center justify-center p-8"
                  style={{
                    background: `radial-gradient(circle at 50% 45%, ${project.accentColor}30, #0C0C0C 72%)`,
                  }}
                >
                  <span className="text-2xl font-black uppercase tracking-tight text-white/80">
                    {project.name}
                  </span>
                </div>
              )}

              <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between bg-gradient-to-t from-[#0C0C0C]/90 via-[#0C0C0C]/40 to-transparent p-6 sm:p-8">
                <div>
                  <p className="text-xs font-medium uppercase tracking-widest text-[#BBCCD7]">
                    Problem · Solution · Stack
                  </p>
                  <p className="mt-1 text-base sm:text-lg font-semibold text-white">
                    Open Detailed Project View
                  </p>
                </div>
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#D7E2EA]/40 bg-[#0C0C0C]/70 text-white transition-transform duration-200 group-hover:scale-110">
                  <ArrowUpRight className="h-5 w-5" aria-hidden="true" />
                </span>
              </div>
            </button>

            {isAdmin && (
              <div className="absolute right-4 top-4 z-20">
                <input
                  id={`project-cover-${project.id}`}
                  type="file"
                  accept="image/*"
                  disabled={uploadingCover}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                    const file = e.target.files?.[0];
                    if (file) onQuickCoverUpload(project.id, file);
                    e.target.value = '';
                  }}
                  className="hidden"
                />
                <button
                  type="button"
                  disabled={uploadingCover}
                  onClick={(e) => {
                    e.stopPropagation();
                    const el = document.getElementById(
                      `project-cover-${project.id}`,
                    ) as HTMLInputElement | null;
                    el?.click();
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#E879F9]/70 bg-[#0C0C0C]/90 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-white backdrop-blur-md hover:bg-[#B600A8]/60 disabled:opacity-50 transition-colors cursor-pointer"
                >
                  <Camera className="h-3.5 w-3.5 text-[#E879F9]" aria-hidden="true" />
                  <span>{uploadingCover ? 'Uploading...' : 'Change Cover Image'}</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </motion.article>
    </div>
  );
}

interface ProjectsSectionProps {
  projects: ProjectItem[];
  isAdmin: boolean;
  onSaveProjects: (updated: ProjectItem[]) => Promise<void>;
  onUploadAsset: (file: File) => Promise<string>;
}

export function ProjectsSection({
  projects,
  isAdmin,
  onSaveProjects,
  onUploadAsset,
}: ProjectsSectionProps) {
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [modalInitialEdit, setModalInitialEdit] = useState(false);
  const [showMoreProjects, setShowMoreProjects] = useState(false);
  const [uploadingCoverId, setUploadingCoverId] = useState<string | null>(null);

  const featuredProjects = projects.filter((p) => p.featured);
  const additionalProjects = projects.filter((p) => !p.featured);
  const activeProject = projects.find((p) => p.id === selectedProjectId) || null;

  const renumberProjects = (list: ProjectItem[]): ProjectItem[] =>
    list.map((p, i) => ({
      ...p,
      number: String(i + 1).padStart(2, '0'),
    }));

  const handleUpdateProject = async (updatedItem: ProjectItem) => {
    const next = projects.map((p) => (p.id === updatedItem.id ? updatedItem : p));
    await onSaveProjects(next);
  };

  const handleDeleteProject = async (id: string) => {
    const next = renumberProjects(projects.filter((p) => p.id !== id));
    await onSaveProjects(next);
    setSelectedProjectId(null);
  };

  const handleAddProject = async () => {
    const newId = `proj-${Date.now()}`;
    const newProject: ProjectItem = {
      id: newId,
      number: String(projects.length + 1).padStart(2, '0'),
      name: 'New Project Title',
      subtitle: 'Project Subtitle',
      category: 'AI / Full-Stack',
      shortDescription: 'Describe the project overview and real-world impact here.',
      problemStatement: 'Describe the core problem this project addresses.',
      solution: 'Describe the solution architecture and approach.',
      technologies: ['React', 'TypeScript', 'Python'],
      keyFeatures: ['Key capability 1', 'Key capability 2'],
      heroVisual: '',
      screenshots: [],
      githubUrl: '',
      liveDemoUrl: '',
      accentColor: '#B600A8',
      featured: true,
    };
    await onSaveProjects([...projects, newProject]);
    setModalInitialEdit(true);
    setSelectedProjectId(newId);
  };

  const handleQuickCoverUpload = async (projectId: string, file: File) => {
    setUploadingCoverId(projectId);
    try {
      const url = await onUploadAsset(file);
      const next = projects.map((p) =>
        p.id === projectId ? { ...p, heroVisual: url } : p,
      );
      await onSaveProjects(next);
    } catch {
      // Error feedback is already displayed via the global error toast
    } finally {
      setUploadingCoverId(null);
    }
  };

  return (
    <section
      id="projects"
      className="relative z-20 -mt-10 sm:-mt-12 md:-mt-14 w-full rounded-t-[40px] sm:rounded-t-[50px] md:rounded-t-[60px] bg-[#0C0C0C] px-5 sm:px-8 md:px-10 pt-20 sm:pt-24 md:pt-32 pb-20"
    >
      <div className="mx-auto max-w-6xl">
        <FadeIn delay={0} y={40}>
          <div className="text-center mb-14 sm:mb-20">
            <h2
              className="hero-heading font-black uppercase leading-none tracking-tight"
              style={{ fontSize: 'clamp(3rem, 11vw, 150px)' }}
            >
              PROJECTS
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-sm sm:text-base font-light text-[#BBCCD7]/80">
              AI-powered healthcare, cooperative intelligence, emergency response, and
              autonomous agent security systems built for real-world impact.
            </p>
            {isAdmin && (
              <div className="mt-6 flex justify-center">
                <button
                  type="button"
                  onClick={handleAddProject}
                  className="contact-btn-surface inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-xs font-semibold uppercase tracking-widest text-white cursor-pointer"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>Add New Project</span>
                </button>
              </div>
            )}
          </div>
        </FadeIn>

        {/* Reference Sticky-Stacking Cards */}
        <div className="relative">
          {featuredProjects.map((project, idx) => (
            <StickyProjectCard
              key={project.id}
              project={project}
              index={idx}
              total={featuredProjects.length}
              isAdmin={isAdmin}
              uploadingCover={uploadingCoverId === project.id}
              onSelect={(p, editMode) => {
                setModalInitialEdit(Boolean(editMode));
                setSelectedProjectId(p.id);
              }}
              onQuickCoverUpload={handleQuickCoverUpload}
            />
          ))}
        </div>

        {/* Additional Verified Builds from Shwetha V's Resume */}
        {additionalProjects.length > 0 && (
          <div className="mt-16 border-t border-[#D7E2EA]/15 pt-12">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h3 className="text-xl sm:text-2xl font-bold uppercase tracking-tight text-white">
                  Additional Engineering &amp; Hackathon Builds
                </h3>
                <p className="mt-1 text-xs sm:text-sm font-light text-[#BBCCD7]/75">
                  Verified systems from Shwetha V&rsquo;s academic &amp; hackathon portfolio
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowMoreProjects((v) => !v)}
                aria-expanded={showMoreProjects}
                className="inline-flex items-center gap-2 rounded-full border border-[#D7E2EA]/35 px-5 py-2.5 text-xs font-medium uppercase tracking-widest text-[#D7E2EA] hover:bg-[#D7E2EA]/10 transition-colors cursor-pointer"
              >
                <span>
                  {showMoreProjects
                    ? 'Hide Additional Builds'
                    : `Explore ${additionalProjects.length} More Projects`}
                </span>
                {showMoreProjects ? (
                  <ChevronUp className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <ChevronDown className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>

            {showMoreProjects && (
              <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2">
                {additionalProjects.map((proj) => (
                  <div
                    key={proj.id}
                    className="group relative flex flex-col justify-between overflow-hidden rounded-[28px] border border-[#D7E2EA]/20 bg-[#121317] p-6 text-left transition-all duration-200 hover:-translate-y-1 hover:border-[#D7E2EA]/45"
                  >
                    {proj.heroVisual && (
                      <div className="mb-4 overflow-hidden rounded-2xl border border-[#D7E2EA]/12">
                        <img
                          src={proj.heroVisual}
                          alt={proj.name}
                          className="h-36 w-full object-cover"
                          referrerPolicy="no-referrer"
                        />
                      </div>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setModalInitialEdit(false);
                        setSelectedProjectId(proj.id);
                      }}
                      className="text-left cursor-pointer"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono-tabular text-xs text-[#BBCCD7]/75">
                          {proj.number} · {proj.category}
                        </span>
                        <ArrowUpRight
                          className="h-4 w-4 text-[#D7E2EA]/60 group-hover:text-white"
                          aria-hidden="true"
                        />
                      </div>
                      <h4 className="mt-2 text-lg sm:text-xl font-bold uppercase tracking-tight text-white">
                        {proj.name}
                      </h4>
                      <p className="mt-2 text-sm font-light leading-relaxed text-[#D7E2EA]/80">
                        {proj.shortDescription}
                      </p>
                      <p className="mt-4 font-mono-tabular text-xs text-[#BBCCD7]/70">
                        {proj.technologies.join(' · ')}
                      </p>
                    </button>
                    {isAdmin && (
                      <div className="mt-4 flex items-center gap-2 border-t border-[#D7E2EA]/12 pt-3">
                        <label className="inline-flex items-center gap-1 rounded-full border border-[#D7E2EA]/25 px-3 py-1 text-[11px] uppercase tracking-wider text-white hover:bg-white/10 cursor-pointer">
                          <Camera className="h-3 w-3" />
                          <span>{uploadingCoverId === proj.id ? 'Uploading...' : 'Cover Photo'}</span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                              const f = e.target.files?.[0];
                              if (f) handleQuickCoverUpload(proj.id, f);
                              e.target.value = '';
                            }}
                            className="sr-only"
                          />
                        </label>
                        <button
                          type="button"
                          onClick={() => {
                            setModalInitialEdit(true);
                            setSelectedProjectId(proj.id);
                          }}
                          className="inline-flex items-center gap-1 rounded-full border border-[#D7E2EA]/25 px-3 py-1 text-[11px] uppercase tracking-wider text-white hover:bg-white/10 cursor-pointer"
                        >
                          <Pencil className="h-3 w-3" />
                          <span>Edit</span>
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {activeProject && (
        <ProjectDetailModal
          project={activeProject}
          isAdmin={isAdmin}
          initialEdit={modalInitialEdit}
          onClose={() => {
            setSelectedProjectId(null);
            setModalInitialEdit(false);
          }}
          onSave={handleUpdateProject}
          onDelete={handleDeleteProject}
          onUploadAsset={onUploadAsset}
        />
      )}
    </section>
  );
}
