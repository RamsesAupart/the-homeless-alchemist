'use strict';

// Video-feedback fix round 4 (Ramses, 2027-01-01 21:34 CST — he tried the
// half-split himself on his phone, Preview cf9vonms6):
// the photo DID move, but it flew off-canvas (X -448, Y -143 — a huge
// photo, and a finger drag moves hundreds of px at once), and a handle
// grab by accident collapsed it to the 96x88 minimum where it vanished
// (X -112, Y -112), with no way to get its size back except discarding
// the whole draft. His words: "Mira, mira lo que pasa cuando trato de
// mover la imagen... hasta qué punto se empieza a ver... ¿qué pedo?
// ¿Se ve? A la imagen."
// (1) a dragged element cannot leave its section (clamped inside it).
// (2) on touch only a deliberate grab directly on a yellow handle
// resizes: a press on the element body always moves it, even right
// after a resize; handles stay big enough to grab on purpose.
// (3) a "Restablecer tamaño" button in the Inspector restores the
// element's natural/base size with one tap, without moving it and
// without discarding the draft.

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const schema = require('../shared/schema.js');
const renderer = require('../shared/renderer.js');
const canvas = require('../admin/canvas.js');

const ROOT = path.resolve(__dirname, '..');
const CANVAS_JS = fs.readFileSync(path.join(ROOT, 'admin', 'canvas.js'), 'utf8');

// --- Mock DOM (round-3 harness, extended: attribute selectors,
// getBoundingClientRect, parent tracking and closest()) ---------------------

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
    if (selector.startsWith('.')) return node.className.split(/\s+/).includes(selector.slice(1));
    const attr = /^\[([\w-]+)="([^"]*)"\]$/.exec(selector);
    if (attr) return node.getAttribute(attr[1]) === attr[2];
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

// A fake iframe document: a section 1104px wide with one element per
// case in it. The photo elements show the mask photo (1100x1052
// natural, 34rem max-height cap, like the real banner) so photoMetrics
// finds it; the title element has no photo.
function makeFrameDoc() {
  const fdoc = createMockDocument();
  const section = fdoc.createElement('section');
  section._rect = { left: 0, top: 0, width: 1104, height: 900, right: 1104, bottom: 900 };
  fdoc.body.appendChild(section);
  function frameEl(canvasId, withPhoto) {
    const el = fdoc.createElement('div');
    el.setAttribute('data-canvas-id', canvasId);
    el._rect = { left: 0, top: 544, width: 96, height: 88, right: 96, bottom: 632 };
    if (withPhoto) {
      const img = fdoc.createElement('img');
      img.naturalWidth = 1100;
      img.naturalHeight = 1052;
      el.appendChild(img);
    }
    section.appendChild(el);
    return el;
  }
  const bannerEl = frameEl('hero:banner', true);
  const extraEl = frameEl('hero:extra-ex-img', true);
  const titleEl = frameEl('hero:title', false);
  const fwin = {
    innerWidth: 1200,
    getComputedStyle: () => ({ maxWidth: 'none', maxHeight: '544px' })
  };
  return { fdoc, section, bannerEl, extraEl, titleEl, fwin, frame: { contentDocument: fdoc, contentWindow: fwin } };
}

function heroContent(layoutBanner, extras) {
  return schema.normalizeContentV2({
    schemaVersion: 2,
    site: { title: 'T' },
    sections: [
      { id: 'hero', kind: 'hero', title: 'HERO', data: {
        title: 'HERO', lines: ['Línea uno'],
        buttons: [{ id: 'hero-btn-1', label: 'Ir', href: '#welcome', style: 'gold', size: 'medium', shape: 'pill', shadow: 'soft' }],
        banner: { src: 'mask.jpg', alt: 'Foto del banner' },
        layout: layoutBanner || {}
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

// --- (1) A dragged element cannot leave its section --------------------------

test('round4: clampBoxInSection keeps a dragged box inside its section', () => {
  const section = { left: 0, top: 0, width: 1104, height: 900 };
  // Already inside: unchanged.
  assert.deepEqual(canvas.clampBoxInSection(100, 100, 200, 100, section), { x: 100, y: 100 });
  // Ramses's case: the mask at X -448, Y -143 comes back to the corner.
  assert.deepEqual(canvas.clampBoxInSection(-448, -143, 954, 544, section), { x: 0, y: 0 });
  // Past the right/bottom edges: pulled back flush with them.
  assert.deepEqual(canvas.clampBoxInSection(1000, 850, 200, 100, section), { x: 904, y: 800 });
  // Exactly on the edges stays.
  assert.deepEqual(canvas.clampBoxInSection(0, 0, 200, 100, section), { x: 0, y: 0 });
  assert.deepEqual(canvas.clampBoxInSection(904, 800, 200, 100, section), { x: 904, y: 800 });
  // Bigger than the section: it can slide but must keep covering it.
  assert.deepEqual(canvas.clampBoxInSection(-448, 0, 1200, 100, section), { x: -96, y: 0 });
  assert.deepEqual(canvas.clampBoxInSection(500, 0, 1200, 100, section), { x: 0, y: 0 });
  // A section offset from the viewport origin is honored.
  assert.deepEqual(
    canvas.clampBoxInSection(-50, -50, 100, 100, { left: 200, top: 100, width: 800, height: 600 }),
    { x: 200, y: 100 });
  // No section rect: the box is returned as-is.
  assert.deepEqual(canvas.clampBoxInSection(-448, -143, 954, 544, null), { x: -448, y: -143 });
});

test('round4: moveDrag clamps the box to the section (source)', () => {
  assert.ok(CANVAS_JS.includes('function clampBoxInSection'), 'the clamp helper must exist');
  assert.ok(CANVAS_JS.includes('function clampMoveToSection'), 'moveDrag must use a section clamp helper');
  const move = CANVAS_JS.slice(CANVAS_JS.indexOf('function moveDrag'));
  assert.ok(move.includes('clampBoxInSection(snapped.x, snapped.y'),
    'moveDrag must clamp the snapped box before committing it');
});

// --- (2) On touch only a deliberate handle grab resizes ----------------------

test('round4: nearestHandleCenter only counts a press close to a handle center', () => {
  const points = [
    { x: 100, y: 100, handle: 'nw' },
    { x: 300, y: 100, handle: 'ne' },
    { x: 100, y: 300, handle: 'sw' },
    { x: 300, y: 300, handle: 'se' }
  ];
  // Ramses's case: his finger landed ~20 px from the top-right corner
  // while moving the photo — that must MOVE, not resize.
  assert.equal(canvas.nearestHandleCenter(points, 320, 100, 12), null);
  assert.equal(canvas.nearestHandleCenter(points, 280, 100, 12), null);
  assert.equal(canvas.nearestHandleCenter(points, 300, 120, 12), null);
  // A deliberate grab on the dot (within 12 px of its center) resizes.
  assert.equal(canvas.nearestHandleCenter(points, 300, 100, 12), 'ne');
  assert.equal(canvas.nearestHandleCenter(points, 308, 104, 12), 'ne');
  assert.equal(canvas.nearestHandleCenter(points, 100, 300, 12), 'sw');
  // The nearest handle wins when two are in range.
  assert.equal(canvas.nearestHandleCenter(
    [{ x: 100, y: 100, handle: 'a' }, { x: 120, y: 100, handle: 'b' }], 115, 100, 12), 'b');
  // No handles: nothing to grab.
  assert.equal(canvas.nearestHandleCenter([], 100, 100, 12), null);
});

test('round4: onPointerDown decides the mode from the press alone, touch by handle distance', () => {
  assert.ok(CANVAS_JS.includes('function handleAtPoint'), 'the press-to-handle helper must exist');
  assert.ok(CANVAS_JS.includes('const handleEl = handleAtPoint(e)'),
    'onPointerDown must decide the drag mode through handleAtPoint');
  assert.ok(CANVAS_JS.includes('TOUCH_HANDLE_RADIUS_PX = 12'),
    'the touch grab radius must be 12 px from the handle center');
  const at = CANVAS_JS.slice(CANVAS_JS.indexOf('function handleAtPoint'));
  // Round 7 unified the rule: mouse/pen measure the distance to each
  // handle center too (16 px), instead of a hit test alone — the old
  // hit test failed when the element was wider than the viewport (the
  // 3351 desktop banner: a press a few px off the dot silently became a
  // move). Touch keeps its 12 px center rule.
  assert.ok(at.includes('nearestHandleCenter(points, e.clientX, e.clientY, radius)'),
    'the press must measure the distance to each handle center');
  assert.ok(at.includes("h.style.display !== 'none'"),
    'hidden handles must not count as grab targets');
  // A touch on a handle's outer ring still moves the selected element
  // instead of deselecting it.
  const down = CANVAS_JS.slice(CANVAS_JS.indexOf('function onPointerDown'));
  assert.ok(down.includes("e.target.closest('.canvas-handle')"),
    'a touch on a handle outer ring must fall back to the selected element');
  assert.ok(down.includes("mode: handleEl ? 'resize' : (framing ? 'pan' : 'move')"),
    'the mode must still come from the press alone: handle = resize, element = move (pan only when Encuadre is on)');
});

test('round4: the touch handles are big enough to aim at on a phone', () => {
  assert.ok(CANVAS_JS.includes("width: 32px; height: 32px; margin: -16px 0 0 -16px"),
    'the coarse-pointer handles must be 32 px wide so a finger can aim at them on purpose');
});

// --- (3) "Restablecer tamaño" ------------------------------------------------

test('round4: naturalSizeBox restores the published size, or automatic when the site never stored one', () => {
  // Round 7 changed the semantics (see the 3351 evidence from the
  // round-6 desktop check): the old version computed a size from the
  // live section width, but that width is the container width, not the
  // photo's size — on a 3351 px wide desktop canvas it "restored"
  // 3351x544, the size the photo already had, and looked dead. The
  // reset now restores what the site published, or clears to automatic
  // when the site never stored a size.
  // No published size: automatic (clear the override).
  assert.deepEqual(canvas.naturalSizeBox('image', null), { w: null, h: null });
  // A published size wins.
  assert.deepEqual(canvas.naturalSizeBox('image', { w: 800, h: 400 }), { w: 800, h: 400 });
  // Text: the published size, or automatic when the site never stored one.
  assert.deepEqual(canvas.naturalSizeBox('text', { dx: -12, dy: -1, w: 600, h: 80 }), { w: 600, h: 80 });
  assert.deepEqual(canvas.naturalSizeBox('text', { dx: -12, dy: -1 }), { w: null, h: null });
});

test('round4: the layout Inspector offers "Restablecer tamaño" next to "Restablecer posición"', () => {
  const { ctrl, doc, restore } = makeController(heroContent());
  try {
    const layers = doc.createElement('div');
    ctrl.renderLayersInto(layers);
    clickLayer(layers, 'Imagen del banner');
    const pane = renderInspector(ctrl, doc);
    const labels = pane.querySelectorAll('button').map(b => b.textContent);
    assert.ok(labels.includes('Restablecer tamaño'), 'the layout Inspector must offer "Restablecer tamaño": ' + labels.join(', '));
    assert.ok(labels.includes('Restablecer posición'), 'the position reset must stay next to it');
    assert.ok(labels.indexOf('Restablecer tamaño') > labels.indexOf('Restablecer posición') - 2,
      'the size reset must sit next to the position reset');
  } finally { restore(); }
});

test('round4: the extra Inspector offers "Restablecer tamaño" too', () => {
  const { ctrl, doc, restore } = makeController(heroContent(null, [
    { id: 'ex-img', type: 'image', name: 'Foto extra', src: 'foto.jpg', geometry: { x: 40, y: 208, w: 200, h: 150, z: 1 } }
  ]));
  try {
    const layers = doc.createElement('div');
    ctrl.renderLayersInto(layers);
    clickLayer(layers, 'Foto extra (imagen)');
    const pane = renderInspector(ctrl, doc);
    const labels = pane.querySelectorAll('button').map(b => b.textContent);
    assert.ok(labels.includes('Restablecer tamaño'), 'the extra Inspector must offer "Restablecer tamaño": ' + labels.join(', '));
  } finally { restore(); }
});

test('round4: "Restablecer tamaño" brings the collapsed mask back to the published size without moving it', () => {
  // Published (base): the banner at 800x400. The draft holds Ramses's
  // collapsed photo: 96x88 at X -112, Y -112.
  const content = heroContent({ banner: { w: 800, h: 400 } });
  const { frame } = makeFrameDoc();
  const { ctrl, doc, restore } = makeController(content, { frame });
  try {
    const draft = ctrl.getDraft();
    draft.content.sections[0].data.layout.banner = { w: 96, h: 88, dx: -112, dy: -112 };
    const layers = doc.createElement('div');
    ctrl.renderLayersInto(layers);
    clickLayer(layers, 'Imagen del banner');
    const pane = renderInspector(ctrl, doc);
    clickInspectorButton(pane, 'Restablecer tamaño');
    const entry = ctrl.getDraft().content.sections[0].data.layout.banner;
    // Round 7: the reset restores the PUBLISHED size (800x400), not a
    // size computed from the live section width — that computation is
    // what produced the 3351x544 dead reset on the round-6 desktop
    // check (the section width is the container width, not the
    // photo's size).
    assert.deepEqual(entry, { w: 800, h: 400, dx: -112, dy: -112 },
      'the size must be restored to the published size, the position untouched: ' + JSON.stringify(entry));
  } finally { restore(); }
});

test('round4: "Restablecer tamaño" on an extra image restores its published size without moving it', () => {
  // Published (base): the extra photo at 800x400. The draft shrunk it
  // to 96x88 at X -112, Y -112.
  const content = heroContent(null, [
    { id: 'ex-img', type: 'image', name: 'Foto extra', src: 'foto.jpg', geometry: { x: -112, y: -112, w: 800, h: 400, z: 1 } }
  ]);
  const { frame } = makeFrameDoc();
  const { ctrl, doc, restore } = makeController(content, { frame });
  try {
    const draft = ctrl.getDraft();
    draft.content.sections[0].extras.find(e => e.id === 'ex-img').geometry = { x: -112, y: -112, w: 96, h: 88, z: 1 };
    const layers = doc.createElement('div');
    ctrl.renderLayersInto(layers);
    clickLayer(layers, 'Foto extra (imagen)');
    const pane = renderInspector(ctrl, doc);
    clickInspectorButton(pane, 'Restablecer tamaño');
    const ex = ctrl.getDraft().content.sections[0].extras.find(e => e.id === 'ex-img');
    assert.deepEqual(ex.geometry, { x: -112, y: -112, w: 800, h: 400, z: 1 },
      'the extra photo must be restored to its published size, the position untouched: ' + JSON.stringify(ex.geometry));
  } finally { restore(); }
});

test('round4: "Restablecer tamaño" on a text box clears the size override and keeps its place', () => {
  // Published: the title only moved (-12, -1), never resized. The draft
  // narrowed it to 96px wide.
  const content = heroContent({ title: { dx: -12, dy: -1 } });
  const { frame } = makeFrameDoc();
  const { ctrl, doc, restore } = makeController(content, { frame });
  try {
    const draft = ctrl.getDraft();
    draft.content.sections[0].data.layout.title = { dx: -12, dy: -1, w: 96 };
    const layers = doc.createElement('div');
    ctrl.renderLayersInto(layers);
    clickLayer(layers, 'Título');
    const pane = renderInspector(ctrl, doc);
    clickInspectorButton(pane, 'Restablecer tamaño');
    const entry = ctrl.getDraft().content.sections[0].data.layout.title;
    assert.deepEqual(entry, { dx: -12, dy: -1 },
      'the size override must be cleared, the moved position kept: ' + JSON.stringify(entry));
  } finally { restore(); }
});

test('round4: resetSizeSelected never writes a position field (source)', () => {
  const fn = CANVAS_JS.slice(CANVAS_JS.indexOf('function resetSizeSelected'));
  const end = fn.indexOf('\n    function ');
  const body = end >= 0 ? fn.slice(0, end) : fn;
  assert.ok(body.includes('function resetSizeSelected'), 'the reset helper must exist');
  assert.ok(body.includes("setLayoutField(parsed.sectionId, parsed.key, 'w'"),
    'the reset must write the width');
  assert.ok(body.includes("setLayoutField(parsed.sectionId, parsed.key, 'h'"),
    'the reset must write the height');
  assert.ok(!body.includes("'dx'") && !body.includes("'dy'"),
    'the reset must never touch the position fields');
  assert.ok(!body.includes('discardDraft'),
    'the reset must not discard the draft');
  assert.ok(body.includes('saveSoon()'), 'the reset must save the draft');
  assert.ok(body.includes('renderCanvas()'), 'the reset must repaint the canvas');
});
