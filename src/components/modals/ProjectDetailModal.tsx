import React, { useEffect, useState } from 'react';
import {
  Camera,
  Check,
  ExternalLink,
  Github,
  ImagePlus,
  Pencil,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import type { ProjectItem } from '../../types/portfolio';
import { sanitizeExternalUrl, validateSafeUrl } from '../../utils/validation';

interface ProjectDetailModalProps {
  project: ProjectItem;
  isAdmin: boolean;
  initialEdit?: boolean;
  onClose: () => void;
  onSave: (updated: ProjectItem) => Promise<void>;
  onDelete?: (id: string) => Promise<void>;
  onUploadAsset: (file: File) => Promise<string>;
}

export function ProjectDetailModal({
  project,
  isAdmin,
  initialEdit = false,
  onClose,
  onSave,
  onDelete,
  onUploadAsset,
}: ProjectDetailModalProps) {
  const [editing, setEditing] = useState(initialEdit && isAdmin);
  const [draft, setDraft] = useState<ProjectItem>(project);
  const [saving, setSaving] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [uploadingShot, setUploadingShot] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setDraft(project);
  }, [project]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const handleSave = async () => {
    setError('');
    if (!draft.name.trim()) {
      setError('Project name cannot be empty.');
      return;
    }
    if (!validateSafeUrl(draft.githubUrl) || !validateSafeUrl(draft.liveDemoUrl)) {
      setError('GitHub and Live Demo links must start with http:// or https://.');
      return;
    }
    setSaving(true);
    try {
      await onSave(draft);
      setEditing(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save project.');
    } finally {
      setSaving(false);
    }
  };

  const handleUploadCover = async (
    e: React.ChangeEvent<HTMLInputElement>,
    immediateSave: boolean,
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingCover(true);
    setError('');
    try {
      const url = await onUploadAsset(file);
      if (immediateSave) {
        const next = { ...project, heroVisual: url };
        await onSave(next);
        setDraft(next);
      } else {
        setDraft((prev) => ({ ...prev, heroVisual: url }));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Cover image upload failed.');
    } finally {
      setUploadingCover(false);
      e.target.value = '';
    }
  };

  const handleAddScreenshot = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingShot(true);
    setError('');
    try {
      const url = await onUploadAsset(file);
      const next = { ...project, screenshots: [...project.screenshots, url] };
      await onSave(next);
      setDraft(next);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Screenshot upload failed.');
    } finally {
      setUploadingShot(false);
      e.target.value = '';
    }
  };

  const handleRemoveScreenshot = async (idx: number) => {
    const next = {
      ...project,
      screenshots: project.screenshots.filter((_, i) => i !== idx),
    };
    await onSave(next);
    setDraft(next);
  };

  const handleConfirmDelete = async () => {
    if (!onDelete) return;
    setSaving(true);
    try {
      await onDelete(project.id);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete project.');
    } finally {
      setSaving(false);
    }
  };

  const safeGithub = sanitizeExternalUrl(project.githubUrl);
  const safeDemo = sanitizeExternalUrl(project.liveDemoUrl);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 sm:p-6 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="relative my-auto w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-[32px] border border-[#D7E2EA]/25 bg-[#111216] p-6 sm:p-8 text-[#D7E2EA] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[#D7E2EA]/15 pb-5">
          <div>
            <p className="font-mono-tabular text-xs uppercase tracking-[0.2em] text-[#BBCCD7]/75">
              Project {project.number} · {project.category}
            </p>
            <h3
              id="project-modal-title"
              className="mt-1.5 text-2xl sm:text-3xl font-black uppercase tracking-tight text-white"
            >
              {project.name}
            </h3>
            <p className="mt-1 text-sm font-light text-[#BBCCD7]">{project.subtitle}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {isAdmin && !editing && (
              <>
                <label className="inline-flex items-center gap-1.5 rounded-full border border-[#E879F9]/50 bg-[#B600A8]/15 px-3.5 py-2 text-xs font-medium uppercase tracking-wider text-white hover:bg-[#B600A8]/30 cursor-pointer">
                  <Camera className="h-3.5 w-3.5 text-[#E879F9]" aria-hidden="true" />
                  <span>{uploadingCover ? 'Uploading...' : 'Change Cover'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    disabled={uploadingCover}
                    onChange={(e) => handleUploadCover(e, true)}
                    className="sr-only"
                  />
                </label>
                <button
                  type="button"
                  onClick={() => setEditing(true)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#D7E2EA]/35 px-4 py-2 text-xs font-medium uppercase tracking-wider text-white hover:bg-white/10 cursor-pointer"
                >
                  <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Edit Project</span>
                </button>
              </>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close project details"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#D7E2EA]/25 text-[#D7E2EA] hover:bg-white/10 hover:text-white cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {error && (
          <div className="mt-4 rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-200">
            {error}
          </div>
        )}

        {/* Hero Visual Preview (view mode) */}
        {!editing && project.heroVisual && (
          <div className="mt-6 overflow-hidden rounded-2xl border border-[#D7E2EA]/15 bg-[#0C0C0C]">
            <img
              src={project.heroVisual}
              alt={`${project.name} visual showcase`}
              referrerPolicy="no-referrer"
              className="max-h-[320px] w-full object-cover"
            />
          </div>
        )}

        {editing ? (
          <div className="mt-6 space-y-4">
            {/* Cover Image Upload / Replace Control */}
            <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-[#D7E2EA]/15 bg-[#0C0C0C] p-4">
              {draft.heroVisual ? (
                <img
                  src={draft.heroVisual}
                  alt="Project cover preview"
                  className="h-20 w-32 rounded-xl object-cover border border-[#D7E2EA]/20"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <div className="flex h-20 w-32 items-center justify-center rounded-xl border border-dashed border-[#D7E2EA]/25 text-xs text-[#BBCCD7]/60">
                  No Cover
                </div>
              )}
              <div className="flex-1 min-w-[200px]">
                <p className="text-xs font-semibold uppercase tracking-wider text-white">
                  Project Cover Image
                </p>
                <p className="mt-0.5 text-xs text-[#BBCCD7]/70">
                  Upload a PNG, JPG, or WebP cover image shown on the project card &amp; marquee.
                </p>
                <div className="mt-2.5 flex flex-wrap items-center gap-2">
                  <label className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-[#0C0C0C] hover:bg-[#D7E2EA] cursor-pointer">
                    <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{uploadingCover ? 'Uploading...' : 'Upload Cover Image'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      disabled={uploadingCover}
                      onChange={(e) => handleUploadCover(e, false)}
                      className="sr-only"
                    />
                  </label>
                  {draft.heroVisual && (
                    <button
                      type="button"
                      onClick={() => setDraft({ ...draft, heroVisual: '' })}
                      className="inline-flex items-center gap-1 rounded-full border border-red-400/35 px-3 py-1.5 text-xs uppercase tracking-wider text-red-200 hover:bg-red-500/15 cursor-pointer"
                    >
                      <Trash2 className="h-3 w-3" aria-hidden="true" />
                      <span>Remove</span>
                    </button>
                  )}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#BBCCD7]">
                  Project Name
                </span>
                <input
                  type="text"
                  value={draft.name}
                  onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                  className="mt-1.5 w-full rounded-xl border border-[#D7E2EA]/25 bg-[#0C0C0C] px-3.5 py-2.5 text-sm text-white"
                />
              </label>

              <label className="block">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#BBCCD7]">
                  Category
                </span>
                <input
                  type="text"
                  value={draft.category}
                  onChange={(e) => setDraft({ ...draft, category: e.target.value })}
                  className="mt-1.5 w-full rounded-xl border border-[#D7E2EA]/25 bg-[#0C0C0C] px-3.5 py-2.5 text-sm text-white"
                />
              </label>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <label className="block sm:col-span-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#BBCCD7]">
                  Subtitle
                </span>
                <input
                  type="text"
                  value={draft.subtitle}
                  onChange={(e) => setDraft({ ...draft, subtitle: e.target.value })}
                  className="mt-1.5 w-full rounded-xl border border-[#D7E2EA]/25 bg-[#0C0C0C] px-3.5 py-2.5 text-sm text-white"
                />
              </label>

              <label className="flex items-center gap-2.5 rounded-xl border border-[#D7E2EA]/20 bg-[#0C0C0C] px-3.5 py-2.5 self-end cursor-pointer">
                <input
                  type="checkbox"
                  checked={draft.featured}
                  onChange={(e) =>
                    setDraft({ ...draft, featured: e.target.checked })
                  }
                  className="h-4 w-4 accent-[#B600A8]"
                />
                <span className="text-xs font-semibold uppercase tracking-wider text-white">
                  Featured Card
                </span>
              </label>
            </div>

            <label className="block">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#BBCCD7]">
                Short Overview Description
              </span>
              <textarea
                rows={2}
                value={draft.shortDescription}
                onChange={(e) =>
                  setDraft({ ...draft, shortDescription: e.target.value })
                }
                className="mt-1.5 w-full rounded-xl border border-[#D7E2EA]/25 bg-[#0C0C0C] px-3.5 py-2.5 text-sm text-white"
              />
            </label>

            <label className="block">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#BBCCD7]">
                Problem Statement
              </span>
              <textarea
                rows={3}
                value={draft.problemStatement}
                onChange={(e) =>
                  setDraft({ ...draft, problemStatement: e.target.value })
                }
                className="mt-1.5 w-full rounded-xl border border-[#D7E2EA]/25 bg-[#0C0C0C] px-3.5 py-2.5 text-sm text-white"
              />
            </label>

            <label className="block">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#BBCCD7]">
                Solution
              </span>
              <textarea
                rows={3}
                value={draft.solution}
                onChange={(e) => setDraft({ ...draft, solution: e.target.value })}
                className="mt-1.5 w-full rounded-xl border border-[#D7E2EA]/25 bg-[#0C0C0C] px-3.5 py-2.5 text-sm text-white"
              />
            </label>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#BBCCD7]">
                  GitHub Repository URL
                </span>
                <input
                  type="url"
                  value={draft.githubUrl}
                  onChange={(e) => setDraft({ ...draft, githubUrl: e.target.value })}
                  placeholder="https://github.com/vipshwetha2007-design/..."
                  className="mt-1.5 w-full rounded-xl border border-[#D7E2EA]/25 bg-[#0C0C0C] px-3.5 py-2.5 text-sm text-white"
                />
              </label>

              <label className="block">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#BBCCD7]">
                  Live Demo URL
                </span>
                <input
                  type="url"
                  value={draft.liveDemoUrl}
                  onChange={(e) => setDraft({ ...draft, liveDemoUrl: e.target.value })}
                  placeholder="https://..."
                  className="mt-1.5 w-full rounded-xl border border-[#D7E2EA]/25 bg-[#0C0C0C] px-3.5 py-2.5 text-sm text-white"
                />
              </label>
            </div>

            <label className="block">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#BBCCD7]">
                Technologies Used (comma separated)
              </span>
              <input
                type="text"
                value={draft.technologies.join(', ')}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    technologies: e.target.value
                      .split(',')
                      .map((t) => t.trim())
                      .filter(Boolean),
                  })
                }
                className="mt-1.5 w-full rounded-xl border border-[#D7E2EA]/25 bg-[#0C0C0C] px-3.5 py-2.5 text-sm text-white"
              />
            </label>

            <label className="block">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#BBCCD7]">
                Key Features (one per line)
              </span>
              <textarea
                rows={4}
                value={draft.keyFeatures.join('\n')}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    keyFeatures: e.target.value
                      .split('\n')
                      .map((l) => l.trim())
                      .filter(Boolean),
                  })
                }
                className="mt-1.5 w-full rounded-xl border border-[#D7E2EA]/25 bg-[#0C0C0C] px-3.5 py-2.5 text-sm text-white"
              />
            </label>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#D7E2EA]/12">
              {onDelete ? (
                confirmDelete ? (
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-red-200">Delete this project?</span>
                    <button
                      type="button"
                      disabled={saving}
                      onClick={handleConfirmDelete}
                      className="rounded-full bg-red-600 px-3.5 py-1.5 text-xs font-semibold uppercase text-white hover:bg-red-700 cursor-pointer"
                    >
                      Confirm Delete
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(false)}
                      className="rounded-full border border-[#D7E2EA]/30 px-3 py-1.5 text-xs uppercase text-[#D7E2EA] cursor-pointer"
                    >
                      Keep
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(true)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-red-400/35 px-4 py-2 text-xs font-medium uppercase tracking-wider text-red-200 hover:bg-red-500/15 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Delete Project</span>
                  </button>
                )
              ) : (
                <div />
              )}

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setDraft(project);
                    setEditing(false);
                    setConfirmDelete(false);
                  }}
                  className="rounded-full border border-[#D7E2EA]/30 px-5 py-2 text-xs font-medium uppercase tracking-wider text-[#D7E2EA] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={saving || uploadingCover}
                  onClick={handleSave}
                  className="inline-flex items-center gap-1.5 rounded-full bg-white px-5 py-2 text-xs font-semibold uppercase tracking-wider text-[#0C0C0C] disabled:opacity-50 cursor-pointer"
                >
                  <Check className="h-3.5 w-3.5" />
                  <span>{saving ? 'Saving...' : 'Save Changes'}</span>
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="mt-6 space-y-6">
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <div className="rounded-2xl border border-[#D7E2EA]/12 bg-[#16181D] p-5">
                <h4 className="text-xs font-semibold uppercase tracking-widest text-[#BBCCD7]">
                  Problem Statement
                </h4>
                <p className="mt-2.5 text-sm sm:text-[15px] font-light leading-relaxed text-[#D7E2EA]/90">
                  {project.problemStatement}
                </p>
              </div>

              <div className="rounded-2xl border border-[#D7E2EA]/12 bg-[#16181D] p-5">
                <h4 className="text-xs font-semibold uppercase tracking-widest text-[#BBCCD7]">
                  Solution Architecture
                </h4>
                <p className="mt-2.5 text-sm sm:text-[15px] font-light leading-relaxed text-[#D7E2EA]/90">
                  {project.solution}
                </p>
              </div>
            </div>

            <div>
              <h4 className="text-xs font-semibold uppercase tracking-widest text-[#BBCCD7]">
                Key Features
              </h4>
              <ul className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {project.keyFeatures.map((feat, idx) => (
                  <li
                    key={idx}
                    className="rounded-xl border border-[#D7E2EA]/12 bg-[#16181D] px-4 py-3 text-sm font-light text-white/90"
                  >
                    {feat}
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-semibold uppercase tracking-widest text-[#BBCCD7]">
                Technologies Used
              </h4>
              <p className="mt-2 font-mono-tabular text-sm text-white/90">
                {project.technologies.join(' · ')}
              </p>
            </div>

            {/* Uploaded Project Screenshots */}
            <div>
              <div className="flex items-center justify-between gap-3">
                <h4 className="text-xs font-semibold uppercase tracking-widest text-[#BBCCD7]">
                  Project Screenshots
                </h4>
                {isAdmin && (
                  <label className="inline-flex items-center gap-1.5 rounded-full border border-[#D7E2EA]/30 px-3.5 py-1.5 text-xs font-medium uppercase tracking-wider text-white hover:bg-white/10 cursor-pointer">
                    <ImagePlus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{uploadingShot ? 'Uploading...' : 'Upload Screenshot'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      disabled={uploadingShot}
                      onChange={handleAddScreenshot}
                      className="sr-only"
                    />
                  </label>
                )}
              </div>

              {project.screenshots.length > 0 ? (
                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {project.screenshots.map((shot, idx) => (
                    <div
                      key={`${shot}-${idx}`}
                      className="relative overflow-hidden rounded-2xl border border-[#D7E2EA]/15 bg-[#0C0C0C]"
                    >
                      <img
                        src={shot}
                        alt={`${project.name} screenshot ${idx + 1}`}
                        referrerPolicy="no-referrer"
                        className="h-48 w-full object-cover"
                      />
                      {isAdmin && (
                        <button
                          type="button"
                          onClick={() => handleRemoveScreenshot(idx)}
                          aria-label={`Remove screenshot ${idx + 1}`}
                          className="absolute right-2 top-2 rounded-full bg-black/75 p-2 text-red-300 hover:bg-red-600 hover:text-white cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-2 text-xs font-light text-[#BBCCD7]/65">
                  No additional screenshots uploaded yet. Sign in to Admin Mode to attach project screenshots.
                </p>
              )}
            </div>

            {/* Repository & Live Demo Links — Honest, never fabricated */}
            <div className="flex flex-wrap items-center gap-3 border-t border-[#D7E2EA]/15 pt-5">
              {safeGithub ? (
                <a
                  href={safeGithub}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border-2 border-[#D7E2EA] px-6 py-2.5 text-xs font-semibold uppercase tracking-widest text-white hover:bg-[#D7E2EA]/10"
                >
                  <Github className="h-4 w-4" aria-hidden="true" />
                  <span>GitHub Repository</span>
                </a>
              ) : (
                <span className="text-xs font-light text-[#BBCCD7]/70">
                  GitHub link not linked yet (add in Admin Mode)
                </span>
              )}

              {safeDemo ? (
                <a
                  href={safeDemo}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="contact-btn-surface inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-xs font-semibold uppercase tracking-widest text-white"
                >
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                  <span>Live Demo</span>
                </a>
              ) : (
                <span className="text-xs font-light text-[#BBCCD7]/70">
                  · Live demo link not added yet
                </span>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
