'use strict';

// Video-feedback fix round 3 (Ramses, 2027-01-01 20:50 CST — things he
// expected Andy to have noticed while using the panel):
// (1) the numeric X/Y/Ancho/Alto boxes go away from the Inspector —
// Ramses never uses them; position/size show as plain text that fills
// itself in when he drags or resizes.
// (2) resizing an image must scale the WHOLE photo at its original
// proportions — the old code took the height from the box, whose height
// was already the mask max-height crop, so the photo looked like a zoom
// into one part.
// (3) after a resize the drag must release cleanly: a drag on the image
// itself moves it, and only a deliberate grab of a yellow handle resizes.

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const schema = require('../shared/schema.js');
const renderer = require('../shared/renderer.js');
const canvas = require('../admin/canvas.js');

const ROOT = path.resolve(__dirname, '..');
const CANVAS_JS = fs.readFileSync(path.join(ROOT, 'admin', 'canvas.js'), 'utf8');

// --- Mock DOM (copied from the round-2 harness) ------------------------------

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
      this.style = new MockStyle();
      this.ownerDocument = doc;
      this._text = '';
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
  const frame = { contentDocument: null, contentWindow: null };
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
  return { ctrl, doc, restore() { if (prevDoc === undefined) delete global.document; else global.document = prevDoc; if (prevWindow === undefined) delete global.window; else global.window = prevWindow; } };
}

function inspectorContent() {
  return schema.normalizeContentV2({
    schemaVersion: 2,
    site: { title: 'T' },
    sections: [
      { id: 'hero', kind: 'hero', title: 'HERO', data: {
        title: 'HERO', lines: ['Línea uno'],
        buttons: [{ id: 'hero-btn-1', label: 'Ir', href: '#welcome', style: 'gold', size: 'medium', shape: 'pill', shadow: 'soft' }],
        banner: { src: 'mask.jpg', alt: 'Foto del banner' }
      }, extras: [
        { id: 'ex-img', type: 'image', name: 'Foto extra', src: 'foto.jpg', geometry: { x: 40, y: 208, w: 200, h: 150, z: 1 } },
        { id: 'ex-btn', type: 'button', name: 'Botón extra', content: 'Ir', link: '#x', geometry: { x: 40, y: 40, w: 200, h: 56, z: 2 } }
      ] }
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

function inspectorLabels(pane) {
  return pane.querySelectorAll('label').map(l => l.textContent);
}

function readoutText(pane) {
  const notes = pane.querySelectorAll('.status-note');
  const read = notes.find(n => /^(Posición|Desplazamiento):/.test(n.textContent));
  assert.ok(read, 'the Inspector must show a plain-text position/size readout: ' + notes.map(n => n.textContent).join(' | '));
  return read.textContent;
}

// --- (1) No numeric position/size boxes in the Inspector ---------------------

test('round3: the layout Inspector has no X/Y/width/height number boxes, only a plain-text readout', () => {
  const { ctrl, doc, restore } = makeController(inspectorContent());
  try {
    const layers = doc.createElement('div');
    ctrl.renderLayersInto(layers);
    clickLayer(layers, 'Título');
    const pane = renderInspector(ctrl, doc);
    const labels = inspectorLabels(pane);
    for (const bad of ['X (px', 'Y (px', 'Ancho', 'Alto']) {
      assert.ok(!labels.some(l => l.startsWith(bad)), 'the Inspector must not offer a "' + bad + '" box: ' + labels.join(', '));
    }
    // Any number input left must be the layer (Capa) or text-size one —
    // never a position/size box.
    const numberLabels = pane.querySelectorAll('label')
      .filter(l => { const inp = l.querySelector('input'); return inp && inp.type === 'number'; })
      .map(l => l.textContent);
    assert.ok(numberLabels.length > 0, 'the Inspector must still offer the layer field');
    assert.ok(numberLabels.every(t => t.startsWith('Capa') || t.startsWith('Tamaño texto')),
      'every number input must be layer or text size, not position/size: ' + numberLabels.join(', '));
    const text = readoutText(pane);
    assert.ok(/Tamaño:/.test(text), 'the readout must show the size: ' + text);
    assert.ok(!pane.querySelectorAll('.status-note').some(n => n.textContent === text && n.querySelectorAll('input').length),
      'the readout must be plain text, not a box');
    assert.ok(labels.some(l => l.startsWith('Texto')), 'the Texto field must stay');
    assert.ok(labels.some(l => l.startsWith('Capa')), 'the layer (Capa) field must stay');
  } finally { restore(); }
});

test('round3: the extra Inspector has no X/Y/width/height number boxes either', () => {
  const { ctrl, doc, restore } = makeController(inspectorContent());
  try {
    const layers = doc.createElement('div');
    ctrl.renderLayersInto(layers);
    clickLayer(layers, 'Foto extra (imagen)');
    const pane = renderInspector(ctrl, doc);
    const labels = inspectorLabels(pane);
    for (const bad of ['X (px', 'Y (px', 'Ancho', 'Alto']) {
      assert.ok(!labels.some(l => l.startsWith(bad)), 'the extra Inspector must not offer a "' + bad + '" box: ' + labels.join(', '));
    }
    const numberLabels = pane.querySelectorAll('label')
      .filter(l => { const inp = l.querySelector('input'); return inp && inp.type === 'number'; })
      .map(l => l.textContent);
    assert.ok(numberLabels.length > 0, 'the extra Inspector must still offer the layer field');
    assert.ok(numberLabels.every(t => t.startsWith('Capa') || t.startsWith('Tamaño texto')),
      'every number input must be layer or text size, not position/size: ' + numberLabels.join(', '));
    const text = readoutText(pane);
    assert.ok(text.includes('Posición: X 40 · Y 208'), 'the readout must show the stored position: ' + text);
    assert.ok(text.includes('Tamaño: 200 × 150 px'), 'the readout must show the stored size: ' + text);
    assert.ok(labels.some(l => l.includes('Visible en el sitio')), 'the visible toggle must stay');
    assert.ok(labels.some(l => l.startsWith('Capa')), 'the layer (Capa) field must stay');
  } finally { restore(); }
});

test('round3: no position/size number field is left in the Inspector source', () => {
  for (const gone of ["numField('X (px", "numField('Y (px", "numField('Ancho", "numField('Alto"]) {
    assert.ok(!CANVAS_JS.includes(gone), 'the Inspector source must not contain ' + gone);
  }
  assert.ok(CANVAS_JS.includes('function positionReadout'), 'the plain-text readout helper must exist');
  assert.ok(CANVAS_JS.includes("numField('Capa (z"), 'the layer (Capa) field must stay');
  assert.ok(CANVAS_JS.includes("numField('Tamaño texto (px)"), 'the text-size field must stay');
});

// --- (2) The whole photo scales, no zoom-crop --------------------------------

test('round3: imageResizeBox keeps the photo natural shape (mask-woman 1100x1052)', () => {
  // Half the section: 550px wide -> the photo is 528px tall, not the
  // 272px the old box-aspect math produced from the cropped height.
  assert.deepEqual(canvas.imageResizeBox(550, 1100, 1052, Infinity, 544), { w: 552, h: 528 });
  // Full width: the 34rem cap binds, so the box is the capped height.
  assert.deepEqual(canvas.imageResizeBox(1100, 1100, 1052, Infinity, 544), { w: 1104, h: 544 });
  // A max-width cap binds first: the box never shows wider than allowed.
  assert.deepEqual(canvas.imageResizeBox(500, 800, 600, 384, Infinity), { w: 384, h: 288 });
  // Tiny drags keep the 24px minimum on both sides.
  assert.deepEqual(canvas.imageResizeBox(20, 100, 100, Infinity, Infinity), { w: 24, h: 24 });
  // No natural size yet (photo not loaded): square fallback, as before.
  assert.deepEqual(canvas.imageResizeBox(100, 0, 0, Infinity, Infinity), { w: 104, h: 104 });
});

test('round3: the resized mask box matches the photo it shows', () => {
  // The box the resize commits for the mask at half width...
  const box = canvas.imageResizeBox(550, 1100, 1052, Infinity, 544);
  // ...renders as a div exactly that size, and the photo at 552px wide
  // is 528px tall by its own shape — box and photo agree.
  const doc = createMockDocument();
  const mount = doc.createElement('div');
  const content = schema.normalizeContentV2({
    schemaVersion: 2,
    site: { title: 'T' },
    sections: [{ id: 'hero', kind: 'hero', title: 'HERO',
      data: { title: 'HERO', lines: [], banner: { src: 'mask.jpg', alt: '' },
        layout: { banner: { w: box.w, h: box.h } } } }]
  });
  renderer.renderSite(content, mount, { document: doc, assetBase: '', eagerMedia: true, showCookies: false, canvasMode: true, device: 'desktop' });
  const mask = mount.querySelector('.mask');
  assert.ok(mask, 'the hero must render the mask div');
  assert.equal(mask.style.width, box.w + 'px');
  assert.equal(mask.style.height, box.h + 'px');
  const photoH = box.w * 1052 / 1100;
  assert.ok(Math.abs(box.h - photoH) <= 8, 'the box height must match the photo height at that width: box ' + box.h + ' vs photo ' + photoH.toFixed(1));
});

test('round3: the canvas never stretches or crops a photo whose box is wrong', () => {
  assert.ok(CANVAS_JS.includes('.section-extras img, .ev img, .ph img { object-fit: contain; }'),
    'the canvas iframe must show extra/card photos whole (object-fit: contain)');
  assert.ok(CANVAS_JS.includes('function photoMetrics'), 'the resize must measure the photo itself');
  assert.ok(CANVAS_JS.includes('naturalWidth'), 'the resize must use the photo natural size');
  assert.ok(CANVAS_JS.includes('imageResizeBox(newW,'), 'the resize must use the natural-shape box helper');
});

// --- (3) The handle releases cleanly after a resize ---------------------------

test('round3: a drag with no button pressed is dropped, not kept resizing', () => {
  assert.ok(CANVAS_JS.includes('function cancelDrag'), 'the drag-release helper must exist');
  assert.ok(CANVAS_JS.includes('e.buttons === 0'), 'a move with no button pressed must end the drag');
  assert.ok(CANVAS_JS.includes("fwin.addEventListener('blur', cancelDrag)"),
    'losing the iframe focus must cancel an in-flight drag');
  const move = CANVAS_JS.slice(CANVAS_JS.indexOf('function onPointerMove'));
  assert.ok(move.includes('cancelDrag()'), 'the no-button guard must call cancelDrag');
});

test('round3: onPointerUp releases the drag before committing', () => {
  const up = CANVAS_JS.slice(CANVAS_JS.indexOf('function onPointerUp'));
  const release = up.indexOf('drag = null');
  const commit = up.indexOf('commitLive(d)');
  assert.ok(release >= 0 && commit > release, 'onPointerUp must clear the drag before committing it');
});

test('round3: a resize starts only from a handle grab; a press on the element moves it', () => {
  assert.ok(CANVAS_JS.includes("mode: handleEl ? 'resize' : (framing ? 'pan' : 'move')"),
    'the drag mode must come from the press alone: handle = resize, element = move (pan only when Encuadre is on)');
});

test('round3: after an image resize the handles sit on the photo true corners', () => {
  // The overlay positions the handles from the element live rect, and
  // the resize commits a box that matches the photo (see the mask test
  // above) — so the corners of the box are the corners of the photo.
  assert.ok(CANVAS_JS.includes('const rect = el.getBoundingClientRect();'),
    'positionOverlay must read the live rect');
  const box = canvas.imageResizeBox(550, 1100, 1052, Infinity, 544);
  assert.equal(box.h, 528, 'the committed box height must be the photo height, not the old cropped height');
});
