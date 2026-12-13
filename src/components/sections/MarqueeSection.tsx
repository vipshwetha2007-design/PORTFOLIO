import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, ImagePlus, Trash2 } from 'lucide-react';
import type {
  AchievementItem,
  PortfolioData,
  ProjectItem,
} from '../../types/portfolio';

type MarqueeImageSlot = 'nptelTop5' | 'competitiveCoding' | 'railnav' | 'verifiedCredentials';

interface MarqueeTile {
  id: string;
  title: string;
  subtitle: string;
  href: string;
  image?: string;
  accent: string;
  indexLabel: string;
  imageSlot?: MarqueeImageSlot;
}

interface MarqueeSectionProps {
  projects: ProjectItem[];
  achievements: AchievementItem[];
  codingHighlights: string;
  certificateCount: number;
  marqueeImages?: Record<string, string>;
  isAdmin: boolean;
  onSavePatch: (patch: Partial<PortfolioData>) => Promise<void>;
  onUploadAsset: (file: File) => Promise<string>;
}

export function MarqueeSection({
  projects,
  achievements,
  codingHighlights,
  certificateCount,
  marqueeImages = {},
  isAdmin,
  onSavePatch,
  onUploadAsset,
}: MarqueeSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [offset, setOffset] = useState(0);
  const [uploadingSlot, setUploadingSlot] = useState<MarqueeImageSlot | null>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const onScroll = () => {
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const sectionTop = rect.top + window.scrollY;
      const calc = (window.scrollY - sectionTop + window.innerHeight) * 0.28;
      setOffset(calc);
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const featured = projects.filter((p) => p.featured);
  const ach = achievements.filter((a) => a.featured);

  // Use RailNav AI in Row 2 instead of GuardianSwarm
  const railNavProject =
    projects.find(
      (p) => p.id === 'proj-railnav' || p.name.toLowerCase().includes('railnav'),
    ) || projects.find((p) => !p.featured);

  const railNavImage =
    marqueeImages.railnav ||
    railNavProject?.heroVisual ||
    railNavProject?.screenshots?.[0] ||
    undefined;

  const handleSlotUpload = async (
    slot: MarqueeImageSlot,
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingSlot(slot);
    try {
      const url = await onUploadAsset(file);
      if (slot === 'railnav') {
        const nextProjects = railNavProject
          ? projects.map((p) =>
              p.id === railNavProject.id ? { ...p, heroVisual: url } : p,
            )
          : projects;
        await onSavePatch({
          projects: nextProjects,
          marqueeImages: { ...marqueeImages, railnav: url },
        });
      } else {
        await onSavePatch({
          marqueeImages: { ...marqueeImages, [slot]: url },
        });
      }
    } catch {
      // Error feedback toast is already displayed by App.tsx
    } finally {
      setUploadingSlot(null);
      e.target.value = '';
    }
  };

  const handleSlotRemove = async (slot: MarqueeImageSlot) => {
    setUploadingSlot(slot);
    try {
      if (slot === 'railnav') {
        const nextProjects = railNavProject
          ? projects.map((p) =>
              p.id === railNavProject.id ? { ...p, heroVisual: '' } : p,
            )
          : projects;
        await onSavePatch({
          projects: nextProjects,
          marqueeImages: { ...marqueeImages, railnav: '' },
        });
      } else {
        await onSavePatch({
          marqueeImages: { ...marqueeImages, [slot]: '' },
        });
      }
    } catch {
      // Error feedback toast is already displayed by App.tsx
    } finally {
      setUploadingSlot(null);
    }
  };

  const row1Base: MarqueeTile[] = [
    {
      id: 'm1',
      title: featured[0]?.name || 'MRITIDHRISTI',
      subtitle: featured[0]?.subtitle || 'AI Diabetic Retinopathy Screening',
      href: '#projects',
      image: featured[0]?.heroVisual || featured[0]?.screenshots?.[0],
      accent: featured[0]?.accentColor || '#38BDF8',
      indexLabel: featured[0]?.number || '01',
    },
    {
      id: 'm2',
      title: ach[0]?.competition || 'ICT Academy YouthTalk',
      subtitle: ach[0]?.award || '2nd Prize · Chennai Regional Finale',
      href: '#achievements',
      image: ach[0]?.proofUrl || undefined,
      accent: '#B600A8',
      indexLabel: ach[0]?.ranking || 'AWARD',
    },
    {
      id: 'm3',
      title: featured[1]?.name || 'SahakarAI',
      subtitle: featured[1]?.subtitle || 'AI Cooperative Intelligence Platform',
      href: '#projects',
      image: featured[1]?.heroVisual || featured[1]?.screenshots?.[0],
      accent: featured[1]?.accentColor || '#A855F7',
      indexLabel: featured[1]?.number || '02',
    },
    {
      id: 'm4',
      title: 'NPTEL Top 5% Topper',
      subtitle: 'Python for Data Science · IIT Madras',
      href: '#certifications',
      image: marqueeImages.nptelTop5 || undefined,
      accent: '#BE4C00',
      indexLabel: 'ELITE',
      imageSlot: 'nptelTop5',
    },
    {
      id: 'm5',
      title: featured[2]?.name || 'GoldenHour AI',
      subtitle: featured[2]?.subtitle || 'Emergency Response & Hospital Matching',
      href: '#projects',
      image: featured[2]?.heroVisual || featured[2]?.screenshots?.[0],
      accent: featured[2]?.accentColor || '#F97316',
      indexLabel: featured[2]?.number || '03',
    },
  ];

  const row2Base: MarqueeTile[] = [
    {
      id: 'm6',
      title: railNavProject?.name || 'RailNav AI',
      subtitle:
        railNavProject?.subtitle ||
        'Intelligent Railway Navigation & Mobility Assistant',
      href: '#projects',
      image: railNavImage,
      accent: railNavProject?.accentColor || '#22C55E',
      indexLabel: railNavProject?.number || '05',
      imageSlot: 'railnav',
    },
    {
      id: 'm7',
      title: ach[1]?.competition || 'Beyond Hack 2.0',
      subtitle: ach[1]?.award || '9th Rank Among Top 10 · Team HMM',
      href: '#achievements',
      image: ach[1]?.proofUrl || undefined,
      accent: '#7621B0',
      indexLabel: ach[1]?.ranking || 'TOP 10',
    },
    {
      id: 'm8',
      title: ach[2]?.competition || 'Vishwakarma Awards',
      subtitle: ach[2]?.award || 'Shortlisted Stage 3 · Ashoka University',
      href: '#achievements',
      image: ach[2]?.proofUrl || undefined,
      accent: '#38BDF8',
      indexLabel: ach[2]?.ranking || 'STAGE 3',
    },
    {
      id: 'm9',
      title: 'Competitive Coding',
      subtitle: codingHighlights || '600+ LeetCode · 150+ CodeChef',
      href: '#about',
      image: marqueeImages.competitiveCoding || undefined,
      accent: '#BE4C00',
      indexLabel: 'DSA',
      imageSlot: 'competitiveCoding',
    },
    {
      id: 'm10',
      title: `${certificateCount} Verified Credentials`,
      subtitle: 'IIT Madras · IISc · IIT Kharagpur · Deloitte · Tata · Cisco',
      href: '#certifications',
      image: marqueeImages.verifiedCredentials || undefined,
      accent: '#A855F7',
      indexLabel: 'CERTS',
      imageSlot: 'verifiedCredentials',
    },
  ];

  const adminImageSlots: Array<{
    slot: MarqueeImageSlot;
    label: string;
    subtitle: string;
    image?: string;
    accent: string;
  }> = [
    {
      slot: 'nptelTop5',
      label: 'NPTEL Top 5% Topper',
      subtitle: 'Row 1 Highlight Card',
      image: marqueeImages.nptelTop5 || undefined,
      accent: '#BE4C00',
    },
    {
      slot: 'competitiveCoding',
      label: 'Competitive Coding',
      subtitle: 'Row 2 Highlight Card',
      image: marqueeImages.competitiveCoding || undefined,
      accent: '#BE4C00',
    },
    {
      slot: 'railnav',
      label: railNavProject?.name || 'RailNav AI',
      subtitle: 'Row 2 Project Card',
      image: railNavImage,
      accent: railNavProject?.accentColor || '#22C55E',
    },
    {
      slot: 'verifiedCredentials',
      label: 'Verified Credentials',
      subtitle: 'Row 2 Summary Card',
      image: marqueeImages.verifiedCredentials || undefined,
      accent: '#A855F7',
    },
  ];

  const row1 = [...row1Base, ...row1Base, ...row1Base];
  const row2 = [...row2Base, ...row2Base, ...row2Base];

  const renderTile = (tile: MarqueeTile, key: string) => {
    const slot = tile.imageSlot;
    const isBusy = slot ? uploadingSlot === slot : false;

    return (
      <div
        key={key}
        className="group relative flex h-[220px] w-[320px] sm:h-[250px] sm:w-[390px] md:h-[270px] md:w-[420px] shrink-0 flex-col justify-between overflow-hidden rounded-2xl border border-[#D7E2EA]/15 bg-[#121316] p-6 transition-transform duration-300 hover:-translate-y-1"
      >
        {/* Full-card accessible navigation link underneath interactive admin buttons */}
        <a
          href={tile.href}
          aria-label={`${tile.title} — ${tile.subtitle}`}
          className="absolute inset-0 z-10"
        />

        {tile.image ? (
          <>
            <img
              src={tile.image}
              alt={tile.title}
              loading="lazy"
              referrerPolicy="no-referrer"
              className="pointer-events-none absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0C0C0C] via-[#0C0C0C]/55 to-[#0C0C0C]/20" />
          </>
        ) : (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background: `radial-gradient(circle at 85% 20%, ${tile.accent}2A 0%, rgba(18, 19, 22, 0.98) 65%)`,
            }}
          />
        )}

        <div className="relative z-30 flex items-center justify-between gap-2 pointer-events-none">
          <span className="font-mono-tabular text-xs font-medium uppercase tracking-[0.2em] text-[#BBCCD7]">
            {tile.indexLabel}
          </span>

          <div className="flex items-center gap-1.5 pointer-events-auto">
            {isAdmin && slot && (
              <>
                <label
                  onClick={(e) => e.stopPropagation()}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#E879F9]/60 bg-[#0C0C0C]/85 px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-white backdrop-blur-md hover:bg-[#B600A8]/80 cursor-pointer transition-colors"
                >
                  <ImagePlus className="h-3 w-3" aria-hidden="true" />
                  <span>
                    {isBusy
                      ? 'Saving...'
                      : tile.image
                        ? 'Change Photo'
                        : 'Add Photo'}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    disabled={isBusy}
                    onChange={(e) => handleSlotUpload(slot, e)}
                    className="sr-only"
                  />
                </label>

                {tile.image && (
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleSlotRemove(slot);
                    }}
                    aria-label={`Remove photo for ${tile.title}`}
                    className="inline-flex h-6 w-6 items-center justify-center rounded-full border border-red-400/50 bg-[#0C0C0C]/85 text-red-200 backdrop-blur-md hover:bg-red-500/80 hover:text-white cursor-pointer transition-colors"
                  >
                    <Trash2 className="h-3 w-3" aria-hidden="true" />
                  </button>
                )}
              </>
            )}

            <ArrowUpRight
              className="pointer-events-none h-4 w-4 text-[#D7E2EA]/70 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white"
              aria-hidden="true"
            />
          </div>
        </div>

        <div className="pointer-events-none relative z-20">
          <h3 className="text-xl sm:text-2xl font-bold uppercase tracking-tight text-white line-clamp-1">
            {tile.title}
          </h3>
          <p className="mt-1 text-xs sm:text-sm font-light text-[#D7E2EA]/80 line-clamp-1">
            {tile.subtitle}
          </p>
        </div>
      </div>
    );
  };

  return (
    <section
      ref={sectionRef}
      aria-label="Featured portfolio showcase reel"
      className="relative w-full bg-[#0C0C0C] pt-16 sm:pt-24 md:pt-32 pb-10"
      style={{ overflowX: 'clip' }}
    >
      <div className="flex flex-col gap-3">
        <div
          className="flex gap-3"
          style={{
            transform: `translate3d(${offset - 360}px, 0, 0)`,
            willChange: 'transform',
          }}
        >
          {row1.map((tile, idx) => renderTile(tile, `r1-${tile.id}-${idx}`))}
        </div>

        <div
          className="flex gap-3"
          style={{
            transform: `translate3d(${-(offset - 220)}px, 0, 0)`,
            willChange: 'transform',
          }}
        >
          {row2.map((tile, idx) => renderTile(tile, `r2-${tile.id}-${idx}`))}
        </div>
      </div>

      {/* Stationary Admin Showcase Media Manager (no chasing scrolling tiles) */}
      {isAdmin && (
        <div className="mx-auto mt-8 max-w-6xl px-5 sm:px-8 md:px-10">
          <div className="rounded-3xl border border-[#D7E2EA]/18 bg-[#121318]/90 p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#E879F9]">
                  Admin Showcase Media
                </p>
                <p className="mt-0.5 text-xs text-[#BBCCD7]/80">
                  Upload or change background images for the highlight cards in the scrolling showcase reel.
                </p>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {adminImageSlots.map((item) => {
                const isBusy = uploadingSlot === item.slot;
                return (
                  <div
                    key={item.slot}
                    className="flex items-center gap-3 rounded-2xl border border-[#D7E2EA]/15 bg-[#0C0C0C]/80 p-3"
                  >
                    <div className="relative h-12 w-16 shrink-0 overflow-hidden rounded-xl border border-[#D7E2EA]/15 bg-[#161820]">
                      {item.image ? (
                        <img
                          src={item.image}
                          alt={item.label}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div
                          className="h-full w-full"
                          style={{
                            background: `radial-gradient(circle at 75% 25%, ${item.accent}44 0%, #161820 75%)`,
                          }}
                        />
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-semibold uppercase tracking-wide text-white">
                        {item.label}
                      </p>
                      <p className="truncate text-[10px] text-[#BBCCD7]/70">
                        {item.subtitle}
                      </p>

                      <div className="mt-1.5 flex items-center gap-1.5">
                        <input
                          id={`marquee-slot-${item.slot}`}
                          type="file"
                          accept="image/*"
                          disabled={isBusy}
                          onChange={(e) => handleSlotUpload(item.slot, e)}
                          className="hidden"
                        />
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => {
                            const el = document.getElementById(
                              `marquee-slot-${item.slot}`,
                            ) as HTMLInputElement | null;
                            el?.click();
                          }}
                          className="inline-flex items-center gap-1 rounded-full border border-[#D7E2EA]/40 bg-white/5 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-white hover:bg-white/15 disabled:opacity-50 cursor-pointer"
                        >
                          <ImagePlus className="h-3 w-3" aria-hidden="true" />
                          <span>
                            {isBusy
                              ? 'Saving...'
                              : item.image
                                ? 'Change'
                                : 'Upload'}
                          </span>
                        </button>

                        {item.image && (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleSlotRemove(item.slot)}
                            aria-label={`Remove ${item.label} image`}
                            className="inline-flex h-5 w-5 items-center justify-center rounded-full border border-red-400/35 text-red-300 hover:bg-red-500/20 cursor-pointer"
                          >
                            <Trash2 className="h-2.5 w-2.5" aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
