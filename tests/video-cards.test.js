'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const schema = require('../shared/schema.js');
const renderer = require('../shared/renderer.js');

// Minimal DOM mock (same shape as tests/renderer-and-admin.test.js).
function createMockDocument() {
  const doc = {};

  class MockNode {
    constructor(tagName) {
      this.tagName = String(tagName || '').toUpperCase();
      this.attrs = {};
      this.childNodes = [];
      this.style = {};
      this.ownerDocument = doc;
      this._text = '';
      this.className = '';
    }
    setAttribute(name, value) {
      if (name === 'class') this.className = String(value);
      this.attrs[name] = String(value);
    }
    getAttribute(name) {
      if (name === 'class') return this.className;
      return Object.prototype.hasOwnProperty.call(this.attrs, name) ? this.attrs[name] : null;
    }
    appendChild(child) {
      if (!child) return child;
      if (child.nodeType === 11) {
        child.childNodes.forEach(c => this.childNodes.push(c));
        child.childNodes = [];
        return child;
      }
      this.childNodes.push(child);
      return child;
    }
    set textContent(val) {
      this._text = String(val == null ? '' : val);
      this.childNodes = [];
    }
    get textContent() {
      if (!this.childNodes.length) return this._text;
      return this._text + this.childNodes.map(c => c.textContent).join('');
    }
    querySelector(selector) {
      return findAll(this, selector)[0] || null;
    }
    querySelectorAll(selector) {
      return findAll(this, selector);
    }
  }

  function matchesSelector(node, selector) {
    if (!node || !node.tagName) return false;
    if (selector.startsWith('#')) return node.getAttribute('id') === selector.slice(1);
    if (selector.startsWith('.')) return node.className.split(/\s+/).includes(selector.slice(1));
    return node.tagName.toLowerCase() === selector.toLowerCase();
  }

  function findAll(root, selector) {
    const results = [];
    for (const child of root.childNodes || []) {
      if (matchesSelector(child, selector)) results.push(child);
      results.push(...findAll(child, selector));
    }
    return results;
  }

  Object.assign(doc, {
    documentElement: new MockNode('html'),
    createElement(tag) {
      return new MockNode(tag);
    },
    createDocumentFragment() {
      const frag = new MockNode('#fragment');
      frag.nodeType = 11;
      return frag;
    }
  });

  return doc;
}

// Deterministic serialization of a mock node tree, for pinning render output.
function serialize(node) {
  const tag = node.tagName.toLowerCase();
  let attrs = '';
  if (node.className) attrs += ' class="' + node.className + '"';
  for (const [name, value] of Object.entries(node.attrs)) {
    if (name === 'class') continue;
    attrs += value === '' ? ' ' + name : ' ' + name + '="' + value + '"';
  }
  const inner = node.childNodes.map(serialize).join('') + (node.childNodes.length ? '' : node._text);
  return '<' + tag + attrs + '>' + inner + '</' + tag + '>';
}

function eventsSection(items) {
  return {
    id: 'events',
    kind: 'events',
    visible: true,
    title: 'Events',
    settings: {},
    data: {
      title: 'Events',
      items
    }
  };
}

// ---------------------------------------------------------------------------
// Schema: item-level video normalization for events / identity cards
// ---------------------------------------------------------------------------

test('schema: normalizes a YouTube URL string on an events card', () => {
  const normalized = schema.normalizeContentV2({
    sections: [eventsSection([{
      title: 'Grand commemoration!',
      subtitle: 'Playa del Carmen 2023',
      image: { src: 'event-1.jpg', alt: '' },
      video: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ'
    }])]
  });
  const item = normalized.sections[0].data.items[0];
  assert.equal(item.video.provider, 'youtube');
  assert.equal(item.video.id, 'dQw4w9WgXcQ');
  assert.equal(item.video.embedUrl, 'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ');
});

test('schema: normalizes a Vimeo URL string on an identity card', () => {
  const normalized = schema.normalizeContentV2({
    sections: [{
      id: 'identity',
      kind: 'identity',
      visible: true,
      title: 'Identity',
      settings: {},
      data: {
        title: 'Identity',
        items: [{
          title: 'CAROLINE MYSS',
          subtitle: 'Identity Pursuit.',
          image: { src: 'identity-1.jpg', alt: '' },
          video: 'https://vimeo.com/123456789'
        }]
      }
    }]
  });
  const item = normalized.sections[0].data.items[0];
  assert.equal(item.video.provider, 'vimeo');
  assert.equal(item.video.id, '123456789');
  assert.equal(item.video.embedUrl, 'https://player.vimeo.com/video/123456789');
});

test('schema: keeps an already-parsed video object on a card', () => {
  const normalized = schema.normalizeContentV2({
    sections: [eventsSection([{
      title: 'Card',
      image: { src: 'event-1.jpg', alt: '' },
      video: {
        provider: 'youtube',
        id: 'dQw4w9WgXcQ',
        url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
        embedUrl: 'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ',
        title: 'Card'
      }
    }])]
  });
  assert.equal(normalized.sections[0].data.items[0].video.id, 'dQw4w9WgXcQ');
});

test('schema: rejects mp4 and javascript: video URLs on cards (removed, never invented)', () => {
  const normalized = schema.normalizeContentV2({
    sections: [eventsSection([
      { title: 'MP4', image: { src: 'event-1.jpg', alt: '' }, video: 'https://example.com/video.mp4' },
      { title: 'JS', image: { src: 'event-2.jpg', alt: '' }, video: 'javascript:alert(1)' },
      { title: 'Plain', image: { src: 'event-3.jpg', alt: '' } }
    ])]
  });
  const items = normalized.sections[0].data.items;
  assert.equal('video' in items[0], false);
  assert.equal('video' in items[1], false);
  assert.equal('video' in items[2], false);
});

test('schema: flags an invalid card video in validation', () => {
  const result = schema.validateContentV2({
    schemaVersion: 2,
    site: { title: 'T', brand: {}, theme: { palette: {} }, promo: {}, footer: {}, cookies: {} },
    navigation: { items: [] },
    sections: [eventsSection([
      { title: 'Bad', image: { src: 'event-1.jpg', alt: '' }, video: 'https://example.com/video.mp4' }
    ])],
    media: []
  });
  assert.equal(result.valid, false);
  assert.ok(result.errors.some(e => e.includes('data.items[0].video')));
});

// ---------------------------------------------------------------------------
// Renderer: a card with a video shows only the video (no photo under it);
// a card without a video keeps its photo
// ---------------------------------------------------------------------------

test('renderer: a card with a video shows only the video, no photo below it', () => {
  const doc = createMockDocument();
  const section = eventsSection([{
    title: 'Grand commemoration!',
    subtitle: 'Playa del Carmen 2023',
    image: { src: 'event-1.jpg', alt: 'Posters' },
    video: {
      provider: 'youtube',
      id: 'dQw4w9WgXcQ',
      url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
      embedUrl: 'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ',
      title: 'Grand commemoration!'
    }
  }]);

  const node = renderer.renderSection(doc, section, { assetBase: '' });
  const row = node.querySelector('.ev');
  assert.ok(row);
  const iframe = row.querySelector('iframe');
  assert.ok(iframe);
  assert.equal(iframe.getAttribute('data-src'), 'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ');
  // Video frame first, then the text; the photo is NOT rendered under a video.
  assert.equal(row.childNodes[0].tagName, 'DIV');
  assert.equal(row.childNodes[0].className, 'video');
  assert.equal(row.querySelector('img'), null);
  assert.ok(row.querySelector('.txt'));
});

test('renderer: renders no iframe for a card without a video', () => {
  const doc = createMockDocument();
  const section = eventsSection([{
    title: 'Grand commemoration!',
    subtitle: 'Playa del Carmen 2023',
    image: { src: 'event-1.jpg', alt: 'Posters' }
  }]);

  const node = renderer.renderSection(doc, section, { assetBase: '' });
  assert.equal(node.querySelectorAll('iframe').length, 0);
});

test('renderer: no-video card output is unchanged (pinned snapshot)', () => {
  const doc = createMockDocument();
  const section = eventsSection([{
    title: 'Grand commemoration!',
    subtitle: 'Playa del Carmen 2023',
    image: { src: 'event-1.jpg', alt: 'Posters' }
  }]);

  const node = renderer.renderSection(doc, section, { assetBase: '' });
  assert.equal(
    serialize(node),
    '<section class="site-section surface-alt" id="events">' +
      '<div class="wrap">' +
        '<h2>Events</h2>' +
        '<div class="ev">' +
          '<img src="event-1.jpg" alt="Posters" loading="lazy"></img>' +
          '<div class="txt"><h3>Grand commemoration!</h3><p>Playa del Carmen 2023</p></div>' +
        '</div>' +
      '</div>' +
    '</section>'
  );
});

test('public-app: the card video loader turns data-src iframes on (no black boxes)', () => {
  // The renderer leaves card iframes with data-src only; the public runtime
  // must swap it to src when the card scrolls into view, or the frames stay
  // black forever (found live on desktop 2026-12-31: 5 iframes, no player).
  const app = fs.readFileSync(path.join(__dirname, '..', 'src', 'public-app.js'), 'utf8');
  assert.ok(app.includes(".video:not(.video-main) iframe[data-src]"), 'card frame selector present');
  assert.ok(app.includes("frame.setAttribute('src', frame.dataset.src)"), 'data-src to src swap present');
  assert.ok(app.includes('IntersectionObserver'), 'lazy load on scroll present');
});

test('video cards: .video has a definite width so the frame never collapses to a dot', () => {
  // Found live 2026-12-31: the Identity frames drew as a 3x2 px dot while the
  // event frames looked like black boxes. Cause: inside a grid row (.ev) the
  // auto margins shrink .video to its content, and the absolutely-positioned
  // iframe contributes nothing, so the box collapsed to ~0. A definite width
  // makes it fill its column; aspect-ratio then gives it height.
  const css = fs.readFileSync(path.join(__dirname, '..', 'shared', 'public.css'), 'utf8');
  const rule = css.match(/\.video\s*\{[^}]*\}/);
  assert.ok(rule, 'expected a .video rule in public.css');
  assert.match(rule[0], /width:\s*100%/);
});
