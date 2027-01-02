'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');

const schema = require('../shared/schema.js');

// ---------------------------------------------------------------------------
// Schema: canvas layout / geometry normalization
// ---------------------------------------------------------------------------

test('canvas: normalizeLayoutEntry clamps, drops invalid fonts, normalizes mobile override', () => {
  assert.deepEqual(schema.normalizeLayoutEntry({ dx: 40, dy: -12 }), { dx: 40, dy: -12 });
  assert.deepEqual(schema.normalizeLayoutEntry({ dx: 99999 }), { dx: 2000 });
  assert.deepEqual(schema.normalizeLayoutEntry({ dx: 0, dy: 0 }), null);
  assert.deepEqual(schema.normalizeLayoutEntry({ w: 3 }), null);
  assert.deepEqual(schema.normalizeLayoutEntry({ w: 320, h: 90, zIndex: 5 }), { w: 320, h: 90, zIndex: 5 });
  assert.deepEqual(schema.normalizeLayoutEntry({ zIndex: 0 }), null);
  assert.deepEqual(schema.normalizeLayoutEntry({ fontFamily: 'serif' }), { fontFamily: 'serif' });
  assert.deepEqual(schema.normalizeLayoutEntry({ fontFamily: 'Comic Sans' }), null);
  assert.deepEqual(
    schema.normalizeLayoutEntry({ dx: 40, mobile: { dx: 10, fontFamily: 'type' } }),
    { dx: 40, mobile: { dx: 10, fontFamily: 'type' } }
  );
  assert.deepEqual(schema.normalizeLayoutEntry({ mobile: { dx: 0 } }), { mobile: { dx: 0 } });
  assert.deepEqual(schema.normalizeLayoutEntry(null), null);
  assert.deepEqual(schema.normalizeLayoutEntry('nope'), null);
});

test('canvas: normalizeLayoutMap keeps only valid element keys and entries', () => {
  assert.deepEqual(
    schema.normalizeLayoutMap({
      title: { dx: 20 },
      'button-hero-btn-1': { fontFamily: 'logo' },
      'bad key!': { dx: 5 },
      empty: { dx: 0 }
    }),
    { title: { dx: 20 }, 'button-hero-btn-1': { fontFamily: 'logo' } }
  );
  assert.equal(schema.normalizeLayoutMap({}), null);
  assert.equal(schema.normalizeLayoutMap(null), null);
});

test('canvas: normalizeGeometry accepts w/h/z and v1 aliases width/height/zIndex', () => {
  assert.deepEqual(schema.normalizeGeometry({ x: 40, y: 40, w: 360, h: 90, z: 6 }), { x: 40, y: 40, w: 360, h: 90, z: 6 });
  assert.deepEqual(
    schema.normalizeGeometry({ x: 32, y: 70, width: 280, height: 180, zIndex: 13 }),
    { x: 32, y: 70, w: 280, h: 180, z: 13 }
  );
  assert.deepEqual(schema.normalizeGeometry({ x: 10 }), { x: 10, y: 0, w: 280, h: 64, z: 0 });
  assert.equal(schema.normalizeGeometry(null), null);
  assert.equal(schema.normalizeGeometry({}), null);
  assert.equal(schema.normalizeGeometry('x'), null);
});

test('canvas: normalizeContentV2 keeps a normalized data.layout and prunes empty entries', () => {
  const content = schema.normalizeContentV2({
    schemaVersion: 2,
    sections: [{
      id: 'hero',
      kind: 'hero',
      visible: true,
      title: 'T',
      data: {
        title: 'T',
        layout: {
          title: { dx: 40, fontFamily: 'serif', mobile: { dx: 8 } },
          'line-1': { dx: 0, dy: 0 },
          'bad key!': { dx: 1 }
        }
      }
    }]
  });
  assert.deepEqual(content.sections[0].data.layout, {
    title: { dx: 40, fontFamily: 'serif', mobile: { dx: 8 } }
  });

  const bad = schema.normalizeContentV2({
    schemaVersion: 2,
    sections: [{
      id: 'hero',
      kind: 'hero',
      data: { title: 'T', layout: { title: { fontFamily: 'Nope', dx: 'abc' } } }
    }]
  });
  assert.equal(bad.sections[0].data.layout, undefined);
  const validation = schema.validateContentV2(bad);
  assert.equal(validation.valid, true);

  const invalid = schema.normalizeContentV2({
    schemaVersion: 2,
    sections: [{
      id: 'hero',
      kind: 'hero',
      data: { title: 'T', layout: { title: { fontFamily: 'serif' } } }
    }]
  });
  invalid.sections[0].data.layout.title.fontFamily = 'Nope';
  assert.equal(schema.validateContentV2(invalid).valid, false);
});

// ---------------------------------------------------------------------------
// Renderer: canvas layout per device + extras geometry overlay
// (shares the mock-document helper used by the renderer tests)
// ---------------------------------------------------------------------------

const renderer = require('../shared/renderer.js');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');

function createMockDocument() {
  class MockStyle {
    constructor() { this._props = {}; }
    setProperty(k, v) { this._props[k] = String(v); }
    getPropertyValue(k) { return this._props[k] || ''; }
  }
  const doc = {};
  class MockNode {
    constructor(tagName) {
      this.tagName = String(tagName || '').toUpperCase();
      this.attrs = {};
      this.childNodes = [];
      this.style = new MockStyle();
      this.ownerDocument = doc;
      this._text = '';
      this.className = '';
      this._listeners = {};
      // The panel only reads contains() on the body during renderTab.
      this.classList = { contains: () => false, add: () => {}, remove: () => {}, toggle: () => false };
    }
    addEventListener(type, fn) {
      (this._listeners[type] = this._listeners[type] || []).push(fn);
    }
    fire(type, event) {
      (this._listeners[type] || []).forEach(fn => fn(event || {}));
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
    set textContent(val) { this._text = String(val == null ? '' : val); this.childNodes = []; }
    get textContent() {
      if (!this.childNodes.length) return this._text;
      return this._text + this.childNodes.map(c => c.textContent).join('');
    }
    querySelector(selector) { return findAll(this, selector)[0] || null; }
    querySelectorAll(selector) { return findAll(this, selector); }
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
    body: new MockNode('body'),
    createElement(tag) { return new MockNode(tag); },
    createTextNode(text) {
      const node = new MockNode('#text');
      node._text = String(text == null ? '' : text);
      return node;
    },
    getElementById() { return null; },
    createDocumentFragment() {
      const frag = new MockNode('#fragment');
      frag.nodeType = 11;
      return frag;
    }
  });
  return doc;
}

function renderContent(content, options) {
  const doc = createMockDocument();
  const mount = doc.createElement('div');
  renderer.renderSite(content, mount, Object.assign({ document: doc, assetBase: '', eagerMedia: true, showCookies: false }, options));
  return { doc, mount };
}

test('canvas: renderer applies layout per device (desktop vs mobile override)', () => {
  const content = schema.normalizeContentV2({
    schemaVersion: 2,
    site: { title: 'T' },
    sections: [{
      id: 'hero',
      kind: 'hero',
      title: 'HERO',
      data: {
        title: 'HERO',
        lines: ['Línea uno'],
        buttons: [{ id: 'hero-btn-1', label: 'Ir', href: '#welcome', style: 'gold', size: 'medium', shadow: 'soft', shape: 'pill' }],
        layout: {
          title: { dx: 40, dy: 10, fontFamily: 'serif', mobile: { dx: 8, dy: 0 } },
          'line-1': { dx: 12 },
          'button-hero-btn-1': { dy: 20 }
        }
      }
    }]
  });

  const desktop = renderContent(content, { device: 'desktop', canvasMode: true });
  const h1 = desktop.mount.querySelector('#hero').querySelector('h1');
  assert.equal(h1.style.transform, 'translate(40px, 10px)');
  assert.equal(h1.style.fontFamily, 'Georgia, "Times New Roman", serif');
  assert.equal(h1.getAttribute('data-canvas-id'), 'hero:title');
  const btn = desktop.mount.querySelector('#hero').querySelector('.canvas-button');
  assert.equal(btn.style.transform, 'translate(0px, 20px)');
  assert.equal(btn.getAttribute('data-canvas-id'), 'hero:button-hero-btn-1');

  const mobile = renderContent(content, { device: 'mobile', canvasMode: true });
  const h1m = mobile.mount.querySelector('#hero').querySelector('h1');
  assert.equal(h1m.style.transform, 'translate(8px, 0px)');
  assert.equal(h1m.style.fontFamily, 'Georgia, "Times New Roman", serif');

  // No canvasMode: layout still applies (it is site content), no data ids.
  const plain = renderContent(content, { device: 'desktop' });
  const h1p = plain.mount.querySelector('#hero').querySelector('h1');
  assert.equal(h1p.style.transform, 'translate(40px, 10px)');
  assert.equal(h1p.getAttribute('data-canvas-id'), null);
});

test('canvas: renderer applies no layout when no entry exists (zero regression)', () => {
  const content = JSON.parse(fs.readFileSync(path.join(ROOT, 'content.json'), 'utf8'));
  // The real content now carries Ramses's merged Title move; strip it here so
  // this test still covers the no-entry case on its own.
  const hero = content.sections.find(s => s.kind === 'hero');
  if (hero && hero.data) delete hero.data.layout;
  const { mount } = renderContent(content, { canvasMode: true });
  const h1 = mount.querySelector('#hero').querySelector('h1');
  assert.equal(h1.style.transform, undefined);
  assert.equal(h1.getAttribute('data-canvas-id'), 'hero:title');
  assert.equal(h1.style.fontFamily, undefined);
});

test('canvas: renderer positions extras with geometry as a section overlay', () => {
  const content = schema.normalizeContentV2({
    schemaVersion: 2,
    site: { title: 'T' },
    sections: [{
      id: 'welcome',
      kind: 'welcome',
      title: 'Bienvenido',
      data: { title: 'Bienvenido', columns: [] },
      extras: [
        { id: 'extra-1', type: 'text', name: 'Nota', content: 'Hola lienzo', visible: true, style: {}, geometry: { x: 40, y: 60, w: 200, h: 50, z: 3 } },
        { id: 'extra-2', type: 'button', name: 'Botón', content: 'Ir', link: '#contact', visible: true, style: {}, geometry: { x: 300, y: 60, w: 160, h: 48, z: 2 } }
      ]
    }]
  });
  const { mount } = renderContent(content, { canvasMode: true });
  const overlay = mount.querySelector('.section-extras-overlay');
  assert.ok(overlay);
  assert.equal(overlay.style.position, 'absolute');
  assert.equal(overlay.style.inset, '0');
  const texts = overlay.querySelectorAll('.extra-text');
  assert.equal(texts.length, 1);
  assert.equal(texts[0].style.left, '40px');
  assert.equal(texts[0].style.top, '60px');
  assert.equal(texts[0].style.width, '200px');
  assert.equal(texts[0].style.zIndex, '3');
  assert.equal(texts[0].getAttribute('data-canvas-id'), 'welcome:extra-extra-1');
  const sec = mount.querySelector('#welcome');
  assert.equal(sec.style.position, 'relative');
});

test('canvas: extras without geometry stay in flow (no overlay)', () => {
  const content = schema.normalizeContentV2({
    schemaVersion: 2,
    site: { title: 'T' },
    sections: [{
      id: 'welcome',
      kind: 'welcome',
      title: 'Bienvenido',
      data: { title: 'Bienvenido', columns: [] },
      extras: [{ id: 'extra-1', type: 'text', name: 'Nota', content: 'Solo texto', visible: true, style: {}, geometry: null }]
    }]
  });
  const { mount } = renderContent(content, {});
  assert.equal(mount.querySelector('.section-extras-overlay'), null);
  assert.ok(mount.querySelector('.section-extras'));
  assert.equal(mount.querySelector('.extra-text').textContent, 'Solo texto');
});

test('canvas: canvasElementKeys lists the addressable elements per section kind', () => {
  const heroKeys = renderer.canvasElementKeys({
    kind: 'hero',
    data: { lines: ['a', 'b'], buttons: [{ id: 'hero-btn-1', label: 'Ir' }, { label: 'Sin id' }] }
  });
  assert.deepEqual(heroKeys.map(k => k.key), ['title', 'line-1', 'line-2', 'button-hero-btn-1', 'button-btn-2']);
  assert.deepEqual(renderer.canvasElementKeys({ kind: 'events', data: {} }).map(k => k.key), ['title']);
  assert.deepEqual(renderer.canvasElementKeys({ kind: 'custom', data: {} }).map(k => k.key), ['title', 'text', 'image']);
});

// ---------------------------------------------------------------------------
// Canvas core: hash, draft store, diff, apply-approved, activation gate
// ---------------------------------------------------------------------------

const canvas = require('../admin/canvas.js');

function fakeStorage() {
  const map = new Map();
  return {
    getItem: k => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: k => map.delete(k)
  };
}

function baseContent() {
  return schema.normalizeContentV2({
    schemaVersion: 2,
    site: { title: 'T' },
    sections: [
      {
        id: 'hero',
        kind: 'hero',
        title: 'HERO',
        data: {
          title: 'HERO',
          lines: ['Línea uno'],
          buttons: [{ id: 'hero-btn-1', label: 'Ir', href: '#welcome', style: 'gold', size: 'medium', shadow: 'soft', shape: 'pill' }],
          layout: { title: { dx: 40, fontFamily: 'serif' } }
        },
        extras: [{ id: 'extra-1', type: 'text', name: 'Nota', content: 'Hola', visible: true, style: {}, geometry: { x: 40, y: 60, w: 200, h: 50, z: 3 } }]
      },
      { id: 'welcome', kind: 'welcome', title: 'Bienvenido', data: { title: 'Bienvenido', columns: [] } }
    ]
  });
}

test('canvas: content hash is stable across key order and changes with content', () => {
  const a = baseContent();
  const b = JSON.parse(JSON.stringify(a));
  b.sections.reverse();
  assert.notEqual(canvas.computeContentHash(a), canvas.computeContentHash(b));
  const c = JSON.parse(JSON.stringify(a));
  c.site.title = 'T';
  assert.equal(canvas.computeContentHash(a), canvas.computeContentHash(c));
  const d = JSON.parse(JSON.stringify(a));
  d.sections[0].data.title = 'OTRO';
  assert.notEqual(canvas.computeContentHash(a), canvas.computeContentHash(d));
});

test('canvas: draft store round-trips, recovers from corrupt JSON, flags a stale base', () => {
  const store = fakeStorage();
  const base = baseContent();
  const first = canvas.loadDraft(store, base);
  assert.equal(first.status, 'none');
  assert.equal(first.draft.baseHash, canvas.computeContentHash(base));

  canvas.saveDraft(store, first.draft);
  const loaded = canvas.loadDraft(store, base);
  assert.equal(loaded.status, 'ok');
  assert.deepEqual(loaded.draft.content, first.draft.content);

  store.setItem(canvas.CANVAS_DRAFT_KEY, '{no json');
  const corrupt = canvas.loadDraft(store, base);
  assert.equal(corrupt.status, 'corrupt');
  assert.deepEqual(corrupt.draft.content.sections[0].data.title, 'HERO');

  canvas.saveDraft(store, canvas.createDraft(base));
  const changed = baseContent();
  changed.sections[0].data.title = 'CAMBIÓ EN UN FORMULARIO';
  const stale = canvas.loadDraft(store, changed);
  assert.equal(stale.status, 'stale');
  assert.equal(stale.draft.content.sections[0].data.title, 'HERO');
});

test('canvas: diff detects layout, font, extra and geometry changes (desktop + mobile)', () => {
  const base = baseContent();
  const draft = baseContent();
  draft.sections[0].data.layout.title.dx = 80;
  draft.sections[0].data.layout.title.mobile = { dx: 8 };
  draft.sections[0].data.layout['button-hero-btn-1'] = { fontFamily: 'type' };
  draft.sections[0].extras[0].geometry.x = 120;
  draft.sections[0].extras.push({ id: 'extra-2', type: 'button', name: 'Nuevo', content: 'Ir', link: '#contact', visible: true, style: {}, geometry: { x: 300, y: 60, w: 160, h: 48, z: 2 } });
  draft.sections[1].data.layout = { title: { dy: 16 } };

  const changes = canvas.getPendingChanges(base, draft);
  const ids = changes.map(c => c.id);
  assert.ok(ids.includes('hero:title:position:desktop'));
  assert.ok(ids.includes('hero:title:position:mobile'));
  assert.ok(ids.includes('hero:button-hero-btn-1:fontFamily:desktop'));
  assert.ok(ids.includes('hero:extra-extra-1:position'));
  assert.ok(ids.includes('hero:extra-extra-2:added'));
  assert.ok(ids.includes('welcome:title:position:desktop'));
  assert.equal(changes.length, 6);
  assert.equal(canvas.diffLabel(changes.find(c => c.id === 'hero:title:position:desktop')), 'Hero · Título · Posición: (40, 0) → (80, 0)');
  assert.equal(canvas.diffLabel(changes.find(c => c.id === 'hero:extra-extra-2:added')), 'Hero · Nuevo «Ir» · añadido');

  assert.deepEqual(canvas.getPendingChanges(base, baseContent()), []);
});

test('canvas: diff ignores sections added via forms and layout for missing elements', () => {
  const base = baseContent();
  const draft = baseContent();
  draft.sections.push({ id: 'custom-section-9', kind: 'custom', title: 'Nueva', data: { title: 'Nueva' } });
  draft.sections[0].data.layout['button-no-existe'] = { dx: 5 };
  assert.deepEqual(canvas.getPendingChanges(base, draft), []);
});

test('canvas: applyApproved copies only checked changes; unapproved stay pending', () => {
  const base = baseContent();
  const draft = baseContent();
  draft.sections[0].data.layout.title.dx = 80;
  draft.sections[0].data.layout['button-hero-btn-1'] = { fontFamily: 'type' };
  draft.sections[0].extras[0].geometry.x = 120;

  const all = canvas.getPendingChanges(base, draft);
  assert.equal(all.length, 3);
  const approved = all.filter(c => c.id !== 'hero:extra-extra-1:position');
  const pending = all.filter(c => c.id === 'hero:extra-extra-1:position');

  const applied = canvas.applyChanges(base, approved);
  assert.equal(applied.sections[0].data.layout.title.dx, 80);
  assert.equal(applied.sections[0].data.layout['button-hero-btn-1'].fontFamily, 'type');
  assert.equal(applied.sections[0].extras[0].geometry.x, 40);

  // Re-base the draft on the new site content with the pending change on top.
  const rebased = canvas.applyChanges(applied, pending);
  assert.equal(rebased.sections[0].extras[0].geometry.x, 120);
  assert.equal(rebased.sections[0].data.layout.title.dx, 80);
  assert.deepEqual(canvas.getPendingChanges(applied, rebased).map(c => c.id), ['hero:extra-extra-1:position']);
});

test('canvas: applyChanges handles extra added/removed and mobile overrides', () => {
  const base = baseContent();
  const draft = baseContent();
  draft.sections[0].extras = [];
  draft.sections[0].data.layout.title.mobile = { dx: 8, dy: 4 };
  const changes = canvas.getPendingChanges(base, draft);
  assert.ok(changes.some(c => c.id === 'hero:extra-extra-1:removed'));
  assert.ok(changes.some(c => c.id === 'hero:title:position:mobile'));
  const applied = canvas.applyChanges(base, changes);
  assert.deepEqual(applied.sections[0].extras || [], []);
  assert.equal(applied.sections[0].data.layout.title.mobile.dx, 8);
  assert.equal(applied.sections[0].data.layout.title.dx, 40);
});

test('canvas: activation gate starts off and only the button turns it on', () => {
  const gate = canvas.createCanvasGate();
  assert.equal(gate.canOpen(), false);
  gate.activate();
  assert.equal(gate.canOpen(), true);
});

test('canvas: listCanvasElements merges built-ins and extras with stable ids', () => {
  const sec = baseContent().sections[0];
  const items = canvas.listCanvasElements(sec);
  assert.deepEqual(items.map(i => i.canvasId), [
    'hero:title', 'hero:line-1', 'hero:button-hero-btn-1', 'hero:extra-extra-1'
  ]);
  assert.equal(items[3].kind, 'extra');
});

// ---------------------------------------------------------------------------
// Step 2 fixes: remove a device override, stagger extras, re-base the draft
// ---------------------------------------------------------------------------

test('canvas: removeLayoutDevice drops one device and prunes empty entries', () => {
  assert.deepEqual(
    canvas.removeLayoutDevice({ dx: 40, fontFamily: 'serif', mobile: { dx: 8 } }, 'mobile'),
    { dx: 40, fontFamily: 'serif' }
  );
  assert.deepEqual(
    canvas.removeLayoutDevice({ dx: 40, mobile: { dx: 8 } }, 'desktop'),
    { mobile: { dx: 8 } }
  );
  assert.equal(canvas.removeLayoutDevice({ dx: 40 }, 'desktop'), null);
  assert.equal(canvas.removeLayoutDevice({ mobile: { dx: 0 } }, 'mobile'), null);
  assert.equal(canvas.removeLayoutDevice({ dx: 0, dy: 0 }, 'desktop'), null);
  assert.equal(canvas.removeLayoutDevice(null, 'mobile'), null);
});

test('canvas: removing a mobile override leaves no pending change for it', () => {
  const base = baseContent();
  const draft = baseContent();
  draft.sections[0].data.layout.title.mobile = { dx: 8 };
  assert.ok(canvas.getPendingChanges(base, draft).some(c => c.id === 'hero:title:position:mobile'));
  draft.sections[0].data.layout.title = canvas.removeLayoutDevice(draft.sections[0].data.layout.title, 'mobile');
  assert.deepEqual(canvas.getPendingChanges(base, draft), []);
});

test('canvas: new extras stagger their start and never reuse a layer number', () => {
  assert.deepEqual(canvas.staggerExtraPosition(0), { x: 40, y: 40 });
  assert.deepEqual(canvas.staggerExtraPosition(1), { x: 96, y: 40 });
  assert.deepEqual(canvas.staggerExtraPosition(3), { x: 208, y: 40 });
  assert.deepEqual(canvas.staggerExtraPosition(4), { x: 40, y: 96 });
  assert.deepEqual(canvas.staggerExtraPosition(7), { x: 208, y: 96 });
  assert.equal(canvas.nextExtraZ([]), 10);
  assert.equal(canvas.nextExtraZ([{ geometry: { x: 40, y: 40, w: 280, h: 64, z: 6 } }]), 10);
  assert.equal(canvas.nextExtraZ([
    { geometry: { x: 40, y: 40, w: 280, h: 64, z: 16 } },
    { geometry: null },
    { geometry: { x: 40, y: 40, w: 280, h: 64, z: 3 } }
  ]), 17);
});

test('canvas: rebaseDraft keeps canvas changes that do not clash with form edits', () => {
  const baseOld = baseContent();
  // The form moved the hero title sideways after the draft was copied.
  const baseNew = baseContent();
  baseNew.sections[0].data.layout.title.dx = 60;
  // The canvas moved the same title vertically and moved an extra.
  const draft = baseContent();
  draft.sections[0].data.layout.title.dy = 10;
  draft.sections[0].extras[0].geometry.x = 120;

  const res = canvas.rebaseDraft(baseOld, baseNew, draft);
  // Same field (hero title position) on both sides: the form wins, the
  // canvas position change is dropped as a whole.
  assert.deepEqual(res.dropped.map(c => c.id), ['hero:title:position:desktop']);
  assert.deepEqual(res.kept.map(c => c.id), ['hero:extra-extra-1:position']);
  assert.equal(res.content.sections[0].data.layout.title.dx, 60);
  assert.equal(res.content.sections[0].data.layout.title.dy, undefined);
  assert.equal(res.content.sections[0].extras[0].geometry.x, 120);
  // After the re-base the kept change is still pending against the new base
  // (that is the point: it stays in the draft), and the dropped one matches
  // the form's value.
  assert.deepEqual(canvas.getPendingChanges(baseNew, res.content).map(c => c.id), ['hero:extra-extra-1:position']);

  // No clash at all: everything is kept.
  const baseNew2 = baseContent();
  baseNew2.sections[1].data.layout = { title: { dy: 16 } };
  const res2 = canvas.rebaseDraft(baseOld, baseNew2, draft);
  assert.equal(res2.dropped.length, 0);
  assert.equal(res2.kept.length, 2);
  assert.equal(res2.content.sections[0].extras[0].geometry.x, 120);
  assert.equal(res2.content.sections[1].data.layout.title.dy, 16);
});

test('canvas: loadDraft clears a corrupt value and flags a draft without a base marker', () => {
  const store = fakeStorage();
  const base = baseContent();
  store.setItem(canvas.CANVAS_DRAFT_KEY, '{no json');
  const corrupt = canvas.loadDraft(store, base);
  assert.equal(corrupt.status, 'corrupt');
  assert.equal(store.getItem(canvas.CANVAS_DRAFT_KEY), null);

  const legacy = canvas.createDraft(base);
  delete legacy.baseHash;
  delete legacy.baseContent;
  canvas.saveDraft(store, legacy);
  const noMarker = canvas.loadDraft(store, base);
  assert.equal(noMarker.status, 'stale');
  assert.deepEqual(noMarker.draft.content.sections[0].data.title, 'HERO');
});

test('canvas: saveDraft reports a refused write instead of failing silently', () => {
  const throwing = {
    getItem: () => null,
    setItem: () => { throw new Error('full'); },
    removeItem: () => {}
  };
  assert.equal(canvas.saveDraft(throwing, canvas.createDraft(baseContent())), false);
  const store = fakeStorage();
  assert.equal(canvas.saveDraft(store, canvas.createDraft(baseContent())), true);
});

test('canvas: alignRect targets the right edge inside a section', () => {
  const el = { left: 100, top: 50, width: 200, height: 40 };
  const sec = { left: 0, top: 0, width: 800, height: 600 };
  assert.deepEqual(canvas.alignRect(el, sec, 'left', null), { left: 0, top: 50 });
  assert.deepEqual(canvas.alignRect(el, sec, 'center', null), { left: 300, top: 50 });
  assert.deepEqual(canvas.alignRect(el, sec, 'right', null), { left: 600, top: 50 });
  assert.deepEqual(canvas.alignRect(el, sec, null, 'top'), { left: 100, top: 0 });
  assert.deepEqual(canvas.alignRect(el, sec, null, 'middle'), { left: 100, top: 280 });
  assert.deepEqual(canvas.alignRect(el, sec, null, 'bottom'), { left: 100, top: 560 });
  assert.deepEqual(canvas.alignRect(el, sec, 'center', 'middle'), { left: 300, top: 280 });
  assert.deepEqual(canvas.alignRect(el, sec, null, null), { left: 100, top: 50 });
});

test('canvas: renderer draws one hero dot per visible slide (preview shows them too)', () => {
  const content = schema.normalizeContentV2({
    schemaVersion: 2,
    site: { title: 'T' },
    sections: [{
      id: 'hero',
      kind: 'hero',
      title: 'HERO',
      data: {
        title: 'HERO',
        slides: [
          { src: 'hero-1.jpg', alt: 'Uno' },
          { src: '', alt: 'Vacía' },
          { src: 'hero-2.jpg', alt: 'Dos' }
        ]
      }
    }]
  });
  const { mount } = renderContent(content, {});
  const dots = mount.querySelector('#dots');
  assert.ok(dots);
  const buttons = dots.querySelectorAll('button');
  assert.equal(buttons.length, 2);
  assert.equal(buttons[0].getAttribute('aria-label'), 'Slide 1');
  assert.equal(buttons[1].getAttribute('aria-label'), 'Slide 2');
  assert.ok(buttons[0].className.split(/\s+/).includes('on'));
  assert.ok(!buttons[1].className.split(/\s+/).includes('on'));

  const hidden = schema.normalizeContentV2({
    schemaVersion: 2,
    site: { title: 'T' },
    sections: [{
      id: 'hero',
      kind: 'hero',
      title: 'HERO',
      data: { title: 'HERO', showDots: false, slides: [{ src: 'hero-1.jpg', alt: 'Uno' }] }
    }]
  });
  assert.equal(renderContent(hidden, {}).mount.querySelector('#dots'), null);
});

// ---------------------------------------------------------------------------
// Header badge + discard confirmation (two small findings, live check)
// ---------------------------------------------------------------------------

test('canvas: getPendingCount is the number the header badge reads', () => {
  const prevDoc = global.document;
  global.document = {};
  try {
    const base = baseContent();
    const ctrl = canvas.createController({
      getContent: () => base,
      getDevice: () => 'desktop',
      getFrame: () => ({}),
      siteBaseUrl: () => '',
      prepareContent: c => c,
      showToast: () => {},
      openMediaPicker: () => {},
      onDeviceChange: () => {},
      onApplyApproved: changes => base
    });
    assert.equal(ctrl.getPendingCount(), 0);
    const draft = ctrl.getDraft();
    draft.content.sections[0].data.layout.title.dx = 80;
    assert.equal(ctrl.getPendingCount(), 1);
    // Discarding the draft brings it back to zero.
    const clean = canvas.discardDraft(null, base);
    assert.equal(canvas.getPendingChanges(base, clean.content).length, 0);
  } finally {
    if (prevDoc === undefined) delete global.document;
    else global.document = prevDoc;
  }
});

test('canvas: discard stays armed for 30 seconds, not a few', () => {
  assert.equal(canvas.DISCARD_ARM_MS, 30000);
  const armMs = canvas.DISCARD_ARM_MS;
  assert.equal(canvas.isDiscardArmFresh(1000, 1000, armMs), true);
  assert.equal(canvas.isDiscardArmFresh(1000, 1000 + 29999, armMs), true);
  assert.equal(canvas.isDiscardArmFresh(1000, 1000 + 30000, armMs), false);
  assert.equal(canvas.isDiscardArmFresh(1000, 1000 + 60000, armMs), false);
  assert.equal(canvas.isDiscardArmFresh(0, 1000, armMs), false);
  // A clock running backwards does not disarm it either: it only expires
  // once the window has actually passed.
  assert.equal(canvas.isDiscardArmFresh(1000, 500, armMs), true);
});

test('canvas: the header badge and the draft notification are wired in the panel code', () => {
  const script = fs.readFileSync(path.join(ROOT, 'admin/script.js'), 'utf8');
  assert.ok(script.includes('canvasController.getPendingCount()'),
    'updateStatusBadges must read the canvas pending count');
  assert.ok(script.includes('onDraftChange: () => updateStatusBadges()'),
    'the canvas controller must notify the header when its draft changes');
  const canvasSrc = fs.readFileSync(path.join(ROOT, 'admin/canvas.js'), 'utf8');
  assert.ok(canvasSrc.includes('notifyDraftChange()'),
    'the canvas controller must call the draft-change notification');
  assert.ok(!canvasSrc.includes('}, 4000);'),
    'the discard confirmation must no longer expire after 4 seconds');
});

// ---------------------------------------------------------------------------
// Section reorder: a moved section carries its canvas layers with it
// ---------------------------------------------------------------------------

test('canvas: a reordered section keeps its canvas layout when changes apply', () => {
  const base = baseContent();
  const draft = JSON.parse(JSON.stringify(base));
  draft.sections.reverse(); // [welcome, hero]
  draft.sections[1].data.layout.title.dx = 80;

  const changes = canvas.getPendingChanges(base, draft);
  assert.equal(changes.length, 1, 'moving a section is not itself a canvas change');
  assert.equal(changes[0].kind, 'layout');

  const reordered = { ...base, sections: schema.moveSection(base.sections, 'hero', 1) };
  assert.deepEqual(reordered.sections.map(s => s.id), ['welcome', 'hero']);
  const applied = canvas.applyChanges(reordered, changes);
  assert.deepEqual(applied.sections.map(s => s.id), ['welcome', 'hero']);
  const hero = applied.sections.find(s => s.id === 'hero');
  assert.equal(hero.data.layout.title.dx, 80);
});

test('canvas: reordering sections in the forms does not drop canvas work on rebase', () => {
  const baseOld = baseContent();
  const baseNew = { ...baseOld, sections: schema.moveSection(baseOld.sections, 'hero', 1) };
  const draftContent = JSON.parse(JSON.stringify(baseOld));
  draftContent.sections[0].data.layout.title.dx = 80;

  const res = canvas.rebaseDraft(baseOld, baseNew, draftContent);
  assert.equal(res.kept.length, 1);
  assert.equal(res.dropped.length, 0);
  assert.deepEqual(res.content.sections.map(s => s.id), ['welcome', 'hero']);
  const hero = res.content.sections.find(s => s.id === 'hero');
  assert.equal(hero.data.layout.title.dx, 80);
});

test('canvas: the section arrows are wired to moveSection and explained in the panel', () => {
  const script = fs.readFileSync(path.join(ROOT, 'admin/script.js'), 'utf8');
  assert.ok(script.includes('schema.moveSection(state.content.sections, sec.id, -1)'),
    'the up arrow must move the section with schema.moveSection');
  assert.ok(script.includes('schema.moveSection(state.content.sections, sec.id, 1)'),
    'the down arrow must move the section with schema.moveSection');
  assert.ok(script.includes('Toca ↑ o ↓ en cada sección para cambiar su lugar en la página.'),
    'the Secciones list must explain the arrows in plain words');
  const css = fs.readFileSync(path.join(ROOT, 'admin/admin.css'), 'utf8');
  assert.ok(css.includes('.section-move-btn'), 'the move buttons must have their own style');
  assert.ok(css.includes('.sections-hint'), 'the hint must have its own style');
});

test('canvas: the section move buttons stand out on desktop (gold, not dim grey)', () => {
  const css = fs.readFileSync(path.join(ROOT, 'admin/admin.css'), 'utf8');
  const m = css.match(/\.section-item-actions \.section-move-btn \{([^}]*)\}/);
  assert.ok(m, 'the move buttons must have their own style rule');
  const rule = m[1];
  assert.ok(rule.includes('var(--adm-gold)'),
    'the move buttons must use the gold accent so they are visible on the dark panel');
  assert.ok(/font-size:\s*1\.05rem/.test(rule),
    'the arrow glyph must be larger than the small-button text');
  assert.ok(css.includes('.section-item-actions .section-move-btn:hover'),
    'the move buttons must have a hover state');
});

// ---------------------------------------------------------------------------
// Button extras: icon + style in the Lienzo inspector (and in the diff)
// ---------------------------------------------------------------------------

function buttonExtraContent() {
  return schema.normalizeContentV2({
    schemaVersion: 2,
    site: { title: 'T' },
    sections: [{
      id: 'ritual',
      kind: 'custom',
      title: 'Ritual de la semana',
      data: { title: 'Ritual de la semana', text: 'Juega' },
      extras: [{
        id: 'extra-btn-1',
        type: 'button',
        name: 'Botón Facebook',
        content: 'Síguenos',
        link: 'https://www.facebook.com/unmaskthegame',
        icon: 'facebook',
        visible: true,
        style: { buttonStyle: 'gold', buttonSize: 'large', buttonShadow: 'soft', buttonShape: 'pill' },
        geometry: { x: 40, y: 208, w: 200, h: 56, z: 10 }
      }]
    }]
  });
}

test('canvas: diff detects icon + style changes on a button extra and applies them', () => {
  const base = buttonExtraContent();
  const draft = buttonExtraContent();
  const extra = draft.sections[0].extras[0];
  extra.icon = 'whatsapp';
  extra.style.buttonStyle = 'dark';
  extra.style.buttonShape = 'square';

  const changes = canvas.getPendingChanges(base, draft);
  const ids = changes.map(c => c.id);
  assert.ok(ids.includes('ritual:extra-extra-btn-1:icon'), 'the icon change must be a pending change');
  assert.ok(ids.includes('ritual:extra-extra-btn-1:style'), 'the style change must be a pending change');
  assert.equal(changes.length, 2, 'only the icon and the style changed');

  const iconChange = changes.find(c => c.id === 'ritual:extra-extra-btn-1:icon');
  assert.equal(canvas.diffLabel(iconChange), 'Sección: Ritual de la semana · Botón Facebook «Síguenos» · Icono: facebook → whatsapp');
  const styleChange = changes.find(c => c.id === 'ritual:extra-extra-btn-1:style');
  assert.equal(canvas.diffLabel(styleChange), 'Sección: Ritual de la semana · Botón Facebook «Síguenos» · Estilo: gold · large · pill · soft → dark · large · square · soft');

  const applied = canvas.applyChanges(base, changes);
  const appliedExtra = applied.sections[0].extras[0];
  assert.equal(appliedExtra.icon, 'whatsapp');
  assert.equal(appliedExtra.style.buttonStyle, 'dark');
  assert.equal(appliedExtra.style.buttonShape, 'square');
  assert.equal(appliedExtra.style.buttonSize, 'large');
  assert.deepEqual(canvas.getPendingChanges(applied, applied), []);
  assert.deepEqual(canvas.getPendingChanges(base, applied).map(c => c.id), ids);
});

test('canvas: the button inspector exposes icon + style controls that write the draft', () => {
  const prevDoc = global.document;
  const prevWindow = global.window;
  const doc = createMockDocument();
  global.document = doc;
  global.window = { localStorage: fakeStorage() };
  try {
    const content = buttonExtraContent();
    const frame = { contentDocument: null, contentWindow: null };
    const ctrl = canvas.createController({
      getContent: () => content,
      getDevice: () => 'desktop',
      getFrame: () => frame,
      siteBaseUrl: () => '',
      prepareContent: c => c,
      showToast: () => {},
      openMediaPicker: () => {},
      onDeviceChange: () => {},
      onApplyApproved: () => content
    });
    const root = doc.createElement('div');
    ctrl.renderTab(root);

    // Select the button extra from the layers list.
    const layerBtn = root.querySelectorAll('button').find(b => b.textContent.includes('Botón Facebook'));
    assert.ok(layerBtn, 'the layers list must show the button extra');
    layerBtn.fire('click');

    // The inspector now shows the icon dropdown and the four style dropdowns.
    const fieldSelect = labelText => {
      const label = root.querySelectorAll('label').find(l => l.textContent.startsWith(labelText));
      assert.ok(label, 'the inspector must show a "' + labelText + '" field');
      const sel = label.childNodes.find(n => n.tagName === 'SELECT');
      assert.ok(sel, 'the "' + labelText + '" field must be a dropdown');
      return sel;
    };
    const optionValues = sel => sel.childNodes.map(o => o.value);
    const selectedValue = sel => {
      const opt = sel.childNodes.find(o => o.selected);
      return opt ? opt.value : null;
    };
    assert.deepEqual(optionValues(fieldSelect('Icono')), ['', 'facebook', 'youtube', 'whatsapp', 'shovel', 'cart', 'play', 'mail', 'phone', 'star', 'heart']);
    assert.deepEqual(optionValues(fieldSelect('Estilo del botón')), ['gold', 'dark', 'light', 'ghost']);
    assert.deepEqual(optionValues(fieldSelect('Tamaño del botón')), ['small', 'medium', 'large']);
    assert.deepEqual(optionValues(fieldSelect('Forma del botón')), ['pill', 'soft', 'square', 'round']);
    assert.deepEqual(optionValues(fieldSelect('Sombra del botón')), ['none', 'soft', 'strong', 'striped', 'glow', 'lift']);

    // The current values are pre-selected.
    assert.equal(selectedValue(fieldSelect('Icono')), 'facebook');
    assert.equal(selectedValue(fieldSelect('Estilo del botón')), 'gold');
    assert.equal(selectedValue(fieldSelect('Tamaño del botón')), 'large');
    assert.equal(selectedValue(fieldSelect('Forma del botón')), 'pill');
    assert.equal(selectedValue(fieldSelect('Sombra del botón')), 'soft');

    // Changing each control writes the canvas draft (the same draft the
    // review modal applies from).
    const draftExtra = () => ctrl.getDraft().content.sections[0].extras[0];
    const change = (labelText, value) => {
      const sel = fieldSelect(labelText);
      sel.value = value;
      sel.fire('change');
    };
    change('Icono', 'whatsapp');
    assert.equal(draftExtra().icon, 'whatsapp');
    change('Estilo del botón', 'dark');
    assert.equal(draftExtra().style.buttonStyle, 'dark');
    change('Tamaño del botón', 'small');
    assert.equal(draftExtra().style.buttonSize, 'small');
    change('Forma del botón', 'square');
    assert.equal(draftExtra().style.buttonShape, 'square');
    change('Sombra del botón', 'striped');
    assert.equal(draftExtra().style.buttonShadow, 'striped');
    // The color-scale picker + transparency slider write the draft too.
    // The inputs sit inside a wrapper div in the label, so they are found
    // by query, not as direct children.
    const fieldInput = labelText => {
      const label = root.querySelectorAll('label').find(l => l.textContent.startsWith(labelText));
      assert.ok(label, 'the inspector must show a "' + labelText + '" field');
      const input = label.querySelector('input');
      assert.ok(input, 'the "' + labelText + '" field must be an input');
      return input;
    };
    const bgInput = fieldInput('Color de fondo');
    assert.equal(bgInput.type, 'color', 'background color is a native color picker');
    bgInput.value = '#ff0000';
    bgInput.fire('input');
    assert.equal(draftExtra().style.background, '#ff0000', 'picking a background color writes the draft');
    bgInput.fire('change');
    assert.equal(draftExtra().style.background, '#ff0000', 'the color survives the re-render');
    const textInput = fieldInput('Color del texto');
    assert.equal(textInput.type, 'color', 'text color is a native color picker');
    textInput.value = '#abcdef';
    textInput.fire('input');
    assert.equal(draftExtra().style.color, '#abcdef');
    const opacityInput = fieldInput('Transparencia del fondo');
    assert.equal(opacityInput.type, 'range', 'opacity is a slider');
    opacityInput.value = '50';
    opacityInput.fire('input');
    assert.equal(draftExtra().style.opacity, 50, 'sliding the opacity writes the draft');
    opacityInput.fire('change');
    assert.equal(draftExtra().style.opacity, 50, 'the opacity survives the re-render');
    // "Quitar color" clears the custom color so the style shows again.
    const bgLabel = root.querySelectorAll('label').find(l => l.textContent.startsWith('Color de fondo'));
    const clearBtn = bgLabel.querySelectorAll('button').find(b => b.textContent.includes('Quitar color'));
    assert.ok(clearBtn, 'the background color field offers to clear the color');
    clearBtn.fire('click');
    assert.equal(draftExtra().style.background, '', 'clearing the color falls back to the style');
    // The earlier choices survive the later re-renders of the inspector.
    assert.equal(draftExtra().icon, 'whatsapp');
    assert.equal(draftExtra().style.buttonStyle, 'dark');
    // And the diff sees them, so they can be reviewed and published.
    const ids = canvas.getPendingChanges(content, ctrl.getDraft().content).map(c => c.id);
    assert.ok(ids.includes('ritual:extra-extra-btn-1:icon'));
    assert.ok(ids.includes('ritual:extra-extra-btn-1:style'));
  } finally {
    if (prevDoc === undefined) delete global.document;
    else global.document = prevDoc;
    if (prevWindow === undefined) delete global.window;
    else global.window = prevWindow;
  }
});
