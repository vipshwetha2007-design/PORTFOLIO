import React, { useState } from 'react';
import {
  Download,
  ExternalLink,
  Eye,
  FileText,
  Upload,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type { PortfolioData, ResumeData } from '../../types/portfolio';
import { FadeIn } from '../motion/MotionPrimitives';
import { PdfCanvasViewer } from '../PdfCanvasViewer';

interface ResumeSectionProps {
  resume: ResumeData;
  portfolio: PortfolioData;
  isAdmin: boolean;
  onReplaceResume: (file: File) => Promise<void>;
}

export function ResumeSection({
  resume,
  portfolio,
  isAdmin,
  onReplaceResume,
}: ResumeSectionProps) {
  const [zoom, setZoom] = useState(100);
  const [showInlinePdf, setShowInlinePdf] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    setUploading(true);
    try {
      await onReplaceResume(file);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to replace resume PDF.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const featuredProjects = portfolio.projects.filter((p) => p.featured).slice(0, 4);

  return (
    <section
      id="resume"
      className="relative w-full bg-[#0C0C0C] px-5 sm:px-8 md:px-10 py-24 sm:py-28 border-t border-[#D7E2EA]/10"
    >
      <div className="mx-auto max-w-5xl">
        <FadeIn delay={0} y={40}>
          <div className="text-center mb-12 sm:mb-16">
            <h2
              className="hero-heading font-black uppercase leading-none tracking-tight"
              style={{ fontSize: 'clamp(2.8rem, 10vw, 136px)' }}
            >
              MY RESUME
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-sm sm:text-base font-light text-[#BBCCD7]/80">
              Inspect {portfolio.hero.brandName}&rsquo;s curriculum vitae highlights, load the live embedded PDF preview, or download the original document.
            </p>
          </div>
        </FadeIn>

        <FadeIn delay={0.1} y={24}>
          <div className="overflow-hidden rounded-[36px] border border-[#D7E2EA]/22 bg-[#121318]">
            {/* Action Bar */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#D7E2EA]/15 px-6 py-5">
              <div className="flex items-center gap-3 min-w-0">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#D7E2EA]/20 bg-[#1B1D26] text-[#BBCCD7]">
                  <FileText className="h-5 w-5" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm sm:text-base font-semibold text-white">
                    {resume.fileName}
                  </p>
                  <p className="font-mono-tabular text-xs text-[#BBCCD7]/70">
                    Updated {new Date(resume.updatedAt).toLocaleDateString()}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                {showInlinePdf && (
                  <div className="hidden sm:flex items-center gap-1 rounded-full border border-[#D7E2EA]/20 bg-[#0C0C0C] px-2 py-1">
                    <button
                      type="button"
                      onClick={() => setZoom((z) => Math.max(75, z - 25))}
                      aria-label="Zoom out resume"
                      className="rounded-full p-1 text-[#D7E2EA] hover:bg-white/10 cursor-pointer"
                    >
                      <ZoomOut className="h-4 w-4" />
                    </button>
                    <span className="font-mono-tabular min-w-[44px] text-center text-xs text-white">
                      {zoom}%
                    </span>
                    <button
                      type="button"
                      onClick={() => setZoom((z) => Math.min(150, z + 25))}
                      aria-label="Zoom in resume"
                      className="rounded-full p-1 text-[#D7E2EA] hover:bg-white/10 cursor-pointer"
                    >
                      <ZoomIn className="h-4 w-4" />
                    </button>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => setShowInlinePdf((prev) => !prev)}
                  className="inline-flex items-center gap-2 rounded-full border border-[#D7E2EA]/40 px-5 py-2.5 text-xs font-semibold uppercase tracking-widest text-white hover:bg-white/10 whitespace-nowrap cursor-pointer"
                >
                  <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{showInlinePdf ? 'Summary View' : 'Inline PDF Preview'}</span>
                </button>

                <a
                  href={resume.fileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-[#D7E2EA]/40 px-5 py-2.5 text-xs font-semibold uppercase tracking-widest text-white hover:bg-white/10 whitespace-nowrap"
                >
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Open Resume</span>
                </a>

                <a
                  href={resume.fileUrl}
                  download={resume.fileName || 'SHWETHA_V_Resume.pdf'}
                  className="contact-btn-surface inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-xs font-semibold uppercase tracking-widest text-white whitespace-nowrap"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Download Resume</span>
                </a>

                {isAdmin && (
                  <label className="inline-flex items-center gap-2 rounded-full border border-[#E879F9]/50 bg-[#B600A8]/15 px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-white hover:bg-[#B600A8]/25 cursor-pointer whitespace-nowrap">
                    <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{uploading ? 'Uploading...' : 'Replace Resume PDF'}</span>
                    <input
                      type="file"
                      accept="application/pdf,.pdf"
                      disabled={uploading}
                      onChange={handleFileChange}
                      className="sr-only"
                    />
                  </label>
                )}
              </div>
            </div>

            {error && (
              <div className="mx-6 mt-4 rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-200">
                {error}
              </div>
            )}

            {/* Structured Executive Resume Overview or On-Demand Embedded PDF Viewer */}
            <div className="bg-[#090A0D] p-5 sm:p-8">
              {showInlinePdf ? (
                <div className="max-h-[720px] overflow-auto rounded-2xl border border-[#D7E2EA]/15 bg-[#08090B] p-4 sm:p-6">
                  <PdfCanvasViewer
                    url={resume.fileUrl}
                    zoom={zoom}
                    title="Shwetha V Resume"
                    fileName={resume.fileName || 'SHWETHA_V_Resume.pdf'}
                  />
                </div>
              ) : (
                <div className="rounded-2xl border border-[#D7E2EA]/15 bg-[#111319] p-6 sm:p-8 text-left">
                  <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#D7E2EA]/12 pb-6">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#BBCCD7]/75">
                        Curriculum Vitae
                      </p>
                      <h3 className="mt-1 text-2xl sm:text-3xl font-extrabold uppercase tracking-tight text-white">
                        {portfolio.hero.brandName}
                      </h3>
                      <p className="mt-1 text-sm text-[#BBCCD7]">
                        {portfolio.about.education} · {portfolio.about.college}
                      </p>
                    </div>
                    <div className="text-left sm:text-right text-xs text-[#BBCCD7]/80 space-y-1">
                      <p>{portfolio.contact.email}</p>
                      {portfolio.contact.academicEmail && (
                        <p>{portfolio.contact.academicEmail}</p>
                      )}
                      <p>{portfolio.contact.location}</p>
                    </div>
                  </div>

                  <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#BBCCD7]/70">
                          Core Specializations
                        </p>
                        <p className="mt-2 text-sm leading-relaxed text-[#D7E2EA]/90">
                          {portfolio.about.technicalInterests}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#BBCCD7]/70">
                          Experience &amp; Highlights
                        </p>
                        <p className="mt-2 text-sm leading-relaxed text-[#D7E2EA]/90">
                          {portfolio.experiences[0]
                            ? `${portfolio.experiences[0].role} at ${portfolio.experiences[0].organization}. `
                            : ''}
                          {portfolio.about.codingHighlights}
                        </p>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#BBCCD7]/70">
                          Featured Systems Built
                        </p>
                        <ul className="mt-2 space-y-1.5 text-sm text-[#D7E2EA]/90">
                          {featuredProjects.map((proj) => (
                            <li key={proj.id}>
                              • <strong className="text-white">{proj.name}</strong> — {proj.subtitle}
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#BBCCD7]/70">
                          Verified Credentials
                        </p>
                        <p className="mt-2 text-sm leading-relaxed text-[#D7E2EA]/90">
                          {portfolio.certificates.length} verified certifications across NPTEL, Cisco Networking Academy, Deloitte, and Tata job simulations.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </FadeIn>
      </div>
    </section>
  );
}
