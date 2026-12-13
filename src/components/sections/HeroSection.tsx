import React, { useEffect, useRef, useState } from 'react';
import { Camera, Check, Pencil, RotateCcw, Upload, X } from 'lucide-react';
import type { HeroProfile } from '../../types/portfolio';
import { ContactButton, FadeIn, Magnet } from '../motion/MotionPrimitives';
import { Navbar } from '../Navbar';
import { Hero3DScene } from '../three/Hero3DScene';

const DEFAULT_PORTRAIT_URL = '/assets/aistudio/shwetha_photo_c33c7cc6.png';

interface HeroSectionProps {
  hero: HeroProfile;
  isAdmin: boolean;
  onOpenAdmin: () => void;
  onOpenPhotoManager: () => void;
  onSaveHero: (updated: HeroProfile) => Promise<void>;
  onUploadAsset: (file: File) => Promise<string>;
}

export function HeroSection({
  hero,
  isAdmin,
  onOpenAdmin,
  onOpenPhotoManager,
  onSaveHero,
  onUploadAsset,
}: HeroSectionProps) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<HeroProfile>(hero);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const quickPhotoInputRef = useRef<HTMLInputElement | null>(null);
  const modalPhotoInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setDraft(hero);
  }, [hero]);

  const handleQuickPortraitUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError('');
    try {
      const fileUrl = await onUploadAsset(file);
      const next: HeroProfile = { ...hero, portraitUrl: fileUrl };
      await onSaveHero(next);
      setDraft(next);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Portrait upload failed.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleModalPortraitUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError('');
    try {
      const fileUrl = await onUploadAsset(file);
      setDraft((prev) => ({ ...prev, portraitUrl: fileUrl }));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Portrait upload failed.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleSave = async () => {
    setSaving(true);
    setError('');
    try {
      await onSaveHero(draft);
      setEditing(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save hero section.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <section
      id="home"
      className="relative flex min-h-screen lg:h-screen w-full flex-col bg-[#0C0C0C]"
      style={{ overflowX: 'clip', overflowY: 'hidden' }}
    >
      {/* Genuine Three.js interactive 3D studio environment */}
      <Hero3DScene />

      {/* Top Navigation */}
      <Navbar
        brandName={hero.brandName}
        isAdmin={isAdmin}
        onOpenAdmin={onOpenAdmin}
        onOpenPhotoManager={onOpenPhotoManager}
      />

      {/* Massive Reference-Style Gradient Display Headline anchored high below Navbar */}
      <div className="relative z-10 w-full px-4 sm:px-6 md:px-10 text-center overflow-hidden pointer-events-none select-none mt-4 sm:mt-3 md:mt-1">
        <FadeIn delay={0.15} y={40} duration={0.8}>
          <h1
            className="hero-heading w-full whitespace-nowrap font-black uppercase leading-none tracking-tight"
            style={{ fontSize: 'clamp(2.35rem, 11.2vw, 13.2rem)' }}
          >
            {hero.heading}
          </h1>
        </FadeIn>
      </div>

      {/* Centered Magnetic 3D-Framed Real Portrait of Shwetha V */}
      <div className="pointer-events-none relative z-30 mx-auto mt-6 mb-4 lg:my-0 lg:absolute lg:left-1/2 lg:-translate-x-1/2 lg:bottom-0">
        <FadeIn delay={0.45} y={30} duration={0.85}>
          <Magnet
            padding={150}
            strength={4}
            disabled={isAdmin}
            activeTransition="transform 0.3s ease-out"
            inactiveTransition="transform 0.6s ease-in-out"
            className="pointer-events-auto"
          >
            <div className="relative mx-auto w-[260px] sm:w-[320px] md:w-[380px] lg:w-[440px]">
              {/* Subtle studio volumetric rim-light aura integrating real photo into 3D space */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-5 rounded-[44px] opacity-70 blur-2xl"
                style={{
                  background:
                    'radial-gradient(circle at 50% 38%, rgba(182, 0, 168, 0.30), rgba(118, 33, 176, 0.16) 46%, rgba(12, 12, 12, 0) 76%)',
                }}
              />

              {/* Sculpted 3D-beveled dark studio portrait pedestal frame */}
              <div className="relative overflow-hidden rounded-[32px] lg:rounded-b-none lg:rounded-t-[44px] border border-[#D7E2EA]/20 lg:border-b-0 bg-[#0C0C0C] shadow-[0_-12px_55px_rgba(0,0,0,0.9)]">
                <img
                  src={hero.portraitUrl || DEFAULT_PORTRAIT_URL}
                  alt={`Portrait of ${hero.brandName}`}
                  className="portrait-studio-mask block h-[310px] sm:h-[365px] md:h-[420px] lg:h-[495px] w-full object-cover object-top"
                  referrerPolicy="no-referrer"
                />
                {/* Soft directional studio feathering around outer edges without altering Shwetha's face */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background:
                      'radial-gradient(ellipse 68% 72% at 50% 42%, rgba(12,12,12,0) 48%, rgba(12,12,12,0.58) 84%, rgba(12,12,12,0.94) 100%)',
                  }}
                />
                {/* Soft bottom vignette blending cleanly into #0C0C0C */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#0C0C0C] via-[#0C0C0C]/80 to-transparent"
                />

                {/* Admin Portrait Quick Controls — anchored cleanly at top-center so they are always unobstructed & never clipped */}
                {isAdmin && (
                  <div className="pointer-events-auto absolute top-3.5 left-1/2 z-40 flex -translate-x-1/2 items-center gap-2 whitespace-nowrap">
                    <input
                      ref={quickPhotoInputRef}
                      type="file"
                      accept="image/*"
                      disabled={uploading}
                      onChange={handleQuickPortraitUpload}
                      className="hidden"
                    />
                    <button
                      type="button"
                      disabled={uploading}
                      onClick={(e) => {
                        e.stopPropagation();
                        quickPhotoInputRef.current?.click();
                      }}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#E879F9]/75 bg-[#0C0C0C]/90 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-white shadow-lg backdrop-blur-md hover:bg-[#B600A8]/60 disabled:opacity-50 transition-colors cursor-pointer"
                    >
                      <Camera className="h-3.5 w-3.5 text-[#E879F9]" aria-hidden="true" />
                      <span>{uploading ? 'Uploading...' : 'Change Photo'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setDraft(hero);
                        setError('');
                        setEditing(true);
                      }}
                      className="inline-flex items-center gap-1 rounded-full border border-[#D7E2EA]/40 bg-[#0C0C0C]/90 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-white backdrop-blur-md hover:bg-white/15 transition-colors cursor-pointer"
                    >
                      <Pencil className="h-3 w-3" aria-hidden="true" />
                      <span>Edit Hero</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </Magnet>
        </FadeIn>
      </div>

      {/* Bottom Bar: Left Role/Intro & Right Magnetic ContactButton */}
      <div className="pointer-events-none relative z-30 mx-auto mt-auto flex w-full max-w-[1440px] flex-col sm:flex-row items-start sm:items-end justify-between gap-5 sm:gap-6 px-6 md:px-10 pb-7 sm:pb-8 md:pb-10">
        <FadeIn delay={0.35} y={20} className="pointer-events-auto max-w-full sm:max-w-[310px] md:max-w-[360px]">
          <p className="text-[11px] sm:text-xs md:text-sm font-semibold uppercase tracking-[0.16em] text-[#BBCCD7]">
            {hero.subtitle}
          </p>
          <p
            className="mt-2 font-light leading-snug text-[#D7E2EA]/90"
            style={{ fontSize: 'clamp(0.82rem, 1.12vw, 1.02rem)' }}
          >
            {hero.intro}
          </p>
        </FadeIn>

        <FadeIn delay={0.5} y={20} className="pointer-events-auto shrink-0 self-end sm:self-auto">
          <ContactButton href="#contact" label={hero.ctaLabel || 'Contact Me'} />
        </FadeIn>
      </div>

      {/* Admin Edit Hero Modal */}
      {isAdmin && editing && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Edit Hero Section"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 overflow-y-auto"
          onClick={() => setEditing(false)}
        >
          <div
            className="relative my-auto w-full max-w-2xl rounded-[32px] border border-[#D7E2EA]/25 bg-[#121318] p-6 sm:p-8 text-[#D7E2EA] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#D7E2EA]/15 pb-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#E879F9]">
                  Admin Editor
                </p>
                <h2 className="mt-1 text-xl font-bold uppercase text-white">
                  Edit Hero Identity &amp; Portrait
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setEditing(false)}
                aria-label="Close hero editor"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#D7E2EA]/25 text-white hover:bg-white/10 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {error && (
              <div className="mt-4 rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-xs text-red-200">
                {error}
              </div>
            )}

            <div className="mt-5 space-y-4">
              {/* Portrait Upload Preview */}
              <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-[#D7E2EA]/15 bg-[#0C0C0C] p-4">
                <img
                  src={draft.portraitUrl || DEFAULT_PORTRAIT_URL}
                  alt="Hero portrait preview"
                  className="h-20 w-20 rounded-xl object-cover object-top border border-[#D7E2EA]/20"
                  referrerPolicy="no-referrer"
                />
                <div className="flex-1 min-w-[200px]">
                  <p className="text-xs font-semibold uppercase tracking-wider text-white">
                    Hero Portrait Photo
                  </p>
                  <p className="mt-0.5 text-xs text-[#BBCCD7]/70">
                    Upload a PNG, JPG, WebP, GIF, BMP, or AVIF photograph (max 25MB).
                  </p>
                  <div className="mt-2.5 flex flex-wrap items-center gap-2">
                    <input
                      ref={modalPhotoInputRef}
                      type="file"
                      accept="image/*"
                      disabled={uploading}
                      onChange={handleModalPortraitUpload}
                      className="hidden"
                    />
                    <button
                      type="button"
                      disabled={uploading}
                      onClick={() => modalPhotoInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-[#0C0C0C] hover:bg-[#D7E2EA] disabled:opacity-50 cursor-pointer"
                    >
                      <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{uploading ? 'Uploading...' : 'Upload New Photo'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setDraft((prev) => ({
                          ...prev,
                          portraitUrl: DEFAULT_PORTRAIT_URL,
                        }))
                      }
                      className="inline-flex items-center gap-1 rounded-full border border-[#D7E2EA]/30 px-3 py-1.5 text-xs uppercase tracking-wider text-[#D7E2EA] hover:bg-white/10 cursor-pointer"
                    >
                      <RotateCcw className="h-3 w-3" aria-hidden="true" />
                      <span>Reset Default</span>
                    </button>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#BBCCD7]">
                    Navbar / Brand Name
                  </span>
                  <input
                    type="text"
                    value={draft.brandName}
                    onChange={(e) =>
                      setDraft({ ...draft, brandName: e.target.value })
                    }
                    className="mt-1.5 w-full rounded-xl border border-[#D7E2EA]/25 bg-[#0C0C0C] px-3.5 py-2.5 text-sm text-white"
                  />
                </label>

                <label className="block">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#BBCCD7]">
                    CTA Button Label
                  </span>
                  <input
                    type="text"
                    value={draft.ctaLabel}
                    onChange={(e) =>
                      setDraft({ ...draft, ctaLabel: e.target.value })
                    }
                    className="mt-1.5 w-full rounded-xl border border-[#D7E2EA]/25 bg-[#0C0C0C] px-3.5 py-2.5 text-sm text-white"
                  />
                </label>
              </div>

              <label className="block">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#BBCCD7]">
                  Hero Display Heading
                </span>
                <input
                  type="text"
                  value={draft.heading}
                  onChange={(e) =>
                    setDraft({ ...draft, heading: e.target.value })
                  }
                  className="mt-1.5 w-full rounded-xl border border-[#D7E2EA]/25 bg-[#0C0C0C] px-3.5 py-2.5 text-sm text-white"
                />
              </label>

              <label className="block">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#BBCCD7]">
                  Subtitle / Roles
                </span>
                <input
                  type="text"
                  value={draft.subtitle}
                  onChange={(e) =>
                    setDraft({ ...draft, subtitle: e.target.value })
                  }
                  className="mt-1.5 w-full rounded-xl border border-[#D7E2EA]/25 bg-[#0C0C0C] px-3.5 py-2.5 text-sm text-white"
                />
              </label>

              <label className="block">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#BBCCD7]">
                  Intro Summary
                </span>
                <textarea
                  rows={3}
                  value={draft.intro}
                  onChange={(e) => setDraft({ ...draft, intro: e.target.value })}
                  className="mt-1.5 w-full rounded-xl border border-[#D7E2EA]/25 bg-[#0C0C0C] px-3.5 py-2.5 text-sm text-white"
                />
              </label>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setEditing(false)}
                  className="rounded-full border border-[#D7E2EA]/30 px-5 py-2 text-xs uppercase tracking-wider text-[#D7E2EA] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={saving || uploading}
                  onClick={handleSave}
                  className="inline-flex items-center gap-1.5 rounded-full bg-white px-5 py-2 text-xs font-semibold uppercase tracking-wider text-[#0C0C0C] disabled:opacity-50 cursor-pointer"
                >
                  <Check className="h-3.5 w-3.5" />
                  <span>{saving ? 'Saving...' : 'Save Hero'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
