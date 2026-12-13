import test from 'node:test';
import assert from 'node:assert/strict';
import {
  sanitizeExternalUrl,
  validateContactForm,
  validateSafeUrl,
} from './validation';

test('validateSafeUrl allows http/https and rejects javascript/data schemes', () => {
  assert.equal(validateSafeUrl('https://github.com/vipshwetha2007-design'), true);
  assert.equal(validateSafeUrl('http://example.com'), true);
  assert.equal(validateSafeUrl(''), true);
  assert.equal(validateSafeUrl('javascript:alert(1)'), false);
  assert.equal(validateSafeUrl('data:text/html,<script>alert(1)</script>'), false);
});

test('sanitizeExternalUrl normalizes bare domains and rejects unsafe schemes', () => {
  assert.equal(
    sanitizeExternalUrl('www.linkedin.com/in/shwetha-v-6a0b95414'),
    'https://www.linkedin.com/in/shwetha-v-6a0b95414',
  );
  assert.equal(sanitizeExternalUrl('javascript:void(0)'), null);
});

test('validateContactForm rejects invalid inputs and accepts valid submissions', () => {
  const invalid = validateContactForm({
    name: 'A',
    email: 'not-an-email',
    subject: 'Hi',
    message: 'Short',
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.name);
  assert.ok(invalid.errors.email);
  assert.ok(invalid.errors.subject);
  assert.ok(invalid.errors.message);

  const valid = validateContactForm({
    name: 'Recruiter Name',
    email: 'recruiter@company.com',
    subject: 'AI Internship Opportunity',
    message: 'Hello Shwetha, we would love to discuss an AI engineering internship role.',
  });
  assert.equal(valid.valid, true);
  assert.deepEqual(valid.errors, {});
});
