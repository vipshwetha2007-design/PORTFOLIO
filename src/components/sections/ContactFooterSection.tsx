import React, { useState } from 'react';
import {
  ArrowUpRight,
  Check,
  CheckCircle2,
  Github,
  Linkedin,
  Mail,
  Pencil,
  Send,
  X,
} from 'lucide-react';
import type { ContactInfo } from '../../types/portfolio';
import {
  sanitizeExternalUrl,
  validateContactForm,
  validateSafeUrl,
  type ContactFormValues,
} from '../../utils/validation';
import { FadeIn, Magnet } from '../motion/MotionPrimitives';

interface ContactFooterSectionProps {
  brandName: string;
  contact: ContactInfo;
  isAdmin: boolean;
  onSaveContact: (updated: ContactInfo) => Promise<void>;
  onSubmitMessage: (payload: ContactFormValues) => Promise<string>;
}

export function ContactFooterSection({
  brandName,
  contact,
  isAdmin,
  onSaveContact,
  onSubmitMessage,
}: ContactFooterSectionProps) {
  const [form, setForm] = useState<ContactFormValues>({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  const [fieldErrors, setFieldErrors] = useState<
    Partial<Record<keyof ContactFormValues, string>>
  >({});
  const [submitting, setSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState('');
  const [submitError, setSubmitError] = useState('');

  const [editingInfo, setEditingInfo] = useState(false);
  const [infoDraft, setInfoDraft] = useState<ContactInfo>(contact);
  const [savingInfo, setSavingInfo] = useState(false);
  const [infoError, setInfoError] = useState('');

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitSuccess('');
    setSubmitError('');

    const check = validateContactForm(form);
    if (!check.valid) {
      setFieldErrors(check.errors);
      return;
    }

    setFieldErrors({});
    setSubmitting(true);
    try {
      const confirmation = await onSubmitMessage(form);
      setSubmitSuccess(confirmation);
      setForm({ name: '', email: '', subject: '', message: '' });
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : 'Unable to send message right now.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleSaveInfo = async () => {
    setInfoError('');
    if (
      !validateSafeUrl(infoDraft.github) ||
      !validateSafeUrl(infoDraft.linkedin)
    ) {
      setInfoError('GitHub and LinkedIn links must be valid http:// or https:// URLs.');
      return;
    }
    setSavingInfo(true);
    try {
      await onSaveContact(infoDraft);
      setEditingInfo(false);
    } catch (err) {
      setInfoError(err instanceof Error ? err.message : 'Failed to update contact info.');
    } finally {
      setSavingInfo(false);
    }
  };

  const safeGithub = sanitizeExternalUrl(contact.github) || 'https://github.com/vipshwetha2007-design';
  const safeLinkedin =
    sanitizeExternalUrl(contact.linkedin) ||
    'https://www.linkedin.com/in/shwetha-v-6a0b95414';

  return (
    <>
      <section
        id="contact"
        className="relative w-full bg-[#0C0C0C] px-5 sm:px-8 md:px-10 py-24 sm:py-32 border-t border-[#D7E2EA]/10"
      >
        <div className="mx-auto max-w-6xl">
          <FadeIn delay={0} y={40}>
            <div className="text-center mb-14 sm:mb-20">
              <h2
                className="hero-heading font-black uppercase leading-none tracking-tight"
                style={{ fontSize: 'clamp(2.8rem, 10vw, 140px)' }}
              >
                LET&rsquo;S CONNECT
              </h2>
              <p className="mx-auto mt-4 max-w-2xl text-sm sm:text-base font-light text-[#BBCCD7]/80">
                Open to AI engineering internships, full-stack collaborations, hackathons, and technical innovation roles.
              </p>
            </div>
          </FadeIn>

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-stretch">
            {/* Left Column: Direct Profiles & Editable Contact Info */}
            <FadeIn delay={0.1} y={24} className="lg:col-span-5 flex flex-col">
              <div className="flex flex-1 flex-col justify-between rounded-[32px] border border-[#D7E2EA]/20 bg-[#121318] p-7 sm:p-8">
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="text-sm font-semibold uppercase tracking-[0.2em] text-[#BBCCD7]">
                      Direct Channels
                    </h3>
                    {isAdmin && !editingInfo && (
                      <button
                        type="button"
                        onClick={() => {
                          setInfoDraft(contact);
                          setEditingInfo(true);
                        }}
                        className="inline-flex items-center gap-1.5 rounded-full border border-[#D7E2EA]/30 px-3.5 py-1 text-xs uppercase tracking-wider text-white hover:bg-white/10 cursor-pointer"
                      >
                        <Pencil className="h-3 w-3" aria-hidden="true" />
                        <span>Edit</span>
                      </button>
                    )}
                  </div>

                  {editingInfo ? (
                    <div className="mt-5 space-y-4">
                      {infoError && (
                        <p className="rounded-xl border border-red-500/40 bg-red-500/10 px-3 py-2 text-xs text-red-200">
                          {infoError}
                        </p>
                      )}
                      <label className="block">
                        <span className="text-xs uppercase tracking-wider text-[#BBCCD7]">
                          Primary Email
                        </span>
                        <input
                          type="email"
                          value={infoDraft.email}
                          onChange={(e) =>
                            setInfoDraft({ ...infoDraft, email: e.target.value })
                          }
                          className="mt-1 w-full rounded-xl border border-[#D7E2EA]/25 bg-[#0C0C0C] px-3.5 py-2 text-sm text-white"
                        />
                      </label>
                      <label className="block">
                        <span className="text-xs uppercase tracking-wider text-[#BBCCD7]">
                          Academic Email
                        </span>
                        <input
                          type="email"
                          value={infoDraft.academicEmail}
                          onChange={(e) =>
                            setInfoDraft({
                              ...infoDraft,
                              academicEmail: e.target.value,
                            })
                          }
                          className="mt-1 w-full rounded-xl border border-[#D7E2EA]/25 bg-[#0C0C0C] px-3.5 py-2 text-sm text-white"
                        />
                      </label>
                      <label className="block">
                        <span className="text-xs uppercase tracking-wider text-[#BBCCD7]">
                          LinkedIn URL
                        </span>
                        <input
                          type="url"
                          value={infoDraft.linkedin}
                          onChange={(e) =>
                            setInfoDraft({ ...infoDraft, linkedin: e.target.value })
                          }
                          className="mt-1 w-full rounded-xl border border-[#D7E2EA]/25 bg-[#0C0C0C] px-3.5 py-2 text-sm text-white"
                        />
                      </label>
                      <label className="block">
                        <span className="text-xs uppercase tracking-wider text-[#BBCCD7]">
                          GitHub URL
                        </span>
                        <input
                          type="url"
                          value={infoDraft.github}
                          onChange={(e) =>
                            setInfoDraft({ ...infoDraft, github: e.target.value })
                          }
                          className="mt-1 w-full rounded-xl border border-[#D7E2EA]/25 bg-[#0C0C0C] px-3.5 py-2 text-sm text-white"
                        />
                      </label>
                      <label className="block">
                        <span className="text-xs uppercase tracking-wider text-[#BBCCD7]">
                          Location
                        </span>
                        <input
                          type="text"
                          value={infoDraft.location}
                          onChange={(e) =>
                            setInfoDraft({ ...infoDraft, location: e.target.value })
                          }
                          className="mt-1 w-full rounded-xl border border-[#D7E2EA]/25 bg-[#0C0C0C] px-3.5 py-2 text-sm text-white"
                        />
                      </label>
                      <label className="block">
                        <span className="text-xs uppercase tracking-wider text-[#BBCCD7]">
                          Footer Tagline
                        </span>
                        <input
                          type="text"
                          value={infoDraft.footerTagline || ''}
                          onChange={(e) =>
                            setInfoDraft({
                              ...infoDraft,
                              footerTagline: e.target.value,
                            })
                          }
                          className="mt-1 w-full rounded-xl border border-[#D7E2EA]/25 bg-[#0C0C0C] px-3.5 py-2 text-sm text-white"
                        />
                      </label>
                      <label className="block">
                        <span className="text-xs uppercase tracking-wider text-[#BBCCD7]">
                          Footer Note
                        </span>
                        <input
                          type="text"
                          value={infoDraft.footerNote || ''}
                          onChange={(e) =>
                            setInfoDraft({
                              ...infoDraft,
                              footerNote: e.target.value,
                            })
                          }
                          className="mt-1 w-full rounded-xl border border-[#D7E2EA]/25 bg-[#0C0C0C] px-3.5 py-2 text-sm text-white"
                        />
                      </label>
                      <div className="flex justify-end gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => setEditingInfo(false)}
                          className="inline-flex items-center gap-1 rounded-full border border-[#D7E2EA]/30 px-4 py-1.5 text-xs uppercase text-[#D7E2EA] cursor-pointer"
                        >
                          <X className="h-3.5 w-3.5" />
                          <span>Cancel</span>
                        </button>
                        <button
                          type="button"
                          disabled={savingInfo}
                          onClick={handleSaveInfo}
                          className="inline-flex items-center gap-1 rounded-full bg-white px-4 py-1.5 text-xs font-semibold uppercase text-[#0C0C0C] cursor-pointer"
                        >
                          <Check className="h-3.5 w-3.5" />
                          <span>{savingInfo ? 'Saving...' : 'Save'}</span>
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="mt-6 space-y-4">
                      <a
                        href={`mailto:${contact.email}`}
                        className="group flex items-center justify-between gap-3 rounded-2xl border border-[#D7E2EA]/15 bg-[#171922] p-4 transition-colors hover:border-[#D7E2EA]/45"
                      >
                        <div className="flex items-center gap-3.5 min-w-0">
                          <Mail className="h-5 w-5 shrink-0 text-[#BBCCD7]" aria-hidden="true" />
                          <div className="min-w-0">
                            <p className="text-[11px] uppercase tracking-widest text-[#BBCCD7]/70">
                              Email
                            </p>
                            <p className="truncate text-sm sm:text-base font-medium text-white">
                              {contact.email}
                            </p>
                          </div>
                        </div>
                        <ArrowUpRight className="h-4 w-4 shrink-0 text-[#BBCCD7]/70 group-hover:text-white" />
                      </a>

                      <a
                        href={safeLinkedin}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group flex items-center justify-between gap-3 rounded-2xl border border-[#D7E2EA]/15 bg-[#171922] p-4 transition-colors hover:border-[#D7E2EA]/45"
                      >
                        <div className="flex items-center gap-3.5 min-w-0">
                          <Linkedin className="h-5 w-5 shrink-0 text-[#BBCCD7]" aria-hidden="true" />
                          <div className="min-w-0">
                            <p className="text-[11px] uppercase tracking-widest text-[#BBCCD7]/70">
                              LinkedIn
                            </p>
                            <p className="truncate text-sm sm:text-base font-medium text-white">
                              {safeLinkedin.replace(/^https?:\/\/(www\.)?/, '')}
                            </p>
                          </div>
                        </div>
                        <ArrowUpRight className="h-4 w-4 shrink-0 text-[#BBCCD7]/70 group-hover:text-white" />
                      </a>

                      <a
                        href={safeGithub}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group flex items-center justify-between gap-3 rounded-2xl border border-[#D7E2EA]/15 bg-[#171922] p-4 transition-colors hover:border-[#D7E2EA]/45"
                      >
                        <div className="flex items-center gap-3.5 min-w-0">
                          <Github className="h-5 w-5 shrink-0 text-[#BBCCD7]" aria-hidden="true" />
                          <div className="min-w-0">
                            <p className="text-[11px] uppercase tracking-widest text-[#BBCCD7]/70">
                              GitHub
                            </p>
                            <p className="truncate text-sm sm:text-base font-medium text-white">
                              {safeGithub.replace(/^https?:\/\/(www\.)?/, '')}
                            </p>
                          </div>
                        </div>
                        <ArrowUpRight className="h-4 w-4 shrink-0 text-[#BBCCD7]/70 group-hover:text-white" />
                      </a>
                    </div>
                  )}
                </div>

                <div className="mt-8 border-t border-[#D7E2EA]/12 pt-5 text-xs font-light text-[#BBCCD7]/75">
                  Based in {contact.location || 'Chennai, India'} · {contact.footerNote || 'Chennai Institute of Technology (CSE)'}
                </div>
              </div>
            </FadeIn>

            {/* Right Column: Validated Contact Form */}
            <FadeIn delay={0.18} y={24} className="lg:col-span-7 flex flex-col">
              <form
                noValidate
                onSubmit={handleFormSubmit}
                className="flex flex-1 flex-col justify-between rounded-[32px] border border-[#D7E2EA]/20 bg-[#121318] p-7 sm:p-8"
              >
                <div className="space-y-4">
                  <h3 className="text-sm font-semibold uppercase tracking-[0.2em] text-[#BBCCD7]">
                    Send a Message
                  </h3>

                  {submitSuccess && (
                    <div
                      role="status"
                      className="flex items-start gap-2.5 rounded-2xl border border-emerald-500/40 bg-emerald-500/12 px-4 py-3 text-sm text-emerald-200"
                    >
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>{submitSuccess}</span>
                    </div>
                  )}

                  {submitError && (
                    <div
                      role="alert"
                      className="rounded-2xl border border-red-500/40 bg-red-500/12 px-4 py-3 text-sm text-red-200"
                    >
                      {submitError}
                    </div>
                  )}

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <label className="block">
                      <span className="text-xs font-medium uppercase tracking-wider text-[#BBCCD7]">
                        Your Name
                      </span>
                      <input
                        type="text"
                        value={form.name}
                        onChange={(e) => {
                          setForm({ ...form, name: e.target.value });
                          if (fieldErrors.name) setFieldErrors({ ...fieldErrors, name: undefined });
                        }}
                        placeholder="Jane Doe"
                        className="mt-1.5 w-full rounded-xl border border-[#D7E2EA]/22 bg-[#0C0C0C] px-4 py-3 text-sm text-white placeholder:text-[#BBCCD7]/40 focus:border-[#BBCCD7] focus:outline-none"
                      />
                      {fieldErrors.name && (
                        <span className="mt-1 block text-xs text-red-300">
                          {fieldErrors.name}
                        </span>
                      )}
                    </label>

                    <label className="block">
                      <span className="text-xs font-medium uppercase tracking-wider text-[#BBCCD7]">
                        Your Email
                      </span>
                      <input
                        type="email"
                        value={form.email}
                        onChange={(e) => {
                          setForm({ ...form, email: e.target.value });
                          if (fieldErrors.email) setFieldErrors({ ...fieldErrors, email: undefined });
                        }}
                        placeholder="you@company.com"
                        className="mt-1.5 w-full rounded-xl border border-[#D7E2EA]/22 bg-[#0C0C0C] px-4 py-3 text-sm text-white placeholder:text-[#BBCCD7]/40 focus:border-[#BBCCD7] focus:outline-none"
                      />
                      {fieldErrors.email && (
                        <span className="mt-1 block text-xs text-red-300">
                          {fieldErrors.email}
                        </span>
                      )}
                    </label>
                  </div>

                  <label className="block">
                    <span className="text-xs font-medium uppercase tracking-wider text-[#BBCCD7]">
                      Subject
                    </span>
                    <input
                      type="text"
                      value={form.subject}
                      onChange={(e) => {
                        setForm({ ...form, subject: e.target.value });
                        if (fieldErrors.subject) setFieldErrors({ ...fieldErrors, subject: undefined });
                      }}
                      placeholder="Internship opportunity / Project collaboration"
                      className="mt-1.5 w-full rounded-xl border border-[#D7E2EA]/22 bg-[#0C0C0C] px-4 py-3 text-sm text-white placeholder:text-[#BBCCD7]/40 focus:border-[#BBCCD7] focus:outline-none"
                    />
                    {fieldErrors.subject && (
                      <span className="mt-1 block text-xs text-red-300">
                        {fieldErrors.subject}
                      </span>
                    )}
                  </label>

                  <label className="block">
                    <span className="text-xs font-medium uppercase tracking-wider text-[#BBCCD7]">
                      Message
                    </span>
                    <textarea
                      rows={4}
                      value={form.message}
                      onChange={(e) => {
                        setForm({ ...form, message: e.target.value });
                        if (fieldErrors.message) setFieldErrors({ ...fieldErrors, message: undefined });
                      }}
                      placeholder="Share details about the opportunity, hackathon, or project..."
                      className="mt-1.5 w-full rounded-xl border border-[#D7E2EA]/22 bg-[#0C0C0C] px-4 py-3 text-sm text-white placeholder:text-[#BBCCD7]/40 focus:border-[#BBCCD7] focus:outline-none"
                    />
                    {fieldErrors.message && (
                      <span className="mt-1 block text-xs text-red-300">
                        {fieldErrors.message}
                      </span>
                    )}
                  </label>
                </div>

                <div className="mt-6 flex items-center justify-end">
                  <Magnet padding={60} strength={5}>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="contact-btn-surface inline-flex items-center gap-2 rounded-full px-9 py-3.5 text-xs sm:text-sm font-semibold uppercase tracking-widest text-white disabled:opacity-50 cursor-pointer"
                    >
                      <Send className="h-4 w-4" aria-hidden="true" />
                      <span>{submitting ? 'Sending...' : 'Send Message'}</span>
                    </button>
                  </Magnet>
                </div>
              </form>
            </FadeIn>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="w-full border-t border-[#D7E2EA]/15 bg-[#09090B] px-6 md:px-10 py-12">
        <div className="mx-auto flex max-w-6xl flex-col gap-8 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-xl font-black uppercase tracking-wider text-white">
              {brandName}
            </p>
            <p className="mt-1 text-xs sm:text-sm font-light text-[#BBCCD7]/80">
              {contact.footerTagline || 'AI Developer | Full-Stack Developer | Innovator'}
            </p>
          </div>

          <nav aria-label="Footer navigation" className="flex flex-wrap gap-x-6 gap-y-2">
            {[
              ['Home', '#home'],
              ['About', '#about'],
              ['Skills', '#skills'],
              ['Experience', '#experience'],
              ['Projects', '#projects'],
              ['Achievements', '#achievements'],
              ['Certifications', '#certifications'],
              ['Resume', '#resume'],
              ['Contact', '#contact'],
            ].map(([label, href]) => (
              <a
                key={href}
                href={href}
                className="text-xs font-medium uppercase tracking-wider text-[#D7E2EA]/75 hover:text-white transition-colors"
              >
                {label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <a
              href={safeGithub}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${brandName} on GitHub`}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#D7E2EA]/25 text-[#D7E2EA] hover:border-white hover:text-white transition-colors"
            >
              <Github className="h-4 w-4" />
            </a>
            <a
              href={safeLinkedin}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${brandName} on LinkedIn`}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#D7E2EA]/25 text-[#D7E2EA] hover:border-white hover:text-white transition-colors"
            >
              <Linkedin className="h-4 w-4" />
            </a>
            <a
              href={`mailto:${contact.email}`}
              aria-label={`Email ${brandName}`}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#D7E2EA]/25 text-[#D7E2EA] hover:border-white hover:text-white transition-colors"
            >
              <Mail className="h-4 w-4" />
            </a>
          </div>
        </div>

        <div className="mx-auto mt-8 max-w-6xl border-t border-[#D7E2EA]/10 pt-6 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between text-xs text-[#BBCCD7]/55">
          <p>&copy; {new Date().getFullYear()} {brandName}. All rights reserved.</p>
          <p>{contact.footerNote || 'Chennai Institute of Technology · Computer Science & Engineering'}</p>
        </div>
      </footer>
    </>
  );
}
