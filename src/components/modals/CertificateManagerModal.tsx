import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  Check,
  FileCheck2,
  Loader2,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  CERTIFICATE_CATEGORIES,
  type CertificateCategory,
  type CertificateItem,
} from '../../types/portfolio';
import { validateSafeUrl } from '../../utils/validation';

export interface CertificateDraft {
  tempId: string;
  fileUrl: string;
  fileName: string;
  fileType: 'pdf' | 'image';
  extractionMethod: 'pdf-text' | 'gemini-ocr' | 'manual';
  notice?: string;
  title: string;
  organization: string;
  recipientName: string;
  issueDate: string;
  credentialId: string;
  verificationUrl: string;
  category: CertificateCategory;
  highlights: string;
}

interface CertificateManagerModalProps {
  mode: 'upload' | 'edit';
  editingCertificate?: CertificateItem | null;
  ocrAvailable: boolean;
  onClose: () => void;
  onExtractFiles: (files: File[]) => Promise<CertificateDraft[]>;
  onPublishDrafts: (drafts: CertificateDraft[]) => Promise<void>;
  onUpdateCertificate: (
    id: string,
    payload: Partial<CertificateItem>,
    replacementFile?: File | null,
  ) => Promise<void>;
}

export function CertificateManagerModal({
  mode,
  editingCertificate,
  ocrAvailable,
  onClose,
  onExtractFiles,
  onPublishDrafts,
  onUpdateCertificate,
}: CertificateManagerModalProps) {
  const [drafts, setDrafts] = useState<CertificateDraft[]>([]);
  const [extracting, setExtracting] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [error, setError] = useState('');

  // Edit-mode state
  const [editTitle, setEditTitle] = useState(editingCertificate?.title || '');
  const [editOrg, setEditOrg] = useState(editingCertificate?.organization || '');
  const [editRecipient, setEditRecipient] = useState(
    editingCertificate?.recipientName || '',
  );
  const [editDate, setEditDate] = useState(editingCertificate?.issueDate || '');
  const [editCredId, setEditCredId] = useState(
    editingCertificate?.credentialId || '',
  );
  const [editVerifyUrl, setEditVerifyUrl] = useState(
    editingCertificate?.verificationUrl || '',
  );
  const [editCategory, setEditCategory] = useState<CertificateCategory>(
    editingCertificate?.category || 'Other Certifications',
  );
  const [editHighlights, setEditHighlights] = useState(
    editingCertificate?.highlights || '',
  );
  const [replacementFile, setReplacementFile] = useState<File | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const handleFilesSelected = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setError('');
    setExtracting(true);
    try {
      const extracted = await onExtractFiles(Array.from(fileList));
      setDrafts((prev) => [...prev, ...extracted]);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Failed to process uploaded certificate files.',
      );
    } finally {
      setExtracting(false);
    }
  };

  const updateDraft = (
    tempId: string,
    patch: Partial<CertificateDraft>,
  ) => {
    setDrafts((prev) =>
      prev.map((d) => (d.tempId === tempId ? { ...d, ...patch } : d)),
    );
  };

  const removeDraft = (tempId: string) => {
    setDrafts((prev) => prev.filter((d) => d.tempId !== tempId));
  };

  const handlePublishAll = async () => {
    setError('');
    if (drafts.length === 0) {
      setError('Upload at least one certificate file first.');
      return;
    }
    for (const d of drafts) {
      if (!d.title.trim()) {
        setError(`Please enter a Certificate Title for "${d.fileName}".`);
        return;
      }
      if (!d.organization.trim()) {
        setError(`Please enter an Issuing Organization for "${d.title}".`);
        return;
      }
      if (!validateSafeUrl(d.verificationUrl)) {
        setError(
          `Verification URL for "${d.title}" must start with http:// or https://.`,
        );
        return;
      }
    }

    setPublishing(true);
    try {
      await onPublishDrafts(drafts);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Publishing failed.');
    } finally {
      setPublishing(false);
    }
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCertificate) return;
    setError('');
    if (!editTitle.trim() || !editOrg.trim()) {
      setError('Certificate title and issuing organization are required.');
      return;
    }
    if (!validateSafeUrl(editVerifyUrl)) {
      setError('Verification URL must start with http:// or https://.');
      return;
    }

    setPublishing(true);
    try {
      await onUpdateCertificate(
        editingCertificate.id,
        {
          title: editTitle.trim(),
          organization: editOrg.trim(),
          recipientName: editRecipient.trim(),
          issueDate: editDate.trim(),
          credentialId: editCredId.trim(),
          verificationUrl: editVerifyUrl.trim(),
          category: editCategory,
          highlights: editHighlights.trim(),
        },
        replacementFile,
      );
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update certificate.');
    } finally {
      setPublishing(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="cert-mgr-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 sm:p-6 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="relative my-auto w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-[28px] border border-[#D7E2EA]/25 bg-[#111216] p-6 sm:p-8 text-[#D7E2EA] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#D7E2EA]/15 pb-5">
          <div>
            <h3
              id="cert-mgr-title"
              className="text-xl sm:text-2xl font-bold uppercase tracking-tight text-white"
            >
              {mode === 'edit'
                ? 'Edit Certificate & File'
                : 'Upload & Process Certificates'}
            </h3>
            <p className="mt-1 text-xs sm:text-sm font-light text-[#BBCCD7]/80">
              {mode === 'edit'
                ? 'Update metadata, category, verification link, or replace the underlying document.'
                : `Accepts PDF, PNG, and JPG/JPEG. Automatically extracts PDF text${
                    ocrAvailable ? ' and runs AI OCR on images/scans' : ''
                  }; review & edit before publishing.`}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close certificate manager"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#D7E2EA]/25 text-white hover:bg-white/10 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {error && (
          <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-200">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        {mode === 'edit' && editingCertificate ? (
          <form onSubmit={handleSaveEdit} className="mt-6 space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#BBCCD7]">
                  Certificate Title *
                </span>
                <input
                  type="text"
                  required
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[#D7E2EA]/25 bg-[#0C0C0C] px-3.5 py-2.5 text-sm text-white"
                />
              </label>

              <label className="block">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#BBCCD7]">
                  Issuing Organization *
                </span>
                <input
                  type="text"
                  required
                  value={editOrg}
                  onChange={(e) => setEditOrg(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[#D7E2EA]/25 bg-[#0C0C0C] px-3.5 py-2.5 text-sm text-white"
                />
              </label>

              <label className="block">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#BBCCD7]">
                  Recipient Name
                </span>
                <input
                  type="text"
                  value={editRecipient}
                  onChange={(e) => setEditRecipient(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[#D7E2EA]/25 bg-[#0C0C0C] px-3.5 py-2.5 text-sm text-white"
                />
              </label>

              <label className="block">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#BBCCD7]">
                  Completion / Issue Date
                </span>
                <input
                  type="text"
                  value={editDate}
                  onChange={(e) => setEditDate(e.target.value)}
                  placeholder="e.g. June 10, 2026"
                  className="mt-1.5 w-full rounded-xl border border-[#D7E2EA]/25 bg-[#0C0C0C] px-3.5 py-2.5 text-sm text-white"
                />
              </label>

              <label className="block">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#BBCCD7]">
                  Category
                </span>
                <select
                  value={editCategory}
                  onChange={(e) =>
                    setEditCategory(e.target.value as CertificateCategory)
                  }
                  className="mt-1.5 w-full rounded-xl border border-[#D7E2EA]/25 bg-[#0C0C0C] px-3.5 py-2.5 text-sm text-white"
                >
                  {CERTIFICATE_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#BBCCD7]">
                  Credential ID
                </span>
                <input
                  type="text"
                  value={editCredId}
                  onChange={(e) => setEditCredId(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[#D7E2EA]/25 bg-[#0C0C0C] px-3.5 py-2.5 text-sm text-white"
                />
              </label>
            </div>

            <label className="block">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#BBCCD7]">
                Verification URL (optional)
              </span>
              <input
                type="url"
                value={editVerifyUrl}
                onChange={(e) => setEditVerifyUrl(e.target.value)}
                placeholder="https://..."
                className="mt-1.5 w-full rounded-xl border border-[#D7E2EA]/25 bg-[#0C0C0C] px-3.5 py-2.5 text-sm text-white"
              />
            </label>

            <label className="block">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#BBCCD7]">
                Highlights / Score (optional)
              </span>
              <input
                type="text"
                value={editHighlights}
                onChange={(e) => setEditHighlights(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[#D7E2EA]/25 bg-[#0C0C0C] px-3.5 py-2.5 text-sm text-white"
              />
            </label>

            <div className="rounded-2xl border border-[#D7E2EA]/15 bg-[#16181E] p-4">
              <span className="block text-xs font-semibold uppercase tracking-wider text-[#BBCCD7]">
                Replace Certificate File (PDF or Image)
              </span>
              <p className="mt-1 text-xs text-[#BBCCD7]/70">
                Current file: {editingCertificate.fileName}
              </p>
              <input
                type="file"
                accept=".pdf,application/pdf,image/*"
                onChange={(e) => setReplacementFile(e.target.files?.[0] || null)}
                className="mt-3 block w-full text-xs text-[#D7E2EA] file:mr-4 file:rounded-full file:border-0 file:bg-white file:px-4 file:py-2 file:text-xs file:font-semibold file:text-[#0C0C0C] hover:file:bg-[#D7E2EA]"
              />
            </div>

            <div className="flex justify-end gap-3 pt-3">
              <button
                type="button"
                onClick={onClose}
                className="rounded-full border border-[#D7E2EA]/30 px-5 py-2.5 text-xs font-medium uppercase tracking-wider text-[#D7E2EA] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={publishing}
                className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#0C0C0C] disabled:opacity-50 cursor-pointer"
              >
                <Check className="h-3.5 w-3.5" />
                <span>{publishing ? 'Saving...' : 'Save Changes'}</span>
              </button>
            </div>
          </form>
        ) : (
          <div className="mt-6 space-y-6">
            {/* Multi-File Dropzone / Picker */}
            <label
              htmlFor="certificate-file-input"
              className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#D7E2EA]/30 bg-[#15171D] px-6 py-10 text-center transition-colors hover:border-[#D7E2EA]/60 cursor-pointer"
            >
              {extracting ? (
                <>
                  <Loader2 className="h-9 w-9 animate-spin text-[#BBCCD7]" />
                  <p className="mt-3 text-sm font-medium text-white">
                    Uploading &amp; extracting certificate details...
                  </p>
                </>
              ) : (
                <>
                  <Upload className="h-9 w-9 text-[#BBCCD7]" aria-hidden="true" />
                  <p className="mt-3 text-sm sm:text-base font-semibold text-white">
                    Select one or multiple certificates (PDF, PNG, JPG, WebP)
                  </p>
                  <p className="mt-1 text-xs text-[#BBCCD7]/75">
                    Max 25 MB per file · Original files are preserved in backend storage
                  </p>
                </>
              )}
              <input
                id="certificate-file-input"
                type="file"
                multiple
                accept=".pdf,application/pdf,image/*"
                disabled={extracting}
                onChange={(e) => {
                  handleFilesSelected(e.target.files);
                  e.target.value = '';
                }}
                className="sr-only"
              />
            </label>

            {/* Review & Edit Extracted Drafts Before Publishing */}
            {drafts.length > 0 && (
              <div className="space-y-5">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-semibold uppercase tracking-widest text-white">
                    Review &amp; Edit Before Publishing ({drafts.length})
                  </h4>
                  <span className="text-xs text-[#BBCCD7]/75">
                    Unextracted fields are left blank — never guessed
                  </span>
                </div>

                {drafts.map((draft, idx) => (
                  <div
                    key={draft.tempId}
                    className="rounded-2xl border border-[#D7E2EA]/20 bg-[#15171D] p-5"
                  >
                    <div className="flex items-start justify-between gap-3 border-b border-[#D7E2EA]/12 pb-3">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <FileCheck2
                          className="h-5 w-5 shrink-0 text-emerald-400"
                          aria-hidden="true"
                        />
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-white">
                            {idx + 1}. {draft.fileName}
                          </p>
                          <p className="text-xs text-[#BBCCD7]/75">
                            Extraction source:{' '}
                            {draft.extractionMethod === 'gemini-ocr'
                              ? 'AI OCR'
                              : draft.extractionMethod === 'pdf-text'
                                ? 'PDF Text Extraction'
                                : 'Manual Entry Required'}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <a
                          href={draft.fileUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs font-medium uppercase tracking-wider text-[#BBCCD7] hover:text-white"
                        >
                          Preview File
                        </a>
                        <button
                          type="button"
                          onClick={() => removeDraft(draft.tempId)}
                          aria-label={`Remove draft ${draft.fileName}`}
                          className="rounded-full p-1.5 text-red-300 hover:bg-red-500/20 cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    {draft.notice && (
                      <p className="mt-3 rounded-xl border border-amber-400/30 bg-amber-400/10 px-3.5 py-2 text-xs text-amber-200">
                        {draft.notice}
                      </p>
                    )}

                    <div className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                      <label className="block">
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-[#BBCCD7]">
                          Certificate Title *
                        </span>
                        <input
                          type="text"
                          value={draft.title}
                          onChange={(e) =>
                            updateDraft(draft.tempId, { title: e.target.value })
                          }
                          placeholder="Enter certificate title"
                          className="mt-1 w-full rounded-xl border border-[#D7E2EA]/25 bg-[#0C0C0C] px-3 py-2 text-sm text-white"
                        />
                      </label>

                      <label className="block">
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-[#BBCCD7]">
                          Issuing Organization *
                        </span>
                        <input
                          type="text"
                          value={draft.organization}
                          onChange={(e) =>
                            updateDraft(draft.tempId, {
                              organization: e.target.value,
                            })
                          }
                          placeholder="e.g. NPTEL, Cisco, Deloitte"
                          className="mt-1 w-full rounded-xl border border-[#D7E2EA]/25 bg-[#0C0C0C] px-3 py-2 text-sm text-white"
                        />
                      </label>

                      <label className="block">
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-[#BBCCD7]">
                          Recipient Name
                        </span>
                        <input
                          type="text"
                          value={draft.recipientName}
                          onChange={(e) =>
                            updateDraft(draft.tempId, {
                              recipientName: e.target.value,
                            })
                          }
                          placeholder="SHWETHA V"
                          className="mt-1 w-full rounded-xl border border-[#D7E2EA]/25 bg-[#0C0C0C] px-3 py-2 text-sm text-white"
                        />
                      </label>

                      <label className="block">
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-[#BBCCD7]">
                          Completion / Issue Date
                        </span>
                        <input
                          type="text"
                          value={draft.issueDate}
                          onChange={(e) =>
                            updateDraft(draft.tempId, {
                              issueDate: e.target.value,
                            })
                          }
                          placeholder="e.g. June 10, 2026"
                          className="mt-1 w-full rounded-xl border border-[#D7E2EA]/25 bg-[#0C0C0C] px-3 py-2 text-sm text-white"
                        />
                      </label>

                      <label className="block">
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-[#BBCCD7]">
                          Category
                        </span>
                        <select
                          value={draft.category}
                          onChange={(e) =>
                            updateDraft(draft.tempId, {
                              category: e.target.value as CertificateCategory,
                            })
                          }
                          className="mt-1 w-full rounded-xl border border-[#D7E2EA]/25 bg-[#0C0C0C] px-3 py-2 text-sm text-white"
                        >
                          {CERTIFICATE_CATEGORIES.map((cat) => (
                            <option key={cat} value={cat}>
                              {cat}
                            </option>
                          ))}
                        </select>
                      </label>

                      <label className="block">
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-[#BBCCD7]">
                          Credential ID
                        </span>
                        <input
                          type="text"
                          value={draft.credentialId}
                          onChange={(e) =>
                            updateDraft(draft.tempId, {
                              credentialId: e.target.value,
                            })
                          }
                          placeholder="Optional credential ID"
                          className="mt-1 w-full rounded-xl border border-[#D7E2EA]/25 bg-[#0C0C0C] px-3 py-2 text-sm text-white"
                        />
                      </label>

                      <label className="block sm:col-span-2">
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-[#BBCCD7]">
                          Verification URL (optional)
                        </span>
                        <input
                          type="url"
                          value={draft.verificationUrl}
                          onChange={(e) =>
                            updateDraft(draft.tempId, {
                              verificationUrl: e.target.value,
                            })
                          }
                          placeholder="https://..."
                          className="mt-1 w-full rounded-xl border border-[#D7E2EA]/25 bg-[#0C0C0C] px-3 py-2 text-sm text-white"
                        />
                      </label>
                    </div>
                  </div>
                ))}

                <div className="flex justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={onClose}
                    className="rounded-full border border-[#D7E2EA]/30 px-5 py-2.5 text-xs font-medium uppercase tracking-wider text-[#D7E2EA] cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    disabled={publishing}
                    onClick={handlePublishAll}
                    className="contact-btn-surface inline-flex items-center gap-2 rounded-full px-7 py-2.5 text-xs font-semibold uppercase tracking-widest text-white disabled:opacity-50 cursor-pointer"
                  >
                    <Check className="h-4 w-4" aria-hidden="true" />
                    <span>
                      {publishing
                        ? 'Publishing...'
                        : `Publish ${drafts.length} Certificate${drafts.length > 1 ? 's' : ''}`}
                    </span>
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
