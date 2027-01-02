'use strict';

// Video-feedback fix round 7 (Ramses, 2027-01-02 00:56 + 01:03 CST —
// live verification of Preview fg1dw2pij, commit 8e9bcb24, on desktop
// and on his phone; clamp Y and sync merge PASS on both widths, but
// the resize path is still broken, confirming his complaint):
//
// (1) ZOOM + FRAMING. He wants to zoom a photo so it shows a specific
// part, and left the choice to Andy. The Inspector gets a "Zoom de la
// foto" control (slider 50-200% + big -/+ buttons) that scales the
// photo INSIDE its box — the box does not change — and an "Encuadre"
// toggle: when on, dragging the photo pans the visible part inside
// its frame (the element itself does not move). Zoom/pan are stored
// per image (layout fields zoom/panX/panY) and the public page renders
// the same framed part.
// (2) 3351. Desktop: the Inspector read the banner as 3351x544 and
// corner drags never changed it; "Restablecer tamaño" left it at
// 3351x544. Root cause: the banner has NO layout entry in the
// published content.json (his own publish 5b1d016b) — its width is
// automatic (full section width) — so the Inspector's live-rect
// readout was the container width, not the photo's size, and the old
// reset computed its target from that live width. Fix: the reset
// restores the PUBLISHED size, or clears to automatic when the site
// never stored one; the readout says "automático" for an unstored
// image size and never shows a 0x0 rect as a size.
// (3) PROPORTIONS. Desktop corner drags only MOVED the photo: the
// old mouse hit test failed a few px off the dot (and the right
// handles sit off-screen on a very wide element). Phone: a diagonal
// drag shrank both sides by exactly 22 px (equal deltas, ratio
// drifted). Fix: a corner drag scales by ONE factor from the box
// itself (height = startH x newW / startW, to the pixel, width on
// the 8 px grid); the handle test is hit-test-first, distance-rule
// second (16 px mouse, 12 px touch).
// (4) EIGHT HANDLES, PowerPoint-style. Corners resize proportionally;
// top/bottom edges change height only, left/right edges change width
// only (images re-crop via cover, never stretch).
// (5) TWO-FINGER PINCH on touch resizes the box proportionally
// (around its center); the Inspector zoom slider stays the control
// for zooming INSIDE the frame.
// (6) DRAG-TO-MOVE ON TOUCH. One-finger body drag must move reliably:
// pointer identity (a second finger/palm cannot hijack the drag),
// the buttons===0 guard is mouse/pen only (touch browsers deliver
// moves with buttons 0 mid-drag), and a first touch on an unselected
// element selects AND starts the drag.
//
// These tests drive the REAL handlers on a frame that mimics the live
// hero structure (mask sibling of .hero, real computed style maxWidth
// '100%'), including a SCROLLED frame — the live canvas is scrolled when
// Ramses grabs the photo.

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

// --- Round-7 helpers -------------------------------------------------------

function findZoomSlider(pane) {
  const s = pane.querySelectorAll('input').find(i => i.type === 'range');
  assert.ok(s, 'the Inspector must offer a Zoom slider: ' +
    pane.querySelectorAll('input').map(i => i.type).join(', '));
  return s;
}

function findZoomButton(pane, label) {
  const b = pane.querySelectorAll('button').find(x => x.textContent === label);
  assert.ok(b, 'the Inspector must offer a "' + label + '" zoom button: ' +
    pane.querySelectorAll('button').map(x => x.textContent).join(', '));
  return b;
}

function findFramingCheckbox(pane) {
  const c = pane.querySelectorAll('input').find(i => i.type === 'checkbox');
  assert.ok(c, 'the Inspector must offer an Encuadre checkbox');
  return c;
}

function bannerEntry(ctrl) {
  const layout = ctrl.getDraft().content.sections[0].data.layout || {};
  return layout.banner || {};
}

function setZoom(ctrl, doc, value) {
  // Drive the real slider: 'input' applies live, 'change' saves.
  selectInLayers(ctrl, doc, 'Imagen del banner');
  const pane = renderInspector(ctrl, doc);
  const slider = findZoomSlider(pane);
  slider.value = String(value);
  slider.fire('input');
  slider.fire('change');
  ctrl.saveNow();
}

function enableFraming(ctrl, doc) {
  selectInLayers(ctrl, doc, 'Imagen del banner');
  const pane = renderInspector(ctrl, doc);
  const cb = findFramingCheckbox(pane);
  cb.checked = true;
  cb.fire('change');
}

function pinchThroughFrame(fdoc, target, p1from, p1to, p2from, p2to) {
  // Two-finger pinch: finger 1 down (starts the drag), finger 2 down
  // (starts the pinch), both fingers move, finger 1 lifts (commits).
  fdoc.fire('pointerdown', { target, clientX: p1from[0], clientY: p1from[1], pointerType: 'touch', pointerId: 1, preventDefault: () => {} });
  fdoc.fire('pointerdown', { target, clientX: p2from[0], clientY: p2from[1], pointerType: 'touch', pointerId: 2, preventDefault: () => {} });
  fdoc.fire('pointermove', { target, clientX: p1to[0], clientY: p1to[1], pointerType: 'touch', pointerId: 1, buttons: 1, preventDefault: () => {} });
  fdoc.fire('pointermove', { target, clientX: p2to[0], clientY: p2to[1], pointerType: 'touch', pointerId: 2, buttons: 1, preventDefault: () => {} });
  fdoc.fire('pointerup', { pointerType: 'touch', pointerId: 1 });
}

function touchDrag(fdoc, target, from, to, pointerId, buttons) {
  fdoc.fire('pointerdown', { target, clientX: from[0], clientY: from[1], pointerType: 'touch', pointerId: pointerId || 1, preventDefault: () => {} });
  fdoc.fire('pointermove', { target, clientX: to[0], clientY: to[1], pointerType: 'touch', pointerId: pointerId || 1, buttons: buttons === undefined ? 1 : buttons, preventDefault: () => {} });
  fdoc.fire('pointerup', { pointerType: 'touch', pointerId: pointerId || 1 });
}

// --- (1) The Inspector Zoom control ----------------------------------------

test('round7: the Inspector offers a Zoom control for the banner photo', () => {
  const content = heroContent();
  const { frame } = makeRealFrameDoc();
  const { ctrl, doc, restore } = makeController(content, { frame });
  try {
    activateFrame(ctrl, frame);
    selectInLayers(ctrl, doc, 'Imagen del banner');
    const pane = renderInspector(ctrl, doc);
    const slider = findZoomSlider(pane);
    assert.equal(slider.min, '50', 'the zoom must bottom out at 50%');
    assert.equal(slider.max, '200', 'the zoom must top out at 200%');
    assert.equal(slider.value, '100', 'the zoom starts at 100% (the photo as published)');
    findZoomButton(pane, '−');
    findZoomButton(pane, '+');
    assert.ok(pane.textContent.includes('Zoom de la foto'), 'the control must be labelled in his words');
    findFramingCheckbox(pane);
    assert.ok(pane.textContent.includes('Encuadre'), 'the framing toggle must be labelled Encuadre');
  } finally { restore(); }
});

test('round7: the zoom slider changes the zoom while the box size stays the same', () => {
  const content = heroContent();
  const { frame, mask } = makeRealFrameDoc();
  const { ctrl, doc, restore } = makeController(content, { frame });
  try {
    activateFrame(ctrl, frame);
    setZoom(ctrl, doc, 150);
    const entry = bannerEntry(ctrl);
    assert.equal(entry.zoom, 150, 'the zoom must be stored: ' + JSON.stringify(entry));
    assert.equal(entry.w, undefined, 'zooming must not write a width: the box does not change');
    assert.equal(entry.h, undefined, 'zooming must not write a height: the box does not change');
    // The photo is painted zoomed in place in the canvas.
    const img = mask.querySelector('img');
    assert.ok(img, 'the banner must hold its photo');
    assert.ok((img.style.transform || '').includes('scale(1.5)'),
      'the photo must be painted zoomed in place: ' + img.style.transform);
  } finally { restore(); }
});

test('round7: the zoom −/+ buttons step the zoom by 10', () => {
  const content = heroContent();
  const { frame } = makeRealFrameDoc();
  const { ctrl, doc, restore } = makeController(content, { frame });
  try {
    activateFrame(ctrl, frame);
    selectInLayers(ctrl, doc, 'Imagen del banner');
    const pane = renderInspector(ctrl, doc);
    findZoomButton(pane, '−').fire('click');
    assert.equal(bannerEntry(ctrl).zoom, 90, 'one tap on − must take 100% to 90%');
    findZoomButton(pane, '+').fire('click');
    findZoomButton(pane, '+').fire('click');
    assert.equal(bannerEntry(ctrl).zoom, 110, 'two taps on + must take 90% to 110%');
  } finally { restore(); }
});

test('round7: a zoom change appears in the review and the public page renders the same framed part', () => {
  const content = heroContent();
  const { frame } = makeRealFrameDoc();
  const { ctrl, doc, restore } = makeController(content, { frame });
  try {
    activateFrame(ctrl, frame);
    setZoom(ctrl, doc, 150);
    // The zoom must not be silently lost on "Aplicar" (the round-2
    // class of bug: a field the diff does not know is never saved).
    const changes = canvas.getPendingChanges(content, ctrl.getDraft().content);
    const labels = changes.map(c => canvas.diffLabel(c));
    assert.ok(labels.some(l => l.includes('Zoom')),
      'the zoom must appear in the review: ' + labels.join(' | '));
    const applied = canvas.applyChanges(content, changes);
    assert.equal(applied.sections[0].data.layout.banner.zoom, 150,
      'the zoom must land on the published content');
    // The public page renders the same framed part: the photo is
    // scaled inside its frame and the frame clips it.
    const doc2 = createMockDocument();
    const mount = doc2.createElement('div');
    renderer.renderSite(applied, mount, {});
    const mask = mount.querySelector('.mask');
    assert.ok(mask, 'the banner must render on the public page');
    const img = mask.querySelector('img');
    assert.ok(img, 'the banner must hold its photo');
    assert.ok((img.style.transform || '').includes('scale(1.5)'),
      'the public photo must be zoomed the same way: ' + img.style.transform);
    assert.equal(mask.style.overflow, 'hidden', 'the frame must clip the zoomed photo');
  } finally { restore(); }
});

test('round7: an unzoomed photo renders exactly as before (no transform, no clip)', () => {
  const content = heroContent();
  const doc = createMockDocument();
  const mount = doc.createElement('div');
  renderer.renderSite(content, mount, {});
  const img = mount.querySelector('.mask').querySelector('img');
  assert.ok(!img.style.transform, 'with no zoom the photo keeps its own rendering');
  assert.ok(!mount.querySelector('.mask').style.overflow, 'with no zoom the frame is not clipped');
});

// --- (2) Encuadre: panning inside the frame --------------------------------

test('round7: a pan drag in framing mode changes the visible part without moving the element', () => {
  const content = heroContent();
  const { fdoc, frame, mask } = makeRealFrameDoc();
  const { ctrl, doc, restore } = makeController(content, { frame });
  try {
    activateFrame(ctrl, frame);
    // There is nothing to pan into at 100%: zoom in first, then frame.
    setZoom(ctrl, doc, 150);
    enableFraming(ctrl, doc);
    // Drag the photo 100 px right, 50 px down inside its 1104x544 frame.
    touchDrag(fdoc, mask, [500, 800], [600, 850], 1);
    ctrl.saveNow();
    const entry = bannerEntry(ctrl);
    assert.equal(entry.panX, 9.1, 'the visible part must pan right by 100/1104 of the frame: ' + JSON.stringify(entry));
    assert.equal(entry.panY, 9.2, 'the visible part must pan down by 50/544 of the frame: ' + JSON.stringify(entry));
    assert.equal(entry.dx, undefined, 'the element itself must not move while framing');
    assert.equal(entry.dy, undefined, 'the element itself must not move while framing');
  } finally { restore(); }
});

test('round7: a normal drag with framing OFF still moves the element', () => {
  const content = heroContent();
  const { fdoc, frame, mask } = makeRealFrameDoc();
  const { ctrl, doc, restore } = makeController(content, { frame });
  try {
    activateFrame(ctrl, frame);
    selectInLayers(ctrl, doc, 'Imagen del banner');
    // No Encuadre, no zoom: the drag moves the photo. Up, not down:
    // the mask sits below the hero on an unscrolled frame, so a
    // downward drag would leave its section and the clamp rightly
    // holds it (round 4/5) — up keeps it covering the hero.
    touchDrag(fdoc, mask, [500, 800], [500, 750], 1);
    ctrl.saveNow();
    const entry = bannerEntry(ctrl);
    assert.equal(entry.dy, -48, 'the photo must move up with the finger: ' + JSON.stringify(entry));
    assert.equal(entry.panX, undefined, 'a move must not write a pan');
    assert.equal(entry.panY, undefined, 'a move must not write a pan');
  } finally { restore(); }
});

test('round7: the pan is clamped to what the zoom allows', () => {
  const content = heroContent();
  const { fdoc, frame, mask } = makeRealFrameDoc();
  const { ctrl, doc, restore } = makeController(content, { frame });
  try {
    activateFrame(ctrl, frame);
    setZoom(ctrl, doc, 150);
    enableFraming(ctrl, doc);
    // A huge drag: at 150% on the 1104x544 frame (photo 1100x1052)
    // the visible part can shift at most 25.0% sideways, 95.6% down.
    touchDrag(fdoc, mask, [500, 800], [1500, 1800], 1);
    ctrl.saveNow();
    const entry = bannerEntry(ctrl);
    assert.equal(entry.panX, 25, 'the pan must stop at the photo edge, not show background: ' + JSON.stringify(entry));
    assert.equal(entry.panY, 95.6, 'the pan must stop at the photo edge, not show background: ' + JSON.stringify(entry));
  } finally { restore(); }
});

test('round7: zooming out re-centers the pan', () => {
  const content = heroContent();
  const { frame } = makeRealFrameDoc();
  const { ctrl, doc, restore } = makeController(content, { frame });
  try {
    activateFrame(ctrl, frame);
    setZoom(ctrl, doc, 150);
    // Pan first (via the stored entry, as the drag test proves).
    const draft = ctrl.getDraft();
    draft.content.sections[0].data.layout.banner = { zoom: 150, panX: 20, panY: 40 };
    // Zoom back out to 100%: there is no overflow left to pan into.
    setZoom(ctrl, doc, 100);
    const entry = bannerEntry(ctrl);
    assert.equal(entry.zoom, undefined, '100% is the default and is not stored: ' + JSON.stringify(entry));
    assert.equal(entry.panX, undefined, 'the pan must be pulled back to center when zooming out');
    assert.equal(entry.panY, undefined, 'the pan must be pulled back to center when zooming out');
  } finally { restore(); }
});


// --- (3) Eight handles, PowerPoint-style -----------------------------------

test('round7: the selection shows eight handles (4 corners + 4 edges)', () => {
  const content = heroContent();
  const { fdoc, frame } = makeRealFrameDoc();
  const { ctrl, doc, restore } = makeController(content, { frame });
  try {
    activateFrame(ctrl, frame);
    selectInLayers(ctrl, doc, 'Imagen del banner');
    const ov = fdoc.getElementById('canvas-overlay');
    const handles = ov.querySelectorAll('.canvas-handle').filter(h => h.style.display !== 'none');
    assert.equal(handles.length, 8, 'all eight handles must be shown');
    const names = handles.map(h => h.getAttribute('data-handle')).sort();
    assert.deepEqual(names, ['e', 'n', 'ne', 'nw', 's', 'se', 'sw', 'w'],
      'the handles must be the 4 corners + the 4 edges: ' + names.join(', '));
  } finally { restore(); }
});

test('round7: the bottom edge changes height only', () => {
  const content = heroContent();
  const { fdoc, frame } = makeRealFrameDoc();
  const { ctrl, doc, restore } = makeController(content, { frame });
  try {
    activateFrame(ctrl, frame);
    selectInLayers(ctrl, doc, 'Imagen del banner');
    const ov = fdoc.getElementById('canvas-overlay');
    const s = ov.querySelectorAll('.canvas-handle').find(h => h.getAttribute('data-handle') === 's');
    assert.ok(s, 'the bottom edge handle must exist');
    // Drag the bottom edge up 144 px: the frame gets shorter, the
    // width stays — the photo re-crops inside it, it never stretches.
    dragThroughFrame(fdoc, s, [552, 1144], [552, 1000]);
    ctrl.saveNow();
    const entry = bannerEntry(ctrl);
    assert.equal(entry.h, 400, 'the height must follow the edge drag: ' + JSON.stringify(entry));
    assert.equal(entry.w, undefined, 'an edge drag must not write a width override for a built-in');
  } finally { restore(); }
});

test('round7: the right edge changes width only', () => {
  const content = heroContent();
  const { fdoc, frame } = makeRealFrameDoc();
  const { ctrl, doc, restore } = makeController(content, { frame });
  try {
    activateFrame(ctrl, frame);
    selectInLayers(ctrl, doc, 'Imagen del banner');
    const ov = fdoc.getElementById('canvas-overlay');
    const e = ov.querySelectorAll('.canvas-handle').find(h => h.getAttribute('data-handle') === 'e');
    assert.ok(e, 'the right edge handle must exist');
    // Drag the right edge in 204 px: the frame gets narrower, the
    // height stays 544 — the shape changes horizontally, like
    // PowerPoint, instead of scaling the whole box.
    dragThroughFrame(fdoc, e, [1104, 872], [900, 872]);
    ctrl.saveNow();
    const entry = bannerEntry(ctrl);
    assert.equal(entry.w, 904, 'the width must follow the edge drag: ' + JSON.stringify(entry));
    assert.equal(entry.h, 544, 'the height must stay put on a width edge: ' + JSON.stringify(entry));
  } finally { restore(); }
});

test('round7: a phone corner drag scales by one factor (no equal-delta drift)', () => {
  // The round-6 phone case: a diagonal drag shrank both sides by
  // exactly 22 px (358x342 -> 336x320, ratio 1.050 vs 1.047). A corner
  // drag must scale by ONE factor from the box itself: 336 wide gives
  // 342 x 336/358 = 321, ratio 1.047 — not 320.
  const content = heroContent();
  const { fdoc, frame } = makeRealFrameDoc({ width: 358, height: 342, heroHeight: 300, vw: 390, vh: 500 });
  const { ctrl, doc, restore } = makeController(content, { frame });
  try {
    activateFrame(ctrl, frame);
    selectInLayers(ctrl, doc, 'Imagen del banner');
    const ov = fdoc.getElementById('canvas-overlay');
    const se = ov.querySelectorAll('.canvas-handle').find(h => h.getAttribute('data-handle') === 'se');
    assert.ok(se, 'the corner handle must exist on phone width too');
    dragThroughFrame(fdoc, se, [358, 642], [336, 620]);
    ctrl.saveNow();
    const entry = bannerEntry(ctrl);
    assert.equal(entry.w, 336, 'the width must follow the drag: ' + JSON.stringify(entry));
    assert.equal(entry.h, 321, 'the height must follow by one factor, not by equal pixels: ' + JSON.stringify(entry));
    assert.ok(Math.abs(entry.w / entry.h - 358 / 342) < 0.005, 'the ratio must stay ~1.047: ' + JSON.stringify(entry));
  } finally { restore(); }
});

// --- (4) Two-finger pinch ---------------------------------------------------

test('round7: a two-finger pinch shrinks the photo proportionally around its center', () => {
  const content = heroContent();
  const { fdoc, frame, mask } = makeRealFrameDoc();
  const { ctrl, doc, restore } = makeController(content, { frame });
  try {
    activateFrame(ctrl, frame);
    selectInLayers(ctrl, doc, 'Imagen del banner');
    // Fingers 400 px apart, closing to 200 px: half the size.
    // 1104x544 -> 552x272, and the top-left moves by half the
    // shrinkage so the photo stays under the fingers.
    pinchThroughFrame(fdoc, mask, [400, 800], [500, 800], [800, 800], [700, 800]);
    ctrl.saveNow();
    const entry = bannerEntry(ctrl);
    assert.deepEqual({ w: entry.w, h: entry.h }, { w: 552, h: 272 },
      'the pinch must resize the box proportionally: ' + JSON.stringify(entry));
    assert.equal(entry.dx, 280, 'the photo must stay centered under the fingers (dx): ' + JSON.stringify(entry));
    assert.equal(entry.dy, 136, 'the photo must stay centered under the fingers (dy): ' + JSON.stringify(entry));
  } finally { restore(); }
});

test('round7: a second finger on a text element does not start a pinch', () => {
  const content = heroContent();
  const { fdoc, frame, h1 } = makeRealFrameDoc();
  const { ctrl, doc, restore } = makeController(content, { frame });
  try {
    activateFrame(ctrl, frame);
    selectInLayers(ctrl, doc, 'Título');
    // Finger 1 drags the title; finger 2 just rests on the screen.
    fdoc.fire('pointerdown', { target: h1, clientX: 500, clientY: 130, pointerType: 'touch', pointerId: 1, preventDefault: () => {} });
    fdoc.fire('pointerdown', { target: h1, clientX: 600, clientY: 130, pointerType: 'touch', pointerId: 2, preventDefault: () => {} });
    fdoc.fire('pointermove', { target: h1, clientX: 520, clientY: 140, pointerType: 'touch', pointerId: 1, buttons: 1, preventDefault: () => {} });
    fdoc.fire('pointerup', { pointerType: 'touch', pointerId: 1 });
    ctrl.saveNow();
    const entry = ctrl.getDraft().content.sections[0].data.layout.title || {};
    assert.equal(entry.dx, 24, 'the title must follow finger 1: ' + JSON.stringify(entry));
    assert.equal(entry.dy, 12, 'the title must follow finger 1: ' + JSON.stringify(entry));
    assert.equal(entry.w, undefined, 'a second finger must never resize a non-photo');
    assert.equal(entry.h, undefined, 'a second finger must never resize a non-photo');
  } finally { restore(); }
});

// --- (5) Drag-to-move on touch ----------------------------------------------

test('round7: a first touch on an unselected photo selects it AND drags it', () => {
  const content = heroContent();
  const { fdoc, frame, mask } = makeRealFrameDoc();
  const { ctrl, doc, restore } = makeController(content, { frame });
  try {
    activateFrame(ctrl, frame);
    // Nothing selected: one touch-and-drag, up, must move the photo.
    touchDrag(fdoc, mask, [500, 800], [500, 750], 1);
    ctrl.saveNow();
    const entry = bannerEntry(ctrl);
    assert.equal(entry.dy, -48, 'the photo must move with the first touch: ' + JSON.stringify(entry));
    // And the photo is now the selection: its Inspector shows the Zoom.
    const pane = renderInspector(ctrl, doc);
    assert.ok(pane.textContent.includes('Zoom de la foto'), 'the touch must have selected the photo');
  } finally { restore(); }
});

test('round7: a move from a second pointer never hijacks the drag', () => {
  const content = heroContent();
  const { fdoc, frame, mask } = makeRealFrameDoc();
  const { ctrl, doc, restore } = makeController(content, { frame });
  try {
    activateFrame(ctrl, frame);
    selectInLayers(ctrl, doc, 'Imagen del banner');
    fdoc.fire('pointerdown', { target: mask, clientX: 500, clientY: 800, pointerType: 'touch', pointerId: 1, preventDefault: () => {} });
    fdoc.fire('pointermove', { target: mask, clientX: 500, clientY: 750, pointerType: 'touch', pointerId: 1, buttons: 1, preventDefault: () => {} });
    // A second finger (or a palm) resting on the screen sends a wild
    // move: it must be ignored, or the photo jumps to the other finger.
    fdoc.fire('pointermove', { target: mask, clientX: 100, clientY: 100, pointerType: 'touch', pointerId: 2, buttons: 1, preventDefault: () => {} });
    fdoc.fire('pointerup', { pointerType: 'touch', pointerId: 1 });
    ctrl.saveNow();
    const entry = bannerEntry(ctrl);
    assert.equal(entry.dy, -48, 'the drag must follow finger 1 only: ' + JSON.stringify(entry));
  } finally { restore(); }
});

test('round7: a touch move with buttons 0 does not cancel the drag', () => {
  const content = heroContent();
  const { fdoc, frame, mask } = makeRealFrameDoc();
  const { ctrl, doc, restore } = makeController(content, { frame });
  try {
    activateFrame(ctrl, frame);
    selectInLayers(ctrl, doc, 'Imagen del banner');
    // Some touch browsers deliver moves with buttons 0 mid-drag; the
    // old blanket guard killed the drag halfway, so the photo stopped
    // moving. The guard is mouse/pen only now.
    touchDrag(fdoc, mask, [500, 800], [500, 750], 1, 0);
    ctrl.saveNow();
    const entry = bannerEntry(ctrl);
    assert.equal(entry.dy, -48, 'the drag must survive a buttons-0 touch move: ' + JSON.stringify(entry));
  } finally { restore(); }
});

test('round7: a body press near a handle moves, never resizes', () => {
  const content = heroContent();
  const { fdoc, frame, mask } = makeRealFrameDoc();
  const { ctrl, doc, restore } = makeController(content, { frame });
  try {
    activateFrame(ctrl, frame);
    selectInLayers(ctrl, doc, 'Imagen del banner');
    // A press just inside the top-right corner — next to the corner
    // handle, but on the photo body — must move the photo, not grab
    // the handle.
    touchDrag(fdoc, mask, [1084, 620], [1084, 570], 1);
    ctrl.saveNow();
    const entry = bannerEntry(ctrl);
    assert.equal(entry.dy, -48, 'a body press must move: ' + JSON.stringify(entry));
    assert.equal(entry.w, undefined, 'a body press must never resize');
    assert.equal(entry.h, undefined, 'a body press must never resize');
  } finally { restore(); }
});

// --- (6) Reset-size and the readout ------------------------------------------

test('round7: "Restablecer tamaño" clears the zoom and pan and restores the published size', () => {
  const content = heroContent({ banner: { w: 800, h: 400 } });
  const { frame } = makeRealFrameDoc();
  const { ctrl, doc, restore } = makeController(content, { frame });
  try {
    activateFrame(ctrl, frame);
    const draft = ctrl.getDraft();
    draft.content.sections[0].data.layout.banner = { w: 96, h: 88, dx: -112, dy: -112, zoom: 150, panX: 10, panY: 5 };
    selectInLayers(ctrl, doc, 'Imagen del banner');
    const pane = renderInspector(ctrl, doc);
    clickInspectorButton(pane, 'Restablecer tamaño');
    const entry = bannerEntry(ctrl);
    assert.deepEqual(entry, { w: 800, h: 400, dx: -112, dy: -112 },
      'one tap must put the photo fully back as published — size, zoom and pan: ' + JSON.stringify(entry));
  } finally { restore(); }
});

test('round7: the readout says "automático" for an unstored image size and never "0×0"', () => {
  const content = heroContent();
  const { frame, mask } = makeRealFrameDoc();
  const { ctrl, doc, restore } = makeController(content, { frame });
  try {
    activateFrame(ctrl, frame);
    selectInLayers(ctrl, doc, 'Imagen del banner');
    let pane = renderInspector(ctrl, doc);
    assert.ok(pane.textContent.includes('Tamaño: automático'),
      'an image with no stored size must read as automatic, not as the container width: ' + pane.textContent);
    assert.ok(!pane.textContent.includes('0 × 0'), 'the readout must never show a 0x0 size');
    // The 0x0 case itself: the frame mid-switch, not laid out — the
    // photo still renders big, so the readout must not claim 0x0.
    mask._rect = { left: 0, top: 0, width: 0, height: 0, right: 0, bottom: 0 };
    pane = renderInspector(ctrl, doc);
    assert.ok(pane.textContent.includes('Tamaño: automático'),
      'a 0x0 rect is "no measurement", not a size: ' + pane.textContent);
    assert.ok(!pane.textContent.includes('0 × 0'), 'a 0x0 rect must never be shown as the size');
  } finally { restore(); }
});
