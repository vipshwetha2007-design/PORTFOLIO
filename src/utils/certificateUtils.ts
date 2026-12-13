import type { CertificateCategory, CertificateItem } from '../types/portfolio';

const MONTH_MAP: Record<string, number> = {
  jan: 0,
  january: 0,
  feb: 1,
  february: 1,
  mar: 2,
  march: 2,
  apr: 3,
  april: 3,
  may: 4,
  jun: 5,
  june: 5,
  jul: 6,
  july: 6,
  aug: 7,
  august: 7,
  sep: 8,
  sept: 8,
  september: 8,
  oct: 9,
  october: 9,
  nov: 10,
  november: 10,
  dec: 11,
  december: 11,
};

/**
 * Parses human-readable certificate date strings (e.g. "June 10, 2026",
 * "29 May 2026", "Jul-Oct 2026", "2026-05-14") into a numeric timestamp for sorting.
 * Returns 0 when date is absent or unparseable.
 */
export function parseCertificateDateToMs(dateStr?: string): number {
  if (!dateStr || !dateStr.trim()) return 0;
  const cleaned = dateStr
    .trim()
    .replace(/(\d+)(st|nd|rd|th)\b/gi, '$1')
    .replace(/[–—]/g, '-');

  // ISO format YYYY-MM-DD
  const isoMatch = cleaned.match(/^(\d{4})-(\d{1,2})(?:-(\d{1,2}))?$/);
  if (isoMatch) {
    const year = Number(isoMatch[1]);
    const month = Number(isoMatch[2]) - 1;
    const day = isoMatch[3] ? Number(isoMatch[3]) : 15;
    return Date.UTC(year, month, day);
  }

  // Range format like "Jul-Oct 2026" or "Aug-Oct 2025" -> use end month
  const rangeMatch = cleaned.match(
    /([A-Za-z]{3,9})\s*-\s*([A-Za-z]{3,9})\s*,?\s*(\d{4})/i,
  );
  if (rangeMatch) {
    const endMonth = MONTH_MAP[rangeMatch[2].toLowerCase()];
    const year = Number(rangeMatch[3]);
    if (endMonth !== undefined) {
      return Date.UTC(year, endMonth, 28);
    }
  }

  // "29 May 2026"
  const dmyMatch = cleaned.match(/^(\d{1,2})\s+([A-Za-z]{3,9})\s*,?\s*(\d{4})$/i);
  if (dmyMatch) {
    const day = Number(dmyMatch[1]);
    const month = MONTH_MAP[dmyMatch[2].toLowerCase()];
    const year = Number(dmyMatch[3]);
    if (month !== undefined) {
      return Date.UTC(year, month, day);
    }
  }

  // "June 10, 2026" or "May 2026"
  const mdyMatch = cleaned.match(
    /^([A-Za-z]{3,9})\s+(?:(\d{1,2})\s*,?\s*)?(\d{4})$/i,
  );
  if (mdyMatch) {
    const month = MONTH_MAP[mdyMatch[1].toLowerCase()];
    const day = mdyMatch[2] ? Number(mdyMatch[2]) : 15;
    const year = Number(mdyMatch[3]);
    if (month !== undefined) {
      return Date.UTC(year, month, day);
    }
  }

  // Year only fallback
  const yearMatch = cleaned.match(/\b(20\d{2})\b/);
  if (yearMatch) {
    return Date.UTC(Number(yearMatch[1]), 0, 1);
  }

  const parsed = Date.parse(cleaned);
  return Number.isNaN(parsed) ? 0 : parsed;
}

/**
 * Sorts certificates latest-first using issueDate (or sortDate), falling back to createdAt.
 */
export function sortCertificatesByDate(
  certificates: CertificateItem[],
): CertificateItem[] {
  return [...certificates].sort((a, b) => {
    const aMs = parseCertificateDateToMs(a.sortDate || a.issueDate);
    const bMs = parseCertificateDateToMs(b.sortDate || b.issueDate);
    if (bMs !== aMs) return bMs - aMs;
    return (
      Date.parse(b.createdAt || '1970-01-01') -
      Date.parse(a.createdAt || '1970-01-01')
    );
  });
}

/**
 * Filters certificates by category and free-text query across title, organization,
 * recipientName, credentialId, and highlights.
 */
export function filterCertificates(
  certificates: CertificateItem[],
  category: string,
  searchQuery: string,
): CertificateItem[] {
  const q = searchQuery.trim().toLowerCase();
  const sorted = sortCertificatesByDate(certificates);
  return sorted.filter((cert) => {
    if (category !== 'All' && cert.category !== category) {
      return false;
    }
    if (!q) return true;
    const haystack = [
      cert.title,
      cert.organization,
      cert.recipientName,
      cert.credentialId,
      cert.category,
      cert.highlights || '',
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(q);
  });
}

export interface ExtractedCertificateFields {
  title: string;
  organization: string;
  recipientName: string;
  issueDate: string;
  credentialId: string;
  verificationUrl: string;
  category: CertificateCategory;
  highlights: string;
}

export function inferCertificateCategory(text: string): CertificateCategory {
  const lower = text.toLowerCase();
  if (
    /\b(generative ai|machine learning|deep learning|data science|artificial intelligence|computer vision|nlp|neural|ai agents|data analytics)\b/i.test(
      lower,
    )
  ) {
    if (/\b(job simulation|internship|forage)\b/i.test(lower)) {
      return 'Internships';
    }
    return 'Artificial Intelligence & Machine Learning';
  }
  if (/\b(job simulation|internship|intern|forage)\b/i.test(lower)) {
    return 'Internships';
  }
  if (/\b(hackathon|competition|finalist|prize|rank|youth\s*talk)\b/i.test(lower)) {
    return 'Hackathons & Competitions';
  }
  if (/\b(workshop|bootcamp|seminar|symposium|xr workshop)\b/i.test(lower)) {
    return 'Workshops & Technical Events';
  }
  if (/\b(react|next\.?js|frontend|full[- ]?stack|web dev|html|css|tailwind|node\.?js)\b/i.test(lower)) {
    return 'Web Development';
  }
  if (/\b(python|java|c\+\+|data structures|algorithms|programming|software|typescript)\b/i.test(lower)) {
    return 'Programming & Software Development';
  }
  if (/\b(cloud|aws|gcp|azure|cyber\s?security|ethical hacking|network|firebase|devops)\b/i.test(lower)) {
    return 'Cloud & Technology';
  }
  return 'Other Certifications';
}

/**
 * Deterministic text parser for certificate PDFs / OCR transcripts.
 * Never fabricates unknown fields — leaves them blank so the user can edit before publishing.
 */
export function parseCertificateText(rawText: string): ExtractedCertificateFields {
  const normalized = rawText.replace(/\r\n/g, '\n').trim();
  const lines = normalized
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

  let title = '';
  let organization = '';
  let recipientName = '';
  let issueDate = '';
  let credentialId = '';
  let verificationUrl = '';
  let highlights = '';

  // Verification URL
  const urlMatch = normalized.match(/https?:\/\/[^\s"'<>]+/i);
  if (urlMatch) {
    verificationUrl = urlMatch[0].replace(/[.,;)]+$/, '');
  }

  // Credential ID patterns (NPTEL Roll No, Cert ID, Enrolment Verification Code, Credential ID)
  const credPatterns = [
    /(?:Enrolment\s+Verification\s+Code|Credential\s+ID|Certificate\s+ID|Cert\s+ID|Roll\s+No\.?|Verification\s+Code)\s*[:#-]?\s*([A-Za-z0-9_-]{6,64})/i,
    /\b(NPTEL\d{2}[A-Z]{2}\d+[A-Z]\d+)\b/,
    /\b([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})\b/i,
  ];
  for (const pat of credPatterns) {
    const m = normalized.match(pat);
    if (m && m[1]) {
      credentialId = m[1].trim();
      break;
    }
  }

  // Date extraction
  const datePatterns = [
    /\b(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s*[-–—]\s*(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+\d{4}\b/i,
    /\b\d{1,2}\s+(?:January|February|March|April|May|June|July|August|September|October|November|December|Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s+\d{4}\b/i,
    /\b(?:January|February|March|April|May|June|July|August|September|October|November|December)\s+\d{1,2}(?:st|nd|rd|th)?,?\s+\d{4}\b/i,
    /\b\d{4}-\d{2}-\d{2}\b/,
  ];
  for (const pat of datePatterns) {
    const m = normalized.match(pat);
    if (m) {
      issueDate = m[0].replace(/(\d+)(st|nd|rd|th)\b/gi, '$1').trim();
      break;
    }
  }

  // Recipient extraction
  const awardedIdx = lines.findIndex((l) =>
    /^(?:this\s+certificate\s+is\s+(?:awarded|presented)\s+to|awarded\s+to|certifies\s+that)$/i.test(
      l,
    ),
  );
  if (awardedIdx !== -1 && lines[awardedIdx + 1]) {
    recipientName = lines[awardedIdx + 1];
  } else {
    const nameMatch = normalized.match(/\b(SHWETHA\s+V(?:\s+CSE)?|V\s+SHWETHA)\b/i);
    if (nameMatch) {
      recipientName = nameMatch[1].trim();
    }
  }

  // Title extraction
  const completingIdx = lines.findIndex((l) =>
    /^(?:for\s+successfully\s+completing(?:\s+the\s+course)?|has\s+successfully\s+completed)$/i.test(
      l,
    ),
  );
  if (completingIdx !== -1 && lines[completingIdx + 1]) {
    title = lines[completingIdx + 1];
  } else {
    const simLine = lines.find((l) => /Job Simulation/i.test(l));
    if (simLine) {
      title = simLine;
    } else if (lines.length >= 2 && /Certificate of Completion/i.test(lines.join(' '))) {
      const certIdx = lines.findIndex((l) => /Certificate of Completion/i.test(l));
      if (certIdx > 0) {
        title = lines[certIdx - 1];
      }
    }
  }

  // Organization extraction
  if (/Deloitte/i.test(normalized)) {
    organization = /Forage/i.test(normalized) ? 'Deloitte (via Forage)' : 'Deloitte';
  } else if (/Tata|TATA/i.test(normalized) && /Forage/i.test(normalized)) {
    organization = 'Tata (via Forage)';
  } else if (/Cisco\s+Networking\s+Academy/i.test(normalized)) {
    organization = 'Cisco Networking Academy';
  } else if (/NPTEL/i.test(normalized)) {
    const instMatch = normalized.match(
      /(Indian Institute of (?:Technology|Science) [A-Za-z]+)/i,
    );
    organization = instMatch ? `NPTEL – ${instMatch[1]}` : 'NPTEL';
  } else if (/Forage/i.test(normalized)) {
    organization = 'Forage';
  } else {
    const issuedBy = normalized.match(/(?:Issued\s+by|Offered\s+by)\s+([A-Za-z0-9 &.,()-]{2,60})/i);
    if (issuedBy && issuedBy[1]) {
      organization = issuedBy[1].trim().replace(/\.$/, '');
    }
  }

  // Optional score highlight
  const scoreMatch = normalized.match(/consolidated\s+score\s+of\s+(\d{1,3})\s*%/i);
  if (scoreMatch) {
    highlights = `Consolidated Score: ${scoreMatch[1]}%`;
  }

  const category = inferCertificateCategory(`${title} ${organization} ${normalized}`);

  return {
    title,
    organization,
    recipientName,
    issueDate,
    credentialId,
    verificationUrl,
    category,
    highlights,
  };
}
