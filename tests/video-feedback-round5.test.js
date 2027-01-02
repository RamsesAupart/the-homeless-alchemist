'use strict';

// Video-feedback fix round 5 (Ramses, 2027-01-01 22:10-22:37 CST —
// panel-only audit of Preview 1lax61ai4, after round 4's fixes FAILED
// live on both widths even though the round-4 tests passed 196/196):
//
// (1) "Restablecer tamaño" did nothing live. Root cause: photoMetrics
// read the site's `img { max-width: 100% }` as a 100 px cap
// (parseFloat('100%') === 100), so imageResizeBox capped every resize
// AND every reset at 96 px wide — the photo "restored" to 96x88.
// Round 4's fake computed style said maxWidth 'none', so its tests
// never saw the real value.
// (2) The clamp still failed live. Root causes: (a) moveDrag's extras
// branch computed the clamped box and then converted the SNAPPED box
// back — the clamp was thrown away; (b) the banner has no section
// ancestor (its mask div is a sibling of the .hero div), so
// closest('section, .hero') is null and the clamp silently did nothing.
// (3) Resize deformed/overshot: same max-width bug (a ~135 px drag
// collapsed 1101x544 to 96x88), and a new image started life in a
// 280x180 box that is not the photo's shape, so the first resize
// jumped aspect.
// (4) A tiny/displaced image showed a single golden dot: all four
// handles were clamped onto the same viewport edge.
// (5) The text Inspector had no color and no font size.
// (6) No undo anywhere ("Deshacer").
// (7) The Medios tab could only upload/copy a route, never insert.
// (8) "Descartar borrador" discarded only the canvas draft, not the
// form draft (and vice versa) — the audit itself lost Ramses's two
// new galleries this way.
// (9) The canvas preview kept showing the old title after a form edit.
//
// These tests drive the REAL handlers (pointerdown/move/up through the
// frame listeners, Inspector button clicks, the real drag/commit path)
// on a frame that mimics the live hero structure — including the real
// computed style maxWidth '100%' — because round 4 proved that pure
// helper tests alone do not catch live-path failures.

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const schema = require('../shared/schema.js');
const renderer = require('../shared/renderer.js');
const canvas = require('../admin/canvas.js');

const ROOT = path.resolve(__dirname, '..');
const CANVAS_JS = fs.readFileSync(path.join(ROOT, 'admin', 'canvas.js'), 'utf8');
const SCRIPT_JS = fs.readFileSync(path.join(ROOT, 'admin', 'script.js'), 'utf8');
const INDEX_HTML = fs.readFileSync(path.join(ROOT, 'admin', 'index.html'), 'utf8');

// --- Mock DOM (round-3/4 harness, extended: the frame records its own
// listeners so the test can drive the real pointer handlers) ------------

function createMockDocument() {
  class MockStyle {
    constructor() { this._props = {}; }
    setProperty(k, v) { this._props[k] = String(v); }
    getPropertyValue(k) { return this._props[k] || ''; }
  }
  const doc = { _all: [] };
  class MockNode {
    constructor(tagName) {
      this.tagName = String(tagName || '').toUpperCase();
      this.attrs = {};
      this.childNodes = [];
      this.parentNode = null;
      this.style = new MockStyle();
      this.ownerDocument = doc;
      this._text = '';
      this._rect = null;
      this.className = '';
      this._listeners = {};
      this.classList = {
        contains: () => false,
        add: () => {},
        remove: () => {},
        toggle: () => false
      };
      doc._all.push(this);
    }
    get id() { return this.getAttribute('id'); }
    set id(value) { this.setAttribute('id', value); }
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
        child.childNodes.forEach(c => { c.parentNode = this; this.childNodes.push(c); });
        child.childNodes = [];
        return child;
      }
      child.parentNode = this;
      this.childNodes.push(child);
      return child;
    }
    set textContent(val) { this._text = String(val == null ? '' : val); this.childNodes = []; }
    get textContent() {
      if (!this.childNodes.length) return this._text;
      return this._text + this.childNodes.map(c => c.textContent).join('');
    }
    getBoundingClientRect() {
      return this._rect || { left: 0, top: 0, width: 0, height: 0, right: 0, bottom: 0 };
    }
    closest(selector) {
      const parts = String(selector).split(',').map(s => s.trim()).filter(Boolean);
      let node = this;
      while (node) {
        if (parts.some(sel => matchesSelector(node, sel))) return node;
        node = node.parentNode;
      }
      return null;
    }
    querySelector(selector) { return findAll(this, selector)[0] || null; }
    querySelectorAll(selector) { return findAll(this, selector); }
  }
  function matchesSelector(node, selector) {
    if (!node || !node.tagName) return false;
    if (selector.startsWith('#')) return node.getAttribute('id') === selector.slice(1);
    const attr = /^\[([\w-]+)(?:="([^"]*)")?\]$/.exec(selector);
    if (attr) {
      const value = node.getAttribute(attr[1]);
      return attr[2] === undefined ? value !== null : value === attr[2];
    }
    // Tag and/or one or more classes: 'div', '.handle', '.guide.v', 'div.foo'.
    const m = /^([a-zA-Z][\w-]*)?((?:\.[\w-]+)*)$/.exec(selector);
    if (m) {
      if (m[1] && node.tagName.toLowerCase() !== m[1].toLowerCase()) return false;
      const classes = m[2].split('.').filter(Boolean);
      return classes.every(c => node.className.split(/\s+/).includes(c));
    }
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
  doc.body = new MockNode('body');
  doc.documentElement = new MockNode('html');
  doc.createElement = tag => new MockNode(tag);
  doc.createTextNode = text => {
    const node = new MockNode('#text');
    node._text = String(text == null ? '' : text);
    return node;
  };
  doc.createDocumentFragment = () => {
    const frag = new MockNode('#fragment');
    frag.nodeType = 11;
    return frag;
  };
  doc.getElementById = id => doc._all.find(n => n.getAttribute('id') === id) || null;
  doc.addEventListener = () => {};
  doc.removeEventListener = () => {};
  doc.querySelector = sel => findAll(doc.body, sel)[0] || null;
  doc.querySelectorAll = sel => findAll(doc.body, sel);
  return doc;
}

function fakeStorage() {
  const store = new Map();
  return {
    getItem: k => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => { store.set(k, String(v)); },
    removeItem: k => { store.delete(k); }
  };
}

function makeController(content, extraOpts) {
  const prevDoc = global.document;
  const prevWindow = global.window;
  const doc = createMockDocument();
  global.document = doc;
  global.window = { localStorage: fakeStorage() };
  const frame = (extraOpts && extraOpts.frame) || { contentDocument: null, contentWindow: null };
  const ctrl = canvas.createController(Object.assign({
    getContent: () => content,
    getDevice: () => 'desktop',
    getFrame: () => frame,
    siteBaseUrl: () => '',
    prepareContent: c => c,
    showToast: () => {},
    openMediaPicker: () => {},
    onDeviceChange: () => {},
    onDraftChange: () => {},
    onSelectElement: () => {},
    onApplyApproved: () => content
  }, extraOpts || {}));
  return { ctrl, doc, frame, restore() { if (prevDoc === undefined) delete global.document; else global.document = prevDoc; if (prevWindow === undefined) delete global.window; else global.window = prevWindow; } };
}

// A fake iframe document that mimics the LIVE hero structure: a .hero
// div (id="hero") and the mask div as its SIBLING — the mask has no
// <section> ancestor, which is exactly why the round-4 clamp silently
// did nothing live. The computed style is the REAL one: max-width 100%
// (the site's img rule) and max-height 544px (34rem), which is what
// round 4's fake ('none') missed.
function makeRealFrameDoc() {
  const fdoc = createMockDocument();
  const hero = fdoc.createElement('div');
  hero.setAttribute('class', 'hero');
  hero.setAttribute('id', 'hero');
  hero._rect = { left: 0, top: 0, width: 1104, height: 600, right: 1104, bottom: 600 };
  fdoc.body.appendChild(hero);
  const mask = fdoc.createElement('div');
  mask.setAttribute('class', 'mask');
  mask.setAttribute('data-canvas-id', 'hero:banner');
  mask._rect = { left: 0, top: 600, width: 1104, height: 544, right: 1104, bottom: 1144 };
  const img = fdoc.createElement('img');
  img.naturalWidth = 1100;
  img.naturalHeight = 1052;
  mask.appendChild(img);
  fdoc.body.appendChild(mask);
  const h1 = fdoc.createElement('h1');
  h1.setAttribute('data-canvas-id', 'hero:title');
  h1._rect = { left: 352, top: 100, width: 400, height: 60, right: 752, bottom: 160 };
  hero.appendChild(h1);
  // An extra image inside the hero, for the resize/deform tests.
  const extraEl = fdoc.createElement('div');
  extraEl.setAttribute('data-canvas-id', 'hero:extra-ex-img');
  extraEl._rect = { left: 40, top: 650, width: 280, height: 180, right: 320, bottom: 830 };
  const extraImg = fdoc.createElement('img');
  extraImg.naturalWidth = 1100;
  extraImg.naturalHeight = 1052;
  extraEl.appendChild(extraImg);
  hero.appendChild(extraEl);
  const app = fdoc.createElement('div');
  app.setAttribute('id', 'canvas-app');
  fdoc.body.appendChild(app);
  fdoc.head = fdoc.createElement('head');
  const fwin = {
    innerWidth: 1200,
    innerHeight: 900,
    getComputedStyle: () => ({ maxWidth: '100%', maxHeight: '544px', color: 'rgb(242, 242, 242)' }),
    addEventListener: (type, fn) => { (fwin._listeners[type] = fwin._listeners[type] || []).push(fn); },
    _listeners: {}
  };
  fwin.AlchemistRenderer = { renderSite: () => {} };
  fdoc.defaultView = fwin;
  // The mock doc's addEventListener is a no-op stub: record listeners so
  // the test can drive the real pointer handlers.
  fdoc._listeners = {};
  fdoc.addEventListener = (type, fn) => { (fdoc._listeners[type] = fdoc._listeners[type] || []).push(fn); };
  fdoc.fire = (type, event) => { (fdoc._listeners[type] || []).forEach(fn => fn(event || {})); };
  return { fdoc, fwin, hero, mask, h1, extraEl, frame: { contentDocument: fdoc, contentWindow: fwin } };
}

// Drive the controller through its real frame lifecycle: activate arms
// the iframe onload, which the mock never fires on its own.
function activateFrame(ctrl, frame) {
  ctrl.activate();
  assert.equal(typeof frame.onload, 'function', 'activate must arm the frame onload');
  frame.onload();
}

function heroContent(layoutBanner, extras, layoutTitle) {
  return schema.normalizeContentV2({
    schemaVersion: 2,
    site: { title: 'T' },
    sections: [
      { id: 'hero', kind: 'hero', title: 'HERO', data: {
        title: 'HERO', lines: ['Línea uno'],
        buttons: [{ id: 'hero-btn-1', label: 'Ir', href: '#welcome', style: 'gold', size: 'medium', shape: 'pill', shadow: 'soft' }],
        banner: { src: 'mask.jpg', alt: 'Foto del banner' },
        layout: Object.assign({}, layoutBanner || {}, layoutTitle ? { title: layoutTitle } : {})
      }, extras: extras || [] }
    ]
  });
}

function clickLayer(root, text) {
  const btn = root.querySelectorAll('button').find(b => b.textContent.includes(text));
  assert.ok(btn, 'the layers list must show "' + text + '"');
  btn.fire('click');
}

function renderInspector(ctrl, doc) {
  const pane = doc.createElement('div');
  ctrl.renderInspectorInto(pane);
  return pane;
}

function clickInspectorButton(pane, text) {
  const btn = pane.querySelectorAll('button').find(b => b.textContent === text);
  assert.ok(btn, 'the Inspector must offer a "' + text + '" button: ' +
    pane.querySelectorAll('button').map(b => b.textContent).join(', '));
  btn.fire('click');
}

function selectInLayers(ctrl, doc, text) {
  const layers = doc.createElement('div');
  ctrl.renderLayersInto(layers);
  clickLayer(layers, text);
}

// A real pointer drag through the frame listeners: pointerdown on the
// target, one pointermove, pointerup. The mock rects never move, so the
// deltas are computed from the press point, exactly like a live drag.
function dragThroughFrame(fdoc, target, from, to, pointerType) {
  fdoc.fire('pointerdown', { target, clientX: from[0], clientY: from[1], pointerType: pointerType || 'mouse', preventDefault: () => {} });
  fdoc.fire('pointermove', { target, clientX: to[0], clientY: to[1], buttons: 1, preventDefault: () => {} });
  fdoc.fire('pointerup', {});
}

// --- (1) "Restablecer tamaño" with the REAL computed style --------------

test('round5: photoMetrics must not read a percentage max-width as pixels', () => {
  // The site rule is `img { max-width: 100% }`. The round-4 fake said
  // 'none', so its tests never saw the real value — and live, the photo
  // capped at 96 px wide on every resize and every reset. The harness
  // computed style still says maxWidth '100%': the reset must restore
  // the published 800x400, never a 96 px cap from reading '100%' as
  // 100 px. (Round 7: the reset restores the published size, not a
  // size computed from the section width — see the 3351 evidence.)
  const content = heroContent({ banner: { w: 800, h: 400 } });
  const { frame } = makeRealFrameDoc();
  const { ctrl, doc, restore } = makeController(content, { frame });
  try {
    activateFrame(ctrl, frame);
    const draft = ctrl.getDraft();
    draft.content.sections[0].data.layout.banner = { w: 96, h: 88, dx: -112, dy: -112 };
    selectInLayers(ctrl, doc, 'Imagen del banner');
    const pane = renderInspector(ctrl, doc);
    clickInspectorButton(pane, 'Restablecer tamaño');
    const entry = ctrl.getDraft().content.sections[0].data.layout.banner;
    assert.deepEqual(entry, { w: 800, h: 400, dx: -112, dy: -112 },
      'the reset must restore the published size, position untouched: ' + JSON.stringify(entry));
  } finally { restore(); }
});

test('round5: "Restablecer tamaño" on an extra image restores its published size', () => {
  // Published (base): the extra photo at 800x400. The draft shrunk it
  // to 96x88. (Round 7: the reset restores the published size, not a
  // size computed from the section width — see the 3351 evidence.)
  const content = heroContent(null, [
    { id: 'ex-img', type: 'image', name: 'Foto extra', src: 'foto.jpg', geometry: { x: -112, y: -112, w: 800, h: 400, z: 1 } }
  ]);
  const { frame } = makeRealFrameDoc();
  const { ctrl, doc, restore } = makeController(content, { frame });
  try {
    activateFrame(ctrl, frame);
    const draft = ctrl.getDraft();
    draft.content.sections[0].extras.find(e => e.id === 'ex-img').geometry = { x: -112, y: -112, w: 96, h: 88, z: 1 };
    selectInLayers(ctrl, doc, 'Foto extra (imagen)');
    const pane = renderInspector(ctrl, doc);
    clickInspectorButton(pane, 'Restablecer tamaño');
    const ex = ctrl.getDraft().content.sections[0].extras.find(e => e.id === 'ex-img');
    assert.deepEqual(ex.geometry, { x: -112, y: -112, w: 800, h: 400, z: 1 },
      'the extra photo must be restored to its published size, position untouched: ' + JSON.stringify(ex.geometry));
  } finally { restore(); }
});

// --- (2) The clamp on the REAL drag path ----------------------------------

test('round5: dragging the mask (no section ancestor) cannot leave the hero block', () => {
  const content = heroContent();
  const { fdoc, frame, mask } = makeRealFrameDoc();
  const { ctrl, doc, restore } = makeController(content, { frame });
  try {
    activateFrame(ctrl, frame);
    selectInLayers(ctrl, doc, 'Imagen del banner');
    // Ramses's desktop case, live: a hard drag to the top-left ended at
    // X -520, Y -533. The mask is full-width, so its x cannot go below 0.
    dragThroughFrame(fdoc, mask, [500, 800], [-20, 270]);
    ctrl.saveNow();
    const entry = ctrl.getDraft().content.sections[0].data.layout.banner || {};
    assert.equal(entry.dx || 0, 0, 'the mask must stop at the left edge of its section, not fly to -520: ' + JSON.stringify(entry));
    assert.ok((entry.dy || 0) >= -600 && (entry.dy || 0) <= 0,
      'the mask must stay inside the hero block vertically: ' + JSON.stringify(entry));
  } finally { restore(); }
});

test('round5: dragging the mask on touch cannot leave the hero block either', () => {
  const content = heroContent();
  const { fdoc, frame, mask } = makeRealFrameDoc();
  const { ctrl, doc, restore } = makeController(content, { frame });
  try {
    activateFrame(ctrl, frame);
    selectInLayers(ctrl, doc, 'Imagen del banner');
    // The banner is already selected, so a touch press on its body
    // starts the drag straight away.
    dragThroughFrame(fdoc, mask, [500, 800], [-20, 270], 'touch');
    ctrl.saveNow();
    const entry = ctrl.getDraft().content.sections[0].data.layout.banner || {};
    assert.equal(entry.dx || 0, 0, 'the touch drag must stop at the left edge too: ' + JSON.stringify(entry));
  } finally { restore(); }
});

test('round5: dragging an extra cannot leave its section (the clamped box is the one that lands)', () => {
  const content = heroContent(null, [
    { id: 'ex-img', type: 'image', name: 'Foto extra', src: 'foto.jpg', geometry: { x: 40, y: 650, w: 280, h: 180, z: 1 } }
  ]);
  const { fdoc, frame, extraEl } = makeRealFrameDoc();
  const { ctrl, doc, restore } = makeController(content, { frame });
  try {
    activateFrame(ctrl, frame);
    selectInLayers(ctrl, doc, 'Foto extra (imagen)');
    // Drag the extra hard up-left, past both edges of the hero.
    dragThroughFrame(fdoc, extraEl, [100, 700], [-400, 0]);
    ctrl.saveNow();
    const ex = ctrl.getDraft().content.sections[0].extras.find(e => e.id === 'ex-img');
    assert.deepEqual([ex.geometry.x, ex.geometry.y], [0, 0],
      'the extra must stop at the section corner, not go negative: ' + JSON.stringify(ex.geometry));
  } finally { restore(); }
});

// --- (3) Resize keeps the photo's proportions ------------------------------

test('round5: a handle drag resizes the banner by the drag distance, no collapse', () => {
  const content = heroContent();
  const { fdoc, frame, mask } = makeRealFrameDoc();
  const { ctrl, doc, restore } = makeController(content, { frame });
  try {
    activateFrame(ctrl, frame);
    selectInLayers(ctrl, doc, 'Imagen del banner');
    const ov = fdoc.getElementById('canvas-overlay');
    const se = ov.querySelectorAll('.canvas-handle').find(h => h.getAttribute('data-handle') === 'se');
    assert.ok(se, 'the selection must show its handles');
    // A ~135 px inward drag (the desktop case that collapsed 1101x544
    // to 96x88 live): the width must follow the drag, not the old cap.
    // The height follows the width by ONE factor from the box itself
    // (968 x 544/1104 = 477) — the round-7 fix for the phone drift,
    // where the drag added equal pixels to both sides and the ratio
    // wandered; the height is the box ratio to the pixel, not snapped
    // to the 8 px grid (that snap is what drifted it to 480).
    dragThroughFrame(fdoc, se, [1104, 1144], [969, 1009]);
    ctrl.saveNow();
    const entry = ctrl.getDraft().content.sections[0].data.layout.banner || {};
    assert.equal(entry.w, 968, 'the width must follow the drag distance: ' + JSON.stringify(entry));
    assert.equal(entry.h, 477, 'the height must scale with the width by one factor, not stay pinned at the cap: ' + JSON.stringify(entry));
  } finally { restore(); }
});

test('round5: resizing a new image keeps the photo proportions (no deform)', () => {
  const content = heroContent(null, [
    { id: 'ex-img', type: 'image', name: 'Foto extra', src: 'foto.jpg', geometry: { x: 40, y: 650, w: 280, h: 180, z: 1 } }
  ]);
  const { fdoc, frame, extraEl } = makeRealFrameDoc();
  const { ctrl, doc, restore } = makeController(content, { frame });
  try {
    activateFrame(ctrl, frame);
    selectInLayers(ctrl, doc, 'Foto extra (imagen)');
    const ov = fdoc.getElementById('canvas-overlay');
    const se = ov.querySelectorAll('.canvas-handle').find(h => h.getAttribute('data-handle') === 'se');
    assert.ok(se, 'the selection must show its handles');
    // The audit's case: +104 px wide made 280x180 into 384x368 — the
    // width grew 37% while the height grew 104%. A corner drag must
    // keep the SHAPE Ramses sees: the height follows the width by one
    // factor from the box itself (384 x 180/280 = 247), not the photo's
    // own ratio (which would jump the box to 384x368 and change the
    // crop shape) and not equal pixels on both sides (which drifts the
    // ratio — the round-7 phone finding).
    dragThroughFrame(fdoc, se, [320, 830], [424, 934]);
    ctrl.saveNow();
    const ex = ctrl.getDraft().content.sections[0].extras.find(e => e.id === 'ex-img');
    assert.deepEqual([ex.geometry.w, ex.geometry.h], [384, 247],
      'the box must keep its own shape by one factor: ' + JSON.stringify(ex.geometry));
  } finally { restore(); }
});

test('round5: fitImageGeometry gives a new image the photo shape from the start', () => {
  assert.deepEqual(canvas.fitImageGeometry({ x: 40, y: 40, w: 280, h: 180, z: 1 }, 1100, 1052),
    { x: 40, y: 40, w: 280, h: 264, z: 1 });
  assert.deepEqual(canvas.fitImageGeometry({ x: 40, y: 40, w: 280, h: 180, z: 1 }, 0, 0),
    { x: 40, y: 40, w: 280, h: 180, z: 1 });
  assert.deepEqual(canvas.fitImageGeometry(null, 1100, 1052),
    { w: 280, h: 264 });
});

test('round5: loadImageSize resolves null without a browser Image', async () => {
  assert.equal(await canvas.loadImageSize('mask.jpg'), null);
  assert.equal(await canvas.loadImageSize(''), null);
});

// --- Schema: layout entries carry color and font size ----------------------

test('round5: the schema keeps a text color and size on a layout entry', () => {
  const entry = schema.normalizeLayoutEntry({ dx: 0, dy: 0, color: '#d4a82a', fontSize: 42 });
  assert.deepEqual(entry, { color: '#d4a82a', fontSize: 42 });
  // A bad color is dropped; an out-of-range size is clamped, like the
  // other numeric fields in the schema.
  assert.deepEqual(schema.normalizeLayoutEntry({ color: 'not-a-color', fontSize: 500 }), { fontSize: 200 });
  assert.deepEqual(schema.normalizeLayoutEntry({ color: '#abc', fontSize: 7 }), { color: '#aabbcc', fontSize: 8 });
  // The mobile override (nested under the same entry) keeps them too.
  const withMobile = schema.normalizeLayoutEntry({ dx: 0, mobile: { color: '#111111', fontSize: 18 } });
  assert.deepEqual(withMobile, { mobile: { color: '#111111', fontSize: 18 } });
});

test('round5: the schema keeps a button font size', () => {
  const style = schema.normalizeButtonStyle({ size: 'large', fontSize: 24 });
  assert.equal(style.fontSize, 24);
});

// --- Renderer: the color and size reach the public page --------------------

test('round5: the renderer paints the layout color and size on the hero title', () => {
  const content = heroContent(null, [], { color: '#d4a82a', fontSize: 42 });
  const doc = createMockDocument();
  const mount = doc.createElement('div');
  renderer.renderSite(content, mount, {});
  const h1 = mount.querySelector('h1');
  assert.ok(h1, 'the hero title must render');
  assert.equal(h1.style.color, '#d4a82a');
  assert.equal(h1.style.fontSize, '42px');
});

test('round5: the renderer paints the color and size of an extra text', () => {
  const content = heroContent(null, [
    { id: 'ex-txt', type: 'text', name: 'Nota', content: 'Hola', style: { color: '#ff0000', fontSize: 24 } }
  ]);
  const doc = createMockDocument();
  const mount = doc.createElement('div');
  renderer.renderSite(content, mount, {});
  const p = mount.querySelector('.extra-text');
  assert.ok(p, 'the extra text must render');
  assert.equal(p.style.color, '#ff0000');
  assert.equal(p.style.fontSize, '24px');
});

// --- (4) Handles for a tiny, displaced image -------------------------------

test('round5: visibleSelectionBox gives a tiny displaced element a usable box', () => {
  // The audit's live case: the banner left at 96x88, X -96, Y -77 — the
  // overlay box sat off the viewport and all four handles collapsed onto
  // one point (a single golden dot at the bottom-left corner).
  const box = canvas.visibleSelectionBox({ left: -96, top: -77, width: 96, height: 88 }, 1200, 900);
  assert.ok(box.left >= 0 && box.top >= 0, 'the box must be inside the viewport: ' + JSON.stringify(box));
  assert.ok(box.left + box.width <= 1200 && box.top + box.height <= 900);
  const far = canvas.visibleSelectionBox({ left: 2000, top: 1500, width: 400, height: 200 }, 1200, 900);
  assert.ok(far.left + far.width <= 1200 && far.top + far.height <= 900,
    'a far-off element must be pulled back into view: ' + JSON.stringify(far));
  const wide = canvas.visibleSelectionBox({ left: 0, top: 0, width: 3000, height: 2000 }, 1200, 900);
  assert.deepEqual([wide.width, wide.height], [1200, 900]);
});

test('round5: the displaced banner shows eight distinct handles that can be grabbed', () => {
  const content = heroContent({ banner: { w: 96, h: 88, dx: -96, dy: -77 } });
  const { frame, mask } = makeRealFrameDoc();
  // Live, the displaced banner sits at X -96, Y -77 on a 1104-wide mask
  // placed below the hero — its on-screen box starts off the left edge.
  mask._rect = { left: -96, top: 523, width: 96, height: 88, right: 0, bottom: 611 };
  const { ctrl, doc, restore } = makeController(content, { frame });
  try {
    activateFrame(ctrl, frame);
    selectInLayers(ctrl, doc, 'Imagen del banner');
    const ov = frame.contentDocument.getElementById('canvas-overlay');
    const handles = ov.querySelectorAll('.canvas-handle').filter(h => h.style.display !== 'none');
    assert.equal(handles.length, 8, 'all eight handles must be shown for a displaced element');
    const centers = handles.map(h => [parseInt(h.style.left, 10) + 16, parseInt(h.style.top, 10) + 16]);
    const distinct = new Set(centers.map(c => c.join(',')));
    assert.equal(distinct.size, 8, 'the eight handles must sit at eight different points (4 corners + 4 edges): ' + JSON.stringify(centers));
  } finally { restore(); }
});

// --- (5) The Inspector offers color and size for text -----------------------

test('round5: the Inspector offers color and size for the hero title', () => {
  const content = heroContent();
  const { frame } = makeRealFrameDoc();
  const { ctrl, doc, restore } = makeController(content, { frame });
  try {
    activateFrame(ctrl, frame);
    selectInLayers(ctrl, doc, 'Título');
    const pane = renderInspector(ctrl, doc);
    const labels = pane.querySelectorAll('label').map(l => l.textContent);
    assert.ok(labels.some(t => t.includes('Color del texto')), 'the Inspector must offer a text color: ' + labels.join(' | '));
    assert.ok(labels.some(t => t.includes('Tamaño texto')), 'the Inspector must offer a text size: ' + labels.join(' | '));
    // A color/size change goes through the review diff and applies.
    const colorInput = pane.querySelectorAll('input').find(i => i.type === 'color');
    assert.ok(colorInput, 'a color picker must be present');
    colorInput.value = '#d4a82a';
    // The Inspector writes live on 'input'; 'change' only re-renders.
    colorInput.fire('input');
    colorInput.fire('change');
    const sizeInput = pane.querySelectorAll('input').find(i => i.type === 'number');
    assert.ok(sizeInput, 'a size input must be present');
    sizeInput.value = '42';
    sizeInput.fire('input');
    sizeInput.fire('change');
    // A color/size change goes through the review diff and applies.
    const changes = canvas.getPendingChanges(content, ctrl.getDraft().content);
    const changeLabels = changes.map(c => canvas.diffLabel(c));
    assert.ok(changeLabels.some(l => l.includes('Color texto') && l.includes('#d4a82a')),
      'the color change must appear in the review: ' + changeLabels.join(' | '));
    assert.ok(changeLabels.some(l => l.includes('Tamaño texto') && l.includes('42')),
      'the size change must appear in the review: ' + changeLabels.join(' | '));
    const applied = canvas.applyChanges(content, changes);
    const entry = applied.sections[0].data.layout.title;
    assert.deepEqual(entry, { color: '#d4a82a', fontSize: 42 }, 'the color/size must land on the title: ' + JSON.stringify(entry));
  } finally { restore(); }
});

test('round5: the Inspector offers color and size for an extra text', () => {
  const content = heroContent(null, [
    { id: 'ex-txt', type: 'text', name: 'Nota', content: 'Hola', style: { color: '#000000' } }
  ]);
  const { frame } = makeRealFrameDoc();
  const { ctrl, doc, restore } = makeController(content, { frame });
  try {
    activateFrame(ctrl, frame);
    selectInLayers(ctrl, doc, 'Nota');
    const pane = renderInspector(ctrl, doc);
    const labels = pane.querySelectorAll('label').map(l => l.textContent);
    assert.ok(labels.some(t => t.includes('Color del texto')), 'the extra text Inspector must offer a color: ' + labels.join(' | '));
    assert.ok(labels.some(t => t.includes('Tamaño texto')), 'the extra text Inspector must offer a size: ' + labels.join(' | '));
  } finally { restore(); }
});

// --- (6) Undo ----------------------------------------------------------------

test('round5: undo reverts a real canvas drag, one step back', () => {
  const content = heroContent();
  const { fdoc, frame, h1 } = makeRealFrameDoc();
  const { ctrl, doc, restore } = makeController(content, { frame });
  try {
    activateFrame(ctrl, frame);
    assert.equal(ctrl.canUndo(), false, 'a fresh draft has nothing to undo');
    selectInLayers(ctrl, doc, 'Título');
    dragThroughFrame(fdoc, h1, [500, 120], [580, 120]);
    ctrl.saveNow();
    assert.equal(ctrl.canUndo(), true, 'a committed drag must be undoable');
    // y=100 snaps to the 8px grid (104), so the committed dy is 4.
    assert.deepEqual(ctrl.getDraft().content.sections[0].data.layout.title, { dx: 80, dy: 4 });
    assert.equal(ctrl.undo(), true);
    const layoutAfterUndo = ctrl.getDraft().content.sections[0].data.layout || {};
    assert.equal(layoutAfterUndo.title, undefined,
      'undo must put the title back where it was — no layout entry at all');
    assert.equal(ctrl.canUndo(), false, 'after one undo there is nothing left to undo');
    assert.equal(ctrl.undo(), false, 'undo with nothing to undo returns false');
  } finally { restore(); }
});

test('round5: undo steps back through two moves and an Inspector text edit', () => {
  const content = heroContent();
  const { fdoc, frame, h1 } = makeRealFrameDoc();
  const { ctrl, doc, restore } = makeController(content, { frame });
  try {
    activateFrame(ctrl, frame);
    selectInLayers(ctrl, doc, 'Título');
    dragThroughFrame(fdoc, h1, [500, 120], [580, 120]);
    ctrl.saveNow();
    dragThroughFrame(fdoc, h1, [500, 120], [500, 160]);
    ctrl.saveNow();
    // An Inspector text edit is a change too.
    const pane = renderInspector(ctrl, doc);
    const textInput = pane.querySelectorAll('label')
      .filter(l => l.textContent === 'Texto')
      .map(l => l.childNodes.find(c => c.tagName === 'INPUT'))[0];
    assert.ok(textInput, 'the title Inspector must offer its text field');
    textInput.value = 'NUEVO TÍTULO';
    textInput.fire('change');
    ctrl.saveNow();
    assert.equal(ctrl.getDraft().content.sections[0].data.title, 'NUEVO TÍTULO');
    assert.equal(ctrl.undo(), true);
    assert.equal(ctrl.getDraft().content.sections[0].data.title, 'HERO', 'undo reverts the text edit first');
    assert.deepEqual(ctrl.getDraft().content.sections[0].data.layout.title, { dx: 80, dy: 48 },
      'after the text undo the second move stands (pure vertical drag, y snapped 140→144)');
    assert.equal(ctrl.undo(), true);
    assert.deepEqual(ctrl.getDraft().content.sections[0].data.layout.title, { dx: 80, dy: 4 },
      'the second undo goes back to the first move');
    assert.equal(ctrl.undo(), true);
    const layoutAfterAll = ctrl.getDraft().content.sections[0].data.layout || {};
    assert.equal(layoutAfterAll.title, undefined, 'the third undo goes back to the start');
  } finally { restore(); }
});

// --- (8) One discard for both drafts -----------------------------------------

test('round5: "Descartar borrador" discards the canvas draft and asks the form to do the same', () => {
  const content = heroContent();
  const { fdoc, frame, h1 } = makeRealFrameDoc();
  let formDiscarded = false;
  const { ctrl, doc, restore } = makeController(content, { frame, onDiscardDraft: () => { formDiscarded = true; } });
  try {
    activateFrame(ctrl, frame);
    selectInLayers(ctrl, doc, 'Título');
    dragThroughFrame(fdoc, h1, [500, 120], [580, 120]);
    ctrl.saveNow();
    assert.equal(ctrl.getPendingCount(), 1, 'the drag must leave one pending change');
    // The two-tap discard button lives in the Lienzo tools card.
    const toolsRoot = doc.createElement('div');
    ctrl.renderToolsInto(toolsRoot);
    const findDiscardBtn = () => toolsRoot.querySelectorAll('button')
      .find(b => b.textContent.includes('Descartar borrador') || b.textContent.includes('Se pierden'));
    let discardBtn = findDiscardBtn();
    assert.ok(discardBtn, 'the tools card must offer "Descartar borrador"');
    // First tap arms the button; the armed label must name both drafts.
    discardBtn.fire('click');
    assert.equal(formDiscarded, false, 'the first tap only arms the confirmation');
    discardBtn = findDiscardBtn();
    assert.ok(discardBtn.textContent.includes('formulario') && discardBtn.textContent.includes('lienzo'),
      'the armed label must name both drafts: ' + discardBtn.textContent);
    // Second tap discards everything.
    discardBtn.fire('click');
    assert.equal(formDiscarded, true, 'the confirmed discard must ask the form to discard its draft too');
    assert.equal(ctrl.getPendingCount(), 0, 'the canvas draft must be gone');
    assert.equal(ctrl.getDraftStatus().status, 'ok', 'the canvas status must be back to ok');
    const layoutAfterDiscard = ctrl.getDraft().content.sections[0].data.layout || {};
    assert.equal(layoutAfterDiscard.title, undefined, 'the title must be back to the site content');
  } finally { restore(); }
});

// --- (9) The canvas preview follows form edits --------------------------------

test('round5: syncWithSite adopts a form edit when the canvas has no pending changes', () => {
  const content = heroContent();
  const { frame } = makeRealFrameDoc();
  const { ctrl, restore } = makeController(content, { frame });
  try {
    activateFrame(ctrl, frame);
    // The form edited the hero title on the site content.
    content.sections[0].data.title = 'UNMASK THE GAME. PRUEBA';
    assert.equal(ctrl.syncWithSite(), true, 'with no canvas changes the canvas must adopt the form edit');
    assert.equal(ctrl.getDraft().content.sections[0].data.title, 'UNMASK THE GAME. PRUEBA');
    assert.equal(ctrl.getDraftStatus().status, 'ok');
  } finally { restore(); }
});

test('round5: syncWithSite merges a form edit when the canvas changes do not clash with it', () => {
  const content = heroContent();
  const { fdoc, frame, h1 } = makeRealFrameDoc();
  const { ctrl, doc, restore } = makeController(content, { frame });
  try {
    activateFrame(ctrl, frame);
    selectInLayers(ctrl, doc, 'Título');
    dragThroughFrame(fdoc, h1, [500, 120], [580, 120]);
    ctrl.saveNow();
    // The form edits the title meanwhile. The canvas only MOVED the
    // title (a layout change), so the form's text edit does not clash
    // with it: round 6 merges it in, so the new title is visible when
    // the canvas opens, and the canvas move survives.
    content.sections[0].data.title = 'UNMASK THE GAME. PRUEBA';
    assert.equal(ctrl.syncWithSite(), true, 'a non-clashing form edit must merge into the canvas draft');
    assert.equal(ctrl.getDraft().content.sections[0].data.title, 'UNMASK THE GAME. PRUEBA');
    assert.deepEqual(ctrl.getDraft().content.sections[0].data.layout.title, { dx: 80, dy: 4 },
      'the canvas move must survive the merge: ' + JSON.stringify(ctrl.getDraft().content.sections[0].data.layout.title));
    assert.equal(ctrl.getDraftStatus().status, 'ok');
  } finally { restore(); }
});

// --- (6/7/8) The form side: source-level checks for what Node cannot run ----
// admin/script.js is a browser IIFE; no test loads it in Node, so these
// assertions pin the wiring in place until the live browser check covers
// the behaviour itself (the parent agent runs that check).

test('round5: the form has a visible "Deshacer" button and a Ctrl+Z shortcut', () => {
  assert.ok(INDEX_HTML.includes('id="btn-undo-top"'), 'index.html must have the top-bar undo button');
  assert.ok(INDEX_HTML.includes('Deshacer'), 'the button must be labelled Deshacer');
  assert.ok(SCRIPT_JS.includes('undoLastChange'), 'script.js must have the unified undo');
  assert.ok(SCRIPT_JS.includes("event.key === 'z'"), 'script.js must bind Ctrl+Z');
  assert.ok(SCRIPT_JS.includes('btn-undo-top'), 'script.js must wire the top-bar button');
  assert.ok(SCRIPT_JS.includes('refreshUndoButton'), 'the button state must refresh with the drafts');
});

test('round5: the form discards its draft together with the canvas one', () => {
  assert.ok(SCRIPT_JS.includes('onDiscardDraft'), 'script.js must hand the canvas a discard hook');
  // The two-tap discard button lives in the canvas tab bar (canvas.js);
  // the form side (script.js) clears its own draft in the hook.
  assert.ok(CANVAS_JS.includes('Se pierden formulario y lienzo'), 'the discard confirmation must name both drafts');
  assert.ok(SCRIPT_JS.includes('discardDraft()'), 'the form discard must also discard the canvas draft');
});

test('round5: the Medios tab can insert a library image into the active section', () => {
  assert.ok(SCRIPT_JS.includes('Usar en la sección'), 'each media tile must offer "Usar en la sección"');
  assert.ok(SCRIPT_JS.includes('fitImageGeometry'), 'the insert must keep the photo proportions');
  assert.ok(SCRIPT_JS.includes('syncWithSite'), 'a form edit must ask the canvas to sync');
});

test('round5: the canvas controller exposes the undo and sync API the form uses', () => {
  const content = heroContent();
  const { frame } = makeRealFrameDoc();
  const { ctrl, restore } = makeController(content, { frame });
  try {
    for (const name of ['undo', 'canUndo', 'lastChangeAt', 'saveNow', 'discardDraft', 'syncWithSite']) {
      assert.equal(typeof ctrl[name], 'function', 'the controller must expose ' + name + '()');
    }
    for (const name of ['fitImageGeometry', 'loadImageSize', 'visibleSelectionBox', 'getPendingChanges', 'applyChanges', 'diffLabel']) {
      assert.ok(name in canvas, 'canvas.js must export ' + name);
    }
  } finally { restore(); }
});
