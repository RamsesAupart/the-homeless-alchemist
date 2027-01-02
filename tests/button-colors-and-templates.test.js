'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const schema = require('../shared/schema.js');
const renderer = require('../shared/renderer.js');

const ROOT = path.resolve(__dirname, '..');

// Minimal DOM mock (same shape as tests/ritual-cards.test.js).
function createMockDocument() {
  class MockStyle {
    constructor() {
      this._props = {};
    }
    setProperty(k, v) {
      this._props[k] = String(v);
    }
    getPropertyValue(k) {
      return this._props[k] || '';
    }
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

function renderSection(section, options) {
  const doc = createMockDocument();
  const node = renderer.renderSection(doc, section, Object.assign({ assetBase: '' }, options || {}));
  return { doc, node };
}

function buttonSection(id, style, extra) {
  return {
    id,
    kind: 'custom',
    visible: true,
    title: 'Test',
    settings: { layout: 'split', background: '#071329', color: '#f2f2f2', font: 'sans' },
    data: { title: 'Test', text: '', image: null, video: null, align: 'left', spacing: 20, fontSize: 20 },
    extras: [Object.assign({
      id: 'el-btn1', type: 'button', name: 'Botón', content: 'Saber más', src: '',
      link: '#contact', visible: true, style: style || {}, geometry: null
    }, extra || {})]
  };
}

// ---------------------------------------------------------------------------
// Button custom colors (buttonBackground)
// ---------------------------------------------------------------------------

test('button colors: buttonBackground builds a translucent background only when asked', () => {
  // No custom color and no opacity: the style class does the work.
  assert.equal(renderer.buttonBackground('gold', '', undefined), '');
  assert.equal(renderer.buttonBackground('gold', '', 100), '');
  assert.equal(renderer.buttonBackground('dark', null, null), '');
  // Gold + opacity: the gold gradient rebuilt with translucent stops.
  assert.equal(renderer.buttonBackground('gold', '', 50),
    'linear-gradient(135deg, rgba(212, 169, 0, 0.5), rgba(237, 189, 76, 0.5))');
  assert.equal(renderer.buttonBackground('gold', undefined, 25),
    'linear-gradient(135deg, rgba(212, 169, 0, 0.25), rgba(237, 189, 76, 0.25))');
  assert.equal(renderer.buttonBackground('dark', '', 25), 'rgba(11, 31, 58, 0.25)');
  // Fully transparent gold is still a background (invisible button).
  assert.equal(renderer.buttonBackground('gold', '', 0),
    'linear-gradient(135deg, rgba(212, 169, 0, 0), rgba(237, 189, 76, 0))');
  // A custom color overrides the style color; opacity makes it translucent
  // as an 8-digit hex (background only, the text stays readable).
  assert.equal(renderer.buttonBackground('gold', '#ff0000', undefined), '#ff0000');
  assert.equal(renderer.buttonBackground('dark', '#ff0000', 50), '#ff000080');
  assert.equal(renderer.buttonBackground('gold', '#f00', 50), '#ff000080');
  // Out of range is clamped, not rejected.
  assert.equal(renderer.buttonBackground('gold', '#ff0000', 150), '#ff0000');
  assert.equal(renderer.buttonBackground('gold', '#ff0000', -10), '#ff000000');
  // An invalid custom color does not block the opacity: the style's own
  // background is faded instead.
  assert.equal(renderer.buttonBackground('gold', 'banana', 50),
    'linear-gradient(135deg, rgba(212, 169, 0, 0.5), rgba(237, 189, 76, 0.5))');
  // Invalid opacity is ignored (full color).
  assert.equal(renderer.buttonBackground('gold', '#ff0000', 'abc'), '#ff0000');
  assert.equal(renderer.buttonBackground('gold', '#ff0000', 100), '#ff0000');
});

test('button colors: the renderer applies a custom color + opacity, and keeps the old look without one', () => {
  const custom = renderSection(buttonSection('custom-color', {
    buttonStyle: 'gold', buttonSize: 'medium', buttonShadow: 'soft', buttonShape: 'pill',
    background: '#123456', color: '#abcdef', opacity: 50
  }));
  const btn = custom.node.querySelector('.canvas-button');
  assert.ok(btn, 'button renders');
  assert.equal(btn.style.background, '#12345680', 'custom color + 50% opacity as 8-digit hex');
  assert.equal(btn.style.color, '#abcdef');
  // The style class is still there underneath (it shows if the color is removed).
  assert.ok(btn.className.includes('canvas-button-gold'));

  const plain = renderSection(buttonSection('custom-plain', {
    buttonStyle: 'gold', buttonSize: 'medium', buttonShadow: 'soft', buttonShape: 'pill'
  }));
  const plainBtn = plain.node.querySelector('.canvas-button');
  assert.ok(plainBtn, 'plain button renders');
  assert.ok(!plainBtn.style.background, 'no inline background without a custom color');
  assert.ok(!plainBtn.style.color, 'no inline text color without a custom color');
  assert.ok(plainBtn.className.includes('canvas-button-gold'), 'gold class still applies');

  const opaque = renderSection(buttonSection('custom-opaque', {
    buttonStyle: 'dark', background: '#123456', opacity: 100
  }));
  assert.equal(opaque.node.querySelector('.canvas-button').style.background, '#123456');
});

// ---------------------------------------------------------------------------
// More shadow + shape options
// ---------------------------------------------------------------------------

test('button shadows and shapes: new options map to CSS classes, striped stays', () => {
  // buttonClassName takes the short field names (style/size/shadow/shape);
  // the renderer maps extra.style.buttonShadow/buttonShape onto them.
  const classes = btn => renderer.buttonClassName(btn);
  assert.ok(classes({ style: 'gold', shadow: 'glow' }).includes('canvas-button-shadow-glow'));
  assert.ok(classes({ style: 'gold', shadow: 'lift' }).includes('canvas-button-shadow-lift'));
  assert.ok(classes({ style: 'gold', shadow: 'striped' }).includes('canvas-button-shadow-striped'));
  assert.ok(classes({ style: 'gold', shadow: 'none' }).includes('canvas-button-shadow-none'));
  assert.ok(classes({ style: 'gold', shape: 'round' }).includes('canvas-button-shape-round'));
  assert.ok(classes({ style: 'gold', shape: 'square' }).includes('canvas-button-shape-square'));
  assert.ok(classes({ style: 'gold', shape: 'pill' }).includes('canvas-button-shape-pill'));
  // Unknown values fall back to the previous defaults, never to a broken class.
  assert.ok(classes({ style: 'gold', shadow: 'sparkle' }).includes('canvas-button-shadow-soft'));
  assert.ok(classes({ style: 'gold', shape: 'triangle' }).includes('canvas-button-shape-pill'));
});

test('button shadows and shapes: the CSS defines the new classes', () => {
  const css = fs.readFileSync(path.join(ROOT, 'shared', 'public.css'), 'utf8');
  assert.ok(css.includes('.canvas-button-shadow-glow'), 'glow class is defined');
  assert.ok(css.includes('.canvas-button-shadow-lift'), 'lift class is defined');
  assert.ok(css.includes('.canvas-button-shape-round'), 'round class is defined');
  assert.ok(css.includes('.canvas-button-shadow-striped'), 'striped class is still defined');
});

// ---------------------------------------------------------------------------
// More icons, each keeping its destination link
// ---------------------------------------------------------------------------

test('button icons: cart, play, mail, phone, star and heart draw a real SVG', () => {
  const doc = createMockDocument();
  ['cart', 'play', 'mail', 'phone', 'star', 'heart'].forEach(name => {
    const icon = renderer.buildButtonIcon(doc, name);
    assert.ok(icon, name + ' returns an icon');
    // A span.btn-icon wrapper holding one inline SVG, no text character.
    assert.equal(icon.tagName, 'SPAN', name + ' is a btn-icon wrapper');
    assert.ok(icon.className.includes('btn-icon'), name + ' wrapper has the icon class');
    const svg = icon.querySelector('svg');
    assert.ok(svg, name + ' holds an inline SVG');
    assert.equal(icon.textContent, '', name + ' has no text character');
    assert.ok(svg.querySelector('path') || svg.querySelector('circle') || svg.querySelector('polygon') || svg.querySelector('rect'),
      name + ' draws at least one shape');
  });
  assert.equal(renderer.buildButtonIcon(doc, 'rocket'), null, 'unknown icon draws nothing');
  assert.equal(renderer.buildButtonIcon(doc, ''), null, 'no icon draws nothing');
});

test('button icons: an icon button keeps its destination link', () => {
  const { node } = renderSection(buttonSection('custom-cart', {
    buttonStyle: 'gold', buttonSize: 'medium', buttonShadow: 'soft', buttonShape: 'pill'
  }, { icon: 'cart', link: '#subscribe', content: 'Ir a la tienda' }));
  const btn = node.querySelector('.canvas-button');
  assert.ok(btn, 'button renders');
  assert.equal(btn.getAttribute('href'), '#subscribe', 'link is kept');
  assert.ok(btn.querySelector('svg'), 'cart icon is inside the button');
  assert.equal(btn.textContent, 'Ir a la tienda', 'label is unchanged');
});

// ---------------------------------------------------------------------------
// Schema: new button fields survive normalization, bad values are dropped
// ---------------------------------------------------------------------------

test('schema: normalizeButtonStyle keeps valid colors, opacity, shadows and shapes', () => {
  const out = schema.normalizeButtonStyle({
    buttonStyle: 'gold', buttonSize: 'large', buttonShadow: 'glow', buttonShape: 'round',
    background: '#FF0000', color: '#fff', opacity: 50
  });
  assert.equal(out.background, '#ff0000', 'hex is lowercased');
  assert.equal(out.color, '#ffffff', '3-digit hex is expanded');
  assert.equal(out.opacity, 50);
  assert.equal(out.buttonShadow, 'glow');
  assert.equal(out.buttonShape, 'round');

  const bad = schema.normalizeButtonStyle({
    background: 'banana', color: 'nope', opacity: 'abc',
    buttonShadow: 'sparkle', buttonShape: 'triangle'
  });
  assert.equal(bad.background, undefined, 'invalid background is dropped');
  assert.equal(bad.color, undefined, 'invalid color is dropped');
  assert.equal(bad.opacity, undefined, 'invalid opacity is dropped');
  assert.equal(bad.buttonShadow, undefined, 'unknown shadow is dropped');
  assert.equal(bad.buttonShape, undefined, 'unknown shape is dropped');

  const clamped = schema.normalizeButtonStyle({ opacity: 150 });
  assert.equal(clamped.opacity, 100, 'opacity over 100 is clamped');

  // Unknown future fields are still kept as-is (forward compatibility).
  const future = schema.normalizeButtonStyle({ buttonStyle: 'gold', futureThing: 'x' });
  assert.equal(future.futureThing, 'x');
});

test('schema: the new icons survive normalization, unknown ones are dropped', () => {
  const content = schema.normalizeContentV2({
    schemaVersion: 2,
    sections: [{
      id: 'custom-icons', kind: 'custom', visible: true, title: 'Test',
      data: { title: 'Test', text: '', image: null, align: 'left' },
      extras: [
        { id: 'b1', type: 'button', name: 'Carrito', content: 'Tienda', src: '', link: '#subscribe', icon: 'cart', visible: true, style: {}, geometry: null },
        { id: 'b2', type: 'button', name: 'Estrella', content: 'Top', src: '', link: '', icon: 'star', visible: true, style: {}, geometry: null },
        { id: 'b3', type: 'button', name: 'Cohete', content: 'No', src: '', link: '', icon: 'rocket', visible: true, style: {}, geometry: null }
      ]
    }]
  });
  const extras = content.sections[0].extras;
  assert.equal(extras[0].icon, 'cart');
  assert.equal(extras[1].icon, 'star');
  assert.equal(extras[2].icon, '', 'unknown icon is dropped');
});

// ---------------------------------------------------------------------------
// Templates ("Plantillas")
// ---------------------------------------------------------------------------

test('templates: five starters, each with a kind, a title and placeholders', () => {
  assert.deepEqual(schema.SECTION_TEMPLATES.map(t => t.key),
    ['gallery', 'carousel', 'pdf', 'video', 'form']);

  const gallery = schema.createTemplateSection('gallery', 'template-gallery-1');
  assert.equal(gallery.kind, 'gallery');
  assert.equal(gallery.data.template, 'gallery');
  assert.equal(gallery.data.grid.length, 3, 'three empty photo slots');
  assert.ok(gallery.data.grid.every(slot => slot.src === ''), 'slots are empty to fill in');

  const carousel = schema.createTemplateSection('carousel', 'template-carousel-1');
  assert.equal(carousel.kind, 'carousel');
  assert.equal(carousel.data.template, 'carousel');
  assert.equal(carousel.data.items.length, 3);

  const pdf = schema.createTemplateSection('pdf', 'template-pdf-1');
  assert.equal(pdf.kind, 'marketing', 'PDF reuses the Marketing section');
  assert.equal(pdf.data.template, 'pdf');
  assert.deepEqual(pdf.data.pages, [], 'no pages until page images are added');
  assert.equal(pdf.data.image.src, '', 'empty cover slot');

  const video = schema.createTemplateSection('video', 'template-video-1');
  assert.equal(video.kind, 'video');
  assert.equal(video.data.template, 'video');
  assert.equal(video.data.video, null, 'empty video for the panel control to fill');

  const form = schema.createTemplateSection('form', 'template-form-1');
  assert.equal(form.kind, 'form');
  assert.equal(form.data.template, 'form');
  assert.equal(form.data.whatsapp, '', 'no number until the user sets one');
  assert.ok(form.data.buttonLabel, 'submit label is ready');

  assert.equal(schema.createTemplateSection('shop', 'template-shop-1'), null, 'unknown template is refused');
  assert.equal(schema.createTemplateSection('', 'template-x'), null, 'empty key is refused');
});

test('templates: template sections survive normalization with their kind', () => {
  const content = schema.normalizeContentV2({
    schemaVersion: 2,
    sections: ['gallery', 'carousel', 'pdf', 'video', 'form'].map((key, i) =>
      schema.createTemplateSection(key, 'template-' + key + '-' + i))
  });
  assert.deepEqual(content.sections.map(s => s.kind),
    ['gallery', 'carousel', 'marketing', 'video', 'form']);
  assert.deepEqual(content.sections.map(s => s.data.template),
    ['gallery', 'carousel', 'pdf', 'video', 'form']);
});

test('templates: gallery renders a grid slot when a photo is filled in', () => {
  const empty = schema.createTemplateSection('gallery', 'template-gallery-1');
  const emptyRender = renderSection(empty);
  assert.ok(emptyRender.node, 'empty gallery still renders its title');
  assert.equal(emptyRender.node.querySelector('.grid'), null, 'no grid until a photo is filled in');

  const filled = schema.createTemplateSection('gallery', 'template-gallery-2');
  filled.data.grid[0].src = 'event-1.jpg';
  const { node } = renderSection(filled);
  const grid = node.querySelector('.grid');
  assert.ok(grid, 'grid renders once a photo is filled in');
  assert.equal(grid.querySelectorAll('img').length, 1);
});

test('templates: carousel renders its own per-section IDs and counter', () => {
  const section = schema.createTemplateSection('carousel', 'template-carousel-1');
  section.data.items[0].src = 'event-1.jpg';
  section.data.items[1].src = 'event-2.jpg';
  const { node } = renderSection(section);
  assert.ok(node.querySelector('.gal-template'), 'template carousel marker');
  assert.ok(node.querySelector('#track-template-carousel-1'), 'track has a per-section id');
  assert.ok(node.querySelector('#gp-template-carousel-1'), 'prev has a per-section id');
  assert.ok(node.querySelector('#gn-template-carousel-1'), 'next has a per-section id');
  assert.equal(node.querySelector('#gc-template-carousel-1').textContent, '1/2');
});

test('templates: two carousels (built-in + template) never share an id', () => {
  const doc = createMockDocument();
  const mount = doc.createElement('div');
  // The built-in collection lives in the real content.json; the default
  // content is only a skeleton.
  const real = JSON.parse(fs.readFileSync(path.join(ROOT, 'content.json'), 'utf8'));
  const content = schema.createDefaultContentV2();
  const template = schema.createTemplateSection('carousel', 'template-carousel-9');
  template.data.items[0].src = 'event-1.jpg';
  content.sections = [real.sections.find(s => s.kind === 'collection'), template];
  renderer.renderSite(content, mount, { document: doc, assetBase: '', eagerMedia: true, showCookies: false });
  assert.ok(mount.querySelector('#track'), 'built-in carousel keeps #track');
  assert.ok(mount.querySelector('#track-template-carousel-9'), 'template carousel has its own track');
  assert.ok(mount.querySelector('#gc'), 'built-in counter keeps #gc');
  assert.ok(mount.querySelector('#gc-template-carousel-9'), 'template counter has its own id');
});

test('templates: PDF renders cover + link, and two Marketing sections never share an id', () => {
  const pdf = schema.createTemplateSection('pdf', 'template-pdf-1');
  pdf.data.linkHref = 'https://example.com/doc.pdf';
  pdf.data.image.src = 'marketing.jpg';
  const { node } = renderSection(pdf);
  const link = node.querySelectorAll('a')[0];
  assert.ok(link, 'PDF link renders');
  assert.equal(link.getAttribute('href'), 'https://example.com/doc.pdf');
  assert.equal(node.querySelectorAll('img').length, 1, 'cover image renders');

  // With pages filled in, the viewer appears with per-section ids.
  const withPages = schema.createTemplateSection('pdf', 'template-pdf-2');
  withPages.data.pages = [
    { src: 'assets/media/marketing-p01.webp', alt: 'Page 1' },
    { src: 'assets/media/marketing-p02.webp', alt: 'Page 2' }
  ];
  const viewed = renderSection(withPages);
  assert.ok(viewed.node.querySelector('#mtrack-template-pdf-2'), 'viewer track has a per-section id');
  assert.equal(viewed.node.querySelector('#mc-template-pdf-2').textContent, '1/2');

  // Built-in Marketing + template PDF on the same page: no shared ids.
  const doc = createMockDocument();
  const mount = doc.createElement('div');
  const real = JSON.parse(fs.readFileSync(path.join(ROOT, 'content.json'), 'utf8'));
  const content = schema.createDefaultContentV2();
  const builtIn = real.sections.find(s => s.kind === 'marketing');
  content.sections = [builtIn, withPages];
  renderer.renderSite(content, mount, { document: doc, assetBase: '', eagerMedia: true, showCookies: false });
  assert.ok(mount.querySelector('#mtrack-marketing'), 'built-in viewer keeps its ids');
  assert.ok(mount.querySelector('#mtrack-template-pdf-2'), 'template viewer has its own ids');
  assert.ok(mount.querySelector('#mc-marketing'), 'built-in counter keeps its id');
  assert.ok(mount.querySelector('#mc-template-pdf-2'), 'template counter has its own id');
});

test('templates: video renders a per-section frame, and two video sections never share an id', () => {
  const empty = schema.createTemplateSection('video', 'template-video-1');
  const emptyRender = renderSection(empty);
  assert.ok(emptyRender.node, 'empty video section still renders its title');
  assert.equal(emptyRender.node.querySelector('iframe'), null, 'no frame until a link is pasted');

  const filled = schema.createTemplateSection('video', 'template-video-2');
  filled.data.video = 'https://www.youtube.com/watch?v=s8nFACrLxr0';
  const { node } = renderSection(filled);
  const frame = node.querySelector('iframe');
  assert.ok(frame, 'frame renders once a link is pasted');
  assert.equal(frame.getAttribute('id'), 'vid-template-video-2', 'frame has a per-section id');
  assert.ok(node.querySelector('.video-main'), 'frame wrapper is marked video-main');
  assert.ok(frame.getAttribute('data-src').includes('youtube-nocookie.com/embed/s8nFACrLxr0'));

  const doc = createMockDocument();
  const mount = doc.createElement('div');
  const real = JSON.parse(fs.readFileSync(path.join(ROOT, 'content.json'), 'utf8'));
  const content = schema.createDefaultContentV2();
  const builtIn = real.sections.find(s => s.kind === 'video');
  content.sections = [builtIn, filled];
  renderer.renderSite(content, mount, { document: doc, assetBase: '', eagerMedia: true, showCookies: false });
  assert.ok(mount.querySelector('#vid-video'), 'built-in video keeps its id');
  assert.ok(mount.querySelector('#vid-template-video-2'), 'template video has its own id');
});

test('templates: contact form renders name + message + WhatsApp submit', () => {
  const section = schema.createTemplateSection('form', 'template-form-1');
  section.data.whatsapp = '525632382776';
  const { node } = renderSection(section);
  const form = node.querySelector('.contact-form');
  assert.ok(form, 'form renders');
  assert.equal(form.tagName, 'FORM');
  assert.equal(form.getAttribute('data-whatsapp'), '525632382776');
  // The mock only matches #id / .class / tag, so fields are found by tag
  // and checked by their name attribute.
  const nameInput = form.querySelector('input');
  assert.ok(nameInput, 'name field');
  assert.equal(nameInput.getAttribute('name'), 'name');
  const msgInput = form.querySelector('textarea');
  assert.ok(msgInput, 'message field');
  assert.equal(msgInput.getAttribute('name'), 'message');
  const submit = form.querySelectorAll('button').find(b => b.getAttribute('type') === 'submit');
  assert.ok(submit, 'submit button');
  assert.equal(submit.textContent, 'Enviar por WhatsApp');
  assert.ok(form.querySelector('.form-status'), 'status line for the missing-number hint');
});

// ---------------------------------------------------------------------------
// Contact form: the WhatsApp link (no backend)
// ---------------------------------------------------------------------------

test('contact form: buildWhatsAppFormUrl prefills name + message, digits only', () => {
  require('../src/public-app.js');
  const { buildWhatsAppFormUrl } = globalThis.AlchemistPublicApp;

  assert.equal(
    buildWhatsAppFormUrl('525632382776', 'Ramses', 'Quiero reservar.'),
    'https://wa.me/525632382776?text=' + encodeURIComponent('Hola, soy Ramses. Quiero reservar.')
  );
  assert.equal(
    buildWhatsAppFormUrl('+52 56 3238 2776', 'Ramses', 'Hola'),
    'https://wa.me/525632382776?text=' + encodeURIComponent('Hola, soy Ramses. Hola')
  );
  assert.equal(
    buildWhatsAppFormUrl('525632382776', '', 'Solo el mensaje.'),
    'https://wa.me/525632382776?text=' + encodeURIComponent('Hola. Solo el mensaje.')
  );
  assert.equal(buildWhatsAppFormUrl('', 'Ramses', 'Hola'), '', 'no number, no link');
  assert.equal(buildWhatsAppFormUrl(null, 'Ramses', 'Hola'), '', 'null number, no link');
});

// ---------------------------------------------------------------------------
// Public app: per-section carousels and video sections are wired by scan
// ---------------------------------------------------------------------------

test('public app: marketing and template carousels are wired by scanning, not fixed ids', () => {
  const app = fs.readFileSync(path.join(ROOT, 'src', 'public-app.js'), 'utf8');
  assert.ok(app.includes("querySelectorAll('.gal-marketing')"), 'marketing viewers are scanned');
  assert.ok(app.includes("querySelectorAll('.gal-template')"), 'template carousels are scanned');
  assert.ok(!app.includes("wireCarousel('mtrack'"), 'no fixed marketing wiring left');
  assert.ok(app.includes("querySelectorAll('.video-main iframe[data-src]')"), 'video sections are scanned');
  assert.ok(app.includes(".video:not(.video-main) iframe[data-src]"), 'card videos exclude video sections');
});
