'use strict';

// Video-feedback fix round 2 (Ramses's principle, 2027-01-01 19:28 CST):
// touching any element in the Lienzo must open ITS full settings, and the
// canvas tools (Capas, Inspector) are tabs of the section editor screen
// itself (Formulario | Capas | Inspector) — part of the form, one single
// screen, no separate window, not nested inside the form as a sub-panel.
// Covers the form↔canvas audit (auditoria-formulario-lienzo-2027-01-01.md).

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const schema = require('../shared/schema.js');
const renderer = require('../shared/renderer.js');
const canvas = require('../admin/canvas.js');

const ROOT = path.resolve(__dirname, '..');

// --- Mock DOM (renderer + panel controller) ----------------------------------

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

function renderContent(content, options) {
  const doc = createMockDocument();
  const mount = doc.createElement('div');
  renderer.renderSite(content, mount, Object.assign({ document: doc, assetBase: '', eagerMedia: true, showCookies: false }, options));
  return { doc, mount };
}

function findByCanvasId(root, canvasId) {
  let found = null;
  const walk = node => {
    if (found || !node) return;
    if (typeof node.getAttribute === 'function' && node.getAttribute('data-canvas-id') === canvasId) { found = node; return; }
    (node.childNodes || []).forEach(walk);
  };
  walk(root);
  return found;
}

function collectCanvasIds(root) {
  const ids = [];
  const walk = node => {
    if (!node) return;
    if (typeof node.getAttribute === 'function') {
      const id = node.getAttribute('data-canvas-id');
      if (id) ids.push(id);
    }
    (node.childNodes || []).forEach(walk);
  };
  walk(root);
  return ids;
}

function fullContent(sections) {
  return schema.normalizeContentV2({
    schemaVersion: 2,
    site: { title: 'T' },
    sections
  });
}

function keysOf(section) {
  return renderer.canvasElementKeys(section).map(k => k.key);
}

// --- Audit B: every element the form edits exists in the Lienzo -------------

test('round2: hero lists its slides as canvas elements', () => {
  const keys = keysOf({ id: 'hero', kind: 'hero', data: {
    title: 'H', lines: ['L1'], buttons: [{ id: 'b1', label: 'Ir' }],
    slides: [{ src: 'a.jpg' }, { src: 'b.jpg' }, { src: '' }],
    banner: { src: 'mask.jpg' }
  } });
  assert.deepEqual(keys, ['title', 'line-1', 'button-b1', 'slide-1', 'slide-2', 'slide-3', 'banner']);
});

test('round2: welcome lists its columns as canvas elements', () => {
  const keys = keysOf({ id: 'w', kind: 'welcome', data: {
    title: 'W', columns: [{ heading: 'A', text: 'a' }, { heading: 'B', text: 'b' }], image: { src: 'i.jpg' }
  } });
  assert.deepEqual(keys, ['title', 'column-1-heading', 'column-1-text', 'column-2-heading', 'column-2-text', 'image']);
});

test('round2: video and custom sections list their video as a canvas element', () => {
  const video = { url: 'https://www.youtube.com/watch?v=abcdefghijk', provider: 'youtube', id: 'abcdefghijk' };
  assert.ok(keysOf({ id: 'v', kind: 'video', data: { title: 'V', video } }).includes('video'));
  assert.ok(!keysOf({ id: 'v', kind: 'video', data: { title: 'V' } }).includes('video'));
  assert.ok(keysOf({ id: 'c', kind: 'custom', data: { title: 'C', video } }).includes('video'));
});

test('round2: event/identity cards list title, subtitle, photo and video', () => {
  const keys = keysOf({ id: 'ev', kind: 'events', data: {
    title: 'E',
    items: [
      { title: 'A', subtitle: 'a', image: { src: 'a.jpg' }, video: { url: 'https://www.youtube.com/watch?v=abcdefghijk' } },
      { title: 'B', image: { src: 'b.jpg' } },
      { subtitle: 'solo subtítulo' }
    ]
  } });
  assert.deepEqual(keys, [
    'title',
    'item-1-title', 'item-1-subtitle', 'item-1-image', 'item-1-video',
    'item-2-title', 'item-2-image',
    'item-3-subtitle'
  ]);
  const identity = keysOf({ id: 'id', kind: 'identity', data: { title: 'I', closingText: 'Fin', items: [] } });
  assert.deepEqual(identity, ['title', 'closing']);
});

test('round2: collection lists carousel photos, grid photos and nav buttons', () => {
  const keys = keysOf({ id: 'col', kind: 'collection', data: {
    title: 'C', items: [{ src: 'a.jpg' }, { src: '' }], grid: [{ src: 'g1.jpg' }, { src: 'g2.jpg' }]
  } });
  assert.deepEqual(keys, ['title', 'prev', 'next', 'item-1', 'item-2', 'grid-1', 'grid-2']);
  assert.deepEqual(
    keysOf({ id: 'g', kind: 'gallery', data: { title: 'G', text: 'T', grid: [{ src: 'a.jpg' }] } }),
    ['title', 'text', 'grid-1']);
  assert.deepEqual(
    keysOf({ id: 'car', kind: 'carousel', data: { title: 'C', text: 'T', items: [{ src: 'a.jpg' }] } }),
    ['title', 'text', 'item-1']);
});

test('round2: how-to lists its photos and steps; form/subscribe/reservations list their button', () => {
  assert.deepEqual(
    keysOf({ id: 'h', kind: 'howto', data: { title: 'H', lead: 'L', images: [{ src: 'a.jpg' }], steps: ['Uno', 'Dos'] } }),
    ['title', 'lead', 'image-1', 'step-1', 'step-2']);
  assert.deepEqual(keysOf({ id: 'f', kind: 'form', data: { title: 'F', text: 'T' } }), ['title', 'text', 'button']);
  assert.deepEqual(keysOf({ id: 's', kind: 'subscribe', data: { title: 'S', text: 'T' } }), ['title', 'text', 'button']);
  assert.deepEqual(keysOf({ id: 'r', kind: 'reservations', data: { title: 'R', text: 'T' } }), ['title', 'text', 'button']);
});

test('round2: contact lists mail, phone, CTA, business and hours rows', () => {
  assert.deepEqual(
    keysOf({ id: 'ct', kind: 'contact', data: {
      title: 'C', displayEmail: 'a@b.c', email: 'a@b.c', phone: '555', lead: 'L',
      ctaLabel: 'Escríbenos', ctaHref: '#x', businessName: 'N', hours: [{ day: 'Lun', value: '9-5' }]
    } }),
    ['title', 'email', 'emailLink', 'lead', 'cta', 'phone', 'business', 'hours-1']);
});

// --- Renderer: the new elements are touchable in canvas mode ---------------

test('round2: hero slides, welcome columns and card parts carry canvas ids', () => {
  const content = fullContent([
    { id: 'hero', kind: 'hero', title: 'H', data: {
      title: 'H', lines: ['L1'],
      slides: [{ src: 's1.jpg', alt: 'Uno' }, { src: 's2.jpg', alt: 'Dos' }]
    } },
    { id: 'welcome', kind: 'welcome', title: 'W', data: {
      title: 'W', columns: [{ heading: 'A', text: 'a' }, { heading: 'B', text: 'b' }]
    } },
    { id: 'events', kind: 'events', title: 'E', data: {
      title: 'E',
      items: [
        { title: 'Card 1', subtitle: 'Sub 1', image: { src: 'e1.jpg', alt: 'E1' } },
        { title: 'Card 2', image: { src: 'e2.jpg', alt: 'E2' } }
      ]
    } }
  ]);
  const { mount } = renderContent(content, { device: 'desktop', canvasMode: true });
  const ids = collectCanvasIds(mount);
  for (const id of [
    'hero:slide-1', 'hero:slide-2',
    'welcome:column-1-heading', 'welcome:column-1-text', 'welcome:column-2-heading',
    'events:item-1-title', 'events:item-1-subtitle', 'events:item-1-image',
    'events:item-2-title', 'events:item-2-image'
  ]) assert.ok(ids.includes(id), 'canvas must tag ' + id);
  // And without canvasMode, no element carries a canvas id.
  const plain = renderContent(content, { device: 'desktop' });
  assert.deepEqual(collectCanvasIds(plain.mount), []);
});

test('round2: collection photos, grid photos and nav buttons carry canvas ids', () => {
  const content = fullContent([
    { id: 'col', kind: 'collection', title: 'C', data: {
      title: 'C', items: [{ src: 'c1.jpg', alt: 'Uno' }, { src: 'c2.jpg', alt: 'Dos' }],
      grid: [{ src: 'g1.jpg', alt: 'G1' }]
    } },
    { id: 'identity', kind: 'identity', title: 'I', data: { title: 'I', closingText: 'Fin', items: [] } }
  ]);
  const { mount } = renderContent(content, { device: 'desktop', canvasMode: true });
  const ids = collectCanvasIds(mount);
  assert.ok(ids.includes('col:item-1'), 'carousel photo 1 must be touchable');
  assert.ok(ids.includes('col:item-2'), 'carousel photo 2 must be touchable');
  assert.ok(ids.includes('col:prev'), 'previous button must be touchable');
  assert.ok(ids.includes('col:next'), 'next button must be touchable');
  // The grid renders inside Identity, but its canvas id belongs to the
  // collection section that owns the data.
  assert.ok(ids.includes('col:grid-1'), 'grid photo must be touchable under its owning section');
  assert.ok(!ids.some(id => id.startsWith('identity:grid-')), 'grid photos must not belong to Identity');
});

test('round2: gallery grid, carousel photos, how-to photos/steps and buttons carry canvas ids', () => {
  const content = fullContent([
    { id: 'gal', kind: 'gallery', title: 'G', data: { title: 'G', text: 'T', grid: [{ src: 'a.jpg' }] } },
    { id: 'car', kind: 'carousel', title: 'C', data: { title: 'C', text: 'T', items: [{ src: 'b.jpg' }] } },
    { id: 'how', kind: 'howto', title: 'H', data: {
      title: 'H', lead: 'L', images: [{ src: 'h1.jpg', alt: 'H1' }], steps: ['Paso uno', 'Paso dos']
    } },
    { id: 'frm', kind: 'form', title: 'F', data: { title: 'F', text: 'T', buttonLabel: 'Enviar' } },
    { id: 'sub', kind: 'subscribe', title: 'S', data: { title: 'S', text: 'T', buttonLabel: 'Registrar' } },
    { id: 'res', kind: 'reservations', title: 'R', data: { title: 'R', text: 'T', buttonLabel: 'Reservar', buttonHref: '#x' } },
    { id: 'ct', kind: 'contact', title: 'C', data: {
      title: 'C', displayEmail: 'a@b.c', email: 'a@b.c', phone: '555', lead: 'L',
      ctaLabel: 'Escríbenos', ctaHref: '#x', businessName: 'Negocio', hours: [{ day: 'Lun', value: '9-5' }]
    } }
  ]);
  const { mount } = renderContent(content, { device: 'desktop', canvasMode: true });
  const ids = collectCanvasIds(mount);
  for (const id of [
    'gal:grid-1', 'car:item-1', 'how:image-1', 'how:step-1', 'how:step-2',
    'frm:button', 'sub:button', 'res:button',
    'ct:email', 'ct:emailLink', 'ct:cta', 'ct:phone', 'ct:business', 'ct:hours-1'
  ]) assert.ok(ids.includes(id), 'canvas must tag ' + id);
});

test('round2: a video section and a custom video carry a canvas id', () => {
  const video = { url: 'https://www.youtube.com/watch?v=abcdefghijk', provider: 'youtube', id: 'abcdefghijk', embedUrl: 'https://www.youtube-nocookie.com/embed/abcdefghijk', title: 'V' };
  const content = fullContent([
    { id: 'vid', kind: 'video', title: 'V', data: { title: 'V', subtitle: 'S', video } },
    { id: 'cus', kind: 'custom', title: 'C', data: { title: 'C', text: 'T', video } }
  ]);
  const { mount } = renderContent(content, { device: 'desktop', canvasMode: true });
  assert.ok(findByCanvasId(mount, 'vid:video'), 'video section box must be touchable');
  assert.ok(findByCanvasId(mount, 'cus:video'), 'custom video box must be touchable');
});

test('round2: the carousel template text is no longer a dead form field (audit B17)', () => {
  const content = fullContent([
    { id: 'car', kind: 'carousel', title: 'C', data: { title: 'C', text: 'Texto del carrusel', items: [{ src: 'a.jpg' }] } }
  ]);
  const { mount } = renderContent(content, { device: 'desktop', canvasMode: true });
  const lead = mount.querySelector('#car').querySelector('p');
  assert.ok(lead, 'the carousel text must render on the site');
  assert.equal(lead.textContent, 'Texto del carrusel');
  assert.equal(lead.getAttribute('data-canvas-id'), 'car:text');
});

// --- elementSettings: the Inspector offers the full settings ----------------

test('round2: a hero button exposes text, link and style in the Inspector', () => {
  const sec = { id: 'hero', kind: 'hero', data: {
    title: 'H',
    buttons: [{ id: 'hero-btn-1', label: 'Ir', href: '#welcome', style: 'gold', size: 'medium', shape: 'pill', shadow: 'soft' }]
  } };
  const s = canvas.elementSettings(sec, 'button-hero-btn-1');
  assert.equal(s.text.value, 'Ir');
  assert.equal(s.href.value, '#welcome');
  assert.deepEqual(
    { style: s.buttonStyle.style, size: s.buttonStyle.size, shape: s.buttonStyle.shape, shadow: s.buttonStyle.shadow },
    { style: 'gold', size: 'medium', shape: 'pill', shadow: 'soft' });
  s.text.set('Vamos');
  s.href.set('https://example.com');
  s.buttonStyle.set('style', 'dark');
  s.buttonStyle.set('shape', 'square');
  assert.equal(sec.data.buttons[0].label, 'Vamos');
  assert.equal(sec.data.buttons[0].href, 'https://example.com');
  assert.equal(sec.data.buttons[0].style, 'dark');
  assert.equal(sec.data.buttons[0].shape, 'square');
  // An image or a plain title has no button style.
  assert.equal(canvas.elementSettings(sec, 'banner').buttonStyle, null);
  assert.equal(canvas.elementSettings(sec, 'title').href, null);
});

test('round2: banner and photos expose src + alt in the Inspector', () => {
  const sec = { id: 'hero', kind: 'hero', data: {
    title: 'H', banner: { src: 'mask.jpg', alt: 'Máscara' },
    slides: [{ src: 's1.jpg', alt: 'Uno' }, { src: 's2.jpg', alt: 'Dos' }]
  } };
  const banner = canvas.elementSettings(sec, 'banner');
  assert.equal(banner.image.src, 'mask.jpg');
  assert.equal(banner.image.alt, 'Máscara');
  assert.equal(banner.text, null);
  banner.image.setSrc('nueva.jpg');
  banner.image.setAlt('Nueva');
  assert.equal(sec.data.banner.src, 'nueva.jpg');
  assert.equal(sec.data.banner.alt, 'Nueva');
  const slide = canvas.elementSettings(sec, 'slide-2');
  assert.equal(slide.image.src, 's2.jpg');
  slide.image.setSrc('otra.jpg');
  assert.equal(sec.data.slides[1].src, 'otra.jpg');
});

test('round2: the identity closing text writes closingText, not closing (audit A5)', () => {
  const sec = { id: 'identity', kind: 'identity', data: { title: 'I', closingText: 'Fin' } };
  const s = canvas.elementSettings(sec, 'closing');
  assert.equal(s.text.value, 'Fin');
  s.text.set('Nuevo final');
  assert.equal(sec.data.closingText, 'Nuevo final');
  assert.equal(sec.data.closing, undefined);
});

test('round2: marketing link, columns, cards, steps and hours expose their fields', () => {
  const sec = { id: 'mkt', kind: 'marketing', data: { title: 'M', linkLabel: 'Ver PDF', linkHref: 'doc.pdf' } };
  const link = canvas.elementSettings(sec, 'link');
  assert.equal(link.text.value, 'Ver PDF');
  assert.equal(link.href.value, 'doc.pdf');
  link.href.set('otro.pdf');
  assert.equal(sec.data.linkHref, 'otro.pdf');

  const welcome = { id: 'w', kind: 'welcome', data: { title: 'W', columns: [{ heading: 'A', text: 'a' }] } };
  assert.equal(canvas.elementSettings(welcome, 'column-1-heading').text.value, 'A');
  canvas.elementSettings(welcome, 'column-1-text').text.set('nuevo texto');
  assert.equal(welcome.data.columns[0].text, 'nuevo texto');

  const events = { id: 'ev', kind: 'events', data: { title: 'E', items: [{ title: 'T', subtitle: 'S', image: { src: 'i.jpg', alt: 'I' } }] } };
  assert.equal(canvas.elementSettings(events, 'item-1-title').text.value, 'T');
  assert.equal(canvas.elementSettings(events, 'item-1-image').image.src, 'i.jpg');

  const howto = { id: 'h', kind: 'howto', data: { title: 'H', steps: ['Uno', 'Dos'], images: [{ src: 'a.jpg', alt: 'A', tall: true }] } };
  assert.equal(canvas.elementSettings(howto, 'step-2').text.value, 'Dos');
  const img = canvas.elementSettings(howto, 'image-1');
  assert.equal(img.image.src, 'a.jpg');
  assert.equal(img.tall.value, true);
  img.tall.set(false);
  assert.equal(howto.data.images[0].tall, false);

  const contact = { id: 'ct', kind: 'contact', data: { title: 'C', hours: [{ day: 'Lun', value: '9-5' }] } };
  const hours = canvas.elementSettings(contact, 'hours-1');
  assert.equal(hours.hours.day, 'Lun');
  hours.hours.setValue('10-6');
  assert.equal(contact.data.hours[0].value, '10-6');
});

test('round2: video settings parse like the form (valid YouTube/Vimeo, reject the rest)', () => {
  const sec = { id: 'v', kind: 'video', data: { title: 'V', video: null } };
  const s = canvas.elementSettings(sec, 'video');
  assert.equal(s.video.url, '');
  assert.equal(s.video.set('https://www.youtube.com/watch?v=abcdefghijk'), true);
  assert.equal(sec.data.video.provider, 'youtube');
  assert.equal(sec.data.video.id, 'abcdefghijk');
  assert.equal(s.video.set('https://example.com/video.mp4'), false);
  assert.equal(sec.data.video.provider, 'youtube', 'an invalid URL must not replace the video');
  assert.equal(s.video.set(''), true);
  assert.equal(sec.data.video, null);
  assert.equal(canvas.elementSettings(sec, 'title').video, null);
});

test('round2: section buttons expose text and link (reservations, contact, form)', () => {
  const res = { id: 'r', kind: 'reservations', data: { title: 'R', buttonLabel: 'Reservar', buttonHref: '#a' } };
  const rb = canvas.elementSettings(res, 'button');
  assert.equal(rb.text.value, 'Reservar');
  assert.equal(rb.href.value, '#a');
  const ct = { id: 'c', kind: 'contact', data: { title: 'C', ctaLabel: 'Ir', ctaHref: '#b' } };
  assert.equal(canvas.elementSettings(ct, 'cta').text.value, 'Ir');
  assert.equal(canvas.elementSettings(ct, 'cta').href.value, '#b');
  const frm = { id: 'f', kind: 'form', data: { title: 'F', buttonLabel: 'Enviar', whatsapp: '521234567890' } };
  assert.equal(canvas.elementSettings(frm, 'button').text.value, 'Enviar');
  assert.equal(canvas.elementSettings(frm, 'button').href.value, '521234567890', 'the form button link is its WhatsApp number');
});

test('round2: unknown keys expose nothing', () => {
  const sec = { id: 'hero', kind: 'hero', data: { title: 'H' } };
  assert.deepEqual(canvas.elementSettings(sec, 'nope'), {
    text: null, href: null, image: null, buttonStyle: null, video: null, tall: null, hours: null, textStyle: null
  });
});

// --- Item 1: the canvas tools are tabs of the section editor ----------------

test('round2: the section editor has Formulario | Capas | Inspector sub-tabs, no separate canvas tab', () => {
  const js = fs.readFileSync(path.join(ROOT, 'admin', 'script.js'), 'utf8');
  assert.ok(js.includes('function renderSectionEditor'), 'the section editor must be its own renderer');
  assert.ok(js.includes("['form', 'Formulario'], ['layers', 'Capas'], ['inspector', 'Inspector']"),
    'the editor must offer Formulario, Capas and Inspector as sibling tabs');
  assert.ok(js.includes('sectionSubTab'), 'the editor must track which sub-tab is showing');
  assert.ok(js.includes('renderToolsInto'), 'the Capas sub-tab must render the canvas tools');
  assert.ok(js.includes('renderLayersInto'), 'the Capas sub-tab must render the layers list');
  assert.ok(js.includes('renderInspectorInto'), 'the Inspector sub-tab must render the Inspector');
  assert.ok(!js.includes("activeTab = 'canvas'"), 'there must be no separate canvas tab anymore');
  assert.ok(!js.includes('renderCanvasTab'), 'the old canvas-tab renderer must be gone');
  const html = fs.readFileSync(path.join(ROOT, 'admin', 'index.html'), 'utf8');
  assert.ok(!html.includes('data-tab="canvas"'), 'the top tab bar must have no Lienzo tab');
  const css = fs.readFileSync(path.join(ROOT, 'admin', 'admin.css'), 'utf8');
  assert.ok(css.includes('.section-subtabs'), 'the sub-tab bar must be styled');
  assert.ok(css.includes('.subtab-btn'), 'the sub-tab buttons must be styled');
});

test('round2: the Lienzo button toggles the canvas view on the same screen', () => {
  const js = fs.readFileSync(path.join(ROOT, 'admin', 'script.js'), 'utf8');
  assert.ok(js.includes('const canvasMode = state.canvasOn'), 'the preview pane mode must follow the Lienzo button');
  assert.ok(js.includes('function ensureCanvasController'), 'the controller must be created on demand');
  assert.ok(js.includes("state.canvasOn = true"), 'activating the Lienzo must turn the canvas view on');
  assert.ok(js.includes("state.canvasOn = false"), 'closing the Lienzo must turn the canvas view off');
  assert.ok(js.includes("state.sectionSubTab = 'layers'"), 'opening the Lienzo must show the Capas sub-tab');
  assert.ok(!js.includes('canvasEnabled'), 'the old canvas-enabled flag must be gone');
});

test('round2: touching an element opens its Inspector sub-tab', () => {
  const js = fs.readFileSync(path.join(ROOT, 'admin', 'script.js'), 'utf8');
  assert.ok(js.includes('onSelectElement: canvasId =>'), 'the panel must listen for canvas element taps');
  assert.ok(js.includes("state.sectionSubTab = 'inspector'"), 'a tap must switch the editor to the Inspector sub-tab');
  const canvasJs = fs.readFileSync(path.join(ROOT, 'admin', 'canvas.js'), 'utf8');
  assert.ok(canvasJs.includes('function tapSelect'), 'taps must go through tapSelect, not plain select()');
  assert.ok(canvasJs.includes('onSelectElement(canvasId)'), 'tapSelect must notify the panel');
  assert.ok(canvasJs.includes('renderToolsInto'), 'the tools card must render on its own');
  assert.ok(canvasJs.includes('renderLayersInto'), 'the layers card must render on its own');
  assert.ok(canvasJs.includes('renderInspectorInto'), 'the inspector card must render on its own');
  assert.ok(canvasJs.includes('function setActiveSection'), 'the panel must keep the tools on its section');
  assert.ok(canvasJs.includes('function refreshMounted'), 'discard/apply must refresh the mounted sub-tabs');
  assert.ok(canvasJs.includes('function elementSettings'), 'the full-settings helper must exist');
});

test('round2: fullscreen hides the top tab bar but not the section sub-tabs', () => {
  const css = fs.readFileSync(path.join(ROOT, 'admin', 'canvas.css'), 'utf8');
  assert.ok(css.includes('nav[aria-label="Áreas del editor"]'), 'fullscreen must hide only the top tab bar');
  assert.ok(!css.includes('body.canvas-fullscreen .tabs-bar'), 'fullscreen must not hide every tab bar (the sub-tabs live in one)');
});

// --- Controller: the Inspector really opens the full settings --------------

function makeController(content, extraOpts) {
  const prevDoc = global.document;
  const prevWindow = global.window;
  const doc = createMockDocument();
  global.document = doc;
  global.window = { localStorage: fakeStorage() };
  const toasts = [];
  const taps = [];
  const frame = { contentDocument: null, contentWindow: null };
  const ctrl = canvas.createController(Object.assign({
    getContent: () => content,
    getDevice: () => 'desktop',
    getFrame: () => frame,
    siteBaseUrl: () => '',
    prepareContent: c => c,
    showToast: (msg, isError) => { toasts.push({ msg, isError }); },
    openMediaPicker: () => {},
    onDeviceChange: () => {},
    onDraftChange: () => {},
    onSelectElement: id => { taps.push(id); },
    onApplyApproved: () => content
  }, extraOpts || {}));
  return { ctrl, doc, toasts, taps, restore() { if (prevDoc === undefined) delete global.document; else global.document = prevDoc; if (prevWindow === undefined) delete global.window; else global.window = prevWindow; } };
}

function inspectorContent() {
  return fullContent([
    { id: 'hero', kind: 'hero', title: 'HERO', data: {
      title: 'HERO', lines: ['Línea uno'],
      buttons: [{ id: 'hero-btn-1', label: 'Ir', href: '#welcome', style: 'gold', size: 'medium', shape: 'pill', shadow: 'soft' }],
      banner: { src: 'mask.jpg', alt: 'Foto del banner' }
    } },
    { id: 'identity', kind: 'identity', title: 'IDENTITY', data: { title: 'IDENTITY', closingText: 'Fin', items: [] } },
    { id: 'vid', kind: 'video', title: 'VIDEO', data: { title: 'VIDEO', subtitle: 'S', video: {
      url: 'https://www.youtube.com/watch?v=abcdefghijk', provider: 'youtube', id: 'abcdefghijk',
      embedUrl: 'https://www.youtube-nocookie.com/embed/abcdefghijk', title: 'VIDEO'
    } } },
    { id: 'ritual', kind: 'custom', title: 'Ritual', data: { title: 'Ritual', text: 'Texto ritual' } },
    { id: 'form1', kind: 'form', title: 'Contacto', data: {
      title: 'Escríbenos', text: 'Cuéntanos qué necesitas.', whatsapp: '', buttonLabel: 'Enviar por WhatsApp',
      nameLabel: 'Tu nombre', messageLabel: 'Tu mensaje'
    } }
  ]);
}

function findField(root, labelText) {
  const label = root.querySelectorAll('label').find(l => l.textContent.startsWith(labelText));
  assert.ok(label, 'the inspector must show a "' + labelText + '" field');
  return label;
}

function fieldInput(root, labelText) {
  const label = findField(root, labelText);
  const input = label.childNodes.find(n => n.tagName === 'INPUT');
  assert.ok(input, 'the "' + labelText + '" field must have an input');
  return input;
}

function fieldSelect(root, labelText) {
  const label = findField(root, labelText);
  const sel = label.childNodes.find(n => n.tagName === 'SELECT');
  assert.ok(sel, 'the "' + labelText + '" field must be a dropdown');
  return sel;
}

function clickLayer(root, text) {
  const btn = root.querySelectorAll('button').find(b => b.textContent.includes(text));
  assert.ok(btn, 'the layers list must show "' + text + '"');
  btn.fire('click');
}

test('round2: tapping a hero button layer opens its full settings (link + style)', () => {
  const { ctrl, doc, taps, restore } = makeController(inspectorContent());
  try {
    const layers = doc.createElement('div');
    ctrl.renderLayersInto(layers);
    clickLayer(layers, 'Botón: Ir');
    assert.deepEqual(taps, ['hero:button-hero-btn-1'], 'tapping a layer must notify the panel to open the Inspector');

    const inspector = doc.createElement('div');
    ctrl.renderInspectorInto(inspector);
    const href = fieldInput(inspector, 'Enlace (ancla o URL)');
    assert.equal(href.value, '#welcome');
    href.value = 'https://example.com';
    href.fire('change');
    assert.equal(ctrl.getDraft().content.sections[0].data.buttons[0].href, 'https://example.com');

    const style = fieldSelect(inspector, 'Estilo del botón');
    style.value = 'dark';
    style.fire('change');
    assert.equal(ctrl.getDraft().content.sections[0].data.buttons[0].style, 'dark');
    const shape = fieldSelect(inspector, 'Forma del botón');
    shape.value = 'square';
    shape.fire('change');
    assert.equal(ctrl.getDraft().content.sections[0].data.buttons[0].shape, 'square');
  } finally { restore(); }
});

test('round2: tapping the banner opens its image settings, with a library picker', () => {
  let picked = null;
  const { ctrl, doc, restore } = makeController(inspectorContent(), {
    openMediaPicker: cb => { picked = cb; }
  });
  try {
    const layers = doc.createElement('div');
    ctrl.renderLayersInto(layers);
    clickLayer(layers, 'Imagen del banner');
    const inspector = doc.createElement('div');
    ctrl.renderInspectorInto(inspector);
    const src = fieldInput(inspector, 'Ruta / URL de imagen');
    assert.equal(src.value, 'mask.jpg');
    const alt = fieldInput(inspector, 'Texto alternativo (alt)');
    assert.equal(alt.value, 'Foto del banner');
    alt.value = 'Nueva foto';
    alt.fire('change');
    assert.equal(ctrl.getDraft().content.sections[0].data.banner.alt, 'Nueva foto');
    const pickBtn = inspector.querySelectorAll('button').find(b => b.textContent === 'Elegir de biblioteca');
    assert.ok(pickBtn, 'the image settings must offer the media library');
    pickBtn.fire('click');
    assert.ok(typeof picked === 'function', 'the library button must open the picker');
    picked('biblioteca.jpg');
    assert.equal(ctrl.getDraft().content.sections[0].data.banner.src, 'biblioteca.jpg');
  } finally { restore(); }
});

test('round2: the closing text edits closingText (the round-1 loss is fixed)', () => {
  const { ctrl, doc, restore } = makeController(inspectorContent());
  try {
    ctrl.setActiveSection('identity');
    const layers = doc.createElement('div');
    ctrl.renderLayersInto(layers);
    clickLayer(layers, 'Frase de cierre');
    const inspector = doc.createElement('div');
    ctrl.renderInspectorInto(inspector);
    const text = fieldInput(inspector, 'Texto');
    assert.equal(text.value, 'Fin');
    text.value = 'Nuevo final';
    text.fire('change');
    const draft = ctrl.getDraft().content.sections[1].data;
    assert.equal(draft.closingText, 'Nuevo final');
    assert.equal(draft.closing, undefined);
  } finally { restore(); }
});

test('round2: an invalid video URL is rejected and the old video stays', () => {
  const { ctrl, doc, toasts, restore } = makeController(inspectorContent());
  try {
    ctrl.setActiveSection('vid');
    const layers = doc.createElement('div');
    ctrl.renderLayersInto(layers);
    // The layer item is exactly 'Video' (the section head is 'Video' plus
    // its element count, so a substring match would hit the head instead).
    const btn = layers.querySelectorAll('button').find(b => b.textContent === 'Video');
    assert.ok(btn, 'the layers list must show the Video element');
    btn.fire('click');
    const inspector = doc.createElement('div');
    ctrl.renderInspectorInto(inspector);
    const url = fieldInput(inspector, 'Enlace de video (YouTube o Vimeo)');
    assert.equal(url.value, 'https://www.youtube.com/watch?v=abcdefghijk');
    url.value = 'https://example.com/video.mp4';
    url.fire('change');
    assert.equal(ctrl.getDraft().content.sections[2].data.video.id, 'abcdefghijk');
    assert.ok(toasts.some(t => t.isError), 'an invalid video URL must warn');
    url.value = '';
    url.fire('change');
    assert.equal(ctrl.getDraft().content.sections[2].data.video, null);
  } finally { restore(); }
});

test('round2: with nothing selected the Inspector shows the section settings', () => {
  const { ctrl, doc, restore } = makeController(inspectorContent());
  try {
    const inspector = doc.createElement('div');
    ctrl.renderInspectorInto(inspector);
    const head = inspector.querySelectorAll('h2').find(h => h.textContent === 'Ajustes de la sección');
    assert.ok(head, 'the empty Inspector must show the section settings');
    const vis = inspector.querySelectorAll('label').find(l => l.textContent.includes('Visible en el sitio'));
    assert.ok(vis, 'the section settings must offer the visible toggle');
    const cb = vis.childNodes.find(n => n.tagName === 'INPUT');
    assert.equal(cb.checked, true);
    cb.checked = false;
    cb.fire('change');
    assert.equal(ctrl.getDraft().content.sections[0].visible, false);

    // A custom section also offers its layout, font, alignment and colors.
    ctrl.setActiveSection('ritual');
    const inspector2 = doc.createElement('div');
    ctrl.renderInspectorInto(inspector2);
    const layout = fieldSelect(inspector2, 'Disposición');
    assert.ok(layout.childNodes.map(o => o.value).includes('split'), 'the layout dropdown must offer the custom layouts');
    layout.value = 'image-left';
    layout.fire('change');
    assert.equal(ctrl.getDraft().content.sections[3].settings.layout, 'image-left');
  } finally { restore(); }
});

test('round2: the split render methods mount layers and inspector on their own', () => {
  const { ctrl, doc, restore } = makeController(inspectorContent());
  try {
    assert.equal(typeof ctrl.renderToolsInto, 'function');
    assert.equal(typeof ctrl.renderLayersInto, 'function');
    assert.equal(typeof ctrl.renderInspectorInto, 'function');
    assert.equal(typeof ctrl.setActiveSection, 'function');
    assert.equal(typeof ctrl.refreshMounted, 'function');
    const pane = doc.createElement('div');
    ctrl.renderToolsInto(pane);
    ctrl.renderLayersInto(pane);
    assert.ok(pane.querySelectorAll('h2').some(h => h.textContent === 'Lienzo'), 'the tools card must render');
    assert.ok(pane.querySelectorAll('h2').some(h => h.textContent === 'Capas'), 'the layers card must render');
    const pane2 = doc.createElement('div');
    ctrl.renderInspectorInto(pane2);
    assert.ok(pane2.querySelectorAll('h2').some(h => h.textContent === 'Inspector'), 'the inspector card must render');
  } finally { restore(); }
});

// --- content diff: an Inspector edit must reach the review + apply --------

test('round2: Inspector content edits appear as pending changes and apply', () => {
  const base = inspectorContent();
  const draft = inspectorContent();
  const hero = draft.sections[0];
  canvas.elementSettings(hero, 'title').text.set('Título nuevo');
  canvas.elementSettings(hero, 'button-hero-btn-1').href.set('#contact');
  canvas.elementSettings(hero, 'banner').image.setSrc('nuevo.jpg');
  canvas.elementSettings(draft.sections[1], 'closing').text.set('Nuevo final');
  canvas.elementSettings(draft.sections[2], 'video').video.set('https://vimeo.com/123456789');
  const changes = canvas.getPendingChanges(base, draft);
  const ids = changes.map(c => c.id);
  assert.ok(ids.includes('hero:title:title'), 'title text must be a change: ' + ids.join(', '));
  assert.ok(ids.includes('hero:section:title'), 'the section list name follows the title');
  assert.ok(ids.includes('hero:button-hero-btn-1:href'), 'button link must be a change');
  assert.ok(ids.includes('hero:banner:src'), 'banner image must be a change');
  assert.ok(ids.includes('identity:closing:closingText'), 'closing text must be a change');
  assert.ok(ids.includes('vid:video:url'), 'video URL must be a change');
  const label = canvas.diffLabel(changes.find(c => c.id === 'hero:button-hero-btn-1:href'));
  assert.ok(label.includes('Botón: Ir') && label.includes('Enlace'), 'the review row must name the element and the field: ' + label);
  const applied = canvas.applyChanges(base, changes);
  assert.equal(applied.sections[0].data.title, 'Título nuevo');
  assert.equal(applied.sections[0].title, 'Título nuevo');
  assert.equal(applied.sections[0].data.buttons[0].href, '#contact');
  assert.equal(applied.sections[0].data.banner.src, 'nuevo.jpg');
  assert.equal(applied.sections[1].data.closingText, 'Nuevo final');
  assert.equal(applied.sections[2].data.video.provider, 'vimeo');
  assert.deepEqual(canvas.getPendingChanges(applied, draft), [], 'applying everything must make the site match the draft');
});

test('round2: a rejected video URL leaves no pending change', () => {
  const base = inspectorContent();
  const draft = inspectorContent();
  const ok = canvas.elementSettings(draft.sections[2], 'video').video.set('https://example.com/video.mp4');
  assert.equal(ok, false);
  assert.deepEqual(canvas.getPendingChanges(base, draft), []);
});

test('round2: visibility and section settings are pending changes too', () => {
  const base = inspectorContent();
  const draft = inspectorContent();
  draft.sections[0].visible = false;
  draft.sections[3].settings = { surface: 'custom', layout: 'image-left', background: '#111111', color: '#ffffff', font: 'serif' };
  const changes = canvas.getPendingChanges(base, draft);
  const ids = changes.map(c => c.id);
  assert.ok(ids.includes('hero:section:visible'), 'hiding a section must be a change');
  assert.ok(ids.includes('ritual:section:background'), 'section background must be a change');
  assert.ok(ids.includes('ritual:section:layout'), 'section layout must be a change');
  const applied = canvas.applyChanges(base, changes);
  assert.equal(applied.sections[0].visible, false);
  assert.equal(applied.sections[3].settings.background, '#111111');
  assert.equal(applied.sections[3].settings.layout, 'image-left');
});

test('round2: rebase keeps a canvas change the form did not touch, drops the one it did', () => {
  const base = inspectorContent();
  const draft = inspectorContent();
  canvas.elementSettings(draft.sections[0], 'title').text.set('Título nuevo');
  canvas.elementSettings(draft.sections[0], 'button-hero-btn-1').href.set('#contact');
  const baseNew = inspectorContent();
  baseNew.sections[0].data.title = 'Título del formulario';
  baseNew.sections[0].title = 'Título del formulario';
  const res = canvas.rebaseDraft(base, baseNew, draft);
  const kept = res.kept.map(c => c.id);
  const dropped = res.dropped.map(c => c.id);
  assert.ok(kept.includes('hero:button-hero-btn-1:href'), 'the button link the form did not touch must survive');
  assert.ok(dropped.includes('hero:title:title'), 'the title the form also changed must be dropped');
  assert.ok(dropped.includes('hero:section:title'), 'the section name follows the same title edit');
  assert.equal(res.content.sections[0].data.title, 'Título del formulario');
  assert.equal(res.content.sections[0].data.buttons[0].href, '#contact');
});

// --- the remaining form/canvas gaps found by the audit ---------------------

test('round2: the hero section settings offer the carousel dots toggle', () => {
  const { ctrl, doc, restore } = makeController(inspectorContent());
  try {
    const inspector = doc.createElement('div');
    ctrl.renderInspectorInto(inspector);
    const dots = fieldInput(inspector, 'Mostrar puntos del carrusel');
    assert.equal(dots.checked, true);
    dots.checked = false;
    dots.fire('change');
    assert.equal(ctrl.getDraft().content.sections[0].data.showDots, false);
    const ids = canvas.getPendingChanges(inspectorContent(), ctrl.getDraft().content).map(c => c.id);
    assert.ok(ids.includes('hero:section:showDots'), 'toggling the dots must be a pending change');
  } finally { restore(); }
});

test('round2: the custom text element offers alignment and text size', () => {
  const cus = { id: 'ritual', kind: 'custom', title: 'Ritual', data: { title: 'Ritual', text: 'T', align: 'center', fontSize: 22 } };
  const s = canvas.elementSettings(cus, 'text');
  assert.equal(s.text.value, 'T');
  assert.equal(s.textStyle.align, 'center');
  assert.equal(s.textStyle.fontSize, 22);
  s.textStyle.setAlign('right');
  s.textStyle.setFontSize(26);
  assert.equal(cus.data.align, 'right');
  assert.equal(cus.data.fontSize, 26);
  assert.equal(canvas.elementSettings({ id: 'hero', kind: 'hero', data: { title: 'H' } }, 'title').textStyle, null);
  const base = fullContent([{ id: 'ritual', kind: 'custom', title: 'Ritual', data: { title: 'Ritual', text: 'T', align: 'left', fontSize: 18 } }]);
  const draft = fullContent([{ id: 'ritual', kind: 'custom', title: 'Ritual', data: { title: 'Ritual', text: 'T', align: 'left', fontSize: 18 } }]);
  canvas.elementSettings(draft.sections[0], 'text').textStyle.setAlign('center');
  assert.ok(canvas.getPendingChanges(base, draft).map(c => c.id).includes('ritual:text:align'));
});

test('round2: the custom text Inspector renders the alignment and size controls', () => {
  const { ctrl, doc, restore } = makeController(inspectorContent());
  try {
    ctrl.setActiveSection('ritual');
    const layers = doc.createElement('div');
    ctrl.renderLayersInto(layers);
    clickLayer(layers, 'Texto');
    const inspector = doc.createElement('div');
    ctrl.renderInspectorInto(inspector);
    const align = fieldSelect(inspector, 'Alineación del texto');
    assert.ok(align.childNodes.map(o => o.value).includes('center'), 'the alignment dropdown must offer Centro');
    const size = fieldInput(inspector, 'Tamaño texto (px)');
    assert.equal(size.value, '18');
    size.value = 24;
    size.fire('input');
    assert.equal(ctrl.getDraft().content.sections[3].data.fontSize, 24);
  } finally { restore(); }
});

test('round2: the form button exposes the WhatsApp number as its link', () => {
  const sec = { id: 'form1', kind: 'form', title: 'Contacto', data: { title: 'E', text: 'T', whatsapp: '521234567890', buttonLabel: 'Enviar' } };
  const s = canvas.elementSettings(sec, 'button');
  assert.equal(s.text.value, 'Enviar');
  assert.equal(s.href.value, '521234567890');
  s.href.set('+52 123-456-7890');
  assert.equal(sec.data.whatsapp, '521234567890');
  const base = fullContent([{ id: 'form1', kind: 'form', title: 'Contacto', data: { title: 'E', text: 'T', whatsapp: '', buttonLabel: 'Enviar' } }]);
  const draft = fullContent([{ id: 'form1', kind: 'form', title: 'Contacto', data: { title: 'E', text: 'T', whatsapp: '', buttonLabel: 'Enviar' } }]);
  canvas.elementSettings(draft.sections[0], 'button').href.set('521234567890');
  assert.ok(canvas.getPendingChanges(base, draft).map(c => c.id).includes('form1:button:whatsapp'));
});

test('round2: audit corrections — arrows, email link and hero style already match the form', () => {
  // The carousel arrows ARE editable from both sides: the renderer reads
  // d.prevLabel/d.nextLabel and the form offers both fields.
  const col = { id: 'col', kind: 'collection', data: { title: 'C', prevLabel: '‹', nextLabel: '›', items: [], grid: [] } };
  assert.equal(canvas.elementSettings(col, 'prev').text.value, '‹');
  assert.equal(canvas.elementSettings(col, 'next').text.value, '›');
  // The contact email link IS covered: the mailto address is its text.
  const ct = { id: 'ct', kind: 'contact', data: { title: 'C', displayEmail: 'a@b.c', email: 'a@b.c' } };
  assert.equal(canvas.elementSettings(ct, 'email').text.value, 'a@b.c');
  assert.equal(canvas.elementSettings(ct, 'emailLink').text.value, 'a@b.c');
  // The hero button style matches the form exactly: style/size/shape/
  // shadow, no icon and no custom colors on either side.
  const hero = { id: 'hero', kind: 'hero', data: { title: 'H', buttons: [{ id: 'hero-btn-1', label: 'Ir', href: '#x', style: 'gold' }] } };
  const bs = canvas.elementSettings(hero, 'button-hero-btn-1').buttonStyle;
  assert.deepEqual(Object.keys(bs).sort(), ['set', 'shadow', 'shape', 'size', 'style']);
});
