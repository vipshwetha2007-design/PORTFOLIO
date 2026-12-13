import React, { useState } from 'react';
import {
  Brain,
  Briefcase,
  Check,
  Code2,
  Cpu,
  Layers,
  Pencil,
  Plus,
  Server,
  Trash2,
  Upload,
  Wrench,
  X,
} from 'lucide-react';
import type { ExperienceItem, SkillCategory } from '../../types/portfolio';
import { FadeIn } from '../motion/MotionPrimitives';

interface SkillsExperienceSectionProps {
  skillCategories: SkillCategory[];
  experiences: ExperienceItem[];
  isAdmin: boolean;
  onSaveSkills: (updated: SkillCategory[]) => Promise<void>;
  onSaveExperiences: (updated: ExperienceItem[]) => Promise<void>;
  onUploadAsset: (file: File) => Promise<string>;
}

function getCategoryIcon(name: string) {
  const lower = name.toLowerCase();
  if (lower.includes('program')) return Code2;
  if (lower.includes('front')) return Layers;
  if (lower.includes('back')) return Server;
  if (lower.includes('ai') || lower.includes('machine')) return Brain;
  if (lower.includes('tool')) return Wrench;
  return Cpu;
}

export function SkillsExperienceSection({
  skillCategories,
  experiences,
  isAdmin,
  onSaveSkills,
  onSaveExperiences,
  onUploadAsset,
}: SkillsExperienceSectionProps) {
  const [editingCatId, setEditingCatId] = useState<string | null>(null);
  const [catMetaDraft, setCatMetaDraft] = useState<{ name: string; description: string } | null>(null);
  const [newSkillText, setNewSkillText] = useState('');
  const [editingSkillIdx, setEditingSkillIdx] = useState<{ catId: string; idx: number } | null>(null);
  const [editSkillValue, setEditSkillValue] = useState('');

  const [editingExpId, setEditingExpId] = useState<string | null>(null);
  const [expDraft, setExpDraft] = useState<ExperienceItem | null>(null);
  const [uploadingLogoId, setUploadingLogoId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const renumberCategories = (list: SkillCategory[]) =>
    list.map((c, idx) => ({ ...c, number: String(idx + 1).padStart(2, '0') }));

  const handleAddCategory = async () => {
    const newCat: SkillCategory = {
      id: `cat-${Date.now()}`,
      number: String(skillCategories.length + 1).padStart(2, '0'),
      name: 'New Skill Category',
      description: 'Describe your expertise in this domain.',
      skills: ['New Skill'],
    };
    setSaving(true);
    try {
      await onSaveSkills([...skillCategories, newCat]);
      setEditingCatId(newCat.id);
      setCatMetaDraft({ name: newCat.name, description: newCat.description });
    } finally {
      setSaving(false);
    }
  };

  const handleSaveCategoryMeta = async (catId: string) => {
    if (!catMetaDraft) return;
    setSaving(true);
    try {
      const updated = skillCategories.map((c) =>
        c.id === catId
          ? {
              ...c,
              name: catMetaDraft.name.trim() || c.name,
              description: catMetaDraft.description.trim(),
            }
          : c,
      );
      await onSaveSkills(updated);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteCategory = async (catId: string) => {
    setSaving(true);
    try {
      const next = renumberCategories(skillCategories.filter((c) => c.id !== catId));
      await onSaveSkills(next);
      if (editingCatId === catId) {
        setEditingCatId(null);
        setCatMetaDraft(null);
      }
    } finally {
      setSaving(false);
    }
  };

  const handleAddExperience = async () => {
    const newExp: ExperienceItem = {
      id: `exp-${Date.now()}`,
      organization: 'Organization Name',
      role: 'Role Title',
      duration: 'Month Year – Present',
      type: 'Internship',
      responsibilities: ['Describe your key contributions and technical outcomes.'],
      skillsGained: ['Python', 'React'],
      logoUrl: '',
    };
    setSaving(true);
    try {
      await onSaveExperiences([newExp, ...experiences]);
      startEditExp(newExp);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteExperience = async (expId: string) => {
    setSaving(true);
    try {
      await onSaveExperiences(experiences.filter((e) => e.id !== expId));
      if (editingExpId === expId) {
        setEditingExpId(null);
        setExpDraft(null);
      }
    } finally {
      setSaving(false);
    }
  };

  const handleRemoveLogo = async (expId: string) => {
    const updated = experiences.map((item) =>
      item.id === expId ? { ...item, logoUrl: '' } : item,
    );
    await onSaveExperiences(updated);
    if (expDraft && expDraft.id === expId) {
      setExpDraft({ ...expDraft, logoUrl: '' });
    }
  };

  const handleAddSkill = async (catId: string) => {
    const trimmed = newSkillText.trim();
    if (!trimmed) return;
    setSaving(true);
    try {
      const updated = skillCategories.map((c) =>
        c.id === catId ? { ...c, skills: [...c.skills, trimmed] } : c,
      );
      await onSaveSkills(updated);
      setNewSkillText('');
    } finally {
      setSaving(false);
    }
  };

  const handleRemoveSkill = async (catId: string, idx: number) => {
    setSaving(true);
    try {
      const updated = skillCategories.map((c) =>
        c.id === catId
          ? { ...c, skills: c.skills.filter((_, i) => i !== idx) }
          : c,
      );
      await onSaveSkills(updated);
    } finally {
      setSaving(false);
    }
  };

  const handleRenameSkill = async (catId: string, idx: number) => {
    const trimmed = editSkillValue.trim();
    if (!trimmed) return;
    setSaving(true);
    try {
      const updated = skillCategories.map((c) =>
        c.id === catId
          ? {
              ...c,
              skills: c.skills.map((s, i) => (i === idx ? trimmed : s)),
            }
          : c,
      );
      await onSaveSkills(updated);
      setEditingSkillIdx(null);
      setEditSkillValue('');
    } finally {
      setSaving(false);
    }
  };

  const startEditExp = (item: ExperienceItem) => {
    setEditingExpId(item.id);
    setExpDraft({
      ...item,
      responsibilities: [...item.responsibilities],
      skillsGained: [...item.skillsGained],
    });
  };

  const handleSaveExp = async () => {
    if (!expDraft) return;
    setSaving(true);
    try {
      const updated = experiences.map((e) => (e.id === expDraft.id ? expDraft : e));
      await onSaveExperiences(updated);
      setEditingExpId(null);
      setExpDraft(null);
    } finally {
      setSaving(false);
    }
  };

  const handleLogoUpload = async (
    expId: string,
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingLogoId(expId);
    try {
      const fileUrl = await onUploadAsset(file);
      const updated = experiences.map((item) =>
        item.id === expId ? { ...item, logoUrl: fileUrl } : item,
      );
      await onSaveExperiences(updated);
      if (expDraft && expDraft.id === expId) {
        setExpDraft({ ...expDraft, logoUrl: fileUrl });
      }
    } catch {
      // Error feedback is displayed via global error toast
    } finally {
      setUploadingLogoId(null);
      e.target.value = '';
    }
  };

  return (
    <div className="relative z-10 w-full rounded-t-[40px] sm:rounded-t-[50px] md:rounded-t-[60px] bg-white text-[#0C0C0C] px-5 sm:px-8 md:px-10 pt-20 sm:pt-24 md:pt-32 pb-28 sm:pb-36">
      {/* TECHNICAL SKILLS (Reference White Numbered Editorial Aesthetic) */}
      <section id="skills" className="mx-auto max-w-5xl">
        <FadeIn delay={0} y={36}>
          <div className="mb-14 sm:mb-20 md:mb-24 text-center">
            <h2
              className="font-black uppercase leading-none tracking-tight text-[#0C0C0C]"
              style={{ fontSize: 'clamp(2.8rem, 10vw, 136px)' }}
            >
              TECHNICAL SKILLS
            </h2>
            {isAdmin && (
              <div className="mt-6 flex justify-center">
                <button
                  type="button"
                  disabled={saving}
                  onClick={handleAddCategory}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#0C0C0C] px-5 py-2.5 text-xs font-semibold uppercase tracking-widest text-white hover:bg-[#242424] cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Add Skill Category</span>
                </button>
              </div>
            )}
          </div>
        </FadeIn>

        <div className="divide-y divide-[#0C0C0C]/15 border-y border-[#0C0C0C]/15">
          {skillCategories.map((cat, idx) => {
            const Icon = getCategoryIcon(cat.name);
            const isEditingThis = isAdmin && editingCatId === cat.id;

            return (
              <FadeIn key={cat.id} delay={idx * 0.08} y={24}>
                <div className="flex flex-col gap-6 py-8 sm:py-10 md:flex-row md:items-start md:gap-12 md:py-12">
                  {/* Giant Reference Number */}
                  <div className="flex items-center justify-between md:w-44 shrink-0">
                    <span
                      className="font-black leading-none tracking-tight text-[#0C0C0C] tabular-nums"
                      style={{ fontSize: 'clamp(3rem, 8.5vw, 120px)' }}
                    >
                      {cat.number}
                    </span>
                    <Icon
                      className="h-7 w-7 text-[#0C0C0C]/55 md:hidden"
                      aria-hidden="true"
                    />
                  </div>

                  {/* Category Name, Description & Interactive Skill Cards */}
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <Icon
                          className="hidden h-6 w-6 text-[#0C0C0C]/70 md:block"
                          aria-hidden="true"
                        />
                        <h3
                          className="font-semibold uppercase tracking-tight text-[#0C0C0C]"
                          style={{ fontSize: 'clamp(1.15rem, 2.2vw, 2rem)' }}
                        >
                          {cat.name}
                        </h3>
                      </div>

                      {isAdmin && (
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              if (isEditingThis) {
                                setEditingCatId(null);
                                setCatMetaDraft(null);
                              } else {
                                setEditingCatId(cat.id);
                                setCatMetaDraft({
                                  name: cat.name,
                                  description: cat.description,
                                });
                              }
                            }}
                            className="inline-flex items-center gap-1.5 rounded-full border border-[#0C0C0C]/25 px-3.5 py-1.5 text-xs font-medium uppercase tracking-wider text-[#0C0C0C] hover:bg-[#0C0C0C] hover:text-white transition-colors cursor-pointer"
                          >
                            <Pencil className="h-3 w-3" aria-hidden="true" />
                            <span>{isEditingThis ? 'Done' : 'Edit Category'}</span>
                          </button>
                          {isEditingThis && (
                            <button
                              type="button"
                              disabled={saving}
                              onClick={() => handleDeleteCategory(cat.id)}
                              className="inline-flex items-center gap-1 rounded-full border border-red-300 px-3 py-1.5 text-xs font-medium uppercase tracking-wider text-red-700 hover:bg-red-50 cursor-pointer"
                            >
                              <Trash2 className="h-3 w-3" aria-hidden="true" />
                              <span>Delete</span>
                            </button>
                          )}
                        </div>
                      )}
                    </div>

                    {isEditingThis && catMetaDraft ? (
                      <div className="mt-3 space-y-2.5 rounded-2xl border border-[#0C0C0C]/15 bg-[#F6F7F9] p-4">
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                          <input
                            type="text"
                            value={catMetaDraft.name}
                            onChange={(e) =>
                              setCatMetaDraft({ ...catMetaDraft, name: e.target.value })
                            }
                            placeholder="Category Name"
                            className="rounded-xl border border-[#0C0C0C]/20 bg-white px-3 py-2 text-sm text-[#0C0C0C]"
                          />
                          <button
                            type="button"
                            disabled={saving}
                            onClick={() => handleSaveCategoryMeta(cat.id)}
                            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#0C0C0C] px-4 py-2 text-xs font-semibold uppercase tracking-wider text-white cursor-pointer"
                          >
                            <Check className="h-3.5 w-3.5" />
                            <span>Save Title &amp; Summary</span>
                          </button>
                        </div>
                        <textarea
                          rows={2}
                          value={catMetaDraft.description}
                          onChange={(e) =>
                            setCatMetaDraft({
                              ...catMetaDraft,
                              description: e.target.value,
                            })
                          }
                          placeholder="Category summary..."
                          className="w-full rounded-xl border border-[#0C0C0C]/20 bg-white px-3 py-2 text-sm text-[#0C0C0C]"
                        />
                      </div>
                    ) : (
                      <p
                        className="mt-2 max-w-2xl font-light leading-relaxed text-[#0C0C0C]/65"
                        style={{ fontSize: 'clamp(0.9rem, 1.4vw, 1.12rem)' }}
                      >
                        {cat.description}
                      </p>
                    )}

                    <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4">
                      {cat.skills.map((skill, sIdx) => {
                        const isRenaming =
                          editingSkillIdx?.catId === cat.id &&
                          editingSkillIdx?.idx === sIdx;

                        return (
                          <div
                            key={`${cat.id}-${sIdx}-${skill}`}
                            className="group flex items-center justify-between gap-2 rounded-2xl border border-[#0C0C0C]/14 bg-[#F6F7F9] px-4 py-3 text-sm font-medium text-[#0C0C0C] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#0C0C0C]/35 hover:bg-white hover:shadow-sm"
                          >
                            {isRenaming ? (
                              <div className="flex w-full items-center gap-1.5">
                                <input
                                  type="text"
                                  value={editSkillValue}
                                  onChange={(e) => setEditSkillValue(e.target.value)}
                                  onKeyDown={(e) => {
                                    if (e.key === 'Enter') handleRenameSkill(cat.id, sIdx);
                                  }}
                                  className="w-full min-w-0 rounded border border-[#0C0C0C]/30 bg-white px-2 py-0.5 text-xs"
                                  aria-label={`Edit skill ${skill}`}
                                />
                                <button
                                  type="button"
                                  onClick={() => handleRenameSkill(cat.id, sIdx)}
                                  aria-label="Save skill name"
                                  className="text-emerald-700 cursor-pointer"
                                >
                                  <Check className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            ) : (
                              <>
                                <span className="truncate">{skill}</span>
                                {isEditingThis && (
                                  <span className="flex items-center gap-1 shrink-0">
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setEditingSkillIdx({ catId: cat.id, idx: sIdx });
                                        setEditSkillValue(skill);
                                      }}
                                      aria-label={`Rename ${skill}`}
                                      className="rounded p-1 text-[#0C0C0C]/60 hover:bg-[#0C0C0C]/10 hover:text-[#0C0C0C] cursor-pointer"
                                    >
                                      <Pencil className="h-3 w-3" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => handleRemoveSkill(cat.id, sIdx)}
                                      aria-label={`Remove ${skill}`}
                                      className="rounded p-1 text-red-600 hover:bg-red-50 cursor-pointer"
                                    >
                                      <Trash2 className="h-3 w-3" />
                                    </button>
                                  </span>
                                )}
                              </>
                            )}
                          </div>
                        );
                      })}
                    </div>

                    {isEditingThis && (
                      <div className="mt-4 flex max-w-md items-center gap-2">
                        <input
                          type="text"
                          value={newSkillText}
                          onChange={(e) => setNewSkillText(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') handleAddSkill(cat.id);
                          }}
                          placeholder={`Add skill to ${cat.name}...`}
                          className="flex-1 rounded-xl border border-[#0C0C0C]/25 bg-white px-3.5 py-2 text-sm text-[#0C0C0C] focus:border-[#0C0C0C] focus:outline-none"
                        />
                        <button
                          type="button"
                          disabled={saving || !newSkillText.trim()}
                          onClick={() => handleAddSkill(cat.id)}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-[#0C0C0C] px-4 py-2 text-xs font-semibold uppercase tracking-wider text-white hover:bg-[#242424] disabled:opacity-40 cursor-pointer"
                        >
                          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Add</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </FadeIn>
            );
          })}
        </div>
      </section>

      {/* EXPERIENCE TIMELINE */}
      <section id="experience" className="mx-auto mt-24 sm:mt-32 max-w-5xl">
        <FadeIn delay={0} y={36}>
          <div className="mb-14 sm:mb-20 text-center">
            <h2
              className="font-black uppercase leading-none tracking-tight text-[#0C0C0C]"
              style={{ fontSize: 'clamp(2.8rem, 10vw, 136px)' }}
            >
              EXPERIENCE
            </h2>
            {isAdmin && (
              <div className="mt-6 flex justify-center">
                <button
                  type="button"
                  disabled={saving}
                  onClick={handleAddExperience}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#0C0C0C] px-5 py-2.5 text-xs font-semibold uppercase tracking-widest text-white hover:bg-[#242424] cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Add Experience</span>
                </button>
              </div>
            )}
          </div>
        </FadeIn>

        <div className="space-y-8">
          {experiences.map((exp, idx) => {
            const isEditing = isAdmin && editingExpId === exp.id && expDraft;

            return (
              <FadeIn key={exp.id} delay={idx * 0.1} y={24}>
                <article className="rounded-[32px] border border-[#0C0C0C]/15 bg-[#FAFAFB] p-6 sm:p-8 md:p-10 transition-shadow duration-200 hover:shadow-md">
                  <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
                    <div className="flex items-start gap-4 sm:gap-5">
                      {/* Organization Logo Slot */}
                      <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-[#0C0C0C]/15 bg-white">
                        {exp.logoUrl ? (
                          <img
                            src={exp.logoUrl}
                            alt={`${exp.organization} logo`}
                            className="h-full w-full object-contain p-1.5"
                            referrerPolicy="no-referrer"
                          />
                        ) : (
                          <Briefcase
                            className="h-7 w-7 text-[#0C0C0C]/65"
                            aria-hidden="true"
                          />
                        )}
                      </div>

                      <div>
                        <p className="text-xs font-medium uppercase tracking-widest text-[#0C0C0C]/55">
                          {exp.type} · {exp.duration}
                        </p>
                        <h3 className="mt-1 text-xl sm:text-2xl md:text-3xl font-bold uppercase tracking-tight text-[#0C0C0C]">
                          {exp.role}
                        </h3>
                        <p className="mt-0.5 text-base sm:text-lg font-medium text-[#0C0C0C]/75">
                          {exp.organization}
                        </p>
                      </div>
                    </div>

                    {isAdmin && (
                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <label className="inline-flex items-center gap-1.5 rounded-full border border-[#0C0C0C]/25 px-3.5 py-1.5 text-xs font-medium uppercase tracking-wider text-[#0C0C0C] hover:bg-[#0C0C0C] hover:text-white transition-colors cursor-pointer">
                          <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>
                            {uploadingLogoId === exp.id
                              ? 'Uploading...'
                              : exp.logoUrl
                                ? 'Change Logo'
                                : 'Upload Logo'}
                          </span>
                          <input
                            type="file"
                            accept="image/*"
                            disabled={uploadingLogoId === exp.id}
                            onChange={(e) => handleLogoUpload(exp.id, e)}
                            className="sr-only"
                          />
                        </label>
                        {exp.logoUrl && (
                          <button
                            type="button"
                            onClick={() => handleRemoveLogo(exp.id)}
                            className="inline-flex items-center gap-1 rounded-full border border-red-300 px-3 py-1.5 text-xs font-medium uppercase tracking-wider text-red-700 hover:bg-red-50 cursor-pointer"
                          >
                            <Trash2 className="h-3 w-3" aria-hidden="true" />
                            <span>Remove Logo</span>
                          </button>
                        )}
                        {!isEditing && (
                          <button
                            type="button"
                            onClick={() => startEditExp(exp)}
                            className="inline-flex items-center gap-1.5 rounded-full border border-[#0C0C0C]/25 px-3.5 py-1.5 text-xs font-medium uppercase tracking-wider text-[#0C0C0C] hover:bg-[#0C0C0C] hover:text-white transition-colors cursor-pointer"
                          >
                            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Edit</span>
                          </button>
                        )}
                      </div>
                    )}
                  </div>

                  {isEditing && expDraft ? (
                    <div className="mt-6 space-y-4 border-t border-[#0C0C0C]/12 pt-6">
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <label className="block">
                          <span className="text-xs font-semibold uppercase tracking-wider text-[#0C0C0C]/70">
                            Organization
                          </span>
                          <input
                            type="text"
                            value={expDraft.organization}
                            onChange={(e) =>
                              setExpDraft({
                                ...expDraft,
                                organization: e.target.value,
                              })
                            }
                            className="mt-1 w-full rounded-xl border border-[#0C0C0C]/25 bg-white px-3.5 py-2 text-sm text-[#0C0C0C]"
                          />
                        </label>
                        <label className="block">
                          <span className="text-xs font-semibold uppercase tracking-wider text-[#0C0C0C]/70">
                            Type
                          </span>
                          <select
                            value={expDraft.type}
                            onChange={(e) =>
                              setExpDraft({
                                ...expDraft,
                                type: e.target.value as ExperienceItem['type'],
                              })
                            }
                            className="mt-1 w-full rounded-xl border border-[#0C0C0C]/25 bg-white px-3.5 py-2 text-sm text-[#0C0C0C]"
                          >
                            <option value="Internship">Internship</option>
                            <option value="Virtual Job Simulation">
                              Virtual Job Simulation
                            </option>
                          </select>
                        </label>
                        <label className="block">
                          <span className="text-xs font-semibold uppercase tracking-wider text-[#0C0C0C]/70">
                            Role
                          </span>
                          <input
                            type="text"
                            value={expDraft.role}
                            onChange={(e) =>
                              setExpDraft({ ...expDraft, role: e.target.value })
                            }
                            className="mt-1 w-full rounded-xl border border-[#0C0C0C]/25 bg-white px-3.5 py-2 text-sm text-[#0C0C0C]"
                          />
                        </label>
                        <label className="block">
                          <span className="text-xs font-semibold uppercase tracking-wider text-[#0C0C0C]/70">
                            Duration
                          </span>
                          <input
                            type="text"
                            value={expDraft.duration}
                            onChange={(e) =>
                              setExpDraft({ ...expDraft, duration: e.target.value })
                            }
                            placeholder="e.g. June 2026 – August 2026"
                            className="mt-1 w-full rounded-xl border border-[#0C0C0C]/25 bg-white px-3.5 py-2 text-sm text-[#0C0C0C]"
                          />
                        </label>
                      </div>

                      <label className="block">
                        <span className="text-xs font-semibold uppercase tracking-wider text-[#0C0C0C]/70">
                          Responsibilities (one per line)
                        </span>
                        <textarea
                          rows={3}
                          value={expDraft.responsibilities.join('\n')}
                          onChange={(e) =>
                            setExpDraft({
                              ...expDraft,
                              responsibilities: e.target.value
                                .split('\n')
                                .map((l) => l.trim())
                                .filter(Boolean),
                            })
                          }
                          className="mt-1 w-full rounded-xl border border-[#0C0C0C]/25 bg-white px-3.5 py-2 text-sm text-[#0C0C0C]"
                        />
                      </label>

                      <label className="block">
                        <span className="text-xs font-semibold uppercase tracking-wider text-[#0C0C0C]/70">
                          Skills Gained (comma separated)
                        </span>
                        <input
                          type="text"
                          value={expDraft.skillsGained.join(', ')}
                          onChange={(e) =>
                            setExpDraft({
                              ...expDraft,
                              skillsGained: e.target.value
                                .split(',')
                                .map((s) => s.trim())
                                .filter(Boolean),
                            })
                          }
                          className="mt-1 w-full rounded-xl border border-[#0C0C0C]/25 bg-white px-3.5 py-2 text-sm text-[#0C0C0C]"
                        />
                      </label>

                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <button
                          type="button"
                          disabled={saving}
                          onClick={() => handleDeleteExperience(expDraft.id)}
                          className="inline-flex items-center gap-1.5 rounded-full border border-red-300 px-4 py-2 text-xs font-medium uppercase tracking-wider text-red-700 hover:bg-red-50 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>Delete</span>
                        </button>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingExpId(null);
                              setExpDraft(null);
                            }}
                            className="inline-flex items-center gap-1.5 rounded-full border border-[#0C0C0C]/25 px-4 py-2 text-xs font-medium uppercase tracking-wider text-[#0C0C0C] cursor-pointer"
                          >
                            <X className="h-3.5 w-3.5" />
                            <span>Cancel</span>
                          </button>
                          <button
                            type="button"
                            disabled={saving}
                            onClick={handleSaveExp}
                            className="inline-flex items-center gap-1.5 rounded-full bg-[#0C0C0C] px-5 py-2 text-xs font-semibold uppercase tracking-wider text-white cursor-pointer"
                          >
                            <Check className="h-3.5 w-3.5" />
                            <span>{saving ? 'Saving...' : 'Save Experience'}</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="mt-6 border-t border-[#0C0C0C]/10 pt-5">
                      <ul className="space-y-2 text-sm sm:text-base font-light text-[#0C0C0C]/75">
                        {exp.responsibilities.map((r, rIdx) => (
                          <li key={rIdx} className="leading-relaxed">
                            {r}
                          </li>
                        ))}
                      </ul>
                      {exp.skillsGained.length > 0 && (
                        <p className="mt-4 text-xs sm:text-sm font-medium text-[#0C0C0C]/65">
                          <span className="uppercase tracking-wider text-[#0C0C0C]">
                            Skills Gained:{' '}
                          </span>
                          {exp.skillsGained.join(' · ')}
                        </p>
                      )}
                    </div>
                  )}
                </article>
              </FadeIn>
            );
          })}
        </div>
      </section>
    </div>
  );
}
