import { useMemo, useState } from 'react';
import {
  Award,
  ExternalLink,
  Eye,
  FileText,
  Pencil,
  Search,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  CERTIFICATE_CATEGORIES,
  type CertificateItem,
} from '../../types/portfolio';
import { filterCertificates } from '../../utils/certificateUtils';
import { FadeIn } from '../motion/MotionPrimitives';
import { CertificateViewerModal } from '../modals/CertificateViewerModal';

interface CertificationsSectionProps {
  certificates: CertificateItem[];
  isAdmin: boolean;
  onOpenUploadModal: () => void;
  onEditCertificate: (cert: CertificateItem) => void;
  onDeleteCertificate: (id: string) => Promise<void>;
}

function getIssuerMonogram(org: string): string {
  const lower = org.toLowerCase();
  if (lower.includes('nptel') || lower.includes('indian institute')) return 'NPTEL · IIT';
  if (lower.includes('deloitte')) return 'DELOITTE';
  if (lower.includes('tata')) return 'TATA · FORAGE';
  if (lower.includes('cisco')) return 'CISCO ACADEMY';
  return org.slice(0, 16).toUpperCase();
}

export function CertificationsSection({
  certificates,
  isAdmin,
  onOpenUploadModal,
  onEditCertificate,
  onDeleteCertificate,
}: CertificationsSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [showAll, setShowAll] = useState(false);
  const [viewingCert, setViewingCert] = useState<CertificateItem | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const filtered = useMemo(
    () => filterCertificates(certificates, selectedCategory, searchQuery),
    [certificates, selectedCategory, searchQuery],
  );

  const visibleList = showAll || searchQuery.trim() || selectedCategory !== 'All'
    ? filtered
    : filtered.slice(0, 6);

  const handleDelete = async (cert: CertificateItem) => {
    setDeletingId(cert.id);
    try {
      await onDeleteCertificate(cert.id);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <section
      id="certifications"
      className="relative w-full bg-[#0C0C0C] px-5 sm:px-8 md:px-10 py-24 sm:py-28 border-t border-[#D7E2EA]/10"
    >
      <div className="mx-auto max-w-6xl">
        <FadeIn delay={0} y={40}>
          <div className="text-center">
            <h2
              className="hero-heading font-black uppercase leading-none tracking-tight"
              style={{ fontSize: 'clamp(2.4rem, 8.2vw, 118px)' }}
            >
              CERTIFICATIONS &amp; CREDENTIALS
            </h2>
            <p className="mt-4 text-xs sm:text-sm md:text-base font-medium uppercase tracking-[0.2em] text-[#BBCCD7]">
              MY LEARNING JOURNEY, SKILLS &amp; VERIFIED CERTIFICATIONS.
            </p>
          </div>
        </FadeIn>

        {/* Controls Bar: Search + Upload / Manage Certificates Action */}
        <div className="mt-12 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="relative flex-1 max-w-md">
            <Search
              className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#BBCCD7]/65"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by certificate title, organization, or ID..."
              aria-label="Search certificates"
              className="w-full rounded-full border border-[#D7E2EA]/25 bg-[#121318] py-3 pl-11 pr-4 text-sm text-white placeholder:text-[#BBCCD7]/50 focus:border-[#BBCCD7] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <span className="font-mono-tabular text-xs text-[#BBCCD7]/75">
              Showing {visibleList.length} of {filtered.length} verified credentials
            </span>
            <button
              type="button"
              onClick={onOpenUploadModal}
              className="contact-btn-surface inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-xs font-semibold uppercase tracking-widest text-white whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Upload className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Upload Certificates</span>
            </button>
          </div>
        </div>

        {/* Category Filter Bar (Functional Segmented Buttons) */}
        <div
          role="tablist"
          aria-label="Filter certificates by category"
          className="mt-6 flex flex-wrap gap-2"
        >
          {['All', ...CERTIFICATE_CATEGORIES].map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-full px-4 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-white text-[#0C0C0C] font-semibold'
                    : 'border border-[#D7E2EA]/20 bg-[#121318] text-[#D7E2EA]/85 hover:border-[#D7E2EA]/50 hover:text-white'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Certificate Cards Grid */}
        {visibleList.length === 0 ? (
          <div className="mt-12 rounded-[28px] border border-[#D7E2EA]/18 bg-[#121318] p-12 text-center">
            <Award className="mx-auto h-10 w-10 text-[#BBCCD7]/50" aria-hidden="true" />
            <h3 className="mt-4 text-lg font-semibold text-white">
              No matching certificates found
            </h3>
            <p className="mt-2 text-sm font-light text-[#BBCCD7]/75">
              Try selecting a different category or clearing your search query.
            </p>
            {(selectedCategory !== 'All' || searchQuery) && (
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('All');
                  setSearchQuery('');
                }}
                className="mt-5 rounded-full border border-[#D7E2EA]/35 px-5 py-2 text-xs font-medium uppercase tracking-widest text-white hover:bg-white/10 cursor-pointer"
              >
                Reset Filters
              </button>
            )}
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {visibleList.map((cert, idx) => (
              <FadeIn key={cert.id} delay={(idx % 3) * 0.08} y={24}>
                <article className="group flex h-full flex-col justify-between overflow-hidden rounded-[28px] border border-[#D7E2EA]/20 bg-[#121318] transition-all duration-300 hover:-translate-y-1 hover:border-[#D7E2EA]/45">
                  {/* Visual Certificate Thumbnail / Preview Header */}
                  <div>
                    <button
                      type="button"
                      onClick={() => setViewingCert(cert)}
                      aria-label={`Preview certificate: ${cert.title}`}
                      className="relative block h-44 w-full overflow-hidden border-b border-[#D7E2EA]/15 bg-[#181A22] text-left cursor-pointer"
                    >
                      {cert.fileType === 'image' ? (
                        <img
                          src={cert.fileUrl}
                          alt={cert.title}
                          loading="lazy"
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      ) : (
                        <div className="relative flex h-full w-full flex-col justify-between bg-[radial-gradient(circle_at_85%_15%,rgba(182,0,168,0.18),rgba(20,22,29,0.98)_65%)] p-5">
                          <div className="flex items-center justify-between">
                            <span className="font-mono-tabular text-[11px] font-medium uppercase tracking-[0.18em] text-[#BBCCD7]">
                              {getIssuerMonogram(cert.organization)}
                            </span>
                            <FileText
                              className="h-4 w-4 text-[#BBCCD7]/70"
                              aria-hidden="true"
                            />
                          </div>

                          {/* Stylized Miniature Certificate Document Frame */}
                          <div className="my-auto rounded-xl border border-[#D7E2EA]/20 bg-[#0C0C0C]/75 p-3.5">
                            <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-[#BBCCD7]/70">
                              Verified PDF Credential
                            </p>
                            <p className="mt-1 text-sm font-semibold text-white line-clamp-2 leading-snug">
                              {cert.title}
                            </p>
                            {cert.recipientName && (
                              <p className="mt-1.5 text-[11px] font-light text-[#D7E2EA]/75">
                                Awarded to {cert.recipientName}
                              </p>
                            )}
                          </div>

                          <div className="flex items-center justify-between text-[11px] text-[#BBCCD7]/75">
                            <span className="font-mono-tabular truncate max-w-[70%]">
                              {cert.credentialId ? `ID: ${cert.credentialId}` : cert.fileName}
                            </span>
                            <span className="uppercase tracking-wider text-white/85 group-hover:underline">
                              Inspect
                            </span>
                          </div>
                        </div>
                      )}
                    </button>

                    {/* Clean Card Metadata (Zero-Pill Editorial Style) */}
                    <div className="p-6">
                      <p className="text-xs font-medium text-[#BBCCD7]/75">
                        {cert.category}
                        {cert.issueDate ? ` · ${cert.issueDate}` : ''}
                      </p>

                      <h3 className="mt-2 text-lg sm:text-xl font-bold leading-snug text-white">
                        {cert.title}
                      </h3>

                      <p className="mt-1.5 text-sm font-normal text-[#D7E2EA]/85">
                        {cert.organization}
                      </p>

                      {cert.highlights && (
                        <p className="mt-2.5 text-xs font-light leading-relaxed text-[#BBCCD7]/75">
                          {cert.highlights}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Card Action Footer */}
                  <div className="flex items-center justify-between gap-2 border-t border-[#D7E2EA]/12 px-6 py-4">
                    <button
                      type="button"
                      onClick={() => setViewingCert(cert)}
                      className="inline-flex items-center gap-2 rounded-full border border-[#D7E2EA]/40 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-white transition-colors hover:bg-[#D7E2EA]/12 cursor-pointer"
                    >
                      <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>View Certificate</span>
                    </button>

                    <div className="flex items-center gap-1.5">
                      <a
                        href={cert.fileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Open original file for ${cert.title}`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#D7E2EA]/20 text-[#D7E2EA]/80 hover:border-[#D7E2EA]/50 hover:text-white"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>

                      {isAdmin && (
                        <>
                          <button
                            type="button"
                            onClick={() => onEditCertificate(cert)}
                            aria-label={`Edit ${cert.title}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#D7E2EA]/20 text-[#D7E2EA]/80 hover:border-[#D7E2EA]/50 hover:text-white cursor-pointer"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={deletingId === cert.id}
                            onClick={() => handleDelete(cert)}
                            aria-label={`Delete ${cert.title}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-red-400/30 text-red-300 hover:bg-red-500/20 disabled:opacity-40 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </article>
              </FadeIn>
            ))}
          </div>
        )}

        {/* View All Certificates Toggle */}
        {selectedCategory === 'All' && !searchQuery.trim() && filtered.length > 6 && (
          <div className="mt-12 text-center">
            <button
              type="button"
              onClick={() => setShowAll((prev) => !prev)}
              className="rounded-full border-2 border-[#D7E2EA] px-8 py-3 text-xs sm:text-sm font-medium uppercase tracking-widest text-[#D7E2EA] transition-colors hover:bg-[#D7E2EA]/10 cursor-pointer"
            >
              {showAll
                ? 'Show Fewer Certificates'
                : `View All ${filtered.length} Certificates`}
            </button>
          </div>
        )}
      </div>

      {viewingCert && (
        <CertificateViewerModal
          certificate={viewingCert}
          isAdmin={isAdmin}
          onEdit={() => {
            const target = viewingCert;
            setViewingCert(null);
            onEditCertificate(target);
          }}
          onClose={() => setViewingCert(null)}
        />
      )}
    </section>
  );
}
