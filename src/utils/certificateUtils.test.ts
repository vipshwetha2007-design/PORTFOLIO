import test from 'node:test';
import assert from 'node:assert/strict';
import {
  filterCertificates,
  inferCertificateCategory,
  parseCertificateDateToMs,
  parseCertificateText,
  sortCertificatesByDate,
} from './certificateUtils';
import type { CertificateItem } from '../types/portfolio';

test('parseCertificateDateToMs handles standard, day-first, and month-range dates', () => {
  const june2026 = parseCertificateDateToMs('June 10th, 2026');
  const may2026 = parseCertificateDateToMs('29 May 2026');
  const oct2026 = parseCertificateDateToMs('Jul-Oct 2026');
  const aug2025 = parseCertificateDateToMs('Jul-Aug 2025');

  assert.ok(oct2026 > june2026);
  assert.ok(june2026 > may2026);
  assert.ok(may2026 > aug2025);
  assert.equal(parseCertificateDateToMs(''), 0);
});

test('parseCertificateText extracts fields accurately without guessing missing values', () => {
  const deloitteSample = `
SHWETHA V
Data Analytics Job Simulation
Certificate of Completion
May 13th, 2026
Over the period of March 2026 to May 2026, SHWETHA V has completed practical tasks in:
Data analysis
Forensic technology
Tina McCreery
Deloitte
Enrolment Verification Code qkhX6Hfrqb6k2BMzS | User Verification Code 69cb519990e88d9583b4ac18 | Issued by Forage
  `;

  const parsed = parseCertificateText(deloitteSample);
  assert.equal(parsed.title, 'Data Analytics Job Simulation');
  assert.equal(parsed.organization, 'Deloitte (via Forage)');
  assert.equal(parsed.recipientName, 'SHWETHA V');
  assert.equal(parsed.issueDate, 'May 13, 2026');
  assert.equal(parsed.credentialId, 'qkhX6Hfrqb6k2BMzS');
  assert.equal(parsed.verificationUrl, '');
  assert.equal(parsed.category, 'Internships');

  // Empty text leaves fields empty rather than fabricating
  const emptyParsed = parseCertificateText('');
  assert.equal(emptyParsed.title, '');
  assert.equal(emptyParsed.organization, '');
  assert.equal(emptyParsed.issueDate, '');
});

test('parseCertificateText extracts Cisco Networking Academy certificate metadata', () => {
  const ciscoSample = `
This certificate is awarded to
SHWETHA V CSE
for successfully completing
Python Essentials 2
offered by Chennai Institute of Technology
through the Cisco Networking Academy program.
29 May 2026
Completion Date
Cert ID: 58ae6cb5-c2df-421a-b08c-055ab02a0c96
  `;
  const parsed = parseCertificateText(ciscoSample);
  assert.equal(parsed.recipientName, 'SHWETHA V CSE');
  assert.equal(parsed.title, 'Python Essentials 2');
  assert.equal(parsed.organization, 'Cisco Networking Academy');
  assert.equal(parsed.issueDate, '29 May 2026');
  assert.equal(parsed.credentialId, '58ae6cb5-c2df-421a-b08c-055ab02a0c96');
  assert.equal(parsed.category, 'Programming & Software Development');
});

test('sortCertificatesByDate and filterCertificates sort latest first and filter cleanly', () => {
  const sample: CertificateItem[] = [
    {
      id: '1',
      title: 'Python for Data Science',
      organization: 'NPTEL – IIT Madras',
      recipientName: 'SHWETHA V',
      issueDate: 'Jul-Aug 2025',
      credentialId: 'NPTEL25CS104',
      verificationUrl: '',
      category: 'Artificial Intelligence & Machine Learning',
      fileUrl: '/a.pdf',
      fileName: 'a.pdf',
      fileType: 'pdf',
      createdAt: '2026-01-01T00:00:00Z',
    },
    {
      id: '2',
      title: 'Cybersecurity Analyst Job Simulation',
      organization: 'Tata (via Forage)',
      recipientName: 'SHWETHA V',
      issueDate: 'June 10, 2026',
      credentialId: 'dbGYN',
      verificationUrl: '',
      category: 'Internships',
      fileUrl: '/b.pdf',
      fileName: 'b.pdf',
      fileType: 'pdf',
      createdAt: '2026-01-02T00:00:00Z',
    },
  ];

  const sorted = sortCertificatesByDate(sample);
  assert.equal(sorted[0].id, '2');
  assert.equal(sorted[1].id, '1');

  const filtered = filterCertificates(
    sample,
    'Artificial Intelligence & Machine Learning',
    'madras',
  );
  assert.equal(filtered.length, 1);
  assert.equal(filtered[0].id, '1');
});

test('inferCertificateCategory maps keywords to expected buckets', () => {
  assert.equal(
    inferCertificateCategory('Programming with Generative AI NPTEL'),
    'Artificial Intelligence & Machine Learning',
  );
  assert.equal(
    inferCertificateCategory('Ethical Hacking IIT Kharagpur'),
    'Cloud & Technology',
  );
});
