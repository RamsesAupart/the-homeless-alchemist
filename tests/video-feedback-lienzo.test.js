'use strict';

// Video-feedback fix round (Ramses's two walkthrough videos + corrections,
// 2027-01-01): one Lienzo button in the preview toolbar, a bigger preview,
// text editing in the Inspector, and text boxes / images resizable by drag
// in the Lienzo (the tools for HIM to arrange the half-split, not a layout
// arranged in code for him).

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const schema = require('../shared/schema.js');
const renderer = require('../shared/renderer.js');

const ROOT = path.resolve(__dirname, '..');

// Minimal DOM mock (same shape as tests/button-colors-and-templates.test.js).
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
    createElement(tag) { return new MockNode(tag); },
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

function heroContent(layout) {
  return schema.normalizeContentV2({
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
        banner: { src: 'mask-woman.jpg', alt: 'Foto del banner' },
        layout: layout || {}
      }
    }]
  });
}

// --- The mask banner photo is a Lienzo element -------------------------------

test('video-feedback: the hero banner photo is a canvas element (banner key, canvas id, layout width)', () => {
  const keys = renderer.canvasElementKeys({ id: 'hero', kind: 'hero', data: { banner: { src: 'mask-woman.jpg' } } });
  assert.ok(keys.some(k => k.key === 'banner'), 'hero must list a banner element for the Lienzo');

  const content = heroContent({ banner: { w: 400 } });
  const { mount } = renderContent(content, { device: 'desktop', canvasMode: true });
  const mask = mount.querySelector('.mask');
  assert.ok(mask, 'the hero banner must render');
  assert.equal(mask.getAttribute('data-canvas-id'), 'hero:banner');
  assert.equal(mask.style.width, '400px');

  // No banner in the data: no banner element, and nothing else changes.
  const noBanner = renderer.canvasElementKeys({ id: 'hero', kind: 'hero', data: {} });
  assert.ok(!noBanner.some(k => k.key === 'banner'), 'no banner data means no banner element');
});

// --- Text never gets a fixed (clipping) height -------------------------------

test('video-feedback: a text element keeps its canvas height as a minimum, never a fixed height', () => {
  const content = heroContent({ title: { w: 300, h: 90 } });
  const { mount } = renderContent(content, { device: 'desktop', canvasMode: true });
  const h1 = mount.querySelector('#hero').querySelector('h1');
  assert.equal(h1.style.width, '300px');
  assert.equal(h1.style.minHeight, '90px');
  assert.equal(h1.style.height, undefined);

  // An image keeps its fixed height: only text is a minimum.
  const imgContent = schema.normalizeContentV2({
    schemaVersion: 2,
    site: { title: 'T' },
    sections: [{
      id: 'welcome',
      kind: 'welcome',
      title: 'W',
      data: {
        title: 'W',
        image: { src: 'event-1.jpg', alt: '' },
        layout: { image: { w: 300, h: 90 } }
      }
    }]
  });
  const img = renderContent(imgContent, { device: 'desktop', canvasMode: true });
  const imgNode = img.mount.querySelector('#welcome').querySelector('img');
  assert.ok(imgNode, 'the welcome image must render');
  assert.equal(imgNode.style.width, '300px');
  assert.equal(imgNode.style.height, '90px');
});

test('video-feedback: a positioned text extra grows with its text (minHeight), an image extra keeps its fixed height', () => {
  const content = schema.normalizeContentV2({
    schemaVersion: 2,
    site: { title: 'T' },
    sections: [{
      id: 'ritual',
      kind: 'custom',
      title: 'Ritual',
      data: { title: 'Ritual' },
      extras: [
        { id: 'ex-text', type: 'text', name: 'Texto', content: 'Hola', geometry: { x: 40, y: 40, w: 280, h: 64, z: 0 } },
        { id: 'ex-img', type: 'image', name: 'Foto', src: 'event-1.jpg', geometry: { x: 40, y: 120, w: 280, h: 90, z: 0 } }
      ]
    }]
  });
  const { mount } = renderContent(content, { device: 'desktop', canvasMode: true });
  const textNode = mount.querySelector('.extra-text');
  assert.ok(textNode, 'the text extra must render');
  assert.equal(textNode.style.minHeight, '64px');
  assert.equal(textNode.style.height, undefined);
  const imgNode = mount.querySelector('#ritual').querySelector('img');
  assert.ok(imgNode, 'the image extra must render');
  // A positioned image extra renders inside its frame: the frame carries
  // the fixed height (the photo fills it), so a zoom or an edge resize
  // never stretches it.
  const frameNode = mount.querySelector('.extra-img-frame');
  assert.ok(frameNode, 'the image extra must render inside its frame');
  assert.equal(frameNode.style.height, '90px');
  assert.equal(frameNode.style.minHeight, undefined);
  assert.ok(frameNode.querySelector('img'), 'the frame must hold the photo');
  assert.equal(imgNode.style.height, '100%');
});

// --- One Lienzo button, in the preview toolbar -------------------------------

test('video-feedback: exactly one Lienzo button, in the preview toolbar, with a green dot; no dead tab, no menu button', () => {
  const html = fs.readFileSync(path.join(ROOT, 'admin', 'index.html'), 'utf8');
  // Exactly one button with that id.
  assert.equal((html.match(/id="btn-canvas-toolbar"/g) || []).length, 1, 'one Lienzo toolbar button');
  // It sits in the preview toolbar, next to the other preview buttons.
  const toolbarAt = html.indexOf('class="preview-toolbar"');
  const btnAt = html.indexOf('id="btn-canvas-toolbar"');
  const stageAt = html.indexOf('id="preview-stage"');
  assert.ok(toolbarAt >= 0 && btnAt > toolbarAt && btnAt < stageAt, 'the Lienzo button must live inside the preview toolbar');
  assert.ok(html.slice(btnAt, btnAt + 200).includes('Lienzo'), 'the button must carry its title');
  assert.ok(html.slice(btnAt, btnAt + 200).includes('lienzo-dot'), 'the button must carry the green-dot indicator');
  // The two old controls are gone: the hamburger-menu button (which opened
  // the canvas apart) and the disabled tab (which only highlighted).
  assert.ok(!html.includes('id="btn-canvas"'), 'no hamburger-menu Lienzo button must remain');
  assert.ok(!html.includes('id="tab-canvas"'), 'no disabled Lienzo tab must remain');

  const css = fs.readFileSync(path.join(ROOT, 'admin', 'admin.css'), 'utf8');
  assert.ok(css.includes('.lienzo-dot'), 'stylesheet must style the green dot');
  assert.ok(css.includes('.btn.canvas-on .lienzo-dot'), 'the dot must show while the canvas is on');

  const js = fs.readFileSync(path.join(ROOT, 'admin', 'script.js'), 'utf8');
  assert.ok(js.includes('btn-canvas-toolbar'), 'script must wire the toolbar Lienzo button');
  assert.ok(js.includes('function toggleCanvas'), 'tapping the button must toggle the canvas');
  assert.ok(js.includes('function updateCanvasButton'), 'script must update the button state (green dot)');
  assert.ok(!js.includes("getElementById('btn-canvas')") && !js.includes("$('btn-canvas')"), 'script must not wire the old menu button');
});

// --- Bigger preview ----------------------------------------------------------

test('video-feedback: the preview is bigger, with a Vista grande toggle that covers the whole screen', () => {
  const html = fs.readFileSync(path.join(ROOT, 'admin', 'index.html'), 'utf8');
  assert.ok(html.includes('id="btn-preview-large"'), 'the preview toolbar must have the Vista grande toggle');
  const toolbarAt = html.indexOf('class="preview-toolbar"');
  const btnAt = html.indexOf('id="btn-preview-large"');
  const stageAt = html.indexOf('id="preview-stage"');
  assert.ok(btnAt > toolbarAt && btnAt < stageAt, 'Vista grande must live in the preview toolbar');

  const css = fs.readFileSync(path.join(ROOT, 'admin', 'admin.css'), 'utf8');
  assert.ok(css.includes('.workspace.preview-large'), 'stylesheet must define the large-preview mode');
  assert.ok(css.includes('.workspace.preview-large .editor-pane'), 'large preview must hide the editor pane');
  // The preview pane takes the larger share of the workspace by default.
  const workspace = css.match(/\.workspace \{[^}]*grid-template-columns: ([^;]+);/);
  assert.ok(workspace, 'the workspace grid must be defined');
  assert.ok(workspace[1].includes('1.2fr'), 'the preview column must be wider than the editor column');

  const js = fs.readFileSync(path.join(ROOT, 'admin', 'script.js'), 'utf8');
  assert.ok(js.includes('btn-preview-large'), 'script must wire the Vista grande toggle');
  assert.ok(js.includes('preview-large'), 'script must toggle the large-preview class');
});

// --- Inspector text field + resize by kind (canvas.js) ------------------------

test('video-feedback: the Inspector edits the text where the element is selected', () => {
  const js = fs.readFileSync(path.join(ROOT, 'admin', 'canvas.js'), 'utf8');
  assert.ok(js.includes('function layoutTextTarget'), 'canvas must map element keys to their text fields');
  assert.ok(js.includes("textField('Texto'"), 'the layout Inspector must offer a text field');
  // It covers the fields the renderer reads: title, lines, button labels,
  // subtitle, text, lead, closing and the marketing link label.
  for (const field of ['d.title', 'd.lines', 'found.label', 'd.subtitle', 'd.text', 'd.lead', 'd.closing', 'd.linkLabel']) {
    assert.ok(js.includes(field), `layoutTextTarget must cover ${field}`);
  }
  // Images and the banner have no text: the helper returns null for them.
  assert.ok(js.includes("parsed.key === 'image'") || js.includes("key === 'image'"), 'image keys must be recognised');
});

test('video-feedback: canvas resize is by kind — text reflows by width, images keep their shape', () => {
  const js = fs.readFileSync(path.join(ROOT, 'admin', 'canvas.js'), 'utf8');
  assert.ok(js.includes('function elementResizeKind'), 'canvas must classify elements for resize');
  assert.ok(js.includes("kind === 'text'"), 'text elements must resize by width with reflow');
  assert.ok(js.includes("kind === 'image'"), 'images must resize keeping their shape');
  assert.ok(js.includes('h: null'), 'resizing a built-in text/image must clear its fixed height');
  assert.ok(js.includes('scrollHeight'), 'a text extra must measure its reflowed height');
  // The banner is classified as an image, so the mask photo resizes too.
  assert.ok(js.includes("parsed.key === 'banner'"), 'the banner must resize as an image');
});
