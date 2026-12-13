import fs from 'node:fs';
import { GoogleGenAI, Type } from '@google/genai';
import {
  CERTIFICATE_CATEGORIES,
  type CertificateCategory,
} from '../src/types/portfolio.ts';
import {
  inferCertificateCategory,
  parseCertificateText,
  type ExtractedCertificateFields,
} from '../src/utils/certificateUtils.ts';

export interface ExtractionResult {
  fields: ExtractedCertificateFields;
  extractionMethod: 'pdf-text' | 'gemini-ocr' | 'manual';
  rawTextPreview: string;
  notice?: string;
}

export function isGeminiOcrConfigured(): boolean {
  const key = process.env.GEMINI_API_KEY;
  return Boolean(key && key.trim().length > 10 && key.trim() !== 'MY_GEMINI_API_KEY');
}

async function extractPdfTextWithPdfParse(buffer: Buffer): Promise<string> {
  try {
    // Handle both ESM default export and CJS module shape for pdf-parse
    const pdfModule = (await import('pdf-parse')) as {
      default?: ((data: Buffer) => Promise<{ text?: string }>) | { PDFParse?: new (opts: { data: Buffer }) => { getText: () => Promise<{ text?: string }> } };
      PDFParse?: new (opts: { data: Buffer }) => { getText: () => Promise<{ text?: string }> };
    };

    if (typeof pdfModule.default === 'function') {
      const parsed = await pdfModule.default(buffer);
      return (parsed?.text || '').trim();
    }

    const ParserClass =
      pdfModule.PDFParse ||
      (pdfModule.default && typeof pdfModule.default === 'object'
        ? pdfModule.default.PDFParse
        : undefined);
    if (ParserClass) {
      const parser = new ParserClass({ data: buffer });
      const result = await parser.getText();
      return (result?.text || '').trim();
    }

    return '';
  } catch {
    return '';
  }
}

async function extractWithGeminiOcr(
  filePath: string,
  mimeType: string,
): Promise<ExtractedCertificateFields | null> {
  if (!isGeminiOcrConfigured()) return null;

  const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });

  const base64Data = fs.readFileSync(filePath).toString('base64');

  const response = await ai.models.generateContent({
    model: 'gemini-4-hydrogen',
    contents: {
      parts: [
        {
          inlineData: {
            mimeType,
            data: base64Data,
          },
        },
        {
          text: [
            'Read this certificate document accurately using OCR.',
            'Extract ONLY facts clearly written in the document.',
            'If a field is NOT visibly present in the certificate, return an empty string "" — NEVER guess or fabricate any value.',
            `Choose the single best matching category from: ${CERTIFICATE_CATEGORIES.join(', ')}.`,
          ].join(' '),
        },
      ],
    },
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: {
            type: Type.STRING,
            description: 'Exact course, workshop, competition, or certification title shown on the certificate. Empty string if not found.',
          },
          organization: {
            type: Type.STRING,
            description: 'Issuing organization or institution name. Empty string if not found.',
          },
          recipientName: {
            type: Type.STRING,
            description: 'Recipient full name as printed. Empty string if not found.',
          },
          issueDate: {
            type: Type.STRING,
            description: 'Completion or issue date/period as printed. Empty string if not found.',
          },
          credentialId: {
            type: Type.STRING,
            description: 'Certificate ID, Roll No, or Verification Code if printed. Empty string if not found.',
          },
          verificationUrl: {
            type: Type.STRING,
            description: 'Verification URL if explicitly printed. Empty string if not found.',
          },
          highlights: {
            type: Type.STRING,
            description: 'Optional score, honors, or key skills explicitly printed on the certificate. Empty string if none.',
          },
          category: {
            type: Type.STRING,
            description: 'Best matching category from the provided list.',
          },
        },
      },
    },
  });

  const text = (response.text || '').trim();
  if (!text) return null;

  const parsed = JSON.parse(text) as Partial<ExtractedCertificateFields>;
  const validCategory = CERTIFICATE_CATEGORIES.includes(
    parsed.category as CertificateCategory,
  )
    ? (parsed.category as CertificateCategory)
    : inferCertificateCategory(`${parsed.title || ''} ${parsed.organization || ''}`);

  return {
    title: (parsed.title || '').trim(),
    organization: (parsed.organization || '').trim(),
    recipientName: (parsed.recipientName || '').trim(),
    issueDate: (parsed.issueDate || '').trim(),
    credentialId: (parsed.credentialId || '').trim(),
    verificationUrl: (parsed.verificationUrl || '').trim(),
    highlights: (parsed.highlights || '').trim(),
    category: validCategory,
  };
}

export async function extractCertificateMetadata(
  filePath: string,
  mimeType: string,
): Promise<ExtractionResult> {
  const isPdf = mimeType === 'application/pdf';
  let pdfText = '';

  if (isPdf) {
    const buffer = fs.readFileSync(filePath);
    pdfText = await extractPdfTextWithPdfParse(buffer);
  }

  const parsedFromPdf = pdfText ? parseCertificateText(pdfText) : null;
  const pdfHasUsefulFields = Boolean(
    parsedFromPdf && (parsedFromPdf.title || parsedFromPdf.organization || parsedFromPdf.credentialId),
  );

  // Use Gemini multimodal OCR for images OR PDFs where text layer is scanned/incomplete
  if (isGeminiOcrConfigured() && (!isPdf || !pdfHasUsefulFields)) {
    try {
      const geminiFields = await extractWithGeminiOcr(filePath, mimeType);
      if (geminiFields) {
        // Merge any exact PDF-extracted credential ID or URL if Gemini missed it
        const merged: ExtractedCertificateFields = {
          title: geminiFields.title || parsedFromPdf?.title || '',
          organization: geminiFields.organization || parsedFromPdf?.organization || '',
          recipientName: geminiFields.recipientName || parsedFromPdf?.recipientName || '',
          issueDate: geminiFields.issueDate || parsedFromPdf?.issueDate || '',
          credentialId: geminiFields.credentialId || parsedFromPdf?.credentialId || '',
          verificationUrl: geminiFields.verificationUrl || parsedFromPdf?.verificationUrl || '',
          highlights: geminiFields.highlights || parsedFromPdf?.highlights || '',
          category: geminiFields.category,
        };
        return {
          fields: merged,
          extractionMethod: 'gemini-ocr',
          rawTextPreview: pdfText.slice(0, 600),
        };
      }
    } catch {
      // Fall through cleanly to PDF text result or manual review
    }
  }

  if (parsedFromPdf && pdfText.length > 0) {
    return {
      fields: parsedFromPdf,
      extractionMethod: 'pdf-text',
      rawTextPreview: pdfText.slice(0, 600),
      notice: !pdfHasUsefulFields
        ? 'Some fields could not be automatically detected from this PDF. Please review and complete any blank fields before publishing.'
        : undefined,
    };
  }

  return {
    fields: {
      title: '',
      organization: '',
      recipientName: '',
      issueDate: '',
      credentialId: '',
      verificationUrl: '',
      category: 'Other Certifications',
      highlights: '',
    },
    extractionMethod: 'manual',
    rawTextPreview: '',
    notice: isPdf
      ? 'This PDF appears to be image-based without an embedded text layer. Configure GEMINI_API_KEY in server secrets for automatic image OCR, or complete the fields manually below.'
      : 'Image uploaded successfully. Configure GEMINI_API_KEY in server secrets for automatic image OCR, or complete the fields manually below.',
  };
}
