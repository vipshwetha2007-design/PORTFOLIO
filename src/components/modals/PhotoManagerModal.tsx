import React, { useEffect, useRef, useState } from 'react';
import {
  Camera,
  CheckCircle2,
  ImagePlus,
  RotateCcw,
  Trash2,
  X,
} from 'lucide-react';
import type { PortfolioData } from '../../types/portfolio';

const DEFAULT_PORTRAIT_URL = '/assets/aistudio/shwetha_photo_c33c7cc6.png';

interface PhotoManagerModalProps {
  portfolio: PortfolioData;
  onClose: () => void;
  onUploadAsset: (file: File) => Promise<string>;
  onSavePatch: (patch: Partial<PortfolioData>) => Promise<void>;
}

interface PhotoSlotCardProps {
  title: string;
  subtitle: string;
  imageUrl?: string;
  busy: boolean;
  onSelectFile: (file: File) => void;
  onRemove?: () => void;
  removeLabel?: string;
  aspect?: 'portrait' | 'landscape' | 'square';
}

function PhotoSlotCard({
  title,
  subtitle,
  imageUrl,
  busy,
  onSelectFile,
  onRemove,
  removeLabel = 'Remove',
  aspect = 'landscape',
}: PhotoSlotCardProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [dragOver, setDragOver] = useState(false);

  const thumbClass =
    aspect === 'portrait'
      ? 'h-24 w-20'
      : aspect === 'square'
        ? 'h-16 w-16'
        : 'h-20 w-28';

  const handleFile = (file?: File | null) => {
    if (!file || busy) return;
    onSelectFile(file);
  };

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setDragOver(true);
      }}
      onDragLeave={() => setDragOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragOver(false);
        const dropped = e.dataTransfer.files?.[0];
        handleFile(dropped);
      }}
      className={`flex flex-wrap sm:flex-nowrap items-center gap-4 rounded-2xl border p-3.5 transition-colors ${
        dragOver
          ? 'border-[#E879F9] bg-[#B600A8]/15'
          : 'border-[#D7E2EA]/15 bg-[#0C0C0C]/90'
      }`}
    >
      <div
        className={`${thumbClass} shrink-0 overflow-hidden rounded-xl border border-[#D7E2EA]/20 bg-[#161820] flex items-center justify-center`}
      >
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={title}
            referrerPolicy="no-referrer"
            className={`h-full w-full ${
              aspect === 'square' ? 'object-contain p-1 bg-white' : 'object-cover object-top'
            }`}
          />
        ) : (
          <ImagePlus className="h-5 w-5 text-[#BBCCD7]/45" aria-hidden="true" />
        )}
      </div>

      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-white">{title}</p>
        <p className="truncate text-xs text-[#BBCCD7]/70">{subtitle}</p>
        <div className="mt-2.5 flex flex-wrap items-center gap-2">
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            disabled={busy}
            onChange={(e) => {
              const file = e.target.files?.[0];
              handleFile(file);
              e.target.value = '';
            }}
            className="hidden"
          />
          <button
            type="button"
            disabled={busy}
            onClick={() => inputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#0C0C0C] hover:bg-[#D7E2EA] disabled:opacity-50 cursor-pointer transition-colors"
          >
            <Camera className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {busy ? 'Uploading...' : imageUrl ? 'Change Picture' : 'Upload Picture'}
            </span>
          </button>

          {imageUrl && onRemove && (
            <button
              type="button"
              disabled={busy}
              onClick={onRemove}
              className="inline-flex items-center gap-1 rounded-full border border-[#D7E2EA]/25 px-3 py-1.5 text-[11px] font-medium uppercase tracking-wider text-[#D7E2EA] hover:bg-white/10 disabled:opacity-50 cursor-pointer"
            >
              {removeLabel === 'Reset Default' ? (
                <RotateCcw className="h-3 w-3" aria-hidden="true" />
              ) : (
                <Trash2 className="h-3 w-3 text-red-300" aria-hidden="true" />
              )}
              <span>{removeLabel}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export function PhotoManagerModal({
  portfolio,
  onClose,
  onUploadAsset,
  onSavePatch,
}: PhotoManagerModalProps) {
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const runUpload = async (
    key: string,
    label: string,
    file: File,
    buildPatch: (fileUrl: string) => Partial<PortfolioData>,
  ) => {
    setBusyKey(key);
    setErrorMsg('');
    setStatusMsg('');
    try {
      const fileUrl = await onUploadAsset(file);
      await onSavePatch(buildPatch(fileUrl));
      setStatusMsg(`Updated picture for ${label}.`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to upload picture.');
    } finally {
      setBusyKey(null);
    }
  };

  const runClear = async (
    key: string,
    label: string,
    patch: Partial<PortfolioData>,
  ) => {
    setBusyKey(key);
    setErrorMsg('');
    setStatusMsg('');
    try {
      await onSavePatch(patch);
      setStatusMsg(`Updated ${label}.`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to update image.');
    } finally {
      setBusyKey(null);
    }
  };

  const marqueeImages = portfolio.marqueeImages || {};
  const railNavProject =
    portfolio.projects.find(
      (p) => p.id === 'proj-railnav' || p.name.toLowerCase().includes('railnav'),
    ) || portfolio.projects.find((p) => !p.featured);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="photo-manager-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-3 sm:p-6"
      onClick={onClose}
    >
      <div
        className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-[28px] border border-[#D7E2EA]/25 bg-[#111216] text-[#D7E2EA] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[#D7E2EA]/15 px-6 py-5 sm:px-8">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#E879F9]">
              Portfolio Photo Studio
            </p>
            <h2
              id="photo-manager-title"
              className="mt-1 text-xl sm:text-2xl font-bold uppercase tracking-tight text-white"
            >
              Upload &amp; Change Pictures
            </h2>
            <p className="mt-0.5 text-xs text-[#BBCCD7]/75">
              Click Upload Picture or drag &amp; drop any PNG, JPG, WebP, GIF, BMP, or AVIF photo. Large photos are automatically optimized.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close photo manager"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#D7E2EA]/25 text-white hover:bg-white/10 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Status / Error Banner */}
        {(statusMsg || errorMsg) && (
          <div className="px-6 pt-4 sm:px-8">
            {statusMsg && (
              <div className="flex items-center gap-2 rounded-xl border border-emerald-400/40 bg-emerald-500/15 px-4 py-2.5 text-xs font-medium text-emerald-200">
                <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{statusMsg}</span>
              </div>
            )}
            {errorMsg && (
              <div className="rounded-xl border border-red-400/45 bg-red-500/15 px-4 py-2.5 text-xs font-medium text-red-200">
                {errorMsg}
              </div>
            )}
          </div>
        )}

        {/* Scrollable Media Grid */}
        <div className="flex-1 overflow-y-auto px-6 py-5 sm:px-8 space-y-7">
          {/* 1. Hero Portrait */}
          <section>
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#BBCCD7]">
              Hero Portrait
            </h3>
            <PhotoSlotCard
              title={`${portfolio.hero.brandName} — Main Hero Portrait`}
              subtitle="Displayed in the 3D Hero showcase frame"
              imageUrl={portfolio.hero.portraitUrl || DEFAULT_PORTRAIT_URL}
              aspect="portrait"
              busy={busyKey === 'hero'}
              onSelectFile={(file) =>
                runUpload('hero', 'Hero Portrait', file, (url) => ({
                  hero: { ...portfolio.hero, portraitUrl: url },
                }))
              }
              onRemove={
                portfolio.hero.portraitUrl &&
                portfolio.hero.portraitUrl !== DEFAULT_PORTRAIT_URL
                  ? () =>
                      runClear('hero', 'Hero Portrait', {
                        hero: {
                          ...portfolio.hero,
                          portraitUrl: DEFAULT_PORTRAIT_URL,
                        },
                      })
                  : undefined
              }
              removeLabel="Reset Default"
            />
          </section>

          {/* 2. Showcase Reel Highlight Cards */}
          <section>
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#BBCCD7]">
              Showcase Reel Highlight Cards
            </h3>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              <PhotoSlotCard
                title="NPTEL Top 5% Topper"
                subtitle="Showcase Row 1 · Python for Data Science"
                imageUrl={marqueeImages.nptelTop5}
                busy={busyKey === 'slot-nptelTop5'}
                onSelectFile={(file) =>
                  runUpload(
                    'slot-nptelTop5',
                    'NPTEL Top 5% Topper',
                    file,
                    (url) => ({
                      marqueeImages: { ...marqueeImages, nptelTop5: url },
                    }),
                  )
                }
                onRemove={() =>
                  runClear('slot-nptelTop5', 'NPTEL Top 5% Topper', {
                    marqueeImages: { ...marqueeImages, nptelTop5: '' },
                  })
                }
              />

              <PhotoSlotCard
                title="Competitive Coding"
                subtitle="Showcase Row 2 · LeetCode, CodeChef & Codeforces"
                imageUrl={marqueeImages.competitiveCoding}
                busy={busyKey === 'slot-competitiveCoding'}
                onSelectFile={(file) =>
                  runUpload(
                    'slot-competitiveCoding',
                    'Competitive Coding',
                    file,
                    (url) => ({
                      marqueeImages: {
                        ...marqueeImages,
                        competitiveCoding: url,
                      },
                    }),
                  )
                }
                onRemove={() =>
                  runClear('slot-competitiveCoding', 'Competitive Coding', {
                    marqueeImages: { ...marqueeImages, competitiveCoding: '' },
                  })
                }
              />

              <PhotoSlotCard
                title={railNavProject?.name || 'RailNav AI'}
                subtitle="Showcase Row 2 & RailNav Project Cover"
                imageUrl={marqueeImages.railnav || railNavProject?.heroVisual}
                busy={busyKey === 'slot-railnav'}
                onSelectFile={(file) =>
                  runUpload(
                    'slot-railnav',
                    railNavProject?.name || 'RailNav AI',
                    file,
                    (url) => ({
                      marqueeImages: { ...marqueeImages, railnav: url },
                      projects: railNavProject
                        ? portfolio.projects.map((p) =>
                            p.id === railNavProject.id
                              ? { ...p, heroVisual: url }
                              : p,
                          )
                        : portfolio.projects,
                    }),
                  )
                }
                onRemove={() =>
                  runClear(
                    'slot-railnav',
                    railNavProject?.name || 'RailNav AI',
                    {
                      marqueeImages: { ...marqueeImages, railnav: '' },
                      projects: railNavProject
                        ? portfolio.projects.map((p) =>
                            p.id === railNavProject.id
                              ? { ...p, heroVisual: '' }
                              : p,
                          )
                        : portfolio.projects,
                    },
                  )
                }
              />

              <PhotoSlotCard
                title="Verified Credentials Card"
                subtitle="Showcase Row 2 · Credentials Summary Tile"
                imageUrl={marqueeImages.verifiedCredentials}
                busy={busyKey === 'slot-verifiedCredentials'}
                onSelectFile={(file) =>
                  runUpload(
                    'slot-verifiedCredentials',
                    'Verified Credentials',
                    file,
                    (url) => ({
                      marqueeImages: {
                        ...marqueeImages,
                        verifiedCredentials: url,
                      },
                    }),
                  )
                }
                onRemove={() =>
                  runClear(
                    'slot-verifiedCredentials',
                    'Verified Credentials',
                    {
                      marqueeImages: {
                        ...marqueeImages,
                        verifiedCredentials: '',
                      },
                    },
                  )
                }
              />
            </div>
          </section>

          {/* 3. Project Cover Images */}
          <section>
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#BBCCD7]">
              Project Cover Pictures ({portfolio.projects.length})
            </h3>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {portfolio.projects.map((proj) => (
                <PhotoSlotCard
                  key={proj.id}
                  title={`${proj.number} · ${proj.name}`}
                  subtitle={proj.subtitle}
                  imageUrl={proj.heroVisual}
                  busy={busyKey === `proj-${proj.id}`}
                  onSelectFile={(file) =>
                    runUpload(`proj-${proj.id}`, proj.name, file, (url) => ({
                      projects: portfolio.projects.map((p) =>
                        p.id === proj.id ? { ...p, heroVisual: url } : p,
                      ),
                      ...(proj.id === railNavProject?.id
                        ? { marqueeImages: { ...marqueeImages, railnav: url } }
                        : {}),
                    }))
                  }
                  onRemove={() =>
                    runClear(`proj-${proj.id}`, proj.name, {
                      projects: portfolio.projects.map((p) =>
                        p.id === proj.id ? { ...p, heroVisual: '' } : p,
                      ),
                    })
                  }
                />
              ))}
            </div>
          </section>

          {/* 4. Achievement Photos */}
          <section>
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#BBCCD7]">
              Achievement &amp; Award Photos ({portfolio.achievements.length})
            </h3>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {portfolio.achievements.map((ach) => (
                <PhotoSlotCard
                  key={ach.id}
                  title={ach.competition}
                  subtitle={`${ach.ranking} · ${ach.award}`}
                  imageUrl={ach.proofUrl}
                  busy={busyKey === `ach-${ach.id}`}
                  onSelectFile={(file) =>
                    runUpload(`ach-${ach.id}`, ach.competition, file, (url) => ({
                      achievements: portfolio.achievements.map((a) =>
                        a.id === ach.id
                          ? { ...a, proofUrl: url, proofType: 'image' as const }
                          : a,
                      ),
                    }))
                  }
                  onRemove={() =>
                    runClear(`ach-${ach.id}`, ach.competition, {
                      achievements: portfolio.achievements.map((a) =>
                        a.id === ach.id ? { ...a, proofUrl: '' } : a,
                      ),
                    })
                  }
                />
              ))}
            </div>
          </section>

          {/* 5. Experience Organization Logos */}
          <section>
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#BBCCD7]">
              Experience Logos ({portfolio.experiences.length})
            </h3>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {portfolio.experiences.map((exp) => (
                <PhotoSlotCard
                  key={exp.id}
                  title={exp.organization}
                  subtitle={exp.role}
                  imageUrl={exp.logoUrl}
                  aspect="square"
                  busy={busyKey === `exp-${exp.id}`}
                  onSelectFile={(file) =>
                    runUpload(
                      `exp-${exp.id}`,
                      exp.organization,
                      file,
                      (url) => ({
                        experiences: portfolio.experiences.map((item) =>
                          item.id === exp.id ? { ...item, logoUrl: url } : item,
                        ),
                      }),
                    )
                  }
                  onRemove={() =>
                    runClear(`exp-${exp.id}`, exp.organization, {
                      experiences: portfolio.experiences.map((item) =>
                        item.id === exp.id ? { ...item, logoUrl: '' } : item,
                      ),
                    })
                  }
                />
              ))}
            </div>
          </section>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end border-t border-[#D7E2EA]/15 px-6 py-4 sm:px-8">
          <button
            type="button"
            onClick={onClose}
            className="rounded-full bg-white px-6 py-2 text-xs font-semibold uppercase tracking-widest text-[#0C0C0C] hover:bg-[#D7E2EA] cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
