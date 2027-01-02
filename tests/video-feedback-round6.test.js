'use strict';

// Video-feedback fix round 6 (Ramses, 2027-01-02 00:32 CST — live
// verification of Preview oxj40ipdx, commit bfbceee3, on desktop and on
// his phone; 4 of the 9 round-5 checks still failed):
//
// (1) CLAMP Y. X held at 0, but Y escaped: desktop drag to the top-left
// gave Y -304, then -480/-495 (photo 1101x544, left the section and
// covered the header); phone gave Y -172. Root cause: the section clamp
// lets the banner travel the whole hero height upward — its union rect
// starts at the hero top, which the user has usually scrolled above the
// viewport by the time he grabs the photo — so the clamp engaged at a
// boundary the user rejects. Fix: keep the element's top-left corner
// inside the visible viewport too (clampToVisibleViewport), so a drag
// can never push it off the top of the screen, on either axis.
// (2) RESET-SIZE 2-3 px OFF. Desktop: original 1101x544, reset gave
// 1104x544. Phone: original 358x342, reset gave 360x344 (twice).
// Root cause: imageResizeBox rounds every size to the 8 px drag grid,
// so 1101 -> 1104 and 358 -> 360. Fix: the reset computes the size
// exactly (new `exact` flag), the way the Inspector displays it.
// (3) RESIZE PROPORTIONS, DESKTOP ONLY. A corner drag changed only the
// width: 1101x544 -> 904x544 (ratio 2.02 -> 1.66); later 552x528 ->
// 592x544. The phone stayed proportional (358x342 -> 352x336). Root
// cause: on desktop the banner's height is pinned by its 34rem
// max-height cap, so deriving the height from the natural shape kept it
// stuck at 544 while the width moved; on the phone the cap never binds.
// Fix: when the cap binds, the box scales as a whole — the height
// follows the width by the box's own ratio — and the <img> is pinned to
// fill its frame, in the canvas and on the public page (renderer).
// (4) CANVAS SYNC. Desktop: a form title edit still showed the OLD title
// + the stale warning when the canvas opened, because the canvas draft
// had pending changes of its own (the banner moved) and syncWithSite
// kept the draft by design. Phone: the new title showed on open. Fix:
// merge non-conflicting form changes into the canvas automatically
// (rebaseDraft); keep the warning and the manual step only when a form
// edit really clashes with a canvas change.
//
// These tests drive the REAL handlers on a frame that mimics the live
// hero structure (mask sibling of .hero, real computed style maxWidth
// '100%'), including a SCROLLED frame — the live canvas is scrolled when
// Ramses grabs the photo, which is exactly what the round-5 clamp test
// (unscrolled frame) could not see.

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const schema = require('../shared/schema.js');
const renderer = require('../shared/renderer.js');
const canvas = require('../admin/canvas.js');

const ROOT = path.resolve(__dirname, '..');
const CANVAS_JS = fs.readFileSync(path.join(ROOT, 'admin', 'canvas.js'), 'utf8');

// --- Mock DOM (round-5 harness, frame now parameterised) ------------------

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
// div (id="hero") and the mask div as its SIBLING, with the real computed
// style (max-width 100%, max-height 544px = 34rem). Options let a test
// build the frame Ramses actually drags in: SCROLLED (the hero top above
// the viewport, because he scrolls the banner into view before grabbing
// it), a desktop width (1104/1101) or a phone width (358), and a phone
// viewport (390x500 instead of 1200x900).
function makeRealFrameDoc(opts) {
  const o = opts || {};
  const width = o.width || 1104;
  const height = o.height || 544;
  const heroTop = o.heroTop || 0;
  const heroHeight = o.heroHeight || 600;
  const vw = o.vw || 1200;
  const vh = o.vh || 900;
  const maskTop = o.maskTop !== undefined ? o.maskTop : heroTop + heroHeight;
  const fdoc = createMockDocument();
  const hero = fdoc.createElement('div');
  hero.setAttribute('class', 'hero');
  hero.setAttribute('id', 'hero');
  hero._rect = { left: 0, top: heroTop, width, height: heroHeight, right: width, bottom: heroTop + heroHeight };
  fdoc.body.appendChild(hero);
  const mask = fdoc.createElement('div');
  mask.setAttribute('class', 'mask');
  mask.setAttribute('data-canvas-id', 'hero:banner');
  mask._rect = { left: 0, top: maskTop, width, height, right: width, bottom: maskTop + height };
  const img = fdoc.createElement('img');
  img.naturalWidth = 1100;
  img.naturalHeight = 1052;
  mask.appendChild(img);
  fdoc.body.appendChild(mask);
  const h1 = fdoc.createElement('h1');
  h1.setAttribute('data-canvas-id', 'hero:title');
  h1._rect = { left: 352, top: heroTop + 100, width: 400, height: 60, right: 752, bottom: heroTop + 160 };
  hero.appendChild(h1);
  const extraEl = fdoc.createElement('div');
  extraEl.setAttribute('data-canvas-id', 'hero:extra-ex-img');
  extraEl._rect = { left: 40, top: maskTop + 50, width: 280, height: 180, right: 320, bottom: maskTop + 230 };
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
    innerWidth: vw,
    innerHeight: vh,
    getComputedStyle: () => ({ maxWidth: '100%', maxHeight: '544px', color: 'rgb(242, 242, 242)' }),
    addEventListener: (type, fn) => { (fwin._listeners[type] = fwin._listeners[type] || []).push(fn); },
    _listeners: {}
  };
  fwin.AlchemistRenderer = { renderSite: () => {} };
  fdoc.defaultView = fwin;
  fdoc._listeners = {};
  fdoc.addEventListener = (type, fn) => { (fdoc._listeners[type] = fdoc._listeners[type] || []).push(fn); };
  fdoc.fire = (type, event) => { (fdoc._listeners[type] || []).forEach(fn => fn(event || {})); };
  return { fdoc, fwin, hero, mask, h1, extraEl, frame: { contentDocument: fdoc, contentWindow: fwin } };
}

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

// --- (1) The clamp on a SCROLLED frame: the photo must stop at the -------
// --- visible top, not at the hero top above the screen --------------------

test('round6: dragging the mask on a scrolled frame stops at the visible top (desktop)', () => {
  const content = heroContent();
  // Live the canvas is scrolled when Ramses grabs the photo: the hero
  // top sits 200 px above the viewport, the banner's natural top at 400.
  const { fdoc, frame, mask } = makeRealFrameDoc({ heroTop: -200, maskTop: 400 });
  const { ctrl, doc, restore } = makeController(content, { frame });
  try {
    activateFrame(ctrl, frame);
    selectInLayers(ctrl, doc, 'Imagen del banner');
    // The hard drag to the top-left that went to Y -480/-495 live.
    dragThroughFrame(fdoc, mask, [500, 600], [-20, 70]);
    ctrl.saveNow();
    const entry = ctrl.getDraft().content.sections[0].data.layout.banner || {};
    assert.equal(entry.dx || 0, 0, 'the mask must stop at the left edge: ' + JSON.stringify(entry));
    // Top 0 in the viewport = dy -400 from its natural top of 400. The
    // section clamp alone would have let it run to dy -528 (top -128,
    // above the screen, covering the header).
    assert.equal(entry.dy || 0, -400, 'the mask must stop at the visible top, not above the screen: ' + JSON.stringify(entry));
  } finally { restore(); }
});

test('round6: dragging the mask on a scrolled frame stops at the visible top (phone)', () => {
  const content = heroContent();
  // Phone width and viewport: the banner is 358x342, hero top 100 px
  // above the screen, natural top 200.
  const { fdoc, frame, mask } = makeRealFrameDoc({ width: 358, height: 342, heroTop: -100, heroHeight: 300, maskTop: 200, vw: 390, vh: 500 });
  const { ctrl, doc, restore } = makeController(content, { frame });
  try {
    activateFrame(ctrl, frame);
    selectInLayers(ctrl, doc, 'Imagen del banner');
    // The hard drag that went to Y -172 live.
    dragThroughFrame(fdoc, mask, [179, 300], [-20, 30]);
    ctrl.saveNow();
    const entry = ctrl.getDraft().content.sections[0].data.layout.banner || {};
    assert.equal(entry.dx || 0, 0, 'the mask must stop at the left edge: ' + JSON.stringify(entry));
    assert.equal(entry.dy || 0, -200, 'the mask must stop at the visible top (dy -200), not run to -272: ' + JSON.stringify(entry));
  } finally { restore(); }
});

test('round6: dragging an extra on a scrolled frame stops at the visible top too', () => {
  const content = heroContent(null, [
    { id: 'ex-img', type: 'image', name: 'Foto extra', src: 'foto.jpg', geometry: { x: 40, y: 650, w: 280, h: 180, z: 1 } }
  ]);
  // Same scrolled frame as the desktop clamp test; the extra's viewport
  // rect is its section-relative y (650) plus the hero top (-200).
  const { fdoc, frame, extraEl } = makeRealFrameDoc({ heroTop: -200, maskTop: 400 });
  extraEl._rect = { left: 40, top: 450, width: 280, height: 180, right: 320, bottom: 630 };
  const { ctrl, doc, restore } = makeController(content, { frame });
  try {
    activateFrame(ctrl, frame);
    selectInLayers(ctrl, doc, 'Foto extra (imagen)');
    dragThroughFrame(fdoc, extraEl, [100, 500], [-400, 0]);
    ctrl.saveNow();
    const ex = ctrl.getDraft().content.sections[0].extras.find(e => e.id === 'ex-img');
    // Viewport top 0 = section-relative y 200 (hero top is at -200).
    assert.deepEqual([ex.geometry.x, ex.geometry.y], [0, 200],
      'the extra must stop at the visible top, not above the screen: ' + JSON.stringify(ex.geometry));
  } finally { restore(); }
});

// --- (2) "Restablecer tamaño" returns the EXACT size -----------------------

test('round6: imageResizeBox returns the exact size for a reset, the grid size for a drag', () => {
  assert.deepEqual(canvas.imageResizeBox(1101, 1100, 1052, Infinity, 544, true), { w: 1101, h: 544 },
    'the exact reset must give back 1101x544, not the grid 1104x544');
  assert.deepEqual(canvas.imageResizeBox(1101, 1100, 1052, Infinity, 544), { w: 1104, h: 544 },
    'a drag still snaps to the 8 px grid');
  assert.deepEqual(canvas.imageResizeBox(358, 1100, 1052, Infinity, 544, true), { w: 358, h: 342 },
    'the exact reset must give back 358x342, not the grid 360x344');
  // Round 7: the reset no longer computes a size from the live section
  // width at all (that computation is what produced the 3351x544 dead
  // reset on the round-6 desktop check — the section width is the
  // container width, not the photo's size). naturalSizeBox only
  // restores a published size, or clears to automatic.
  assert.deepEqual(canvas.naturalSizeBox('image', null), { w: null, h: null });
  assert.deepEqual(canvas.naturalSizeBox('image', { w: 1101, h: 544 }), { w: 1101, h: 544 });
});

test('round6: "Restablecer tamaño" on the banner clears to automatic when the site never stored a size (desktop)', () => {
  // The real flow (round 7): the published site has NO banner layout —
  // the banner is automatic, full section width — and the draft holds
  // Ramses's collapsed photo, 96x88 at X -112, Y -112. The reset must
  // clear the size override (back to automatic, the size as published),
  // not "restore" a size computed from the live canvas: that
  // computation read the 3351 px wide desktop container and left the
  // photo at 3351x544, looking dead (round-6 desktop check).
  const content = heroContent();
  const { frame } = makeRealFrameDoc({ width: 1101 });
  const { ctrl, doc, restore } = makeController(content, { frame });
  try {
    activateFrame(ctrl, frame);
    const draft = ctrl.getDraft();
    draft.content.sections[0].data.layout = draft.content.sections[0].data.layout || {};
    draft.content.sections[0].data.layout.banner = { w: 96, h: 88, dx: -112, dy: -112 };
    selectInLayers(ctrl, doc, 'Imagen del banner');
    const pane = renderInspector(ctrl, doc);
    clickInspectorButton(pane, 'Restablecer tamaño');
    const entry = ctrl.getDraft().content.sections[0].data.layout.banner;
    assert.deepEqual(entry, { dx: -112, dy: -112 },
      'the reset must clear the size to automatic, position untouched: ' + JSON.stringify(entry));
  } finally { restore(); }
});

test('round6: "Restablecer tamaño" on the banner restores a published size when the site stored one (desktop)', () => {
  // The other flow: the published site DID store a banner size
  // (800x400). The draft collapsed it to 96x88 — the reset restores
  // the published size, position untouched.
  const content = heroContent({ banner: { w: 800, h: 400 } });
  const { frame } = makeRealFrameDoc({ width: 1101 });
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

test('round6: "Restablecer tamaño" on the banner clears to automatic when the site never stored a size (phone)', () => {
  // Same real flow on phone: no published banner size, draft collapsed
  // to 96x88 — the reset clears to automatic, position untouched.
  const content = heroContent();
  const { frame } = makeRealFrameDoc({ width: 358, height: 342, heroHeight: 300, vw: 390, vh: 500 });
  const { ctrl, doc, restore } = makeController(content, { frame });
  try {
    activateFrame(ctrl, frame);
    const draft = ctrl.getDraft();
    draft.content.sections[0].data.layout = draft.content.sections[0].data.layout || {};
    draft.content.sections[0].data.layout.banner = { w: 96, h: 88, dx: 0, dy: 0 };
    selectInLayers(ctrl, doc, 'Imagen del banner');
    const pane = renderInspector(ctrl, doc);
    clickInspectorButton(pane, 'Restablecer tamaño');
    // The size must be cleared to automatic. The position was all
    // zeros, so the empty layout entry may be pruned entirely — what
    // matters is that no size (and no zoom/pan) is left behind.
    const layout = ctrl.getDraft().content.sections[0].data.layout || {};
    const entry = layout.banner || {};
    assert.equal(entry.w, undefined, 'no width must be left: ' + JSON.stringify(entry));
    assert.equal(entry.h, undefined, 'no height must be left: ' + JSON.stringify(entry));
    assert.equal(entry.zoom, undefined, 'no zoom must be left: ' + JSON.stringify(entry));
    assert.equal(entry.panX, undefined, 'no pan must be left: ' + JSON.stringify(entry));
  } finally { restore(); }
});

test('round6: "Restablecer tamaño" on an extra image restores its published size', () => {
  // Published (base): the extra photo at 1101x544. The draft shrunk it
  // to 96x88 — the reset restores the published geometry, position
  // untouched. (Round 7: the old expectation computed the size from
  // the live section width — the 3351 evidence refuted that.)
  const content = heroContent(null, [
    { id: 'ex-img', type: 'image', name: 'Foto extra', src: 'foto.jpg', geometry: { x: 40, y: 650, w: 1101, h: 544, z: 1 } }
  ]);
  const { frame } = makeRealFrameDoc({ width: 1101 });
  const { ctrl, doc, restore } = makeController(content, { frame });
  try {
    activateFrame(ctrl, frame);
    const draft = ctrl.getDraft();
    draft.content.sections[0].extras.find(e => e.id === 'ex-img').geometry = { x: 40, y: 650, w: 96, h: 88, z: 1 };
    selectInLayers(ctrl, doc, 'Foto extra (imagen)');
    const pane = renderInspector(ctrl, doc);
    clickInspectorButton(pane, 'Restablecer tamaño');
    const ex = ctrl.getDraft().content.sections[0].extras.find(e => e.id === 'ex-img');
    assert.deepEqual(ex.geometry, { x: 40, y: 650, w: 1101, h: 544, z: 1 },
      'the extra must be restored to its published size, position untouched: ' + JSON.stringify(ex.geometry));
  } finally { restore(); }
});

// --- (3) A corner drag resizes proportionally on desktop too --------------

test('round6: a horizontal corner drag resizes the banner proportionally (desktop)', () => {
  const content = heroContent();
  const { fdoc, frame, mask } = makeRealFrameDoc();
  const { ctrl, doc, restore } = makeController(content, { frame });
  try {
    activateFrame(ctrl, frame);
    selectInLayers(ctrl, doc, 'Imagen del banner');
    const ov = fdoc.getElementById('canvas-overlay');
    const se = ov.querySelectorAll('.canvas-handle').find(h => h.getAttribute('data-handle') === 'se');
    assert.ok(se, 'the selection must show its four handles');
    // The live desktop case: a mostly horizontal corner drag, 1101x544
    // -> 904x544 (width only, ratio 2.02 -> 1.66). The box must scale
    // as a whole by ONE factor from the box itself: 904 wide gives
    // 544 x 904/1104 = 445 (round 7: the height is the box ratio to
    // the pixel, not snapped to the 8 px grid — that snap is what
    // drifted it to 448 and, on the phone, drifted the ratio).
    dragThroughFrame(fdoc, se, [1104, 1144], [907, 1144]);
    ctrl.saveNow();
    const entry = ctrl.getDraft().content.sections[0].data.layout.banner || {};
    assert.equal(entry.w, 904, 'the width must follow the drag distance: ' + JSON.stringify(entry));
    assert.equal(entry.h, 445, 'the height must follow the width by one factor from the box, not stay pinned at the cap: ' + JSON.stringify(entry));
    assert.ok(Math.abs(entry.w / entry.h - 1104 / 544) < 0.02, 'the ratio must stay ~2.02: ' + JSON.stringify(entry));
    // And the photo must fill its frame while it is being resized: the
    // <img> keeps its 34rem cap, so without this it sticks out of the
    // shorter frame for the whole drag.
    const img = mask.querySelector('img');
    assert.ok(img, 'the banner must hold its photo');
    assert.equal(img.style.height, '100%', 'the photo must fill its frame height');
    assert.equal(img.style.maxHeight, 'none', 'the frame cap must not clip the photo');
  } finally { restore(); }
});

test('round6: widening a shrunk banner keeps the proportions too (552x528 -> 592x566)', () => {
  const content = heroContent({ banner: { w: 552, h: 528 } });
  const { fdoc, frame, mask } = makeRealFrameDoc();
  mask._rect = { left: 0, top: 600, width: 552, height: 528, right: 552, bottom: 1128 };
  const { ctrl, doc, restore } = makeController(content, { frame });
  try {
    activateFrame(ctrl, frame);
    selectInLayers(ctrl, doc, 'Imagen del banner');
    const ov = fdoc.getElementById('canvas-overlay');
    const se = ov.querySelectorAll('.canvas-handle').find(h => h.getAttribute('data-handle') === 'se');
    assert.ok(se, 'the selection must show its four handles');
    // Live this drag gave 592x544 (width +40, height +16): the height
    // stopped at the cap. Scaling the box as a whole by one factor
    // gives 592 wide, 528 x 592/552 = 566 (round 7: the height is the
    // box ratio to the pixel, not snapped to the 8 px grid — that snap
    // is what drifted it to 568 and, on the phone, drifted the ratio).
    dragThroughFrame(fdoc, se, [552, 1128], [592, 1128]);
    ctrl.saveNow();
    const entry = ctrl.getDraft().content.sections[0].data.layout.banner || {};
    assert.deepEqual({ w: entry.w, h: entry.h }, { w: 592, h: 566 },
      'width and height must grow together: ' + JSON.stringify(entry));
  } finally { restore(); }
});

test('round6: the renderer makes the banner photo fill its frame when it has a layout height', () => {
  const content = heroContent({ banner: { w: 904, h: 448 } });
  const doc = createMockDocument();
  const mount = doc.createElement('div');
  renderer.renderSite(content, mount, {});
  const mask = mount.querySelector('.mask');
  assert.ok(mask, 'the banner must render');
  const img = mask.querySelector('img');
  assert.ok(img, 'the banner must hold its photo');
  assert.equal(img.style.height, '100%', 'with a layout height the photo must fill its frame');
  assert.equal(img.style.maxHeight, 'none', 'with a layout height the 34rem cap must not clip it');
  // And with no layout height the photo renders exactly as before.
  const plain = heroContent();
  const doc2 = createMockDocument();
  const mount2 = doc2.createElement('div');
  renderer.renderSite(plain, mount2, {});
  const img2 = mount2.querySelector('.mask').querySelector('img');
  assert.ok(!img2.style.height, 'with no layout height the photo keeps its own rendering');
  assert.ok(!img2.style.maxHeight, 'with no layout height the cap stays in place');
});

// --- (4) The canvas adopts a form edit even with its own changes ---------

test('round6: syncWithSite merges a form title edit when the canvas only moved the banner', () => {
  const content = heroContent();
  const { fdoc, frame, mask } = makeRealFrameDoc();
  const { ctrl, doc, restore } = makeController(content, { frame });
  try {
    activateFrame(ctrl, frame);
    selectInLayers(ctrl, doc, 'Imagen del banner');
    // The canvas has its own change: the banner moved (the desktop live
    // case, where the form edit then showed the old title + warning).
    dragThroughFrame(fdoc, mask, [500, 800], [420, 720]);
    ctrl.saveNow();
    assert.deepEqual(ctrl.getDraft().content.sections[0].data.layout.banner, { dy: -80 });
    // The form edits the title meanwhile.
    content.sections[0].data.title = 'UNMASK THE GAME. PRUEBA SYNC';
    assert.equal(ctrl.syncWithSite(), true, 'the non-clashing form edit must merge');
    assert.equal(ctrl.getDraft().content.sections[0].data.title, 'UNMASK THE GAME. PRUEBA SYNC',
      'the new title must be visible when the canvas opens');
    assert.deepEqual(ctrl.getDraft().content.sections[0].data.layout.banner, { dy: -80 },
      'the canvas move must survive the merge');
    assert.equal(ctrl.getDraftStatus().status, 'ok', 'no warning for a clean merge');
  } finally { restore(); }
});

test('round6: syncWithSite still keeps the draft when a form edit really clashes with it', () => {
  const content = heroContent();
  const { fdoc, frame, h1 } = makeRealFrameDoc();
  const { ctrl, doc, restore } = makeController(content, { frame });
  try {
    activateFrame(ctrl, frame);
    selectInLayers(ctrl, doc, 'Título');
    dragThroughFrame(fdoc, h1, [500, 120], [580, 120]);
    ctrl.saveNow();
    // The canvas edits the title TEXT itself (Inspector), not just its
    // position — so the form editing the same text is a real clash.
    const pane = renderInspector(ctrl, doc);
    const textInput = pane.querySelectorAll('label')
      .filter(l => l.textContent === 'Texto')
      .map(l => l.childNodes.find(c => c.tagName === 'INPUT'))[0];
    assert.ok(textInput, 'the title Inspector must offer its text field');
    textInput.value = 'TÍTULO DEL LIENZO';
    textInput.fire('change');
    ctrl.saveNow();
    assert.equal(ctrl.getDraft().content.sections[0].data.title, 'TÍTULO DEL LIENZO');
    content.sections[0].data.title = 'UNMASK THE GAME. PRUEBA';
    assert.equal(ctrl.syncWithSite(), false, 'a clashing form edit must not be auto-merged');
    assert.equal(ctrl.getDraft().content.sections[0].data.title, 'TÍTULO DEL LIENZO',
      'the canvas text must stay untouched until the user decides');
    assert.equal(ctrl.getDraftStatus().status, 'stale', 'the stale warning must stay up for a real conflict');
  } finally { restore(); }
});

// --- Wiring: the new paths are in the code the form uses -------------------

test('round6: the canvas code carries the viewport clamp and the merge', () => {
  assert.ok(CANVAS_JS.includes('clampToVisibleViewport'), 'canvas.js must have the viewport clamp');
  assert.ok(CANVAS_JS.includes('rebaseDraft(draft.baseContent, baseContent(), draft.content)'),
    'syncWithSite must merge through rebaseDraft');
});
