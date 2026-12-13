import { useCallback, useEffect, useState } from 'react';
import type {
  AboutProfile,
  AchievementItem,
  AuthStatus,
  CertificateItem,
  ContactInfo,
  ContactSubmission,
  ExperienceItem,
  HeroProfile,
  PortfolioData,
  ProjectItem,
  SkillCategory,
} from './types/portfolio';
import type { ContactFormValues } from './utils/validation';
import {
  extractErrorMessage,
  fileToBase64,
  prepareImageForUpload,
  safeReadJsonResponse,
} from './utils/imageUpload';
import { HeroSection } from './components/sections/HeroSection';
import { MarqueeSection } from './components/sections/MarqueeSection';
import { AboutSection } from './components/sections/AboutSection';
import { SkillsExperienceSection } from './components/sections/SkillsExperienceSection';
import { ProjectsSection } from './components/sections/ProjectsSection';
import { AchievementsSection } from './components/sections/AchievementsSection';
import { CertificationsSection } from './components/sections/CertificationsSection';
import { ResumeSection } from './components/sections/ResumeSection';
import { ContactFooterSection } from './components/sections/ContactFooterSection';
import { AdminAuthModal } from './components/modals/AdminAuthModal';
import { PhotoManagerModal } from './components/modals/PhotoManagerModal';
import {
  CertificateManagerModal,
  type CertificateDraft,
} from './components/modals/CertificateManagerModal';

const ADMIN_SESSION_KEY = 'shwetha_portfolio_admin_token';

function readStoredAdminToken(): string {
  try {
    const local = window.localStorage.getItem(ADMIN_SESSION_KEY);
    if (local) return local;
  } catch {
    // Ignore storage access errors
  }
  try {
    return window.sessionStorage.getItem(ADMIN_SESSION_KEY) || '';
  } catch {
    return '';
  }
}

function writeStoredAdminToken(token: string): void {
  try {
    if (token) {
      window.localStorage.setItem(ADMIN_SESSION_KEY, token);
    } else {
      window.localStorage.removeItem(ADMIN_SESSION_KEY);
    }
  } catch {
    // Ignore storage access errors
  }
  try {
    if (token) {
      window.sessionStorage.setItem(ADMIN_SESSION_KEY, token);
    } else {
      window.sessionStorage.removeItem(ADMIN_SESSION_KEY);
    }
  } catch {
    // Ignore storage access errors in restricted iframes
  }
}

export default function App() {
  const [portfolio, setPortfolio] = useState<PortfolioData | null>(null);
  const [loadError, setLoadError] = useState('');
  const [authToken, setAuthToken] = useState<string>(() => readStoredAdminToken());
  const [authStatus, setAuthStatus] = useState<AuthStatus>({
    configured: false,
    needsSetup: true,
    authenticated: false,
    ocrAvailable: false,
  });
  const [messages, setMessages] = useState<ContactSubmission[]>([]);

  const [adminModalOpen, setAdminModalOpen] = useState(false);
  const [photoModalOpen, setPhotoModalOpen] = useState(false);
  const [certModalMode, setCertModalMode] = useState<'upload' | 'edit' | null>(
    null,
  );
  const [editingCert, setEditingCert] = useState<CertificateItem | null>(null);
  const [toast, setToast] = useState<{ text: string; tone: 'info' | 'error' } | null>(
    null,
  );

  const showToast = useCallback(
    (msg: string, tone: 'info' | 'error' = 'info') => {
      setToast({ text: msg, tone });
      window.setTimeout(() => {
        setToast((curr) => (curr && curr.text === msg ? null : curr));
      }, tone === 'error' ? 5200 : 3600);
    },
    [],
  );

  const handleUnauthorizedResponse = useCallback(
    (res: Response) => {
      if (res.status === 401) {
        writeStoredAdminToken('');
        setAuthToken('');
        setMessages([]);
        setAuthStatus((prev) => ({ ...prev, authenticated: false }));
        setAdminModalOpen(true);
        showToast('Admin session expired — please sign in again.', 'error');
      }
    },
    [showToast],
  );

  const authHeaders = useCallback((): Record<string, string> => {
    return authToken ? { Authorization: `Bearer ${authToken}` } : {};
  }, [authToken]);

  const fetchPortfolio = useCallback(async () => {
    try {
      const res = await fetch('/api/portfolio');
      if (!res.ok) throw new Error('Unable to load portfolio data.');
      const data = (await res.json()) as PortfolioData;
      setPortfolio(data);
      setLoadError('');
    } catch (err) {
      setLoadError(
        err instanceof Error ? err.message : 'Failed to load portfolio data.',
      );
    }
  }, []);

  const fetchAuthStatus = useCallback(
    async (tokenOverride?: string) => {
      const tok = tokenOverride !== undefined ? tokenOverride : authToken;
      try {
        const res = await fetch('/api/auth/status', {
          headers: tok ? { Authorization: `Bearer ${tok}` } : {},
        });
        if (!res.ok) return;
        const status = (await res.json()) as AuthStatus;
        setAuthStatus(status);
        if (status.authenticated && tok) {
          const msgRes = await fetch('/api/contact', {
            headers: { Authorization: `Bearer ${tok}` },
          });
          if (msgRes.ok) {
            const mData = (await msgRes.json()) as {
              messages: ContactSubmission[];
            };
            setMessages(mData.messages || []);
          }
        }
      } catch {
        // Ignore transient status fetch issues
      }
    },
    [authToken],
  );

  useEffect(() => {
    fetchPortfolio();
    fetchAuthStatus();
  }, [fetchPortfolio, fetchAuthStatus]);

  const handleSetupAdmin = async (password: string) => {
    const res = await fetch('/api/auth/setup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password }),
    });
    const { data } = await safeReadJsonResponse<{ token?: string; error?: string }>(res);
    if (!res.ok || !data?.token) {
      throw new Error(extractErrorMessage(res, data, 'Setup failed.'));
    }
    writeStoredAdminToken(data.token);
    setAuthToken(data.token);
    await fetchAuthStatus(data.token);
    showToast('Admin password claimed — Admin Mode is now active.');
  };

  const handleLoginAdmin = async (password: string) => {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password }),
    });
    const { data } = await safeReadJsonResponse<{ token?: string; error?: string }>(res);
    if (!res.ok || !data?.token) {
      throw new Error(extractErrorMessage(res, data, 'Invalid password.'));
    }
    writeStoredAdminToken(data.token);
    setAuthToken(data.token);
    await fetchAuthStatus(data.token);
    showToast('Signed in to Admin Mode.');
  };

  const handleLogoutAdmin = async () => {
    if (authToken) {
      await fetch('/api/auth/logout', {
        method: 'POST',
        headers: authHeaders(),
      });
    }
    writeStoredAdminToken('');
    setAuthToken('');
    setMessages([]);
    await fetchAuthStatus('');
    showToast('Signed out of Admin Mode.');
  };

  const persistPortfolioPatch = async (patch: Partial<PortfolioData>) => {
    try {
      const res = await fetch('/api/portfolio', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...authHeaders(),
        },
        body: JSON.stringify(patch),
      });
      const { data } = await safeReadJsonResponse<PortfolioData & { error?: string }>(res);
      if (!res.ok || !data) {
        handleUnauthorizedResponse(res);
        const msg = extractErrorMessage(res, data, 'Failed to save changes.');
        showToast(msg, 'error');
        throw new Error(msg);
      }
      setPortfolio(data as PortfolioData);
      showToast('Portfolio updated and saved.');
    } catch (err) {
      if (err instanceof Error && toast?.text === err.message) {
        throw err;
      }
      const msg = err instanceof Error ? err.message : 'Failed to save changes.';
      showToast(msg, 'error');
      throw new Error(msg);
    }
  };

  const handleUploadAsset = async (file: File): Promise<string> => {
    try {
      const readyFile = await prepareImageForUpload(file);

      // 1. Primary path: multipart/form-data upload
      let multipartError = '';
      try {
        const formData = new FormData();
        formData.append('file', readyFile);
        const res = await fetch('/api/assets/upload', {
          method: 'POST',
          headers: authHeaders(),
          body: formData,
        });
        const { data } = await safeReadJsonResponse<{ fileUrl?: string; error?: string }>(res);
        if (res.ok && data?.fileUrl) {
          return data.fileUrl;
        }
        if (res.status === 401) {
          handleUnauthorizedResponse(res);
          const msg = extractErrorMessage(res, data, 'Admin session expired. Please sign in again.');
          throw new Error(msg);
        }
        multipartError = extractErrorMessage(res, data, 'Image upload failed.');
      } catch (err) {
        if (err instanceof Error && err.message.toLowerCase().includes('session expired')) {
          throw err;
        }
        multipartError = err instanceof Error ? err.message : 'Network error during upload.';
      }

      // 2. Automatic fallback: JSON base64 upload (bypasses proxies that reject/strip multipart bodies)
      const dataBase64 = await fileToBase64(readyFile);
      const fallbackRes = await fetch('/api/assets/upload-base64', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...authHeaders(),
        },
        body: JSON.stringify({
          fileName: readyFile.name,
          mimeType: readyFile.type,
          dataBase64,
        }),
      });
      const { data: fallbackData } = await safeReadJsonResponse<{
        fileUrl?: string;
        error?: string;
      }>(fallbackRes);
      if (fallbackRes.ok && fallbackData?.fileUrl) {
        return fallbackData.fileUrl;
      }
      if (fallbackRes.status === 401) {
        handleUnauthorizedResponse(fallbackRes);
      }
      const msg = extractErrorMessage(
        fallbackRes,
        fallbackData,
        multipartError || 'Image upload failed.',
      );
      showToast(msg, 'error');
      throw new Error(msg);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Image upload failed.';
      showToast(msg, 'error');
      throw new Error(msg);
    }
  };

  const handleExtractCertificates = async (
    files: File[],
  ): Promise<CertificateDraft[]> => {
    const formData = new FormData();
    for (const f of files) {
      const ready =
        f.type === 'application/pdf' || f.name.toLowerCase().endsWith('.pdf')
          ? f
          : await prepareImageForUpload(f);
      formData.append('files', ready);
    }
    const res = await fetch('/api/certificates/extract', {
      method: 'POST',
      headers: authHeaders(),
      body: formData,
    });
    const { data } = await safeReadJsonResponse<{
      drafts?: CertificateDraft[];
      error?: string;
    }>(res);
    if (!res.ok || !data?.drafts) {
      handleUnauthorizedResponse(res);
      throw new Error(extractErrorMessage(res, data, 'Certificate extraction failed.'));
    }
    return data.drafts;
  };

  const handlePublishCertificates = async (drafts: CertificateDraft[]) => {
    const res = await fetch('/api/certificates', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...authHeaders(),
      },
      body: JSON.stringify({ certificates: drafts }),
    });
    const { data } = await safeReadJsonResponse<{
      certificates?: CertificateItem[];
      error?: string;
    }>(res);
    if (!res.ok || !data?.certificates) {
      handleUnauthorizedResponse(res);
      throw new Error(extractErrorMessage(res, data, 'Failed to publish certificates.'));
    }
    setPortfolio((prev) =>
      prev ? { ...prev, certificates: data.certificates! } : prev,
    );
    showToast(
      `Published ${drafts.length} certificate${drafts.length > 1 ? 's' : ''} to gallery.`,
    );
  };

  const handleUpdateCertificate = async (
    id: string,
    payload: Partial<CertificateItem>,
    replacementFile?: File | null,
  ) => {
    let res: Response;
    if (replacementFile) {
      const ready =
        replacementFile.type === 'application/pdf' ||
        replacementFile.name.toLowerCase().endsWith('.pdf')
          ? replacementFile
          : await prepareImageForUpload(replacementFile);
      const formData = new FormData();
      formData.append('file', ready);
      Object.entries(payload).forEach(([k, v]) => {
        if (typeof v === 'string') formData.append(k, v);
      });
      res = await fetch(`/api/certificates/${encodeURIComponent(id)}`, {
        method: 'PUT',
        headers: authHeaders(),
        body: formData,
      });
    } else {
      res = await fetch(`/api/certificates/${encodeURIComponent(id)}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...authHeaders(),
        },
        body: JSON.stringify(payload),
      });
    }
    const { data } = await safeReadJsonResponse<{
      certificates?: CertificateItem[];
      error?: string;
    }>(res);
    if (!res.ok || !data?.certificates) {
      handleUnauthorizedResponse(res);
      throw new Error(extractErrorMessage(res, data, 'Failed to update certificate.'));
    }
    setPortfolio((prev) =>
      prev ? { ...prev, certificates: data.certificates! } : prev,
    );
    showToast('Certificate updated.');
  };

  const handleDeleteCertificate = async (id: string) => {
    const res = await fetch(`/api/certificates/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: authHeaders(),
    });
    const { data } = await safeReadJsonResponse<{
      certificates?: CertificateItem[];
      error?: string;
    }>(res);
    if (!res.ok || !data?.certificates) {
      handleUnauthorizedResponse(res);
      const msg = extractErrorMessage(res, data, 'Failed to delete certificate.');
      showToast(msg, 'error');
      throw new Error(msg);
    }
    setPortfolio((prev) =>
      prev ? { ...prev, certificates: data.certificates! } : prev,
    );
    showToast('Certificate deleted.');
  };

  const handleReplaceResume = async (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    const res = await fetch('/api/resume', {
      method: 'POST',
      headers: authHeaders(),
      body: formData,
    });
    const { data } = await safeReadJsonResponse<{
      resume?: PortfolioData['resume'];
      error?: string;
    }>(res);
    if (!res.ok || !data?.resume) {
      handleUnauthorizedResponse(res);
      const msg = extractErrorMessage(res, data, 'Failed to replace resume.');
      showToast(msg, 'error');
      throw new Error(msg);
    }
    setPortfolio((prev) => (prev ? { ...prev, resume: data.resume! } : prev));
    showToast('Resume PDF updated.');
  };

  const handleSubmitContact = async (
    payload: ContactFormValues,
  ): Promise<string> => {
    const res = await fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const { data } = await safeReadJsonResponse<{ message?: string; error?: string }>(res);
    if (!res.ok || !data?.message) {
      throw new Error(extractErrorMessage(res, data, 'Failed to submit message.'));
    }
    if (authStatus.authenticated) {
      fetchAuthStatus();
    }
    return data.message;
  };

  if (loadError) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#0C0C0C] px-6 text-center text-[#D7E2EA]">
        <h1 className="text-2xl font-bold text-white">Unable to Load Portfolio</h1>
        <p className="mt-2 text-sm text-[#BBCCD7]">{loadError}</p>
        <button
          type="button"
          onClick={fetchPortfolio}
          className="mt-6 rounded-full border border-[#D7E2EA] px-6 py-2.5 text-xs uppercase tracking-widest text-white hover:bg-white/10 cursor-pointer"
        >
          Retry
        </button>
      </div>
    );
  }

  if (!portfolio) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0C0C0C] text-[#BBCCD7]">
        <div className="text-center">
          <p className="text-2xl font-black uppercase tracking-widest text-white">
            SHWETHA V
          </p>
          <p className="mt-2 text-xs uppercase tracking-[0.25em] text-[#BBCCD7]/70">
            Loading 3D Portfolio...
          </p>
        </div>
      </div>
    );
  }

  const isAdmin = authStatus.authenticated;

  return (
    <div
      className="min-h-screen w-full bg-[#0C0C0C] text-[#D7E2EA]"
      style={{ overflowX: 'clip' }}
    >
      <main>
        {/* 1. HERO SECTION (Three.js 3D Studio + Magnetic Real Portrait) */}
        <HeroSection
          hero={portfolio.hero}
          isAdmin={isAdmin}
          onOpenAdmin={() => setAdminModalOpen(true)}
          onOpenPhotoManager={() => setPhotoModalOpen(true)}
          onSaveHero={(updated: HeroProfile) =>
            persistPortfolioPatch({ hero: updated })
          }
          onUploadAsset={handleUploadAsset}
        />

        {/* 2. KINETIC 2-ROW SCROLL MARQUEE */}
        <MarqueeSection
          projects={portfolio.projects}
          achievements={portfolio.achievements}
          codingHighlights={portfolio.about.codingHighlights}
          certificateCount={portfolio.certificates.length}
          marqueeImages={portfolio.marqueeImages || {}}
          isAdmin={isAdmin}
          onSavePatch={persistPortfolioPatch}
          onUploadAsset={handleUploadAsset}
        />

        {/* 3. ABOUT ME (Three.js 4-Corner 3D Sculptures + Scroll Reveal Text) */}
        <AboutSection
          about={portfolio.about}
          isAdmin={isAdmin}
          onSaveAbout={(updated: AboutProfile) =>
            persistPortfolioPatch({ about: updated })
          }
        />

        {/* 4 & 5. WHITE CURVED-TOP TECHNICAL SKILLS & EXPERIENCE */}
        <SkillsExperienceSection
          skillCategories={portfolio.skillCategories}
          experiences={portfolio.experiences}
          isAdmin={isAdmin}
          onSaveSkills={(updated: SkillCategory[]) =>
            persistPortfolioPatch({ skillCategories: updated })
          }
          onSaveExperiences={(updated: ExperienceItem[]) =>
            persistPortfolioPatch({ experiences: updated })
          }
          onUploadAsset={handleUploadAsset}
        />

        {/* 6. DARK CURVED-TOP STICKY-STACKING PROJECTS */}
        <ProjectsSection
          projects={portfolio.projects}
          isAdmin={isAdmin}
          onSaveProjects={(updated: ProjectItem[]) =>
            persistPortfolioPatch({ projects: updated })
          }
          onUploadAsset={handleUploadAsset}
        />

        {/* 7. ACHIEVEMENTS & RECOGNITION */}
        <AchievementsSection
          achievements={portfolio.achievements}
          isAdmin={isAdmin}
          onSaveAchievements={(updated: AchievementItem[]) =>
            persistPortfolioPatch({ achievements: updated })
          }
          onUploadAsset={handleUploadAsset}
        />

        {/* 8. CERTIFICATIONS & CREDENTIALS GALLERY + UPLOAD SYSTEM */}
        <CertificationsSection
          certificates={portfolio.certificates}
          isAdmin={isAdmin}
          onOpenUploadModal={() => {
            if (isAdmin) {
              setEditingCert(null);
              setCertModalMode('upload');
            } else {
              setAdminModalOpen(true);
            }
          }}
          onEditCertificate={(cert) => {
            setEditingCert(cert);
            setCertModalMode('edit');
          }}
          onDeleteCertificate={handleDeleteCertificate}
        />

        {/* 9. RESUME SECTION */}
        <ResumeSection
          resume={portfolio.resume}
          portfolio={portfolio}
          isAdmin={isAdmin}
          onReplaceResume={handleReplaceResume}
        />

        {/* 10 & 11. CONTACT & FOOTER */}
        <ContactFooterSection
          brandName={portfolio.hero.brandName}
          contact={portfolio.contact}
          isAdmin={isAdmin}
          onSaveContact={(updated: ContactInfo) =>
            persistPortfolioPatch({ contact: updated })
          }
          onSubmitMessage={handleSubmitContact}
        />
      </main>

      {/* Admin Authentication & Inbox Console */}
      {adminModalOpen && (
        <AdminAuthModal
          authStatus={authStatus}
          messages={messages}
          onClose={() => setAdminModalOpen(false)}
          onSetupAdmin={handleSetupAdmin}
          onLoginAdmin={handleLoginAdmin}
          onLogoutAdmin={handleLogoutAdmin}
          onOpenCertUpload={() => {
            setEditingCert(null);
            setCertModalMode('upload');
          }}
          onOpenPhotoManager={() => setPhotoModalOpen(true)}
        />
      )}

      {/* Centralized Portfolio Photo Studio Modal */}
      {isAdmin && photoModalOpen && (
        <PhotoManagerModal
          portfolio={portfolio}
          onClose={() => setPhotoModalOpen(false)}
          onUploadAsset={handleUploadAsset}
          onSavePatch={persistPortfolioPatch}
        />
      )}

      {/* Certificate Multi-Upload / OCR Review / Edit Modal */}
      {certModalMode && (
        <CertificateManagerModal
          mode={certModalMode}
          editingCertificate={editingCert}
          ocrAvailable={authStatus.ocrAvailable}
          onClose={() => {
            setCertModalMode(null);
            setEditingCert(null);
          }}
          onExtractFiles={handleExtractCertificates}
          onPublishDrafts={handlePublishCertificates}
          onUpdateCertificate={handleUpdateCertificate}
        />
      )}

      {/* Subtle Action Feedback Toast */}
      {toast && (
        <div
          role={toast.tone === 'error' ? 'alert' : 'status'}
          aria-live="polite"
          className={`fixed top-20 left-1/2 z-[60] max-w-[92vw] -translate-x-1/2 rounded-full border px-5 py-2.5 text-center text-xs font-medium tracking-wide shadow-xl backdrop-blur-md ${
            toast.tone === 'error'
              ? 'border-red-400/60 bg-red-950/95 text-red-100'
              : 'border-[#D7E2EA]/35 bg-[#15171E]/95 text-white'
          }`}
        >
          {toast.text}
        </div>
      )}
    </div>
  );
}
