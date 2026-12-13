import test from 'node:test';
import assert from 'node:assert/strict';
import {
  contentTypeForFilename,
  detectFileSignature,
} from './fileSignatures';

test('detectFileSignature identifies PNG, JPEG, WebP, GIF, BMP, AVIF, and PDF accurately', () => {
  const png = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00]);
  assert.deepEqual(detectFileSignature(png), {
    kind: 'image',
    mime: 'image/png',
    ext: '.png',
  });

  const jpg = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46]);
  assert.deepEqual(detectFileSignature(jpg), {
    kind: 'image',
    mime: 'image/jpeg',
    ext: '.jpg',
  });

  const webp = Buffer.from('RIFF\x24\x00\x00\x00WEBPVP8 ', 'latin1');
  assert.deepEqual(detectFileSignature(webp), {
    kind: 'image',
    mime: 'image/webp',
    ext: '.webp',
  });

  const gif = Buffer.from('GIF89a\x01\x00\x01\x00', 'latin1');
  assert.deepEqual(detectFileSignature(gif), {
    kind: 'image',
    mime: 'image/gif',
    ext: '.gif',
  });

  const bmp = Buffer.alloc(16);
  bmp.write('BM', 0, 'ascii');
  assert.deepEqual(detectFileSignature(bmp), {
    kind: 'image',
    mime: 'image/bmp',
    ext: '.bmp',
  });

  const avif = Buffer.from([
    0x00, 0x00, 0x00, 0x1c,
    0x66, 0x74, 0x79, 0x70, // ftyp
    0x61, 0x76, 0x69, 0x66, // avif
  ]);
  assert.deepEqual(detectFileSignature(avif), {
    kind: 'image',
    mime: 'image/avif',
    ext: '.avif',
  });

  const pdf = Buffer.from('%PDF-1.7\n...', 'ascii');
  assert.deepEqual(detectFileSignature(pdf), {
    kind: 'pdf',
    mime: 'application/pdf',
    ext: '.pdf',
  });
});

test('detectFileSignature rejects SVG, HTML, scripts, and empty buffers', () => {
  assert.equal(detectFileSignature(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"></svg>')), null);
  assert.equal(detectFileSignature(Buffer.from('<html><script>alert(1)</script></html>')), null);
  assert.equal(detectFileSignature(Buffer.from('<?xml version="1.0"?><svg/>')), null);
  assert.equal(detectFileSignature(Buffer.alloc(0)), null);
  assert.equal(detectFileSignature(Buffer.from('plain text file')), null);
});

test('contentTypeForFilename maps verified upload extensions safely', () => {
  assert.equal(contentTypeForFilename('portrait.png'), 'image/png');
  assert.equal(contentTypeForFilename('cover.jpg'), 'image/jpeg');
  assert.equal(contentTypeForFilename('shot.webp'), 'image/webp');
  assert.equal(contentTypeForFilename('anim.gif'), 'image/gif');
  assert.equal(contentTypeForFilename('resume.pdf'), 'application/pdf');
  assert.equal(contentTypeForFilename('unknown.xyz'), 'application/octet-stream');
});
