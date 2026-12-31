'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const schema = require('../shared/schema.js');
const { migrateV1ToV2 } = require('../scripts/migrate-v1-to-v2.js');

const ROOT = path.resolve(__dirname, '..');

test('parseExternalVideo accepts YouTube and Vimeo and rejects self-hosted/invalid URLs', () => {
  const ytWatch = schema.parseExternalVideo('https://www.youtube.com/watch?v=s8nFACrLxr0', 'Finding Joe');
  assert.equal(ytWatch.provider, 'youtube');
  assert.equal(ytWatch.id, 's8nFACrLxr0');
  assert.equal(ytWatch.embedUrl, 'https://www.youtube-nocookie.com/embed/s8nFACrLxr0');

  const ytShort = schema.parseExternalVideo('https://youtu.be/s8nFACrLxr0');
  assert.equal(ytShort.provider, 'youtube');
  assert.equal(ytShort.id, 's8nFACrLxr0');

  const vimeo = schema.parseExternalVideo('https://vimeo.com/123456789');
  assert.equal(vimeo.provider, 'vimeo');
  assert.equal(vimeo.embedUrl, 'https://player.vimeo.com/video/123456789');

  assert.equal(schema.parseExternalVideo('https://example.com/video.mp4'), null);
  assert.equal(schema.parseExternalVideo('javascript:alert(1)'), null);
});

test('isSafeUrl blocks unsafe protocols and credentials', () => {
  assert.equal(schema.isSafeUrl('javascript:alert(1)'), false);
  assert.equal(schema.isSafeUrl('data:text/html,<script>alert(1)</script>'), false);
  assert.equal(schema.isSafeUrl('https://user:pass@example.com/a.webp'), false);
  assert.equal(schema.isSafeUrl('#welcome'), true);
  assert.equal(schema.isSafeUrl('assets/media/hero-1.webp'), true);
  assert.equal(schema.isSafeUrl('https://wa.me/33786642454'), true);
  assert.equal(schema.isSafeUrl('mailto:test@example.com', { allowContact: true }), true);
});

test('migrateV1ToV2 preserves all real main:content.json and index.html data without loss', () => {
  const v1Raw = execFileSync('git', ['show', 'main:content.json'], { cwd: ROOT, encoding: 'utf8' });
  const v1 = JSON.parse(v1Raw);
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');

  const { content: v2, report } = migrateV1ToV2(v1, { html });

  assert.equal(report.validation.valid, true, 'Expected valid v2 content: ' + report.validation.errors.join('; '));
  assert.equal(v2.schemaVersion, 2);

  // Site & Navigation
  assert.equal(v2.site.promo.text, v1.promo);
  assert.equal(v2.site.brand.logoSrc, 'logo-unmask.png');
  assert.deepEqual(
    v2.navigation.items.map(i => i.id),
    ['home', 'collection', 'events', 'play', 'subscribe', 'contact']
  );
  assert.equal(v2.navigation.items.find(i => i.id === 'subscribe').label, 'Tienda');

  const byId = Object.fromEntries(v2.sections.map(s => [s.id, s]));

  // Hero
  assert.equal(byId.hero.data.title, v1.hero.title);
  assert.deepEqual(byId.hero.data.lines, [v1.hero.l1, v1.hero.l2]);
  assert.equal(byId.hero.data.slides.length, 6);
  assert.equal(byId.hero.data.buttons.length, v1.heroButtons.length);
  assert.equal(byId.hero.data.buttons[2].label, 'Tienda');
  assert.equal(byId.hero.data.banner.src, 'mask-woman.jpg');
  assert.equal(byId.hero.extras.length, 5);

  // Welcome
  assert.equal(byId.welcome.data.title, v1.welcome.title);
  assert.equal(byId.welcome.data.columns[0].heading, v1.welcome.h1);
  assert.equal(byId.welcome.data.columns[0].text, v1.welcome.t1);
  assert.equal(byId.welcome.data.columns[1].heading, v1.welcome.h2);
  assert.equal(byId.welcome.data.columns[1].text, v1.welcome.t2);
  assert.equal(byId.welcome.data.image.src, 'logo-hearts.jpg');

  // Video
  assert.equal(byId.video.data.title, v1.sectionTitles.video);
  assert.equal(byId.video.data.video.provider, 'youtube');
  assert.equal(byId.video.data.video.id, v1.videoId);

  // Marketing
  assert.equal(byId.marketing.data.title, 'UNMASK THE GAME');
  assert.equal(byId.marketing.data.image.src, 'marketing.jpg');

  // Events (repaired image filenames + preserved titles/subtitles)
  assert.equal(byId.events.data.items.length, 4);
  assert.deepEqual(
    byId.events.data.items.map(item => item.image.src),
    ['event-1.jpg', 'event-2.jpg', 'event-3.jpg', 'event-4.jpg']
  );
  assert.equal(byId.events.data.items[0].title, v1.events[0].title);
  assert.equal(byId.events.data.items[1].subtitle, v1.events[1].sub);

  // Collection / Gallery (repaired slots 0..3 + preserved 4..7)
  assert.equal(byId.collection.data.items.length, 8);
  assert.deepEqual(
    byId.collection.data.items.map(item => item.src),
    ['gallery-1.jpg', 'gallery-2.jpg', 'gallery-3.jpg', 'gallery-4.jpg', 'gallery-5.jpg', 'gallery-6.jpg', 'gallery-7.jpg', 'gallery-9.jpg']
  );

  // Identity (repaired image filenames + preserved copy)
  assert.equal(byId.identity.data.items.length, 2);
  assert.deepEqual(
    byId.identity.data.items.map(item => item.image.src),
    ['identity-1.jpg', 'identity-2.jpg']
  );
  assert.ok(byId.identity.data.closingText.includes('Discover our collection'));

  // How to play
  assert.equal(byId.play.data.images.length, 3);
  assert.equal(byId.play.data.steps.length, 7);

  // Subscribe & Contact
  assert.equal(byId.subscribe.data.title, v1.subscribe.title);
  assert.equal(byId.subscribe.data.text, v1.subscribe.text);
  assert.equal(byId.contact.data.email, v1.contact.email);
  assert.equal(byId.contact.data.displayEmail, v1.contact.displayEmail);
  assert.equal(byId.contact.data.phone, v1.contact.phone);
  assert.equal(byId.contact.data.hours.length, 7);

  // Custom sections preserved including external blob image flagged in report
  assert.ok(byId['custom-section-1797770049881']);
  assert.ok(byId['custom-section-1797919111126']);
  assert.equal(
    byId['custom-section-1797770049881'].data.image.src,
    v1.customSections[0].image
  );
  assert.equal(report.externalMedia.length, 1);

  // Idempotency check
  const secondPass = migrateV1ToV2(v2);
  assert.equal(secondPass.report.alreadyV2, true);
  assert.deepEqual(secondPass.content, v2);
});

test('committed content.json is valid v2 and all local media references exist on disk', () => {
  const current = JSON.parse(fs.readFileSync(path.join(ROOT, 'content.json'), 'utf8'));
  const validation = schema.validateContentV2(current);
  assert.equal(validation.valid, true, 'Validation errors: ' + validation.errors.join('; '));

  const missingLocal = current.media.filter(item => !item.external && !fs.existsSync(path.join(ROOT, item.src)));
  assert.deepEqual(missingLocal, [], 'Missing local media files on disk');
});
