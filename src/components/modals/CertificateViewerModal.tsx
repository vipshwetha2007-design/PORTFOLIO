import { useEffect, useState } from 'react';
import {
  Download,
  ExternalLink,
  FileText,
  Pencil,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type { CertificateItem } from '../../types/portfolio';
import { sanitizeExternalUrl } from '../../utils/validation';
import { PdfCanvasViewer } from '../PdfCanvasViewer';

interface CertificateViewerModalProps {
  certificate: CertificateItem;
  isAdmin?: boolean;
  onEdit?: () => void;
  onClose: () => void;
}

export function CertificateViewerModal({
  certificate,
  isAdmin = false,
  onEdit,
  onClose,
}: CertificateViewerModalProps) {
  const [zoom, setZoom] = useState(100);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const safeVerifyUrl = sanitizeExternalUrl(certificate.verificationUrl);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="cert-viewer-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-3 sm:p-6"
      onClick={onClose}
    >
      <div
        className="flex h-[90vh] w-full max-w-6xl flex-col overflow-hidden rounded-[28px] border border-[#D7E2EA]/25 bg-[#111216] text-[#D7E2EA] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#D7E2EA]/15 px-5 py-4">
          <div className="min-w-0">
            <p className="text-xs font-medium text-[#BBCCD7]/75">
              {certificate.category}
              {certificate.issueDate ? ` · ${certificate.issueDate}` : ''}
            </p>
            <h3
              id="cert-viewer-title"
              className="truncate text-lg sm:text-xl font-bold text-white"
            >
              {certificate.title}
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {/* Zoom Controls */}
            <div className="flex items-center gap-1 rounded-full border border-[#D7E2EA]/20 bg-[#0C0C0C] px-2 py-1">
              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(75, z - 25))}
                aria-label="Zoom out"
                className="rounded-full p-1.5 text-[#D7E2EA] hover:bg-white/10 cursor-pointer"
              >
                <ZoomOut className="h-4 w-4" />
              </button>
              <span className="font-mono-tabular min-w-[46px] text-center text-xs text-white">
                {zoom}%
              </span>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(200, z + 25))}
                aria-label="Zoom in"
                className="rounded-full p-1.5 text-[#D7E2EA] hover:bg-white/10 cursor-pointer"
              >
                <ZoomIn className="h-4 w-4" />
              </button>
            </div>

            {isAdmin && onEdit && (
              <button
                type="button"
                onClick={onEdit}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#E879F9]/55 bg-[#B600A8]/20 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-white hover:bg-[#B600A8]/35 whitespace-nowrap cursor-pointer"
              >
                <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Edit / Replace</span>
              </button>
            )}

            <a
              href={certificate.fileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#D7E2EA]/35 px-4 py-2 text-xs font-medium uppercase tracking-wider text-white hover:bg-white/10 whitespace-nowrap"
            >
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Open Original</span>
            </a>

            <a
              href={certificate.fileUrl}
              download={certificate.fileName || 'certificate'}
              className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-semibold uppercase tracking-wider text-[#0C0C0C] hover:bg-[#D7E2EA] whitespace-nowrap"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Download</span>
            </a>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close certificate viewer"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#D7E2EA]/25 text-white hover:bg-white/10 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Viewer Body + Metadata Sidebar */}
        <div className="flex flex-1 flex-col overflow-hidden lg:flex-row">
          {/* Document Viewport */}
          <div className="flex-1 overflow-auto bg-[#08090B] p-4 sm:p-6">
            {certificate.fileType === 'pdf' ? (
              <PdfCanvasViewer
                url={certificate.fileUrl}
                zoom={zoom}
                title={certificate.title}
                fileName={certificate.fileName || 'certificate.pdf'}
              />
            ) : (
              <div
                className="mx-auto transition-all duration-200"
                style={{
                  width: `${zoom}%`,
                  minWidth: '100%',
                }}
              >
                <img
                  src={certificate.fileUrl}
                  alt={certificate.title}
                  referrerPolicy="no-referrer"
                  className="mx-auto max-w-full rounded-xl border border-[#D7E2EA]/15 object-contain shadow-2xl"
                />
              </div>
            )}
          </div>

          {/* Structured Credential Details Panel */}
          <aside className="w-full shrink-0 overflow-y-auto border-t border-[#D7E2EA]/15 bg-[#121318] p-5 lg:w-80 lg:border-l lg:border-t-0">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#BBCCD7]">
              <FileText className="h-4 w-4" aria-hidden="true" />
              <span>Credential Details</span>
            </div>

            <dl className="mt-5 space-y-4 text-sm">
              <div>
                <dt className="text-xs uppercase tracking-wider text-[#BBCCD7]/65">
                  Issuing Organization
                </dt>
                <dd className="mt-1 font-medium text-white">
                  {certificate.organization}
                </dd>
              </div>

              {certificate.recipientName && (
                <div>
                  <dt className="text-xs uppercase tracking-wider text-[#BBCCD7]/65">
                    Recipient Name
                  </dt>
                  <dd className="mt-1 text-white">{certificate.recipientName}</dd>
                </div>
              )}

              <div>
                <dt className="text-xs uppercase tracking-wider text-[#BBCCD7]/65">
                  Completion / Issue Date
                </dt>
                <dd className="mt-1 text-white">
                  {certificate.issueDate || 'Not specified'}
                </dd>
              </div>

              <div>
                <dt className="text-xs uppercase tracking-wider text-[#BBCCD7]/65">
                  Category
                </dt>
                <dd className="mt-1 text-white">{certificate.category}</dd>
              </div>

              {certificate.credentialId && (
                <div>
                  <dt className="text-xs uppercase tracking-wider text-[#BBCCD7]/65">
                    Credential ID / Roll No
                  </dt>
                  <dd className="mt-1 break-all font-mono-tabular text-xs text-[#D7E2EA]">
                    {certificate.credentialId}
                  </dd>
                </div>
              )}

              {certificate.highlights && (
                <div>
                  <dt className="text-xs uppercase tracking-wider text-[#BBCCD7]/65">
                    Key Highlights
                  </dt>
                  <dd className="mt-1 text-xs leading-relaxed text-[#D7E2EA]/85">
                    {certificate.highlights}
                  </dd>
                </div>
              )}

              {safeVerifyUrl && (
                <div className="pt-2">
                  <a
                    href={safeVerifyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#D7E2EA]/40 px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-white hover:bg-white/10"
                  >
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Verify Credential Online</span>
                  </a>
                </div>
              )}
            </dl>
          </aside>
        </div>
      </div>
    </div>
  );
}
