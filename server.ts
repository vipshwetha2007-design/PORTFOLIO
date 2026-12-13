import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import multer from 'multer';
import { createServer as createViteServer } from 'vite';
import {
  claimInitialAdminPassword,
  extractBearerToken,
  getAdminConfigStatus,
  issueAdminToken,
  requireAdmin,
  revokeAdminToken,
  verifyAdminPassword,
  verifyAdminToken,
} from './server/auth.ts';
import {
  extractCertificateMetadata,
  isGeminiOcrConfigured,
} from './server/extractor.ts';
import {
  contentTypeForFilename,
  detectFileSignatureFromPath,
  normalizeUploadedFileExtension,
} from './server/fileSignatures.ts';
import {
  appendContactSubmission,
  ensureDataDirs,
  readContactSubmissions,
  readPortfolioData,
  UPLOADS_DIR,
  writePortfolioData,
} from './server/store.ts';
import {
  CERTIFICATE_CATEGORIES,
  type CertificateCategory,
  type CertificateItem,
  type PortfolioData,
} from './src/types/portfolio.ts';
import {
  parseCertificateDateToMs,
  sortCertificatesByDate,
} from './src/utils/certificateUtils.ts';
import { validateContactForm, validateSafeUrl } from './src/utils/validation.ts';

ensureDataDirs();

const MAX_UPLOAD_BYTES = 25 * 1024 * 1024; // 25 MB

function safeExtFromMime(mime: string, originalName: string): string {
  const lowerMime = (mime || '').toLowerCase();
  if (lowerMime === 'application/pdf') return '.pdf';
  if (lowerMime === 'image/png' || lowerMime === 'image/x-png') return '.png';
  if (lowerMime === 'image/webp') return '.webp';
  if (lowerMime === 'image/gif') return '.gif';
  if (lowerMime === 'image/bmp') return '.bmp';
  if (lowerMime === 'image/avif') return '.avif';
  if (lowerMime === 'image/heic' || lowerMime === 'image/heif') return '.heif';
  if (
    lowerMime === 'image/jpeg' ||
    lowerMime === 'image/jpg' ||
    lowerMime === 'image/pjpeg' ||
    lowerMime === 'image/jfif'
  ) {
    return '.jpg';
  }
  const ext = path.extname(originalName).toLowerCase();
  return ['.pdf', '.png', '.jpg', '.jpeg', '.webp', '.gif', '.bmp', '.avif', '.heif', '.jfif'].includes(ext)
    ? ext === '.jfif'
      ? '.jpg'
      : ext
    : '.bin';
}

function isSvgCandidate(mime: string, originalName: string): boolean {
  return (
    (mime || '').toLowerCase().includes('svg') ||
    path.extname(originalName || '').toLowerCase() === '.svg'
  );
}

function formatMulterError(err: unknown, fallback: string): string {
  if (err && typeof err === 'object' && 'code' in err) {
    const code = String((err as { code?: string }).code);
    if (code === 'LIMIT_FILE_SIZE') {
      return 'File is too large. Maximum supported upload size is 25 MB.';
    }
    if (code === 'LIMIT_FILE_COUNT') {
      return 'Too many files selected at once.';
    }
    if (code === 'LIMIT_UNEXPECTED_FILE') {
      return 'Unexpected upload field name. Please retry.';
    }
  }
  if (err instanceof Error && err.message) {
    return err.message;
  }
  return fallback;
}

const diskStorage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    ensureDataDirs();
    cb(null, UPLOADS_DIR);
  },
  filename: (_req, file, cb) => {
    const ext = safeExtFromMime(file.mimetype, file.originalname);
    const id = crypto.randomBytes(10).toString('hex');
    const safeStem = path
      .basename(file.originalname, path.extname(file.originalname))
      .replace(/[^a-zA-Z0-9_-]/g, '_')
      .slice(0, 48);
    cb(null, `${Date.now()}_${id}_${safeStem || 'file'}${ext}`);
  },
});

const certUpload = multer({
  storage: diskStorage,
  limits: { fileSize: MAX_UPLOAD_BYTES, files: 10 },
  fileFilter: (_req, file, cb) => {
    if (isSvgCandidate(file.mimetype, file.originalname)) {
      cb(new Error('SVG files are not allowed for security reasons. Please upload PDF, PNG, JPG, or WebP.'));
      return;
    }
    const lowerMime = (file.mimetype || '').toLowerCase();
    const ext = path.extname(file.originalname || '').toLowerCase();
    const allowed =
      lowerMime === 'application/pdf' ||
      lowerMime.startsWith('image/') ||
      lowerMime === 'application/octet-stream' ||
      lowerMime === '' ||
      ['.pdf', '.png', '.jpg', '.jpeg', '.webp', '.gif', '.bmp', '.avif', '.jfif'].includes(ext);
    if (allowed) {
      cb(null, true);
    } else {
      cb(new Error('Only PDF, PNG, JPG/JPEG, WebP, GIF, BMP, or AVIF certificate files are supported.'));
    }
  },
});

const resumeUpload = multer({
  storage: diskStorage,
  limits: { fileSize: MAX_UPLOAD_BYTES, files: 1 },
  fileFilter: (_req, file, cb) => {
    const lowerMime = (file.mimetype || '').toLowerCase();
    const ext = path.extname(file.originalname || '').toLowerCase();
    if (lowerMime === 'application/pdf' || ext === '.pdf' || lowerMime === 'application/octet-stream') {
      cb(null, true);
    } else {
      cb(new Error('Resume must be uploaded as a PDF file.'));
    }
  },
});

const imageUpload = multer({
  storage: diskStorage,
  limits: { fileSize: MAX_UPLOAD_BYTES, files: 1 },
  fileFilter: (_req, file, cb) => {
    if (isSvgCandidate(file.mimetype, file.originalname)) {
      cb(new Error('SVG files are not allowed for security reasons. Please upload a PNG, JPG, WebP, GIF, BMP, or AVIF image.'));
      return;
    }
    const lowerMime = (file.mimetype || '').toLowerCase();
    const ext = path.extname(file.originalname || '').toLowerCase();
    const allowed =
      lowerMime.startsWith('image/') ||
      lowerMime === 'application/octet-stream' ||
      lowerMime === '' ||
      ['.png', '.jpg', '.jpeg', '.webp', '.gif', '.bmp', '.avif', '.jfif', '.heic', '.heif'].includes(ext);
    if (allowed) {
      cb(null, true);
    } else {
      cb(new Error('Please upload a valid image file (PNG, JPG, JPEG, WebP, GIF, BMP, or AVIF).'));
    }
  },
});

function tryDeleteUploadedFile(fileUrl: string): void {
  if (!fileUrl || !fileUrl.startsWith('/api/uploads/')) return;
  const filename = path.basename(fileUrl.slice('/api/uploads/'.length));
  const resolved = path.resolve(UPLOADS_DIR, filename);
  if (resolved.startsWith(UPLOADS_DIR + path.sep) && fs.existsSync(resolved)) {
    try {
      fs.unlinkSync(resolved);
    } catch {
      // Ignore cleanup failures
    }
  }
}

function normalizeSortDate(issueDate: string): string {
  const ms = parseCertificateDateToMs(issueDate);
  if (ms > 0) {
    return new Date(ms).toISOString().slice(0, 10);
  }
  return '';
}

async function startServer() {
  const app = express();
  const isProd = process.env.NODE_ENV === 'production';

  app.disable('x-powered-by');
  app.use(express.json({ limit: '10mb' }));

  // Serve pdfjs-dist decoder assets (JBIG2/OpenJPEG WASM, CMaps, Standard Fonts, ICC profiles)
  const pdfjsRoot = path.resolve(process.cwd(), 'node_modules', 'pdfjs-dist');
  const pdfjsStaticOpts = {
    maxAge: '7d',
    setHeaders: (res: express.Response, filePath: string) => {
      if (filePath.endsWith('.wasm')) {
        res.setHeader('Content-Type', 'application/wasm');
      } else if (filePath.endsWith('.mjs') || filePath.endsWith('.js')) {
        res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
      }
    },
  };
  app.use('/pdfjs/wasm', express.static(path.join(pdfjsRoot, 'wasm'), pdfjsStaticOpts));
  app.use('/pdfjs/cmaps', express.static(path.join(pdfjsRoot, 'cmaps'), pdfjsStaticOpts));
  app.use('/pdfjs/standard_fonts', express.static(path.join(pdfjsRoot, 'standard_fonts'), pdfjsStaticOpts));
  app.use('/pdfjs/iccs', express.static(path.join(pdfjsRoot, 'iccs'), pdfjsStaticOpts));

  // Serve path-confined uploaded files safely
  app.get('/api/uploads/:filename', (req, res) => {
    const requested = path.basename(req.params.filename);
    const resolved = path.resolve(UPLOADS_DIR, requested);
    if (!resolved.startsWith(UPLOADS_DIR + path.sep) || !fs.existsSync(resolved)) {
      res.status(404).json({ error: 'File not found.' });
      return;
    }
    res.setHeader('Content-Type', contentTypeForFilename(requested));
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.sendFile(resolved);
  });

  // Public portfolio data
  app.get('/api/portfolio', (_req, res) => {
    const data = readPortfolioData();
    res.json({
      ...data,
      certificates: sortCertificatesByDate(data.certificates),
    });
  });

  // Auth endpoints
  app.get('/api/auth/status', (req, res) => {
    const config = getAdminConfigStatus();
    const token = extractBearerToken(req);
    const authenticated = verifyAdminToken(token);
    res.json({
      configured: config.configured,
      needsSetup: config.needsSetup,
      authenticated,
      ocrAvailable: isGeminiOcrConfigured(),
    });
  });

  app.post('/api/auth/setup', (req, res) => {
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const result = claimInitialAdminPassword(password);
    if (!result.ok) {
      res.status(400).json({ error: result.error });
      return;
    }
    const token = issueAdminToken();
    res.status(201).json({ token, authenticated: true });
  });

  app.post('/api/auth/login', (req, res) => {
    const config = getAdminConfigStatus();
    if (config.needsSetup) {
      res.status(400).json({
        error: 'Admin password has not been claimed yet. Complete first-run setup first.',
      });
      return;
    }
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (!verifyAdminPassword(password)) {
      res.status(401).json({ error: 'Invalid administrator password.' });
      return;
    }
    const token = issueAdminToken();
    res.json({ token, authenticated: true });
  });

  app.post('/api/auth/logout', (req, res) => {
    const token = extractBearerToken(req);
    revokeAdminToken(token);
    res.json({ ok: true });
  });

  // Protected portfolio update (Hero, About, Skills, Experience, Projects, Achievements, Contact)
  app.put('/api/portfolio', requireAdmin, (req, res) => {
    const current = readPortfolioData();
    const incoming = req.body as Partial<PortfolioData>;

    const isSafeAssetOrUrl = (val: string): boolean => {
      const trimmed = (val || '').trim();
      if (!trimmed) return true;
      if (
        trimmed.startsWith('/api/uploads/') ||
        trimmed.startsWith('/assets/') ||
        trimmed.startsWith('/src/assets/')
      ) {
        return !trimmed.includes('..');
      }
      return validateSafeUrl(trimmed);
    };

    if (incoming.hero && !isSafeAssetOrUrl(incoming.hero.portraitUrl || '')) {
      res.status(400).json({ error: 'Invalid hero portrait image path or URL.' });
      return;
    }

    // Validate any user-provided URLs in projects, contact, experiences, or achievements
    if (incoming.projects) {
      for (const p of incoming.projects) {
        if (!validateSafeUrl(p.githubUrl || '') || !validateSafeUrl(p.liveDemoUrl || '')) {
          res.status(400).json({ error: `Invalid URL in project "${p.name}". Use http:// or https:// links.` });
          return;
        }
        if (!isSafeAssetOrUrl(p.heroVisual || '')) {
          res.status(400).json({ error: `Invalid cover image path in project "${p.name}".` });
          return;
        }
        for (const shot of p.screenshots || []) {
          if (!isSafeAssetOrUrl(shot)) {
            res.status(400).json({ error: `Invalid screenshot path in project "${p.name}".` });
            return;
          }
        }
      }
    }
    if (incoming.experiences) {
      for (const exp of incoming.experiences) {
        if (!isSafeAssetOrUrl(exp.logoUrl || '')) {
          res.status(400).json({ error: `Invalid logo image path for "${exp.organization}".` });
          return;
        }
      }
    }
    if (incoming.achievements) {
      for (const ach of incoming.achievements) {
        if (!isSafeAssetOrUrl(ach.proofUrl || '')) {
          res.status(400).json({ error: `Invalid proof image path for "${ach.competition}".` });
          return;
        }
      }
    }
    if (incoming.contact) {
      if (
        !validateSafeUrl(incoming.contact.github || '') ||
        !validateSafeUrl(incoming.contact.linkedin || '')
      ) {
        res.status(400).json({ error: 'Social links must be valid http:// or https:// URLs.' });
        return;
      }
    }
    if (incoming.marqueeImages !== undefined) {
      if (
        typeof incoming.marqueeImages !== 'object' ||
        incoming.marqueeImages === null ||
        Array.isArray(incoming.marqueeImages)
      ) {
        res.status(400).json({ error: 'Invalid showcase images payload.' });
        return;
      }
      for (const [slotKey, val] of Object.entries(incoming.marqueeImages)) {
        if (typeof val !== 'string' || !isSafeAssetOrUrl(val)) {
          res.status(400).json({ error: `Invalid image path for showcase card "${slotKey}".` });
          return;
        }
      }
    }

    const updated: PortfolioData = {
      hero: incoming.hero ? { ...current.hero, ...incoming.hero } : current.hero,
      about: incoming.about ? { ...current.about, ...incoming.about } : current.about,
      skillCategories: incoming.skillCategories ?? current.skillCategories,
      experiences: incoming.experiences ?? current.experiences,
      projects: incoming.projects ?? current.projects,
      achievements: incoming.achievements ?? current.achievements,
      certificates: current.certificates, // Managed via dedicated /api/certificates routes
      resume: current.resume, // Managed via /api/resume
      contact: incoming.contact ? { ...current.contact, ...incoming.contact } : current.contact,
      marqueeImages: incoming.marqueeImages
        ? { ...(current.marqueeImages || {}), ...incoming.marqueeImages }
        : current.marqueeImages || {},
    };

    writePortfolioData(updated);
    res.json({
      ...updated,
      certificates: sortCertificatesByDate(updated.certificates),
    });
  });

  // Extract metadata from 1 or more uploaded certificate files (draft step before publishing)
  app.post(
    '/api/certificates/extract',
    requireAdmin,
    (req, res, next) => {
      certUpload.array('files', 10)(req, res, (err) => {
        if (err) {
          res.status(400).json({ error: formatMulterError(err, 'File upload failed.') });
          return;
        }
        next();
      });
    },
    async (req, res) => {
      const files = (req.files as Express.Multer.File[]) || [];
      if (files.length === 0) {
        res.status(400).json({ error: 'Please select at least one PDF or image certificate file.' });
        return;
      }

      try {
        const drafts = [];
        for (const file of files) {
          const detected = detectFileSignatureFromPath(file.path);
          if (!detected) {
            try {
              fs.unlinkSync(file.path);
            } catch {
              // ignore cleanup errors
            }
            res.status(400).json({
              error: `File "${file.originalname}" is not a valid PDF or supported image (PNG, JPG, WebP, GIF, BMP, AVIF).`,
            });
            return;
          }

          const normalized = normalizeUploadedFileExtension(file.path, detected.ext);
          const extraction = await extractCertificateMetadata(
            normalized.filePath,
            detected.mime,
          );
          drafts.push({
            tempId: crypto.randomUUID(),
            fileUrl: `/api/uploads/${normalized.filename}`,
            fileName: file.originalname,
            fileType: detected.kind === 'pdf' ? 'pdf' : 'image',
            extractionMethod: extraction.extractionMethod,
            notice: extraction.notice,
            ...extraction.fields,
          });
        }

        res.json({ drafts });
      } catch (err) {
        res.status(500).json({
          error:
            err instanceof Error
              ? err.message
              : 'Failed to process uploaded certificate files.',
        });
      }
    },
  );

  // Publish one or more reviewed certificates
  app.post('/api/certificates', requireAdmin, (req, res) => {
    const items = Array.isArray(req.body?.certificates)
      ? req.body.certificates
      : req.body?.certificate
        ? [req.body.certificate]
        : [];

    if (items.length === 0) {
      res.status(400).json({ error: 'No certificate data provided.' });
      return;
    }

    const portfolio = readPortfolioData();
    const created: CertificateItem[] = [];

    for (const item of items) {
      const title = typeof item.title === 'string' ? item.title.trim() : '';
      const organization =
        typeof item.organization === 'string' ? item.organization.trim() : '';
      const fileUrl = typeof item.fileUrl === 'string' ? item.fileUrl.trim() : '';
      const verificationUrl =
        typeof item.verificationUrl === 'string' ? item.verificationUrl.trim() : '';

      if (!title) {
        res.status(400).json({ error: 'Every certificate must have a title before publishing.' });
        return;
      }
      if (!organization) {
        res.status(400).json({ error: `Please enter the issuing organization for "${title}".` });
        return;
      }
      if (!fileUrl || (!fileUrl.startsWith('/api/uploads/') && !fileUrl.startsWith('/assets/'))) {
        res.status(400).json({ error: `Invalid file reference for "${title}".` });
        return;
      }
      if (!validateSafeUrl(verificationUrl)) {
        res.status(400).json({ error: `Invalid verification URL for "${title}".` });
        return;
      }

      const category: CertificateCategory = CERTIFICATE_CATEGORIES.includes(item.category)
        ? item.category
        : 'Other Certifications';
      const issueDate = typeof item.issueDate === 'string' ? item.issueDate.trim() : '';

      const newCert: CertificateItem = {
        id: `cert-${crypto.randomBytes(6).toString('hex')}`,
        title,
        organization,
        recipientName:
          typeof item.recipientName === 'string' ? item.recipientName.trim() : '',
        issueDate,
        sortDate: normalizeSortDate(issueDate),
        credentialId:
          typeof item.credentialId === 'string' ? item.credentialId.trim() : '',
        verificationUrl,
        category,
        fileUrl,
        fileName:
          typeof item.fileName === 'string' && item.fileName.trim()
            ? item.fileName.trim()
            : path.basename(fileUrl),
        fileType: item.fileType === 'image' ? 'image' : 'pdf',
        highlights:
          typeof item.highlights === 'string' ? item.highlights.trim() : '',
        extractionMethod: item.extractionMethod || 'manual',
        createdAt: new Date().toISOString(),
      };
      created.push(newCert);
    }

    portfolio.certificates = sortCertificatesByDate([
      ...created,
      ...portfolio.certificates,
    ]);
    writePortfolioData(portfolio);
    res.status(201).json({
      created,
      certificates: portfolio.certificates,
    });
  });

  // Update certificate metadata or replace its file
  app.put(
    '/api/certificates/:id',
    requireAdmin,
    (req, res, next) => {
      if (req.is('multipart/form-data')) {
        certUpload.single('file')(req, res, (err) => {
          if (err) {
            res.status(400).json({ error: err.message || 'File upload failed.' });
            return;
          }
          next();
        });
      } else {
        next();
      }
    },
    (req, res) => {
      const portfolio = readPortfolioData();
      const idx = portfolio.certificates.findIndex((c) => c.id === req.params.id);
      if (idx === -1) {
        res.status(404).json({ error: 'Certificate not found.' });
        return;
      }

      const existing = portfolio.certificates[idx];
      const body = req.body || {};

      const verificationUrl =
        typeof body.verificationUrl === 'string'
          ? body.verificationUrl.trim()
          : existing.verificationUrl;
      if (!validateSafeUrl(verificationUrl)) {
        res.status(400).json({ error: 'Verification URL must start with http:// or https://.' });
        return;
      }

      let fileUrl = existing.fileUrl;
      let fileName = existing.fileName;
      let fileType = existing.fileType;

      if (req.file) {
        const detected = detectFileSignatureFromPath(req.file.path);
        if (!detected) {
          try {
            fs.unlinkSync(req.file.path);
          } catch {
            // ignore
          }
          res.status(400).json({
            error: 'Uploaded replacement file is not a valid PDF or supported image.',
          });
          return;
        }
        const normalized = normalizeUploadedFileExtension(req.file.path, detected.ext);
        tryDeleteUploadedFile(existing.fileUrl);
        fileUrl = `/api/uploads/${normalized.filename}`;
        fileName = req.file.originalname;
        fileType = detected.kind === 'pdf' ? 'pdf' : 'image';
      }

      const title =
        typeof body.title === 'string' && body.title.trim()
          ? body.title.trim()
          : existing.title;
      const organization =
        typeof body.organization === 'string' && body.organization.trim()
          ? body.organization.trim()
          : existing.organization;
      const issueDate =
        typeof body.issueDate === 'string'
          ? body.issueDate.trim()
          : existing.issueDate;
      const category: CertificateCategory = CERTIFICATE_CATEGORIES.includes(body.category)
        ? body.category
        : existing.category;

      const updated: CertificateItem = {
        ...existing,
        title,
        organization,
        recipientName:
          typeof body.recipientName === 'string'
            ? body.recipientName.trim()
            : existing.recipientName,
        issueDate,
        sortDate: normalizeSortDate(issueDate),
        credentialId:
          typeof body.credentialId === 'string'
            ? body.credentialId.trim()
            : existing.credentialId,
        verificationUrl,
        category,
        highlights:
          typeof body.highlights === 'string'
            ? body.highlights.trim()
            : existing.highlights,
        fileUrl,
        fileName,
        fileType,
      };

      portfolio.certificates[idx] = updated;
      portfolio.certificates = sortCertificatesByDate(portfolio.certificates);
      writePortfolioData(portfolio);

      res.json({ certificate: updated, certificates: portfolio.certificates });
    },
  );

  // Delete a certificate
  app.delete('/api/certificates/:id', requireAdmin, (req, res) => {
    const portfolio = readPortfolioData();
    const target = portfolio.certificates.find((c) => c.id === req.params.id);
    if (!target) {
      res.status(404).json({ error: 'Certificate not found.' });
      return;
    }
    tryDeleteUploadedFile(target.fileUrl);
    portfolio.certificates = portfolio.certificates.filter(
      (c) => c.id !== req.params.id,
    );
    writePortfolioData(portfolio);
    res.json({ ok: true, certificates: portfolio.certificates });
  });

  // Replace resume PDF
  app.post(
    '/api/resume',
    requireAdmin,
    (req, res, next) => {
      resumeUpload.single('file')(req, res, (err) => {
        if (err) {
          res.status(400).json({ error: formatMulterError(err, 'Resume upload failed.') });
          return;
        }
        next();
      });
    },
    (req, res) => {
      if (!req.file) {
        res.status(400).json({ error: 'Please select a PDF resume file.' });
        return;
      }
      const detected = detectFileSignatureFromPath(req.file.path);
      if (!detected || detected.kind !== 'pdf') {
        try {
          fs.unlinkSync(req.file.path);
        } catch {
          // ignore
        }
        res.status(400).json({ error: 'Uploaded file is not a valid PDF document.' });
        return;
      }
      const normalized = normalizeUploadedFileExtension(req.file.path, '.pdf');
      const portfolio = readPortfolioData();
      tryDeleteUploadedFile(portfolio.resume.fileUrl);
      portfolio.resume = {
        fileUrl: `/api/uploads/${normalized.filename}`,
        fileName: req.file.originalname,
        updatedAt: new Date().toISOString(),
      };
      writePortfolioData(portfolio);
      res.json({ resume: portfolio.resume });
    },
  );

  // Upload image assets (hero portrait, organization logos, project covers & screenshots, achievement photos)
  app.post(
    '/api/assets/upload',
    requireAdmin,
    (req, res, next) => {
      imageUpload.single('file')(req, res, (err) => {
        if (err) {
          res.status(400).json({ error: formatMulterError(err, 'Image upload failed.') });
          return;
        }
        next();
      });
    },
    (req, res) => {
      if (!req.file) {
        res.status(400).json({
          error: 'Please select an image file (PNG, JPG, WebP, GIF, BMP, or AVIF).',
        });
        return;
      }
      const detected = detectFileSignatureFromPath(req.file.path);
      if (!detected || detected.kind !== 'image') {
        try {
          fs.unlinkSync(req.file.path);
        } catch {
          // ignore
        }
        res.status(400).json({
          error:
            'Unsupported or corrupted image file. Please upload a PNG, JPG, WebP, GIF, BMP, or AVIF image.',
        });
        return;
      }
      const normalized = normalizeUploadedFileExtension(req.file.path, detected.ext);
      res.status(201).json({
        fileUrl: `/api/uploads/${normalized.filename}`,
        fileName: req.file.originalname,
        mimeType: detected.mime,
      });
    },
  );

  // JSON base64 fallback for environments/proxies where multipart/form-data is restricted
  app.post('/api/assets/upload-base64', requireAdmin, (req, res) => {
    const rawBase64 =
      typeof req.body?.dataBase64 === 'string' ? req.body.dataBase64.trim() : '';
    const originalName =
      typeof req.body?.fileName === 'string' && req.body.fileName.trim()
        ? req.body.fileName.trim()
        : 'image.jpg';

    if (!rawBase64) {
      res.status(400).json({ error: 'No image data received. Please select a picture and try again.' });
      return;
    }

    const stripped = rawBase64.includes(',')
      ? rawBase64.slice(rawBase64.indexOf(',') + 1)
      : rawBase64;
    let buf: Buffer;
    try {
      buf = Buffer.from(stripped, 'base64');
    } catch {
      res.status(400).json({ error: 'Invalid image encoding. Please try another picture.' });
      return;
    }

    if (!buf.length) {
      res.status(400).json({ error: 'Selected image file is empty.' });
      return;
    }
    if (buf.length > MAX_UPLOAD_BYTES) {
      res.status(400).json({ error: 'Image is too large. Maximum supported size is 25 MB.' });
      return;
    }

    const id = crypto.randomBytes(10).toString('hex');
    const safeStem = path
      .basename(originalName, path.extname(originalName))
      .replace(/[^a-zA-Z0-9_-]/g, '_')
      .slice(0, 48);
    ensureDataDirs();
    const tempPath = path.join(UPLOADS_DIR, `${Date.now()}_${id}_${safeStem || 'image'}.bin`);
    try {
      fs.writeFileSync(tempPath, buf);
      const detected = detectFileSignatureFromPath(tempPath);
      if (!detected || detected.kind !== 'image') {
        try {
          fs.unlinkSync(tempPath);
        } catch {
          // ignore
        }
        res.status(400).json({
          error:
            'Unsupported or corrupted image file. Please upload a PNG, JPG, WebP, GIF, BMP, or AVIF image.',
        });
        return;
      }
      const normalized = normalizeUploadedFileExtension(tempPath, detected.ext);
      res.status(201).json({
        fileUrl: `/api/uploads/${normalized.filename}`,
        fileName: originalName,
        mimeType: detected.mime,
      });
    } catch (err) {
      try {
        if (fs.existsSync(tempPath)) fs.unlinkSync(tempPath);
      } catch {
        // ignore
      }
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Failed to save uploaded image.',
      });
    }
  });

  // Contact form submission
  app.post('/api/contact', (req, res) => {
    const payload = {
      name: typeof req.body?.name === 'string' ? req.body.name : '',
      email: typeof req.body?.email === 'string' ? req.body.email : '',
      subject: typeof req.body?.subject === 'string' ? req.body.subject : '',
      message: typeof req.body?.message === 'string' ? req.body.message : '',
    };

    const check = validateContactForm(payload);
    if (!check.valid) {
      res.status(400).json({ error: 'Please correct the highlighted fields.', errors: check.errors });
      return;
    }

    const entry = {
      id: `msg-${crypto.randomBytes(6).toString('hex')}`,
      name: payload.name.trim(),
      email: payload.email.trim(),
      subject: payload.subject.trim(),
      message: payload.message.trim(),
      createdAt: new Date().toISOString(),
    };
    appendContactSubmission(entry);
    res.status(201).json({
      ok: true,
      message: 'Thank you for reaching out! Your message has been received.',
      submissionId: entry.id,
    });
  });

  app.get('/api/contact', requireAdmin, (_req, res) => {
    res.json({ messages: readContactSubmissions() });
  });

  // Ensure /api/* errors always return clean JSON (never an HTML stack page)
  app.use(
    '/api',
    (
      err: unknown,
      _req: express.Request,
      res: express.Response,
      _next: express.NextFunction,
    ) => {
      const message = formatMulterError(err, 'An unexpected server error occurred.');
      res.status(500).json({ error: message });
    },
  );

  // Mount Vite middleware in dev or serve built static files in prod
  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  const PORT = Number(process.env.PORT) || 3000;
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Shwetha V Portfolio server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
