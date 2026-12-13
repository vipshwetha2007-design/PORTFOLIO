import React, { useState } from 'react';
import {
  Award,
  Camera,
  Check,
  Eye,
  Medal,
  Pencil,
  Plus,
  Trash2,
  Trophy,
  X,
} from 'lucide-react';
import type { AchievementItem } from '../../types/portfolio';
import { FadeIn } from '../motion/MotionPrimitives';

interface AchievementsSectionProps {
  achievements: AchievementItem[];
  isAdmin: boolean;
  onSaveAchievements: (updated: AchievementItem[]) => Promise<void>;
  onUploadAsset: (file: File) => Promise<string>;
}

export function AchievementsSection({
  achievements,
  isAdmin,
  onSaveAchievements,
  onUploadAsset,
}: AchievementsSectionProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState<AchievementItem | null>(null);
  const [proofPreview, setProofPreview] = useState<AchievementItem | null>(null);
  const [uploadingId, setUploadingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const featured = achievements.filter((a) => a.featured);
  const timelineMore = achievements.filter((a) => !a.featured);

  const renumber = (list: AchievementItem[]) =>
    list.map((a, idx) => ({ ...a, number: String(idx + 1).padStart(2, '0') }));

  const startEdit = (item: AchievementItem) => {
    setEditingId(item.id);
    setDraft({ ...item });
  };

  const handleSave = async () => {
    if (!draft) return;
    setSaving(true);
    try {
      const updated = achievements.map((a) => (a.id === draft.id ? draft : a));
      await onSaveAchievements(updated);
      setEditingId(null);
      setDraft(null);
    } finally {
      setSaving(false);
    }
  };

  const handleAddAchievement = async () => {
    const newItem: AchievementItem = {
      id: `ach-${Date.now()}`,
      number: String(achievements.length + 1).padStart(2, '0'),
      competition: 'New Competition / Award',
      award: 'Recognition Title',
      ranking: 'Finalist / Winner',
      description: 'Describe your achievement and technical impact.',
      year: String(new Date().getFullYear()),
      proofUrl: '',
      featured: true,
    };
    await onSaveAchievements([...achievements, newItem]);
    startEdit(newItem);
  };

  const handleDeleteAchievement = async (id: string) => {
    setSaving(true);
    try {
      const next = renumber(achievements.filter((a) => a.id !== id));
      await onSaveAchievements(next);
      if (editingId === id) {
        setEditingId(null);
        setDraft(null);
      }
    } finally {
      setSaving(false);
    }
  };

  const handleProofUpload = async (
    id: string,
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingId(id);
    try {
      const fileUrl = await onUploadAsset(file);
      const updated = achievements.map((a) =>
        a.id === id ? { ...a, proofUrl: fileUrl, proofType: 'image' as const } : a,
      );
      await onSaveAchievements(updated);
      if (draft && draft.id === id) {
        setDraft({ ...draft, proofUrl: fileUrl, proofType: 'image' });
      }
    } catch {
      // Error feedback is displayed via global error toast
    } finally {
      setUploadingId(null);
      e.target.value = '';
    }
  };

  const handleRemoveProof = async (id: string) => {
    const updated = achievements.map((a) =>
      a.id === id ? { ...a, proofUrl: '' } : a,
    );
    await onSaveAchievements(updated);
    if (draft && draft.id === id) {
      setDraft({ ...draft, proofUrl: '' });
    }
  };

  const renderEditForm = () => {
    if (!draft) return null;
    return (
      <div className="mt-4 space-y-3">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label className="block">
            <span className="text-xs uppercase tracking-wider text-[#BBCCD7]">
              Competition / Event
            </span>
            <input
              type="text"
              value={draft.competition}
              onChange={(e) => setDraft({ ...draft, competition: e.target.value })}
              className="mt-1 w-full rounded-xl border border-[#D7E2EA]/25 bg-[#0C0C0C] px-3 py-2 text-sm text-white"
            />
          </label>
          <label className="block">
            <span className="text-xs uppercase tracking-wider text-[#BBCCD7]">
              Ranking / Badge
            </span>
            <input
              type="text"
              value={draft.ranking}
              onChange={(e) => setDraft({ ...draft, ranking: e.target.value })}
              className="mt-1 w-full rounded-xl border border-[#D7E2EA]/25 bg-[#0C0C0C] px-3 py-2 text-sm text-white"
            />
          </label>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <label className="block sm:col-span-2">
            <span className="text-xs uppercase tracking-wider text-[#BBCCD7]">
              Award / Recognition
            </span>
            <input
              type="text"
              value={draft.award}
              onChange={(e) => setDraft({ ...draft, award: e.target.value })}
              className="mt-1 w-full rounded-xl border border-[#D7E2EA]/25 bg-[#0C0C0C] px-3 py-2 text-sm text-white"
            />
          </label>
          <label className="block">
            <span className="text-xs uppercase tracking-wider text-[#BBCCD7]">
              Year
            </span>
            <input
              type="text"
              value={draft.year}
              onChange={(e) => setDraft({ ...draft, year: e.target.value })}
              className="mt-1 w-full rounded-xl border border-[#D7E2EA]/25 bg-[#0C0C0C] px-3 py-2 text-sm text-white"
            />
          </label>
        </div>

        <label className="block">
          <span className="text-xs uppercase tracking-wider text-[#BBCCD7]">
            Description
          </span>
          <textarea
            rows={3}
            value={draft.description}
            onChange={(e) => setDraft({ ...draft, description: e.target.value })}
            className="mt-1 w-full rounded-xl border border-[#D7E2EA]/25 bg-[#0C0C0C] px-3 py-2 text-sm text-white"
          />
        </label>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <label className="inline-flex items-center gap-2 text-xs uppercase tracking-wider text-[#D7E2EA] cursor-pointer">
            <input
              type="checkbox"
              checked={draft.featured}
              onChange={(e) => setDraft({ ...draft, featured: e.target.checked })}
              className="h-4 w-4 accent-[#B600A8]"
            />
            <span>Featured Card</span>
          </label>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={saving}
              onClick={() => handleDeleteAchievement(draft.id)}
              className="inline-flex items-center gap-1 rounded-full border border-red-400/40 px-3 py-1.5 text-xs uppercase text-red-200 hover:bg-red-500/15 cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Delete</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setDraft(null);
              }}
              className="rounded-full border border-[#D7E2EA]/30 px-3.5 py-1.5 text-xs uppercase text-[#D7E2EA] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={handleSave}
              className="inline-flex items-center gap-1 rounded-full bg-white px-4 py-1.5 text-xs font-semibold uppercase text-[#0C0C0C] cursor-pointer"
            >
              <Check className="h-3.5 w-3.5" />
              <span>Save</span>
            </button>
          </div>
        </div>
      </div>
    );
  };

  const icons = [Trophy, Medal, Award];

  return (
    <section
      id="achievements"
      className="relative w-full bg-[#0C0C0C] px-5 sm:px-8 md:px-10 py-24 sm:py-28 border-t border-[#D7E2EA]/10"
    >
      <div className="mx-auto max-w-6xl">
        <FadeIn delay={0} y={40}>
          <div className="text-center mb-16 sm:mb-20">
            <h2
              className="hero-heading font-black uppercase leading-none tracking-tight"
              style={{ fontSize: 'clamp(2.5rem, 8.8vw, 124px)' }}
            >
              ACHIEVEMENTS &amp; RECOGNITION
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-sm sm:text-base font-light text-[#BBCCD7]/80">
              Verified competition awards, national hackathon shortlists, and regional honors.
            </p>
            {isAdmin && (
              <div className="mt-6 flex justify-center">
                <button
                  type="button"
                  onClick={handleAddAchievement}
                  className="contact-btn-surface inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-xs font-semibold uppercase tracking-widest text-white cursor-pointer"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>Add Achievement</span>
                </button>
              </div>
            )}
          </div>
        </FadeIn>

        {/* Primary Featured Award Cards */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {featured.map((item, idx) => {
            const Icon = icons[idx % icons.length];
            const isEditing = isAdmin && editingId === item.id && draft;

            return (
              <FadeIn key={item.id} delay={idx * 0.1} y={28}>
                <article className="group relative flex h-full flex-col justify-between overflow-hidden rounded-[32px] border border-[#D7E2EA]/22 bg-[#121318] p-7 transition-all duration-300 hover:-translate-y-1.5 hover:border-[#D7E2EA]/50 hover:shadow-[0_18px_50px_rgba(182,0,168,0.14)]">
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#D7E2EA]/20 bg-[#1A1C24] text-[#E879F9]">
                        <Icon className="h-6 w-6" aria-hidden="true" />
                      </div>
                      <span className="font-mono-tabular text-xs font-medium uppercase tracking-widest text-[#BBCCD7]/75">
                        {item.number} · {item.year || 'Year'}
                      </span>
                    </div>

                    {item.proofUrl && !isEditing && (
                      <button
                        type="button"
                        onClick={() => setProofPreview(item)}
                        className="mt-5 block w-full overflow-hidden rounded-2xl border border-[#D7E2EA]/15 bg-[#0C0C0C] cursor-pointer"
                      >
                        <img
                          src={item.proofUrl}
                          alt={`${item.competition} photo`}
                          referrerPolicy="no-referrer"
                          className="h-40 w-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                      </button>
                    )}

                    {isEditing ? (
                      renderEditForm()
                    ) : (
                      <>
                        <p className="mt-6 text-xs font-semibold uppercase tracking-[0.18em] text-[#BBCCD7]">
                          {item.ranking}
                        </p>
                        <h3 className="mt-1.5 text-2xl font-bold uppercase tracking-tight text-white">
                          {item.competition}
                        </h3>
                        <p className="mt-2 text-base font-medium text-[#D7E2EA]">
                          {item.award}
                        </p>
                        <p className="mt-3 text-sm font-light leading-relaxed text-[#D7E2EA]/75">
                          {item.description}
                        </p>
                      </>
                    )}
                  </div>

                  {/* Proof photo thumbnail or Admin controls */}
                  <div className="mt-6 border-t border-[#D7E2EA]/12 pt-4 flex flex-wrap items-center justify-between gap-2">
                    {item.proofUrl ? (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setProofPreview(item)}
                          className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-white hover:text-[#BBCCD7] cursor-pointer"
                        >
                          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>View Photo</span>
                        </button>
                        {isAdmin && (
                          <button
                            type="button"
                            onClick={() => handleRemoveProof(item.id)}
                            aria-label={`Remove photo for ${item.competition}`}
                            className="text-red-300 hover:text-red-200 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    ) : (
                      <span className="text-xs font-light text-[#BBCCD7]/55">
                        Verified Honor · {item.year}
                      </span>
                    )}

                    {isAdmin && !isEditing && (
                      <div className="flex items-center gap-2">
                        <label className="inline-flex items-center gap-1 rounded-full border border-[#E879F9]/45 bg-[#B600A8]/15 px-3 py-1 text-[11px] uppercase tracking-wider text-white hover:bg-[#B600A8]/30 cursor-pointer">
                          <Camera className="h-3 w-3 text-[#E879F9]" aria-hidden="true" />
                          <span>
                            {uploadingId === item.id
                              ? 'Uploading...'
                              : item.proofUrl
                                ? 'Change Photo'
                                : 'Upload Photo'}
                          </span>
                          <input
                            type="file"
                            accept="image/*"
                            disabled={uploadingId === item.id}
                            onChange={(e) => handleProofUpload(item.id, e)}
                            className="sr-only"
                          />
                        </label>
                        <button
                          type="button"
                          onClick={() => startEdit(item)}
                          className="inline-flex items-center gap-1 rounded-full border border-[#D7E2EA]/25 px-3 py-1 text-[11px] uppercase tracking-wider text-[#D7E2EA] hover:bg-white/10 cursor-pointer"
                        >
                          <Pencil className="h-3 w-3" aria-hidden="true" />
                          <span>Edit</span>
                        </button>
                      </div>
                    )}
                  </div>
                </article>
              </FadeIn>
            );
          })}
        </div>

        {/* Interactive Recognition Timeline for Additional National Hackathon Honors */}
        {timelineMore.length > 0 && (
          <div className="mt-16">
            <h3 className="mb-8 text-sm font-semibold uppercase tracking-[0.2em] text-[#BBCCD7]">
              National Hackathon Milestones
            </h3>
            <div className="divide-y divide-[#D7E2EA]/12 border-y border-[#D7E2EA]/12">
              {timelineMore.map((item, idx) => {
                const isEditing = isAdmin && editingId === item.id && draft;
                return (
                  <FadeIn key={item.id} delay={idx * 0.08} y={18}>
                    <div className="py-6">
                      {isEditing ? (
                        <div className="rounded-2xl border border-[#D7E2EA]/20 bg-[#121318] p-5">
                          {renderEditForm()}
                        </div>
                      ) : (
                        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                          <div className="flex items-start gap-5">
                            <span className="font-mono-tabular text-sm font-semibold text-[#BBCCD7]/70 pt-1">
                              {item.number}
                            </span>
                            {item.proofUrl && (
                              <button
                                type="button"
                                onClick={() => setProofPreview(item)}
                                className="h-14 w-20 shrink-0 overflow-hidden rounded-xl border border-[#D7E2EA]/20 cursor-pointer"
                              >
                                <img
                                  src={item.proofUrl}
                                  alt={`${item.competition} photo`}
                                  className="h-full w-full object-cover"
                                  referrerPolicy="no-referrer"
                                />
                              </button>
                            )}
                            <div>
                              <h4 className="text-lg sm:text-xl font-bold uppercase tracking-tight text-white">
                                {item.competition}
                              </h4>
                              <p className="mt-1 text-sm font-light text-[#D7E2EA]/75">
                                {item.description}
                              </p>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-3 shrink-0 pl-9 md:pl-0">
                            <div className="md:text-right">
                              <p className="text-xs font-semibold uppercase tracking-widest text-white">
                                {item.ranking}
                              </p>
                              <p className="font-mono-tabular text-xs text-[#BBCCD7]/70 mt-0.5">
                                {item.year}
                              </p>
                            </div>

                            {isAdmin && (
                              <div className="flex items-center gap-2">
                                <label className="inline-flex items-center gap-1 rounded-full border border-[#E879F9]/45 bg-[#B600A8]/15 px-3 py-1 text-[11px] uppercase tracking-wider text-white hover:bg-[#B600A8]/30 cursor-pointer">
                                  <Camera className="h-3 w-3 text-[#E879F9]" />
                                  <span>{uploadingId === item.id ? 'Uploading...' : 'Photo'}</span>
                                  <input
                                    type="file"
                                    accept="image/*"
                                    disabled={uploadingId === item.id}
                                    onChange={(e) => handleProofUpload(item.id, e)}
                                    className="sr-only"
                                  />
                                </label>
                                <button
                                  type="button"
                                  onClick={() => startEdit(item)}
                                  className="inline-flex items-center gap-1 rounded-full border border-[#D7E2EA]/25 px-3 py-1 text-[11px] uppercase tracking-wider text-[#D7E2EA] hover:bg-white/10 cursor-pointer"
                                >
                                  <Pencil className="h-3 w-3" />
                                  <span>Edit</span>
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  </FadeIn>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {proofPreview?.proofUrl && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${proofPreview.competition} proof document`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4"
          onClick={() => setProofPreview(null)}
        >
          <div
            className="relative max-w-3xl w-full rounded-3xl border border-[#D7E2EA]/25 bg-[#121318] p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4">
              <div>
                <h4 className="text-lg font-bold uppercase text-white">
                  {proofPreview.competition}
                </h4>
                <p className="text-xs text-[#BBCCD7]">{proofPreview.award}</p>
              </div>
              <button
                type="button"
                onClick={() => setProofPreview(null)}
                aria-label="Close proof preview"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#D7E2EA]/25 text-white hover:bg-white/10 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <img
              src={proofPreview.proofUrl}
              alt={`${proofPreview.competition} proof`}
              referrerPolicy="no-referrer"
              className="max-h-[70vh] w-full rounded-2xl object-contain bg-[#0C0C0C]"
            />
          </div>
        </div>
      )}
    </section>
  );
}
