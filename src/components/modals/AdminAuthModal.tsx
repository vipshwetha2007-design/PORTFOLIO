import React, { useEffect, useState } from 'react';
import {
  Camera,
  KeyRound,
  LogOut,
  Mail,
  ShieldCheck,
  Upload,
  X,
} from 'lucide-react';
import type { AuthStatus, ContactSubmission } from '../../types/portfolio';

interface AdminAuthModalProps {
  authStatus: AuthStatus;
  messages: ContactSubmission[];
  onClose: () => void;
  onSetupAdmin: (password: string) => Promise<void>;
  onLoginAdmin: (password: string) => Promise<void>;
  onLogoutAdmin: () => Promise<void>;
  onOpenCertUpload: () => void;
  onOpenPhotoManager: () => void;
}

export function AdminAuthModal({
  authStatus,
  messages,
  onClose,
  onSetupAdmin,
  onLoginAdmin,
  onLogoutAdmin,
  onOpenCertUpload,
  onOpenPhotoManager,
}: AdminAuthModalProps) {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (authStatus.needsSetup) {
      if (password.trim().length < 6) {
        setError('Please choose a password of at least 6 characters.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        return;
      }
      setSubmitting(true);
      try {
        await onSetupAdmin(password);
        setPassword('');
        setConfirmPassword('');
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Admin setup failed.');
      } finally {
        setSubmitting(false);
      }
      return;
    }

    if (!password.trim()) {
      setError('Please enter your administrator password.');
      return;
    }
    setSubmitting(true);
    try {
      await onLoginAdmin(password);
      setPassword('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid password.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl max-h-[88vh] overflow-y-auto rounded-[28px] border border-[#D7E2EA]/25 bg-[#111216] p-6 sm:p-8 text-[#D7E2EA] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#D7E2EA]/15 pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-[#D7E2EA]/20 bg-[#1A1C24] text-[#E879F9]">
              {authStatus.authenticated ? (
                <ShieldCheck className="h-5 w-5" aria-hidden="true" />
              ) : (
                <KeyRound className="h-5 w-5" aria-hidden="true" />
              )}
            </div>
            <div>
              <h3
                id="admin-modal-title"
                className="text-lg sm:text-xl font-bold uppercase tracking-tight text-white"
              >
                {authStatus.authenticated
                  ? 'Portfolio Admin Console'
                  : authStatus.needsSetup
                    ? 'First-Run Admin Setup'
                    : 'Administrator Sign In'}
              </h3>
              <p className="text-xs text-[#BBCCD7]/75">
                {authStatus.authenticated
                  ? 'Inline editing & image uploads are enabled across Hero, About, Skills, Experience, Projects, Achievements, Resume, Certifications & Contact.'
                  : authStatus.needsSetup
                    ? 'Claim a password to protect certificate uploads and portfolio edits.'
                    : 'Authenticate to upload images, certificates, replace resume, and edit every portfolio section.'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close admin panel"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#D7E2EA]/25 text-white hover:bg-white/10 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {authStatus.authenticated ? (
          <div className="mt-6 space-y-6">
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenPhotoManager();
                }}
                className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-xs font-semibold uppercase tracking-widest text-[#0C0C0C] hover:bg-[#D7E2EA] cursor-pointer"
              >
                <Camera className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Upload &amp; Manage Photos</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenCertUpload();
                }}
                className="contact-btn-surface inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold uppercase tracking-widest text-white cursor-pointer"
              >
                <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Upload Certificates</span>
              </button>

              <button
                type="button"
                onClick={onClose}
                className="inline-flex items-center gap-2 rounded-full border border-[#D7E2EA]/30 px-4 py-2.5 text-xs font-medium uppercase tracking-wider text-white hover:bg-white/10 cursor-pointer"
              >
                <span>Edit Page Inline</span>
              </button>

              <button
                type="button"
                onClick={async () => {
                  await onLogoutAdmin();
                  onClose();
                }}
                className="inline-flex items-center gap-2 rounded-full border border-[#D7E2EA]/25 px-4 py-2.5 text-xs font-medium uppercase tracking-wider text-[#D7E2EA]/80 hover:bg-white/10 cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Sign Out</span>
              </button>
            </div>

            {/* Contact Form Inbox */}
            <div className="border-t border-[#D7E2EA]/15 pt-5">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#BBCCD7]">
                <Mail className="h-4 w-4" aria-hidden="true" />
                <span>Contact Form Inbox ({messages.length})</span>
              </div>

              {messages.length === 0 ? (
                <p className="mt-3 text-sm font-light text-[#BBCCD7]/70">
                  No messages received yet. Submissions from the Contact section will appear here.
                </p>
              ) : (
                <div className="mt-4 space-y-3 max-h-64 overflow-y-auto pr-1">
                  {messages.map((msg) => (
                    <div
                      key={msg.id}
                      className="rounded-2xl border border-[#D7E2EA]/15 bg-[#16181F] p-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-sm font-semibold text-white">
                          {msg.subject}
                        </p>
                        <span className="font-mono-tabular text-[11px] text-[#BBCCD7]/65">
                          {new Date(msg.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs text-[#BBCCD7]">
                        From {msg.name} · {msg.email}
                      </p>
                      <p className="mt-2 text-xs leading-relaxed text-[#D7E2EA]/85">
                        {msg.message}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {error && (
              <div className="rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-200">
                {error}
              </div>
            )}

            <label className="block">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#BBCCD7]">
                {authStatus.needsSetup
                  ? 'Create Admin Password (min 6 characters)'
                  : 'Admin Password'}
              </span>
              <input
                type="password"
                required
                autoFocus
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="mt-1.5 w-full rounded-xl border border-[#D7E2EA]/25 bg-[#0C0C0C] px-4 py-3 text-sm text-white focus:border-[#BBCCD7] focus:outline-none"
              />
            </label>

            {authStatus.needsSetup && (
              <label className="block">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#BBCCD7]">
                  Confirm Admin Password
                </span>
                <input
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter password"
                  className="mt-1.5 w-full rounded-xl border border-[#D7E2EA]/25 bg-[#0C0C0C] px-4 py-3 text-sm text-white focus:border-[#BBCCD7] focus:outline-none"
                />
              </label>
            )}

            <p className="text-xs font-light leading-relaxed text-[#BBCCD7]/70">
              Passwords are verified and hashed strictly on the server. You can also set{' '}
              <code className="font-mono-tabular text-white">ADMIN_PASSWORD</code> in server environment secrets.
            </p>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-full border border-[#D7E2EA]/30 px-5 py-2.5 text-xs font-medium uppercase tracking-wider text-[#D7E2EA] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="contact-btn-surface rounded-full px-7 py-2.5 text-xs font-semibold uppercase tracking-widest text-white disabled:opacity-50 cursor-pointer"
              >
                {submitting
                  ? 'Verifying...'
                  : authStatus.needsSetup
                    ? 'Claim Admin Access'
                    : 'Sign In'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
