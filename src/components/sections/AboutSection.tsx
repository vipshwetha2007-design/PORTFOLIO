import { useState } from 'react';
import { Check, Pencil, X } from 'lucide-react';
import type { AboutProfile } from '../../types/portfolio';
import { AnimatedText, ContactButton, FadeIn } from '../motion/MotionPrimitives';
import { About3DScene } from '../three/About3DScene';

interface AboutSectionProps {
  about: AboutProfile;
  isAdmin: boolean;
  onSaveAbout: (updated: AboutProfile) => Promise<void>;
}

export function AboutSection({ about, isAdmin, onSaveAbout }: AboutSectionProps) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<AboutProfile>(about);
  const [saving, setSaving] = useState(false);

  const startEdit = () => {
    setDraft(about);
    setEditing(true);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await onSaveAbout(draft);
      setEditing(false);
    } finally {
      setSaving(false);
    }
  };

  const profileRows: { key: keyof AboutProfile; label: string }[] = [
    { key: 'education', label: 'Education' },
    { key: 'college', label: 'College' },
    { key: 'department', label: 'Department' },
    { key: 'currentYear', label: 'Current Year' },
    { key: 'technicalInterests', label: 'Technical Interests' },
    { key: 'careerGoals', label: 'Career Goals' },
  ];

  return (
    <section
      id="about"
      className="relative flex min-h-screen w-full flex-col items-center justify-center bg-[#0C0C0C] px-5 sm:px-8 md:px-10 py-24 md:py-32"
      style={{ overflowX: 'clip' }}
    >
      {/* Genuine Three.js 4-corner composite 3D sculptural objects */}
      <About3DScene />

      <div className="relative z-10 mx-auto flex w-full max-w-4xl flex-col items-center gap-10 sm:gap-12 md:gap-14 text-center">
        <FadeIn delay={0} y={40}>
          <h2
            className="hero-heading font-black uppercase leading-none tracking-tight"
            style={{ fontSize: 'clamp(3rem, 11vw, 150px)' }}
          >
            ABOUT ME
          </h2>
        </FadeIn>

        <div className="flex flex-col items-center gap-6">
          <AnimatedText
            text={`${about.bioPrimary} ${about.bioSecondary}`}
            className="max-w-[660px] text-center font-medium leading-relaxed text-[#D7E2EA]"
          />
          <p className="font-mono-tabular text-xs sm:text-sm tracking-wide text-[#BBCCD7]/80">
            {about.codingHighlights}
          </p>
        </div>

        {/* Editable Academic & Engineering Profile Details */}
        <FadeIn delay={0.15} y={24} className="w-full">
          <div className="rounded-[28px] border border-[#D7E2EA]/18 bg-[#121317]/95 p-6 sm:p-8 text-left">
            <div className="mb-6 flex items-center justify-between gap-4 border-b border-[#D7E2EA]/12 pb-4">
              <div>
                <h3 className="text-sm sm:text-base font-semibold uppercase tracking-widest text-white">
                  Academic &amp; Developer Profile
                </h3>
                <p className="mt-0.5 text-xs text-[#BBCCD7]/70">
                  Verified details from Shwetha V&rsquo;s academic record and resume
                </p>
              </div>
              {isAdmin && !editing && (
                <button
                  type="button"
                  onClick={startEdit}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#D7E2EA]/35 px-4 py-1.5 text-xs font-medium uppercase tracking-wider text-[#D7E2EA] hover:bg-white/10 cursor-pointer"
                >
                  <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Edit Profile</span>
                </button>
              )}
            </div>

            {editing ? (
              <div className="space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {profileRows.map((row) => (
                    <label key={row.key} className="block">
                      <span className="text-xs font-medium uppercase tracking-wider text-[#BBCCD7]">
                        {row.label}
                      </span>
                      <input
                        type="text"
                        value={draft[row.key]}
                        onChange={(e) =>
                          setDraft((prev) => ({ ...prev, [row.key]: e.target.value }))
                        }
                        className="mt-1.5 w-full rounded-xl border border-[#D7E2EA]/25 bg-[#0C0C0C] px-3.5 py-2.5 text-sm text-white focus:border-[#BBCCD7] focus:outline-none"
                      />
                    </label>
                  ))}
                </div>
                <label className="block">
                  <span className="text-xs font-medium uppercase tracking-wider text-[#BBCCD7]">
                    Coding &amp; Competitive Highlights
                  </span>
                  <input
                    type="text"
                    value={draft.codingHighlights}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        codingHighlights: e.target.value,
                      }))
                    }
                    className="mt-1.5 w-full rounded-xl border border-[#D7E2EA]/25 bg-[#0C0C0C] px-3.5 py-2.5 text-sm text-white focus:border-[#BBCCD7] focus:outline-none"
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-medium uppercase tracking-wider text-[#BBCCD7]">
                    Bio Paragraph 1
                  </span>
                  <textarea
                    rows={2}
                    value={draft.bioPrimary}
                    onChange={(e) =>
                      setDraft((prev) => ({ ...prev, bioPrimary: e.target.value }))
                    }
                    className="mt-1.5 w-full rounded-xl border border-[#D7E2EA]/25 bg-[#0C0C0C] px-3.5 py-2.5 text-sm text-white focus:border-[#BBCCD7] focus:outline-none"
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-medium uppercase tracking-wider text-[#BBCCD7]">
                    Bio Paragraph 2
                  </span>
                  <textarea
                    rows={2}
                    value={draft.bioSecondary}
                    onChange={(e) =>
                      setDraft((prev) => ({ ...prev, bioSecondary: e.target.value }))
                    }
                    className="mt-1.5 w-full rounded-xl border border-[#D7E2EA]/25 bg-[#0C0C0C] px-3.5 py-2.5 text-sm text-white focus:border-[#BBCCD7] focus:outline-none"
                  />
                </label>
                <div className="flex items-center justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setEditing(false)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#D7E2EA]/30 px-4 py-2 text-xs font-medium uppercase tracking-wider text-[#D7E2EA] hover:bg-white/5 cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Cancel</span>
                  </button>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={handleSave}
                    className="inline-flex items-center gap-1.5 rounded-full bg-white px-5 py-2 text-xs font-semibold uppercase tracking-wider text-[#0C0C0C] hover:bg-[#D7E2EA] disabled:opacity-50 cursor-pointer"
                  >
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{saving ? 'Saving...' : 'Save Changes'}</span>
                  </button>
                </div>
              </div>
            ) : (
              <dl className="grid grid-cols-1 gap-x-8 gap-y-5 sm:grid-cols-2">
                {profileRows.map((row) => (
                  <div
                    key={row.key}
                    className="border-b border-[#D7E2EA]/10 pb-4 last:border-b-0 sm:nth-last-2:border-b-0"
                  >
                    <dt className="text-xs font-medium uppercase tracking-widest text-[#BBCCD7]/70">
                      {row.label}
                    </dt>
                    <dd className="mt-1 text-sm sm:text-base font-normal text-white leading-snug">
                      {about[row.key] || 'Not specified'}
                    </dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
        </FadeIn>

        <FadeIn delay={0.2} y={20} className="pt-2">
          <ContactButton href="#contact" label="Contact Me" />
        </FadeIn>
      </div>
    </section>
  );
}
