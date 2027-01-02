'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const schema = require('../shared/schema.js');
const renderer = require('../shared/renderer.js');

const ROOT = path.resolve(__dirname, '..');

// Minimal DOM mock (same shape as tests/renderer-and-admin.test.js).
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

function renderContent(sections, options) {
  const doc = createMockDocument();
  const mount = doc.createElement('div');
  const content = schema.createDefaultContentV2();
  content.sections = sections;
  renderer.renderSite(content, mount, Object.assign({
    document: doc,
    assetBase: '',
    eagerMedia: true,
    showCookies: false
  }, options || {}));
  return { doc, mount };
}

function customSection(id, title, extras) {
  return {
    id,
    kind: 'custom',
    visible: true,
    title,
    settings: { layout: 'split', background: '#071329', color: '#f2f2f2', font: 'sans' },
    data: {
      title,
      text: 'Texto de la sección.',
      image: { src: 'event-2.jpg', alt: title },
      video: null,
      align: 'left',
      spacing: 20,
      fontSize: 20
    },
    extras
  };
}

const cardTextStyle = {
  color: '#ffffff',
  fontFamily: 'Playfair Display',
  fontSize: 24,
  fontWeight: '700',
  textAlign: 'center'
};
const cardButtonStyle = {
  buttonStyle: 'gold',
  buttonSize: 'large',
  buttonShadow: 'soft',
  buttonShape: 'pill'
};

function cardTriple(n, label, body, buttonLabel) {
  const prefix = 'Tarjeta ' + n + ' · ' + label;
  return [
    { id: 'el-card' + n + '-title', type: 'text', name: prefix, content: n + ' · ' + label, src: '', link: '', visible: true, style: Object.assign({}, cardTextStyle), geometry: null },
    { id: 'el-card' + n + '-text', type: 'text', name: prefix + ' — texto', content: body, src: '', link: '', visible: true, style: Object.assign({}, cardTextStyle), geometry: null },
    { id: 'el-card' + n + '-button', type: 'button', name: prefix + ' — botón', content: buttonLabel, src: '', link: '', visible: true, style: Object.assign({}, cardButtonStyle), geometry: null }
  ];
}

// The Ritual's extras, in the order they sit in content.json: two photos,
// three card triples, then the section-level WhatsApp call-to-action.
function ritualExtras() {
  return [
    { id: 'el-img1', type: 'image', name: 'Imagen event-1', content: '', src: 'event-1.jpg', link: '', visible: true, style: {}, geometry: null },
    { id: 'el-img3', type: 'image', name: 'Imagen event-3', content: '', src: 'event-3.jpg', link: '', visible: true, style: {}, geometry: null },
    ...cardTriple(1, 'La carta', 'Esta semana, saca tu carta y deja que hable.', 'Quiero jugar'),
    ...cardTriple(2, 'La pista', 'Sigue la pista que la carta esconde.', 'Quiero jugar esta semana'),
    ...cardTriple(3, 'La decisión', 'Elige quién eres y juega ya.', 'Escríbenos por WhatsApp'),
    { id: 'el-cta', type: 'button', name: 'Escríbenos por WhatsApp', content: 'Escríbenos por WhatsApp', src: '', link: '#contact', visible: true, style: { buttonStyle: 'gold', buttonSize: 'medium', buttonShadow: 'soft', buttonShape: 'pill' }, geometry: null }
  ];
}

// ---------------------------------------------------------------------------
// Ritual: "Tarjeta" triples become navy cards in a row
// ---------------------------------------------------------------------------

test('ritual: Tarjeta triples render as one row of three navy cards', () => {
  const { mount } = renderContent([
    customSection('custom-section-ritual', 'Ritual de la semana', ritualExtras())
  ]);

  const section = mount.querySelector('#custom-section-ritual');
  assert.ok(section, 'Ritual section renders');

  const extras = section.querySelector('.section-extras');
  assert.ok(extras, 'extras container renders');
  assert.ok(extras.className.split(/\s+/).includes('has-cards'), 'container is marked has-cards');

  const rows = section.querySelectorAll('.extra-cards');
  assert.equal(rows.length, 1, 'exactly one card row');
  const cards = section.querySelectorAll('.extra-card');
  assert.equal(cards.length, 3, 'three cards');

  const titles = cards.map(card => card.querySelector('.extra-card-title').textContent);
  assert.deepEqual(titles, ['1 · La carta', '2 · La pista', '3 · La decisión']);
  const buttons = cards.map(card => card.querySelector('.canvas-button').textContent);
  assert.deepEqual(buttons, ['Quiero jugar', 'Quiero jugar esta semana', 'Escríbenos por WhatsApp']);
  cards.forEach(card => {
    assert.ok(card.querySelector('.extra-card-text'), 'each card has its body text');
  });
});

test('ritual: the call-to-action sits after the row and card 3 keeps its own button', () => {
  const { mount } = renderContent([
    customSection('custom-section-ritual', 'Ritual de la semana', ritualExtras())
  ]);

  const extras = mount.querySelector('#custom-section-ritual').querySelector('.section-extras');
  const children = extras.childNodes;
  // Order: card row, then the call-to-action, then the photos.
  assert.equal(children.length, 4, 'card row + CTA wrapper + two photos');
  assert.ok(children[0].className.split(/\s+/).includes('extra-cards'), 'first child is the card row');
  assert.ok(children[1].className.split(/\s+/).includes('extra-cta'), 'second child is the CTA wrapper');
  assert.equal(children[2].tagName, 'IMG', 'third child is a photo');
  assert.equal(children[3].tagName, 'IMG', 'fourth child is a photo');

  // The CTA is the only working link: it points to #contact.
  const ctaLink = children[1].querySelector('a');
  assert.ok(ctaLink, 'CTA is a link');
  assert.equal(ctaLink.getAttribute('href'), '#contact');
  assert.equal(ctaLink.textContent, 'Escríbenos por WhatsApp');

  // Card 3's button has the same label but no link (a span, as in v1):
  // nothing was dropped, the two are distinct nodes.
  const cards = mount.querySelectorAll('.extra-card');
  const card3Button = cards[2].querySelector('.canvas-button');
  assert.equal(card3Button.tagName, 'SPAN', 'card 3 button is a span, not a link');
  assert.equal(card3Button.textContent, 'Escríbenos por WhatsApp');
  assert.notEqual(card3Button, ctaLink, 'CTA and card 3 button are different nodes');
});

test('ritual: Soporte renders below the cards in the real content.json', () => {
  const doc = createMockDocument();
  const mount = doc.createElement('div');
  const content = JSON.parse(fs.readFileSync(path.join(ROOT, 'content.json'), 'utf8'));

  renderer.renderSite(content, mount, {
    document: doc,
    assetBase: '',
    eagerMedia: true,
    showCookies: false
  });

  const section = mount.querySelector('#custom-section-1798589872540');
  assert.ok(section, 'Ritual section renders from the real content.json');
  // The section has two .section-extras layers: the absolute overlay with
  // the positioned shovel button (first in document order) and the grouped
  // flow container with the cards. Pick the grouped one.
  const extras = section.querySelectorAll('.section-extras').find(e => e.className.split(/\s+/).includes('has-cards'));
  assert.ok(extras, 'grouped card container renders');
  const children = extras.childNodes;
  assert.equal(children.length, 4, 'card row + CTA wrapper + two photos');
  assert.ok(children[0].className.split(/\s+/).includes('extra-cards'), 'first child is the card row');
  assert.ok(children[1].className.split(/\s+/).includes('extra-cta'), 'second child is the CTA wrapper');
  const cta = children[1].querySelector('a');
  assert.equal(cta.textContent, 'Soporte');
  assert.equal(cta.getAttribute('href'), 'https://wa.me/525632382776', 'Soporte keeps Ramses number');
});

// ---------------------------------------------------------------------------
// Positioned buttons: canvas height is a minimum, never a fixed height
// ---------------------------------------------------------------------------

test('ritual: the shovel button grows instead of clipping its two-line label', () => {
  const doc = createMockDocument();
  const mount = doc.createElement('div');
  const content = JSON.parse(fs.readFileSync(path.join(ROOT, 'content.json'), 'utf8'));

  renderer.renderSite(content, mount, {
    document: doc,
    assetBase: '',
    eagerMedia: true,
    showCookies: false
  });

  const section = mount.querySelector('#custom-section-1798589872540');
  assert.ok(section, 'Ritual section renders from the real content.json');
  const overlays = section.querySelectorAll('.section-extras-overlay');
  assert.equal(overlays.length, 1, 'one overlay layer for the positioned button');
  const shovel = overlays[0].querySelector('a');
  assert.ok(shovel, 'shovel button renders in the overlay');
  assert.equal(shovel.textContent, 'Desentierra tu identidad');
  assert.equal(shovel.getAttribute('href'), '#how-to-play', 'shovel link unchanged');
  assert.equal(shovel.style.left, '40px', 'canvas x unchanged');
  assert.equal(shovel.style.top, '208px', 'canvas y unchanged');
  assert.equal(shovel.style.width, '200px', 'canvas width unchanged');
  assert.equal(shovel.style.minHeight, '56px', 'canvas height kept as a minimum');
  assert.ok(!shovel.style.height, 'no fixed height: the pill grows to fit its two lines');
});

test('ritual: any positioned button grows, and a positioned text grows too (video feedback: text reflows, never a fixed clipping height)', () => {
  const section = customSection('custom-positioned', 'Sección con botón', [
    { id: 'el-t1', type: 'text', name: 'Nota', content: 'Un texto con posición.', src: '', link: '', visible: true, style: {}, geometry: { x: 20, y: 30, w: 200, h: 50, z: 1 } },
    { id: 'el-b1', type: 'button', name: 'Botón largo', content: 'Un botón con un texto muy largo', src: '', link: '#contact', visible: true, style: { buttonStyle: 'gold', buttonSize: 'medium', buttonShadow: 'soft', buttonShape: 'pill' }, geometry: { x: 20, y: 120, w: 160, h: 48, z: 1 } }
  ]);

  const { mount } = renderContent([section]);

  const overlay = mount.querySelector('#custom-positioned').querySelector('.section-extras-overlay');
  assert.ok(overlay, 'positioned extras render in an overlay');
  const button = overlay.querySelector('a');
  assert.ok(button, 'positioned button renders');
  assert.equal(button.style.minHeight, '48px', 'button height is a minimum');
  assert.ok(!button.style.height, 'button has no fixed height');
  assert.equal(button.style.width, '160px', 'button keeps its canvas width');
  const text = overlay.querySelector('.extra-text');
  assert.equal(text.style.minHeight, '50px', 'positioned text height is a minimum, so it grows when it reflows');
  assert.ok(!text.style.height, 'positioned text has no fixed height');
});

test('ritual: the real content.json Ritual renders as a card row', () => {
  const doc = createMockDocument();
  const mount = doc.createElement('div');
  const content = JSON.parse(fs.readFileSync(path.join(ROOT, 'content.json'), 'utf8'));

  renderer.renderSite(content, mount, {
    document: doc,
    assetBase: '',
    eagerMedia: true,
    showCookies: false
  });

  const section = mount.querySelector('#custom-section-1798589872540');
  assert.ok(section, 'Ritual section renders from the real content.json');
  const cards = section.querySelectorAll('.extra-card');
  assert.equal(cards.length, 3, 'three cards from the real data');
  assert.deepEqual(
    cards.map(card => card.querySelector('.extra-card-title').textContent),
    ['1 · La carta', '2 · La pista', '3 · La decisión']
  );
  const rows = section.querySelectorAll('.extra-cards');
  assert.equal(rows.length, 1, 'one card row');
  const cta = section.querySelector('.extra-cta').querySelector('a');
  assert.equal(cta.textContent, 'Soporte');
  assert.equal(cta.getAttribute('href'), 'https://wa.me/525632382776');
});

// ---------------------------------------------------------------------------
// Button icons (Ritual round 2027-01-01): real SVGs, not fake characters
// ---------------------------------------------------------------------------

test('ritual: buildButtonIcon draws one SVG per known icon and none otherwise', () => {
  const doc = createMockDocument();
  for (const name of ['facebook', 'youtube', 'whatsapp', 'shovel']) {
    const icon = renderer.buildButtonIcon(doc, name);
    assert.ok(icon, name + ' builds an icon');
    assert.equal(icon.className, 'btn-icon');
    const svg = icon.querySelector('svg');
    assert.ok(svg, name + ' has an svg');
    assert.equal(svg.getAttribute('viewBox'), '0 0 24 24');
    assert.ok(svg.childNodes.length >= 1, name + ' has icon parts');
  }
  assert.equal(renderer.buildButtonIcon(doc, ''), null, 'empty icon means no icon');
  assert.equal(renderer.buildButtonIcon(doc, 'rocket'), null, 'unknown icon means no icon');
  assert.equal(renderer.buildButtonIcon(doc, undefined), null, 'missing icon means no icon');
});

test('ritual: the real Ritual buttons carry real icons and the right links', () => {
  const doc = createMockDocument();
  const mount = doc.createElement('div');
  const content = JSON.parse(fs.readFileSync(path.join(ROOT, 'content.json'), 'utf8'));

  renderer.renderSite(content, mount, {
    document: doc,
    assetBase: '',
    eagerMedia: true,
    showCookies: false
  });

  const section = mount.querySelector('#custom-section-1798589872540');
  assert.ok(section, 'Ritual section renders from the real content.json');

  const hasIcon = button => {
    const icon = button.querySelector('.btn-icon');
    return Boolean(icon && icon.querySelector('svg'));
  };

  // The three card buttons: clean labels, working links, one SVG each.
  const cards = section.querySelectorAll('.extra-card');
  assert.equal(cards.length, 3, 'three cards from the real data');
  const cardButtons = cards.map(card => card.querySelector('a'));
  assert.deepEqual(
    cardButtons.map(b => b.textContent),
    ['Quiero jugar en Facebook', 'Quiero jugar esta semana en YouTube', 'Escríbenos por WhatsApp']
  );
  assert.deepEqual(
    cardButtons.map(b => b.getAttribute('href')),
    ['https://www.facebook.com/unmaskthegame', 'https://www.youtube.com/@AupartRamses', 'https://wa.me/33786642454']
  );
  cardButtons.forEach((button, i) => {
    assert.ok(hasIcon(button), 'card ' + (i + 1) + ' button has a real icon');
    assert.ok(!/[▶⛏]/.test(button.textContent), 'card ' + (i + 1) + ' has no fake-icon character');
    assert.ok(!button.textContent.startsWith('f · '), 'card 1 has no fake f character');
  });

  // Support is the standalone call-to-action (Ramses's number, Mexico).
  const cta = section.querySelector('.extra-cta').querySelector('a');
  assert.equal(cta.textContent, 'Soporte');
  assert.equal(cta.getAttribute('href'), 'https://wa.me/525632382776');
  assert.ok(hasIcon(cta), 'Support has a WhatsApp icon');

  // The shovel button keeps its canvas position: it renders in the overlay
  // layer while the cards still render grouped in the flow.
  const overlays = section.querySelectorAll('.section-extras-overlay');
  assert.equal(overlays.length, 1, 'one overlay layer for the positioned button');
  const shovel = overlays[0].querySelector('a');
  assert.ok(shovel, 'shovel button renders in the overlay');
  assert.equal(shovel.textContent, 'Desentierra tu identidad');
  assert.equal(shovel.getAttribute('href'), '#how-to-play');
  assert.ok(hasIcon(shovel), 'shovel button has a real icon');
  assert.ok(!shovel.textContent.includes('⛏'), 'no fake shovel character in the label');

  // No Ritual button text carries a fake-icon character anymore.
  const allButtons = section.querySelectorAll('a').filter(a => a.className.includes('canvas-button'));
  assert.equal(allButtons.length, 5, 'five Ritual buttons in total');
  allButtons.forEach(button => {
    assert.ok(!/[▶⛏]/.test(button.textContent), 'no fake-icon character: ' + button.textContent);
    assert.ok(!button.textContent.startsWith('f · '), 'no fake f character: ' + button.textContent);
  });
});

test('ritual: schema keeps a valid button icon and drops an unknown one', () => {
  const content = schema.normalizeContentV2({
    schemaVersion: 2,
    sections: [{
      id: 'custom-section-test', kind: 'custom', visible: true, title: 'Test',
      data: { title: 'Test', text: '', image: null, align: 'left' },
      extras: [
        { id: 'b1', type: 'button', name: 'Con icono', content: 'Facebook', src: '', link: 'https://www.facebook.com/x', icon: 'facebook', visible: true, style: {}, geometry: null },
        { id: 'b2', type: 'button', name: 'Sin icono', content: 'Nada', src: '', link: '', icon: 'rocket', visible: true, style: {}, geometry: null }
      ]
    }]
  });
  const extras = content.sections[0].extras;
  assert.equal(extras[0].icon, 'facebook', 'valid icon survives normalization');
  assert.equal(extras[1].icon, '', 'unknown icon is dropped, not invented');
});

// ---------------------------------------------------------------------------
// Other custom sections must render exactly as before (no grouping)
// ---------------------------------------------------------------------------

test('ritual: Nueva sección renders exactly as before, with no cards', () => {
  const nueva = customSection('custom-section-1797770049881', 'Nueva sección', [
    { id: 'el-galaxy', type: 'image', name: 'Imagen galaxia', content: '', src: 'galaxy.jpg', link: '', visible: true, style: {}, geometry: null }
  ]);
  // Second "Nueva sección": no extras at all.
  const nuevaEmpty = customSection('custom-section-1797919111126', 'Nueva sección', []);

  const { mount } = renderContent([nueva, nuevaEmpty]);

  assert.equal(mount.querySelectorAll('.extra-cards').length, 0, 'no card row anywhere');
  assert.equal(mount.querySelectorAll('.extra-card').length, 0, 'no card anywhere');
  assert.equal(mount.querySelectorAll('.has-cards').length, 0, 'no has-cards marker anywhere');

  const first = mount.querySelector('#custom-section-1797770049881');
  const extras = first.querySelector('.section-extras');
  assert.ok(extras, 'extras container still renders');
  assert.equal(extras.className, 'section-extras', 'container class is unchanged');
  assert.equal(extras.querySelectorAll('img').length, 1, 'the one photo still renders');

  const second = mount.querySelector('#custom-section-1797919111126');
  assert.equal(second.querySelector('.section-extras'), null, 'empty section has no extras container');
});

test('ritual: ordinary extras do not group and keep their original order', () => {
  const section = customSection('custom-plain', 'Sección normal', [
    { id: 'el-t1', type: 'text', name: 'Nota', content: 'Un texto cualquiera.', src: '', link: '', visible: true, style: {}, geometry: null },
    { id: 'el-b1', type: 'button', name: 'Saber más', content: 'Saber más', src: '', link: '#contact', visible: true, style: { buttonStyle: 'gold', buttonSize: 'medium', buttonShadow: 'soft', buttonShape: 'pill' }, geometry: null },
    { id: 'el-i1', type: 'image', name: 'Foto', content: '', src: 'event-1.jpg', link: '', visible: true, style: {}, geometry: null }
  ]);

  const { mount } = renderContent([section]);

  assert.equal(mount.querySelectorAll('.extra-card').length, 0, 'no cards for ordinary extras');
  const extras = mount.querySelector('#custom-plain').querySelector('.section-extras');
  assert.equal(extras.className, 'section-extras', 'container class is unchanged');
  assert.deepEqual(
    extras.childNodes.map(node => node.tagName),
    ['P', 'A', 'IMG'],
    'text, button, image stay in their original order'
  );
});

test('ritual: an incomplete triple does not group', () => {
  const section = customSection('custom-broken', 'Sección rota', [
    { id: 'el-t1', type: 'text', name: 'Tarjeta 1 · La carta', content: '1 · La carta', src: '', link: '', visible: true, style: Object.assign({}, cardTextStyle), geometry: null },
    { id: 'el-t2', type: 'text', name: 'Tarjeta 1 · La carta — texto', content: 'Texto sin botón.', src: '', link: '', visible: true, style: Object.assign({}, cardTextStyle), geometry: null },
    { id: 'el-b1', type: 'button', name: 'Un botón suelto', content: 'Saber más', src: '', link: '#contact', visible: true, style: { buttonStyle: 'gold', buttonSize: 'medium', buttonShadow: 'soft', buttonShape: 'pill' }, geometry: null }
  ]);

  const { mount } = renderContent([section]);

  assert.equal(mount.querySelectorAll('.extra-card').length, 0, 'no card without a full triple');
  const extras = mount.querySelector('#custom-broken').querySelector('.section-extras');
  assert.deepEqual(
    extras.childNodes.map(node => node.tagName),
    ['P', 'P', 'A'],
    'all three extras still render, in order'
  );
});

// ---------------------------------------------------------------------------
// CSS: row on desktop, full-width stack on mobile, navy cards
// ---------------------------------------------------------------------------

test('ritual: CSS lays the cards out as a three-column row on desktop and one column on mobile', () => {
  const css = fs.readFileSync(path.join(ROOT, 'shared', 'public.css'), 'utf8');

  assert.ok(css.includes('.extra-card'), 'card class is defined');
  assert.ok(css.includes('#0B1F3A'), 'cards use the v1 navy background');
  const rowRule = css.slice(css.indexOf('.extra-cards {'));
  assert.ok(rowRule.includes('repeat(3,'), 'row is three columns on desktop');
  assert.ok(css.includes('.section-extras.has-cards'), 'card sections span the full section width');

  const mediaStart = css.lastIndexOf('@media (max-width: 767px)');
  assert.ok(mediaStart >= 0, 'mobile media query exists');
  const mediaBlock = css.slice(mediaStart, mediaStart + 400);
  assert.ok(mediaBlock.includes('.extra-cards'), 'mobile rule targets the card row');
  assert.ok(mediaBlock.includes('grid-template-columns: 1fr'), 'cards stack in one column on mobile');
});

test('ritual: grouped card children keep their canvas ids in canvas mode', () => {
  const { mount } = renderContent([
    customSection('custom-section-ritual', 'Ritual de la semana', ritualExtras())
  ], { canvasMode: true });

  const cards = mount.querySelectorAll('.extra-card');
  assert.equal(cards.length, 3);
  cards.forEach((card, index) => {
    const n = index + 1;
    const title = card.querySelector('.extra-card-title');
    assert.ok(title.getAttribute('data-canvas-id').endsWith(':extra-el-card' + n + '-title'));
    const button = card.querySelector('.canvas-button');
    assert.ok(button.getAttribute('data-canvas-id').endsWith(':extra-el-card' + n + '-button'));
  });
});
