/* Unified DOM renderer for The Homeless Alchemist (v2).
 * Renders content.json v2 safely without innerHTML using shared/schema.js.
 */
(function (root, factory) {
  const schema = typeof module === 'object' && module.exports
    ? require('./schema.js')
    : root.AlchemistSchema;
  const api = factory(schema);
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.AlchemistRenderer = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function (schema) {
  'use strict';

  function resolveAssetSrc(src, assetBase) {
    const clean = typeof src === 'string' ? src.trim() : '';
    if (!clean) return '';
    if (/^(?:https?:|blob:)/i.test(clean) || clean.charAt(0) === '/') return clean;
    if (!schema.isSafeUrl(clean, { allowEmpty: false, allowAnchor: false })) return '';
    const base = typeof assetBase === 'string' ? assetBase : '';
    return base + clean;
  }

  function safeHref(href, allowContact) {
    const clean = typeof href === 'string' ? href.trim() : '';
    if (!clean) return '';
    const ok = schema.isSafeUrl(clean, {
      allowEmpty: false,
      allowAnchor: true,
      allowContact: allowContact !== false,
      allowHttp: true
    });
    return ok ? clean : '';
  }

  function el(doc, tag, className, text) {
    const node = doc.createElement(tag);
    if (className) node.className = className;
    if (typeof text === 'string' && text.length) node.textContent = text;
    return node;
  }

  // Inline SVG icons, built with the DOM API (no innerHTML). Uses the SVG
  // namespace in a real browser; falls back to plain elements for test doubles.
  const SVG_NS = 'http://www.w3.org/2000/svg';
  function svgEl(doc, tag) {
    if (doc && typeof doc.createElementNS === 'function') return doc.createElementNS(SVG_NS, tag);
    return doc.createElement(tag);
  }

  // Cart icon, reusing the exact paths from the v1 icon set (PUBLIC_ICON_PATHS.cart).
  const CART_ICON_PARTS = [
    { tag: 'path', attrs: { d: 'M3 3h2l2.5 12.5a2 2 0 0 0 2 1.5h8.5a2 2 0 0 0 2-1.6L21.5 7H6' } },
    { tag: 'circle', attrs: { cx: '9', cy: '21', r: '1.6' } },
    { tag: 'circle', attrs: { cx: '17', cy: '21', r: '1.6' } }
  ];
  function buildCartIcon(doc) {
    const svg = svgEl(doc, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '2');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('aria-hidden', 'true');
    CART_ICON_PARTS.forEach(part => {
      const node = svgEl(doc, part.tag);
      Object.keys(part.attrs).forEach(key => {
        node.setAttribute(key, part.attrs[key]);
      });
      svg.appendChild(node);
    });
    return svg;
  }

  // Icons for button extras, drawn as simple clean SVGs in the same
  // 24x24 grid and stroke style as the cart icon. Names match
  // schema.BUTTON_ICONS; an unknown name renders no icon.
  const BUTTON_ICON_PARTS = {
    facebook: [
      { tag: 'path', attrs: { d: 'M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z', fill: 'currentColor', stroke: 'none' } }
    ],
    youtube: [
      { tag: 'rect', attrs: { x: '2', y: '5', width: '20', height: '14', rx: '4', fill: 'none' } },
      { tag: 'path', attrs: { d: 'M10 9.25 L15.5 12 L10 14.75 Z', fill: 'currentColor', stroke: 'none' } }
    ],
    whatsapp: [
      { tag: 'path', attrs: { d: 'M12 2.5a9.5 9.5 0 0 0-8.2 14.3L2.5 21.5l4.8-1.3A9.5 9.5 0 1 0 12 2.5z', fill: 'none' } },
      { tag: 'path', attrs: { d: 'M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z', fill: 'currentColor', stroke: 'none', transform: 'translate(6.2,6.2) scale(0.48)' } }
    ],
    shovel: [
      { tag: 'circle', attrs: { cx: '4.4', cy: '4.4', r: '1.7', fill: 'none' } },
      { tag: 'line', attrs: { x1: '5.6', y1: '5.6', x2: '13.2', y2: '13.2' } },
      { tag: 'path', attrs: { d: 'M12.8 12.8 L19.8 14.2 L18.4 19.6 Q18 21.8 15.9 21.9 Q13.9 22 13.2 20 L12.4 15.2 Z', fill: 'currentColor', stroke: 'none' } }
    ],
    // Same cart as the header (v1 icon set); the rest are simple clean
    // shapes in the same 24x24 stroke style.
    cart: CART_ICON_PARTS,
    play: [
      { tag: 'path', attrs: { d: 'M8 5.5 L19 12 L8 18.5 Z', fill: 'currentColor', stroke: 'none' } }
    ],
    mail: [
      { tag: 'rect', attrs: { x: '2', y: '4', width: '20', height: '16', rx: '2', fill: 'none' } },
      { tag: 'path', attrs: { d: 'M22 6.5 L12 13.5 L2 6.5', fill: 'none' } }
    ],
    phone: [
      { tag: 'path', attrs: { d: 'M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z', fill: 'none' } }
    ],
    star: [
      { tag: 'path', attrs: { d: 'M12 2.5 L15.1 8.6 L21.5 9.5 L17 14 L18.2 20.5 L12 17.3 L5.8 20.5 L7 14 L2.5 9.5 L8.9 8.6 Z', fill: 'none' } }
    ],
    heart: [
      { tag: 'path', attrs: { d: 'M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z', fill: 'none' } }
    ]
  };
  function buildButtonIcon(doc, name) {
    const parts = BUTTON_ICON_PARTS[name];
    if (!parts) return null;
    const wrap = el(doc, 'span', 'btn-icon');
    wrap.setAttribute('aria-hidden', 'true');
    const svg = svgEl(doc, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '2');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('aria-hidden', 'true');
    parts.forEach(part => {
      const node = svgEl(doc, part.tag);
      Object.keys(part.attrs).forEach(key => {
        node.setAttribute(key, part.attrs[key]);
      });
      svg.appendChild(node);
    });
    wrap.appendChild(svg);
    return wrap;
  }

  function buttonClassName(btn) {
    const style = schema.BUTTON_STYLES.includes(btn && btn.style) ? btn.style : 'gold';
    const size = schema.BUTTON_SIZES.includes(btn && btn.size) ? btn.size : 'medium';
    const shadow = schema.BUTTON_SHADOWS.includes(btn && btn.shadow) ? btn.shadow : 'soft';
    const shape = schema.BUTTON_SHAPES.includes(btn && btn.shape) ? btn.shape : 'pill';
    const variant = btn && typeof btn.variant === 'string' && /^[a-z-]+$/i.test(btn.variant)
      ? ' canvas-button-' + btn.variant
      : '';
    return (
      'canvas-button canvas-button-' + style +
      ' canvas-button-size-' + size +
      ' canvas-button-shadow-' + shadow +
      ' canvas-button-shape-' + shape +
      variant
    );
  }

  // Custom button colors picked in the panel (extra.style.background /
  // color / opacity). The opacity slider fades the BACKGROUND only: the
  // text stays readable, and no opacity is ever set on the element itself
  // — that would create a stacking context and make the striped shadow's
  // band paint over the button's own background (see public.css).
  function hexWithAlpha(hex, alpha) {
    const clean = schema.sanitizeHexColor(hex, '');
    if (!clean) return '';
    const a = Number(alpha);
    if (!Number.isFinite(a) || a >= 1) return clean;
    const n = Math.round(Math.max(0, Math.min(1, a)) * 255);
    return clean + (n < 16 ? '0' : '') + n.toString(16);
  }
  function rgba(rgb, alpha) {
    return 'rgba(' + rgb + ', ' + alpha + ')';
  }
  // Effective background for a button: '' means "leave the class alone"
  // (zero regression for buttons without a custom color). A custom hex
  // wins over the class background; opacity is applied as background
  // transparency, rebuilding the style's own background when no custom
  // color was picked (ghost is transparent already, so opacity has no
  // background to fade there).
  function buttonBackground(styleName, bgHex, opacity) {
    // null counts as "not set" like undefined (Number(null) is 0, which
    // would wrongly fade the button to invisible).
    const op = opacity == null ? NaN : Number(opacity);
    const a = Number.isFinite(op) ? Math.max(0, Math.min(100, op)) / 100 : 1;
    const bg = schema.sanitizeHexColor(bgHex, '');
    if (bg) return hexWithAlpha(bg, a);
    if (a >= 1) return '';
    if (styleName === 'gold') {
      return 'linear-gradient(135deg, ' + rgba('212, 169, 0', a) + ', ' + rgba('237, 189, 76', a) + ')';
    }
    if (styleName === 'dark') return rgba('11, 31, 58', a);
    if (styleName === 'light') return rgba('255, 255, 255', a);
    return '';
  }
  function applyButtonCustomStyle(node, styleObj) {
    const st = styleObj || {};
    const styleName = schema.BUTTON_STYLES.includes(st.buttonStyle) ? st.buttonStyle : 'gold';
    const background = buttonBackground(styleName, st.background, st.opacity);
    if (background) node.style.background = background;
    const color = schema.sanitizeHexColor(st.color, '');
    if (color) node.style.color = color;
  }

  function buildLinkAttributes(anchor, href) {
    anchor.setAttribute('href', href);
    if (/^https?:/i.test(href)) {
      anchor.setAttribute('target', '_blank');
      anchor.setAttribute('rel', 'noopener noreferrer');
    }
  }

  /**
   * Canvas-addressable elements of a section, in display order.
   * Keys are stable ids used by data.layout and data-canvas-id attributes;
   * labels are the Spanish names shown in the canvas layers list.
   */
  // Every element Ramses can touch in the Lienzo: the keys are stable ids
  // used by data.layout and data-canvas-id attributes. The list mirrors
  // what the section form can edit (see auditoria-formulario-lienzo):
  // cards, photos, slides, steps and buttons are all touchable, so
  // touching one can open its full settings in the Inspector.
  function canvasElementKeys(section) {
    const d = (section && section.data) || {};
    const keys = [];
    const push = (key, label) => keys.push({ key, label });
    const items = Array.isArray(d.items) ? d.items : [];
    const grid = Array.isArray(d.grid) ? d.grid : [];
    switch (section && section.kind) {
      case 'hero':
        push('title', 'Título');
        (Array.isArray(d.lines) ? d.lines : []).forEach((_, i) => push('line-' + (i + 1), 'Línea ' + (i + 1)));
        (Array.isArray(d.buttons) ? d.buttons : []).forEach((b, i) =>
          push('button-' + (b && b.id ? b.id : 'btn-' + (i + 1)), 'Botón: ' + ((b && b.label) || ('#' + (i + 1)))));
        (Array.isArray(d.slides) ? d.slides : []).forEach((_, i) => push('slide-' + (i + 1), 'Slide ' + (i + 1)));
        if (d.banner && d.banner.src) push('banner', 'Imagen del banner');
        break;
      case 'welcome':
        push('title', 'Título');
        (Array.isArray(d.columns) ? d.columns : []).forEach((_, i) => {
          push('column-' + (i + 1) + '-heading', 'Columna ' + (i + 1) + ' · Subtítulo');
          push('column-' + (i + 1) + '-text', 'Columna ' + (i + 1) + ' · Texto');
        });
        push('image', 'Imagen');
        break;
      case 'video':
        push('title', 'Título');
        push('subtitle', 'Subtítulo');
        if (d.video) push('video', 'Video');
        break;
      case 'marketing':
        push('title', 'Título');
        push('link', 'Enlace');
        push('image', 'Imagen');
        break;
      case 'events':
      case 'identity': {
        push('title', 'Título');
        items.forEach((item, i) => {
          if (item && item.title) push('item-' + (i + 1) + '-title', 'Tarjeta ' + (i + 1) + ' · Título');
          if (item && item.subtitle) push('item-' + (i + 1) + '-subtitle', 'Tarjeta ' + (i + 1) + ' · Subtítulo');
          if (item && item.image) push('item-' + (i + 1) + '-image', 'Tarjeta ' + (i + 1) + ' · Foto');
          if (item && item.video) push('item-' + (i + 1) + '-video', 'Tarjeta ' + (i + 1) + ' · Video');
        });
        if (section.kind === 'identity') push('closing', 'Frase de cierre');
        break;
      }
      case 'collection':
        push('title', 'Título');
        push('prev', 'Botón anterior');
        push('next', 'Botón siguiente');
        items.forEach((_, i) => push('item-' + (i + 1), 'Foto ' + (i + 1)));
        grid.forEach((_, i) => push('grid-' + (i + 1), 'Cuadrícula ' + (i + 1)));
        break;
      case 'gallery':
        push('title', 'Título');
        push('text', 'Texto');
        grid.forEach((_, i) => push('grid-' + (i + 1), 'Foto ' + (i + 1)));
        break;
      case 'carousel':
        push('title', 'Título');
        push('text', 'Texto');
        items.forEach((_, i) => push('item-' + (i + 1), 'Foto ' + (i + 1)));
        break;
      case 'form':
        push('title', 'Título');
        push('text', 'Texto');
        push('button', 'Botón');
        break;
      case 'howto':
        push('title', 'Título');
        push('lead', 'Introducción');
        (Array.isArray(d.images) ? d.images : []).forEach((_, i) => push('image-' + (i + 1), 'Imagen ' + (i + 1)));
        (Array.isArray(d.steps) ? d.steps : []).forEach((_, i) => push('step-' + (i + 1), 'Paso ' + (i + 1)));
        break;
      case 'subscribe':
        push('title', 'Título');
        push('text', 'Descripción');
        push('button', 'Botón');
        break;
      case 'reservations':
        push('title', 'Título');
        push('text', 'Texto');
        push('button', 'Botón');
        break;
      case 'contact':
        push('title', 'Título');
        push('email', 'Correo mostrado');
        push('emailLink', 'Enlace de correo');
        push('lead', 'Texto descriptivo');
        push('cta', 'Botón');
        push('phone', 'Teléfono');
        push('business', 'Nombre del negocio');
        (Array.isArray(d.hours) ? d.hours : []).forEach((_, i) => push('hours-' + (i + 1), 'Horario ' + (i + 1)));
        break;
      case 'custom':
        push('title', 'Título');
        push('text', 'Texto');
        push('image', 'Imagen');
        if (d.video) push('video', 'Video');
        break;
      default:
        push('title', 'Título');
    }
    return keys;
  }

  // Effective layout entry for one element, for the requested device.
  // options.device 'mobile' merges the entry's mobile override on top.
  // Zoom + framing of one photo inside its frame: the photo scales
  // inside its box (the box never changes) and pans within it, so the
  // public page shows exactly the part Ramses framed in the Lienzo.
  // Translate percentages are of the photo's own size, so a 10% pan
  // moves the visible part by 10% of the frame — the same 1:1 mapping
  // the canvas drag uses (a finger crossing the frame pans the whole
  // visible range). object-position cannot do this: it only pans within
  // the cover overflow, not within the zoom overflow.
  function zoomTransformFor(entry) {
    const z = entry && Number.isFinite(Number(entry.zoom)) ? Number(entry.zoom) : 100;
    const px = entry && Number.isFinite(Number(entry.panX)) ? Number(entry.panX) : 0;
    const py = entry && Number.isFinite(Number(entry.panY)) ? Number(entry.panY) : 0;
    if (z === 100 && !px && !py) return '';
    return 'translate(' + px + '%, ' + py + '%) scale(' + (z / 100) + ')';
  }

  // Paint the framed part on one <img>: it fills its frame (cover, so
  // a frame of a different shape never stretches the photo) and the
  // zoom transform scales/pans it inside. layoutDx/layoutDy keep the
  // element's own offset in front (slides carry their dx/dy on the img
  // itself). Returns true when a framing is active, so the caller can
  // clip the frame (overflow hidden) — without it a zoomed photo would
  // spill over the section. A no-op when the framing is the default.
  function applyImageZoom(img, entry, layoutDx, layoutDy) {
    if (!img || !img.style) return false;
    const t = zoomTransformFor(entry);
    if (!t) return false;
    const base = (layoutDx || layoutDy)
      ? 'translate(' + (layoutDx || 0) + 'px, ' + (layoutDy || 0) + 'px) ' : '';
    img.style.objectFit = 'cover';
    img.style.width = '100%';
    img.style.height = '100%';
    img.style.maxHeight = 'none';
    img.style.transform = base + t;
    return true;
  }

  function layoutEntryFor(section, key, device) {
    const layout = (section && section.data && section.data.layout) || {};
    const raw = layout[key];
    if (!raw) return null;
    const entry = schema.normalizeLayoutEntry ? schema.normalizeLayoutEntry(raw) : null;
    if (!entry) return null;
    const out = Object.assign({}, entry);
    delete out.mobile;
    if (device === 'mobile' && entry.mobile) Object.assign(out, entry.mobile);
    return out;
  }

  /**
   * Apply a canvas layout entry to a rendered node. With no entry the node
   * is untouched (zero regression for content without canvas edits).
   * In canvasMode the node also gets its data-canvas-id for the editor.
   */
  function applyElementLayout(doc, node, section, key, options) {
    const opts = options || {};
    if (opts.canvasMode && key) node.setAttribute('data-canvas-id', section.id + ':' + key);
    const device = opts.device === 'mobile' ? 'mobile' : 'desktop';
    const entry = layoutEntryFor(section, key, device);
    if (!entry) return;
    const dx = Number(entry.dx) || 0;
    const dy = Number(entry.dy) || 0;
    if (dx || dy) node.style.transform = 'translate(' + dx + 'px, ' + dy + 'px)';
    if (entry.w) node.style.width = entry.w + 'px';
    // Text never gets a fixed height: a long text wraps and a fixed height
    // would clip it (the shovel button did exactly that on phone width, and
    // the same rule already applies to button/text extras below). The height
    // is a minimum instead, so the box grows to fit its text.
    if (entry.h) {
      const tag = node.tagName || '';
      if (tag === 'H1' || tag === 'H2' || tag === 'H3' || tag === 'P' || tag === 'A' || tag === 'SPAN') {
        node.style.minHeight = entry.h + 'px';
      } else {
        node.style.height = entry.h + 'px';
      }
    }
    if (entry.fontFamily && schema.FONT_STACKS[entry.fontFamily]) {
      node.style.fontFamily = schema.FONT_STACKS[entry.fontFamily];
    }
    if (entry.color && schema.isHexColor(entry.color)) {
      node.style.color = entry.color;
    }
    if (entry.fontSize) {
      node.style.fontSize = Math.max(8, Math.min(200, Number(entry.fontSize) || 16)) + 'px';
    }
    if (entry.zIndex !== undefined && entry.zIndex !== null) {
      node.style.zIndex = String(entry.zIndex);
      if (!node.style.position || node.style.position === 'static') node.style.position = 'relative';
    }
  }

  function buildExternalVideoFrame(doc, videoInput, fallbackTitle, eagerMedia) {
    const parsed = schema.parseExternalVideo(videoInput, fallbackTitle);
    if (!parsed) return null;

    const wrap = el(doc, 'div', 'video');
    const iframe = doc.createElement('iframe');
    iframe.setAttribute('title', parsed.title || fallbackTitle || 'Video');
    iframe.setAttribute(
      'allow',
      'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen'
    );
    iframe.setAttribute('allowfullscreen', '');
    iframe.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
    iframe.setAttribute('loading', 'lazy');

    if (eagerMedia) {
      iframe.setAttribute('src', parsed.embedUrl);
    } else {
      iframe.setAttribute('data-src', parsed.embedUrl);
      iframe.setAttribute('data-provider', parsed.provider);
    }

    wrap.appendChild(iframe);
    return wrap;
  }

  /**
   * Build the DOM node for one extra (text, image, button or video).
   * Returns null when the extra has nothing renderable (empty text,
   * unresolvable image, unparseable video). Shared by the plain flow
   * path and the card-group path below so both render identical nodes.
   */
  function createExtraNode(doc, section, item, opts) {
    let node = null;
    if (item.type === 'text' && typeof item.content === 'string' && item.content.trim()) {
      node = el(doc, 'p', 'extra-text', item.content);
      if (item.style && schema.isHexColor(item.style.color)) node.style.color = item.style.color;
      if (item.style && item.style.fontSize) {
        node.style.fontSize = Math.max(10, Math.min(200, Number(item.style.fontSize) || 18)) + 'px';
      }
    } else if (item.type === 'image') {
      const src = resolveAssetSrc(item.src, opts.assetBase);
      if (!src) return null;
      node = doc.createElement('img');
      node.setAttribute('src', src);
      node.setAttribute('alt', item.name || 'Imagen adicional');
      node.setAttribute('loading', 'lazy');
    } else if (item.type === 'button') {
      const href = safeHref(item.link, true);
      node = doc.createElement(href ? 'a' : 'span');
      node.className = buttonClassName({
        style: item.style && item.style.buttonStyle,
        size: item.style && item.style.buttonSize,
        shadow: item.style && item.style.buttonShadow,
        shape: item.style && item.style.buttonShape
      });
      applyButtonCustomStyle(node, item.style);
      const label = item.content || item.name || 'Botón';
      const iconNode = buildButtonIcon(doc, item.icon);
      if (iconNode) {
        node.appendChild(iconNode);
        node.appendChild(el(doc, 'span', 'btn-label', label));
      } else {
        node.textContent = label;
      }
      if (href) buildLinkAttributes(node, href);
    } else if (item.type === 'video') {
      const frame = buildExternalVideoFrame(doc, item.src, item.name || 'Video', opts.eagerMedia);
      if (frame) node = frame;
    }
    if (!node) return null;
    // The canvas id goes on the image's frame (positioned) or on the
    // <img> itself (flow) — set by the caller, never here, so a
    // positioned image never carries the id twice (frame + img).
    if (opts.canvasMode && item.type !== 'image') {
      node.setAttribute('data-canvas-id', section.id + ':extra-' + item.id);
    }
    return node;
  }

  /**
   * A card triple is three consecutive visible extras built by the v1
   * panel's "Tarjeta" widgets: a title text named "Tarjeta N · <label>",
   * a body text named "<same> — texto" and a button named "<same> — botón".
   * The names are the grouping signal the migration kept from v1, where
   * each triple was one navy widget card (background #0B1F3A) laid out in
   * a row on desktop and stacked on mobile.
   */
  function matchCardTriple(items, i) {
    const title = items[i];
    const body = items[i + 1];
    const button = items[i + 2];
    if (!title || !body || !button) return null;
    if (title.type !== 'text' || body.type !== 'text' || button.type !== 'button') return null;
    if (typeof title.content !== 'string' || !title.content.trim()) return null;
    if (typeof body.content !== 'string' || !body.content.trim()) return null;
    const buttonLabel = (typeof button.content === 'string' && button.content.trim())
      ? button.content
      : (typeof button.name === 'string' ? button.name : '');
    if (!buttonLabel.trim()) return null;
    const prefix = typeof title.name === 'string' ? title.name.trim() : '';
    if (!/^Tarjeta\s+\d+\s+·\s*\S/.test(prefix)) return null;
    const suffixOk = (name, word) =>
      name === prefix + ' — ' + word || name === prefix + ' - ' + word;
    if (!suffixOk(typeof body.name === 'string' ? body.name.trim() : '', 'texto')) return null;
    if (!suffixOk(typeof button.name === 'string' ? button.name.trim() : '', 'botón')) return null;
    return { title, body, button };
  }

  function textAlignOf(item) {
    const align = item && item.style && item.style.textAlign;
    return ['left', 'center', 'right'].includes(align) ? align : '';
  }

  /**
   * Card-group path, only for custom sections in flow mode (no geometry).
   * Returns null when the section has no card triple, so the caller falls
   * back to the plain flow rendering and nothing changes for other sections.
   * When triples exist, the cards render first in rows of three, then the
   * standalone buttons (the section's call-to-action, e.g. Soporte below
   * the Ritual cards, as Ramses chose), then everything else (photos, …)
   * in original order. The call-to-action does not read as a duplicate
   * of the third card's button: it carries its own label and link
   * (Soporte goes to his WhatsApp, card 3 to Olivier's).
   */
  function groupCardExtras(doc, section, visible, opts) {
    const cards = [];
    const used = new Set();
    for (let i = 0; i + 2 < visible.length; i++) {
      if (used.has(i)) continue;
      const triple = matchCardTriple(visible, i);
      if (!triple) continue;
      cards.push(triple);
      used.add(i);
      used.add(i + 1);
      used.add(i + 2);
      i += 2;
    }
    if (!cards.length) return null;

    const ctas = [];
    const rest = [];
    visible.forEach((item, idx) => {
      if (used.has(idx)) return;
      if (item.type === 'button') ctas.push(item);
      else rest.push(item);
    });

    const container = el(doc, 'div', 'section-extras has-cards');

    for (let r = 0; r < cards.length; r += 3) {
      const row = el(doc, 'div', 'extra-cards');
      cards.slice(r, r + 3).forEach(triple => {
        const card = el(doc, 'div', 'extra-card');
        const align = textAlignOf(triple.title);
        if (align) card.style.textAlign = align;
        const titleNode = createExtraNode(doc, section, triple.title, opts);
        if (titleNode) {
          titleNode.className += ' extra-card-title';
          const titleAlign = textAlignOf(triple.title);
          if (titleAlign) titleNode.style.textAlign = titleAlign;
          card.appendChild(titleNode);
        }
        const bodyNode = createExtraNode(doc, section, triple.body, opts);
        if (bodyNode) {
          bodyNode.className += ' extra-card-text';
          const bodyAlign = textAlignOf(triple.body);
          if (bodyAlign) bodyNode.style.textAlign = bodyAlign;
          card.appendChild(bodyNode);
        }
        const buttonNode = createExtraNode(doc, section, triple.button, opts);
        if (buttonNode) card.appendChild(buttonNode);
        if (card.childNodes.length) row.appendChild(card);
      });
      if (row.childNodes.length) container.appendChild(row);
    }

    ctas.forEach(item => {
      const node = createExtraNode(doc, section, item, opts);
      if (!node) return;
      const wrap = el(doc, 'div', 'extra-cta');
      wrap.appendChild(node);
      container.appendChild(wrap);
    });

    rest.forEach(item => {
      const node = createExtraNode(doc, section, item, opts);
      if (!node) return;
      if (opts.canvasMode && item.type === 'image') {
        node.setAttribute('data-canvas-id', section.id + ':extra-' + item.id);
      }
      container.appendChild(node);
    });

    if (!container.childNodes.length) return null;
    return { node: container, overlay: false };
  }

  /**
   * Position one extra with canvas geometry inside an overlay layer.
   * Buttons and texts keep their canvas height as a minimum, not a fixed
   * height: a long label wraps to two lines and a fixed height clips the
   * second line (the shovel button did exactly that on phone width), and
   * a text box must grow when its text reflows to a narrower width. The
   * box grows to fit its text instead; anything else keeps its fixed height.
   */
  function applyPositionedGeometry(node, item, g) {
    node.style.position = 'absolute';
    node.style.left = g.x + 'px';
    node.style.top = g.y + 'px';
    node.style.width = g.w + 'px';
    if (item && (item.type === 'button' || item.type === 'text')) {
      node.style.minHeight = g.h + 'px';
    } else {
      node.style.height = g.h + 'px';
    }
    if (g.z) node.style.zIndex = String(g.z);
    node.style.pointerEvents = 'auto';
    node.style.margin = '0';
  }

  /**
   * Render a section's extras. Returns { node, overlay } or null.
   * Overlay mode (at least one visible extra has geometry): the container
   * becomes an absolute overlay over the whole section (rootNode gets
   * position:relative) so x/y are canvas coordinates from the section's
   * top-left corner; each extra is positioned absolutely inside it.
   * Flow mode (no geometry): extras render in normal flow as before,
   * except that custom sections whose extras hold "Tarjeta" card triples
   * render those triples as navy cards in a row (see groupCardExtras).
   */
  // A positioned image extra renders inside a frame div (not as a bare
  // <img>): the frame carries the geometry and clips, the photo fills it
  // (cover) and zooms/pans inside it. Without the frame a zoomed photo
  // would spill over the section, and a frame of a different shape than
  // the photo (an edge-handle drag) would stretch it instead of
  // cropping it. Flow image extras (no geometry) keep the bare <img>:
  // they have no frame to zoom within. The canvas id moves to the
  // frame, so selecting, dragging and resizing keep working on it.
  function positionedExtraNode(doc, section, item, node, g, opts) {
    if (!item || item.type !== 'image' || !node || node.tagName !== 'IMG') {
      applyPositionedGeometry(node, item, g);
      return node;
    }
    const frame = el(doc, 'div', 'extra-img-frame');
    if (opts && opts.canvasMode) {
      // The canvas id lives on the frame (createExtraNode leaves it off
      // a positioned image, so there is never a duplicate on the img).
      frame.setAttribute('data-canvas-id', section.id + ':extra-' + item.id);
    }
    applyPositionedGeometry(frame, item, g);
    frame.style.overflow = 'hidden';
    node.style.width = '100%';
    node.style.height = '100%';
    node.style.maxHeight = 'none';
    node.style.objectFit = 'cover';
    node.style.margin = '0';
    applyImageZoom(node, item);
    frame.appendChild(node);
    return frame;
  }

  function renderExtras(doc, section, options, rootNode) {
    const extras = section && Array.isArray(section.extras) ? section.extras : [];
    if (!extras.length) return null;
    const opts = options || {};
    const visible = extras.filter(item => item && item.visible !== false);
    if (!visible.length) return null;

    const hasGeometry = visible.some(item => item.geometry);
    if (section && section.kind === 'custom') {
      // Card triples keep their grouping even when one extra (e.g. a button
      // added from the canvas) carries geometry: the flow extras render
      // grouped as before and only the positioned extras become an absolute
      // overlay layer on top. Without this, a single positioned button
      // would drag the whole section into overlay mode and the cards
      // would vanish.
      const flow = visible.filter(item => !item.geometry);
      const positioned = visible.filter(item => item.geometry);
      const grouped = groupCardExtras(doc, section, flow, opts);
      if (grouped) {
        if (!positioned.length) return grouped;
        const overlay = el(doc, 'div', 'section-extras section-extras-overlay');
        overlay.style.position = 'absolute';
        overlay.style.inset = '0';
        overlay.style.pointerEvents = 'none';
        overlay.style.zIndex = '5';
        overlay.style.marginTop = '0';
        positioned.forEach(item => {
          const node = createExtraNode(doc, section, item, opts);
          if (!node) return;
          const g = schema.normalizeGeometry(item.geometry) || { x: 40, y: 40, w: 280, h: 64, z: 0 };
          overlay.appendChild(positionedExtraNode(doc, section, item, node, g, opts));
        });
        if (!overlay.childNodes.length) return grouped;
        if (rootNode && rootNode.style) rootNode.style.position = 'relative';
        return { node: grouped.node, overlayNode: overlay, overlay: true };
      }
    }

    const container = el(doc, 'div', 'section-extras' + (hasGeometry ? ' section-extras-overlay' : ''));
    if (hasGeometry) {
      if (rootNode && rootNode.style) rootNode.style.position = 'relative';
      container.style.position = 'absolute';
      container.style.inset = '0';
      container.style.pointerEvents = 'none';
      container.style.zIndex = '5';
      container.style.marginTop = '0';
    }

    visible.forEach((item, idx) => {
      const node = createExtraNode(doc, section, item, opts);
      if (!node) return;

      if (hasGeometry) {
        const g = schema.normalizeGeometry(item.geometry) || { x: 40, y: 40 + idx * 90, w: 280, h: 64, z: 0 };
        container.appendChild(positionedExtraNode(doc, section, item, node, g, opts));
        return;
      }
      // Flow image: the canvas id stays on the <img> itself (no frame).
      if (opts.canvasMode && item.type === 'image') {
        node.setAttribute('data-canvas-id', section.id + ':extra-' + item.id);
      }
      container.appendChild(node);
    });

    if (!container.childNodes.length) return null;
    return { node: container, overlay: hasGeometry };
  }

  function appendExtras(doc, section, options, rootNode, wrapNode) {
    const res = renderExtras(doc, section, options, rootNode);
    if (!res) return;
    if (res.overlayNode) {
      // Grouped flow extras stay in the normal flow; only the positioned
      // extras live in the absolute overlay layer on the section root.
      wrapNode.appendChild(res.node);
      rootNode.appendChild(res.overlayNode);
      return;
    }
    if (res.overlay) rootNode.appendChild(res.node);
    else wrapNode.appendChild(res.node);
  }

  function renderHeroSection(doc, section, options) {
    const fragment = doc.createDocumentFragment();
    const d = section.data || {};
    const hero = el(doc, 'div', 'hero');
    hero.setAttribute('id', 'hero');

    const slides = Array.isArray(d.slides) ? d.slides : [];
    let renderedSlides = 0;
    slides.forEach((slide, idx) => {
      const src = resolveAssetSrc(slide && slide.src, options.assetBase);
      if (!src) return;
      renderedSlides++;
      const img = el(doc, 'img', idx === 0 ? 's on' : 's');
      img.setAttribute('src', src);
      img.setAttribute('alt', (slide && slide.alt) || '');
      if (idx > 0) img.setAttribute('loading', 'lazy');
      applyElementLayout(doc, img, section, 'slide-' + (idx + 1), options);
      // A framed slide zooms inside the hero (the hero's overflow
      // hidden is the clip, so no wrapper is needed here). The layout
      // offset stays in front of the zoom transform.
      const slideEntry = layoutEntryFor(section, 'slide-' + (idx + 1), options.device === 'mobile' ? 'mobile' : 'desktop');
      if (slideEntry) applyImageZoom(img, slideEntry, slideEntry.dx, slideEntry.dy);
      hero.appendChild(img);
    });

    const wrap = el(doc, 'div', 'wrap');
    if (d.title) {
      const h1 = el(doc, 'h1', '', d.title);
      applyElementLayout(doc, h1, section, 'title', options);
      wrap.appendChild(h1);
    }
    (Array.isArray(d.lines) ? d.lines : []).forEach((line, idx) => {
      if (typeof line === 'string' && line.trim()) {
        const lineNode = el(doc, 'p', '', line);
        applyElementLayout(doc, lineNode, section, 'line-' + (idx + 1), options);
        wrap.appendChild(lineNode);
      }
    });

    const buttons = Array.isArray(d.buttons) ? d.buttons : [];
    if (buttons.length) {
      const btns = el(doc, 'div', 'btns');
      buttons.forEach((btn, idx) => {
        const href = safeHref(btn && btn.href, true);
        const node = doc.createElement(href ? 'a' : 'span');
        node.className = buttonClassName(btn);
        node.textContent = (btn && btn.label) || 'Button';
        if (href) buildLinkAttributes(node, href);
        applyElementLayout(doc, node, section, 'button-' + (btn && btn.id ? btn.id : 'btn-' + (idx + 1)), options);
        btns.appendChild(node);
      });
      wrap.appendChild(btns);
    }

    hero.appendChild(wrap);
    appendExtras(doc, section, options, hero, wrap);
    if (d.showDots !== false) {
      // The dot buttons are rendered here (one per visible slide), not only
      // by public-app.js: the read-only preview never runs that script, so
      // without them the dots simply never appeared there. public-app.js
      // clears and rebuilds them on the live site, so there is no duplicate.
      const dots = el(doc, 'div', 'dots');
      dots.setAttribute('id', 'dots');
      for (let i = 0; i < renderedSlides; i++) {
        const dot = doc.createElement('button');
        dot.type = 'button';
        dot.setAttribute('aria-label', 'Slide ' + (i + 1));
        if (i === 0) dot.className = 'on';
        dots.appendChild(dot);
      }
      hero.appendChild(dots);
    }
    fragment.appendChild(hero);

    if (d.banner && d.banner.src) {
      const bannerSrc = resolveAssetSrc(d.banner.src, options.assetBase);
      if (bannerSrc) {
        const mask = el(doc, 'div', 'mask');
        // The banner photo is a canvas element: Ramses resizes it in the
        // Lienzo (e.g. to half the section), so it needs its canvas id and
        // layout like every other element. Its <img> fills the div width,
        // so a layout width on the div resizes the photo keeping its shape.
        applyElementLayout(doc, mask, section, 'banner', options);
        const img = doc.createElement('img');
        img.setAttribute('src', bannerSrc);
        img.setAttribute('alt', d.banner.alt || '');
        img.setAttribute('loading', 'lazy');
        // When the banner has a layout height, the photo fills its frame
        // exactly. Without this the <img> keeps its 34rem max-height cap
        // and sticks out of a shorter frame (or leaves a gap in a taller
        // one) — on the public page and in the canvas alike. With no
        // layout height the photo renders as before (capped at 34rem).
        if (mask.style.height) { img.style.height = '100%'; img.style.maxHeight = 'none'; }
        // A framed banner zooms inside the mask div, so the div itself
        // becomes the clip (it has no overflow hidden by default).
        const bannerEntry = layoutEntryFor(section, 'banner', options.device === 'mobile' ? 'mobile' : 'desktop');
        if (bannerEntry && applyImageZoom(img, bannerEntry)) mask.style.overflow = 'hidden';
        mask.appendChild(img);
        fragment.appendChild(mask);
      }
    }

    return fragment;
  }

  function renderWelcomeSection(doc, section, options) {
    const d = section.data || {};
    const sec = el(doc, 'section', 'site-section');
    sec.setAttribute('id', section.id);
    const wrap = el(doc, 'div', 'wrap');
    if (d.title) {
      const h2 = el(doc, 'h2', '', d.title);
      applyElementLayout(doc, h2, section, 'title', options);
      wrap.appendChild(h2);
    }

    const two = el(doc, 'div', 'two');
    (Array.isArray(d.columns) ? d.columns : []).forEach((col, idx) => {
      const cell = doc.createElement('div');
      if (col && col.heading) {
        const h3 = el(doc, 'h3', '', col.heading);
        applyElementLayout(doc, h3, section, 'column-' + (idx + 1) + '-heading', options);
        cell.appendChild(h3);
      }
      if (col && col.text) {
        const p = el(doc, 'p', 'lead', col.text);
        applyElementLayout(doc, p, section, 'column-' + (idx + 1) + '-text', options);
        cell.appendChild(p);
      }
      two.appendChild(cell);
    });
    wrap.appendChild(two);

    if (d.image && d.image.src) {
      const src = resolveAssetSrc(d.image.src, options.assetBase);
      if (src) {
        const img = el(doc, 'img', 'logoimg');
        img.setAttribute('src', src);
        img.setAttribute('alt', d.image.alt || '');
        img.setAttribute('loading', 'lazy');
        applyElementLayout(doc, img, section, 'image', options);
        wrap.appendChild(img);
      }
    }

    appendExtras(doc, section, options, sec, wrap);
    sec.appendChild(wrap);
    return sec;
  }

  function renderVideoSection(doc, section, options) {
    const d = section.data || {};
    const sec = el(doc, 'section', 'site-section surface-alt');
    sec.setAttribute('id', section.id);
    const wrap = el(doc, 'div', 'wrap');
    if (d.title) {
      const h2 = el(doc, 'h2', '', d.title);
      applyElementLayout(doc, h2, section, 'title', options);
      wrap.appendChild(h2);
    }
    if (d.subtitle) {
      const sub = el(doc, 'p', 'lead ctr', d.subtitle);
      applyElementLayout(doc, sub, section, 'subtitle', options);
      wrap.appendChild(sub);
    }

    const videoBox = buildExternalVideoFrame(doc, d.video, d.title || 'Video', options.eagerMedia);
    if (videoBox) {
      // Per-section IDs + the video-main marker: a second video section
      // from the "Plantillas" picker must not share #vbox/#vid with the
      // built-in one (src/public-app.js wires .video-main frames, one per
      // section, with autoplay when visible).
      const safe = String(section.id || 'video').replace(/[^A-Za-z0-9_-]/g, '') || 'video';
      videoBox.setAttribute('id', 'vbox-' + safe);
      videoBox.className = videoBox.className ? videoBox.className + ' video-main' : 'video-main';
      applyElementLayout(doc, videoBox, section, 'video', options);
      const iframe = videoBox.querySelector ? videoBox.querySelector('iframe') : videoBox.firstChild;
      if (iframe) iframe.setAttribute('id', 'vid-' + safe);
      wrap.appendChild(videoBox);
    }

    appendExtras(doc, section, options, sec, wrap);
    sec.appendChild(wrap);
    return sec;
  }

  function renderMarketingSection(doc, section, options) {
    const d = section.data || {};
    const sec = el(doc, 'section', 'site-section');
    sec.setAttribute('id', section.id);
    const wrap = el(doc, 'div', 'wrap ctr');

    if (d.title) {
      const h3 = el(doc, 'h3', '', d.title);
      applyElementLayout(doc, h3, section, 'title', options);
      wrap.appendChild(h3);
    }
    const linkHref = safeHref(d.linkHref, false);
    if (linkHref && d.linkLabel) {
      const p = doc.createElement('p');
      const a = el(doc, 'a', '', d.linkLabel);
      buildLinkAttributes(a, linkHref);
      applyElementLayout(doc, a, section, 'link', options);
      p.appendChild(a);
      wrap.appendChild(p);
    }
    // Marketing PDF viewer pages (see below): when at least one page has a
    // usable src, the gallery replaces the single image in the render.
    const pages = Array.isArray(d.pages) ? d.pages : [];
    const hasPages = pages.some(page => resolveAssetSrc(page && page.src, options.assetBase));
    if (!hasPages && d.image && d.image.src) {
      const src = resolveAssetSrc(d.image.src, options.assetBase);
      if (src) {
        const img = doc.createElement('img');
        img.setAttribute('src', src);
        img.setAttribute('alt', d.image.alt || '');
        img.setAttribute('loading', 'lazy');
        img.style.margin = '1.5rem auto 0';
        img.style.maxWidth = '46rem';
        img.style.width = '100%';
        applyElementLayout(doc, img, section, 'image', options);
        wrap.appendChild(img);
      }
    }

    // Marketing PDF viewer: when the 15 rendered pages are present they
    // replace the single image above (the image stays in the data as a
    // fallback and in the repo). Same carousel pattern as the collection
    // (track with scroll-snap + buttons + counter + swipe), but with its
    // own IDs — the wiring in src/public-app.js uses fixed IDs, so a second
    // carousel sharing #track/#gp/#gn/#gc would fight over the first one.
    // Per-section IDs (like the template carousel): a second Marketing
    // section from the "Plantillas" picker must not share them either.
    const safe = String(section.id || 'mkt').replace(/[^A-Za-z0-9_-]/g, '') || 'mkt';
    const gal = el(doc, 'div', 'gal gal-marketing');
    const track = el(doc, 'div', 'track');
    track.setAttribute('id', 'mtrack-' + safe);
    let pageCount = 0;
    pages.forEach(page => {
      const src = resolveAssetSrc(page && page.src, options.assetBase);
      if (!src) return;
      pageCount += 1;
      const img = doc.createElement('img');
      img.setAttribute('src', src);
      img.setAttribute('alt', (page && page.alt) || '');
      img.setAttribute('loading', 'lazy');
      track.appendChild(img);
    });
    if (pageCount) {
      gal.appendChild(track);
      const gnav = el(doc, 'div', 'gnav');
      const prev = el(doc, 'button', '', d.prevLabel || '‹');
      prev.setAttribute('id', 'mp-' + safe);
      prev.setAttribute('type', 'button');
      prev.setAttribute('aria-label', 'Previous');
      const counter = el(doc, 'span', '', '1/' + pageCount);
      counter.setAttribute('id', 'mc-' + safe);
      const next = el(doc, 'button', '', d.nextLabel || '›');
      next.setAttribute('id', 'mn-' + safe);
      next.setAttribute('type', 'button');
      next.setAttribute('aria-label', 'Next');
      gnav.appendChild(prev);
      gnav.appendChild(counter);
      gnav.appendChild(next);
      gal.appendChild(gnav);
      wrap.appendChild(gal);
    }

    appendExtras(doc, section, options, sec, wrap);
    sec.appendChild(wrap);
    return sec;
  }

  function renderEventsOrIdentitySection(doc, section, options, isGold) {
    const d = section.data || {};
    const sec = el(
      doc,
      'section',
      isGold ? 'site-section gold' : 'site-section surface-alt'
    );
    sec.setAttribute('id', section.id);
    const wrap = el(doc, 'div', 'wrap');
    if (d.title) {
      const h2 = el(doc, 'h2', '', d.title);
      applyElementLayout(doc, h2, section, 'title', options);
      wrap.appendChild(h2);
    }

    (Array.isArray(d.items) ? d.items : []).forEach((item, idx) => {
      const row = el(doc, 'div', idx % 2 === 1 ? 'ev rev' : 'ev');
      let hasVideo = false;
      if (item && item.video) {
        const frame = buildExternalVideoFrame(doc, item.video, item.title, options.eagerMedia);
        if (frame) {
          applyElementLayout(doc, frame, section, 'item-' + (idx + 1) + '-video', options);
          row.appendChild(frame); hasVideo = true;
        }
      }
      // A card with a video shows only the video: the photo below it does not
      // belong there once the video plays. A card without a video keeps its
      // photo (and a video link that cannot be parsed falls back to it).
      if (!hasVideo) {
        const imgSrc = resolveAssetSrc(item && item.image && item.image.src, options.assetBase);
        if (imgSrc) {
          const img = doc.createElement('img');
          img.setAttribute('src', imgSrc);
          img.setAttribute('alt', (item.image && item.image.alt) || item.title || '');
          img.setAttribute('loading', 'lazy');
          applyElementLayout(doc, img, section, 'item-' + (idx + 1) + '-image', options);
          row.appendChild(img);
        }
      }
      const txt = el(doc, 'div', 'txt');
      if (item && item.title) {
        const h3 = el(doc, 'h3', '', item.title);
        applyElementLayout(doc, h3, section, 'item-' + (idx + 1) + '-title', options);
        txt.appendChild(h3);
      }
      if (item && item.subtitle) {
        const p = el(doc, 'p', '', item.subtitle);
        applyElementLayout(doc, p, section, 'item-' + (idx + 1) + '-subtitle', options);
        txt.appendChild(p);
      }
      row.appendChild(txt);
      wrap.appendChild(row);
    });

    if (isGold && d.closingText) {
      const closing = el(doc, 'p', 'identity-closing', d.closingText);
      applyElementLayout(doc, closing, section, 'closing', options);
      wrap.appendChild(closing);
    }

    // Collection product grid: GoDaddy has it under this closing text,
    // after Identity — not under the carousel. The data still lives in the
    // collection section (renderSite passes it in as options.collectionGrid);
    // it renders ONLY here, after Identity, never after Events.
    if (isGold) {
      const gridNode = buildCollectionGrid(doc, options && options.collectionGrid, options, options && options.collectionSection);
      if (gridNode) wrap.appendChild(gridNode);
    }

    appendExtras(doc, section, options, sec, wrap);
    sec.appendChild(wrap);
    return sec;
  }

  // Product grid (GoDaddy's collection grid). Items with an empty src are
  // skipped: they are slots to fill in later. Returns null when nothing
  // renders, so the caller adds no empty container. gridSection is the
  // section the grid data belongs to (the collection section when the grid
  // renders inside Identity), so each photo gets its canvas id there.
  function buildCollectionGrid(doc, gridItems, options, gridSection) {
    const items = Array.isArray(gridItems) ? gridItems : [];
    const grid = el(doc, 'div', 'grid');
    let gridCount = 0;
    items.forEach((item, idx) => {
      const src = resolveAssetSrc(item && item.src, options && options.assetBase);
      if (!src) return;
      gridCount += 1;
      const img = doc.createElement('img');
      img.setAttribute('src', src);
      img.setAttribute('alt', (item && item.alt) || '');
      img.setAttribute('loading', 'lazy');
      if (gridSection) applyElementLayout(doc, img, gridSection, 'grid-' + (idx + 1), options);
      grid.appendChild(img);
    });
    return gridCount ? grid : null;
  }

  function renderCollectionSection(doc, section, options) {
    const d = section.data || {};
    const sec = el(doc, 'section', 'site-section');
    sec.setAttribute('id', section.id);
    const wrap = el(doc, 'div', 'wrap');
    if (d.title) {
      const h2 = el(doc, 'h2', '', d.title);
      applyElementLayout(doc, h2, section, 'title', options);
      wrap.appendChild(h2);
    }

    const gal = el(doc, 'div', 'gal');
    const track = el(doc, 'div', 'track');
    track.setAttribute('id', 'track');

    const items = Array.isArray(d.items) ? d.items : [];
    let validCount = 0;
    items.forEach((item, idx) => {
      const src = resolveAssetSrc(item && item.src, options.assetBase);
      if (!src) return;
      validCount += 1;
      const img = doc.createElement('img');
      img.setAttribute('src', src);
      img.setAttribute('alt', (item && item.alt) || '');
      img.setAttribute('loading', 'lazy');
      applyElementLayout(doc, img, section, 'item-' + (idx + 1), options);
      track.appendChild(img);
    });
    gal.appendChild(track);

    const gnav = el(doc, 'div', 'gnav');
    const prev = el(doc, 'button', '', d.prevLabel || '‹');
    prev.setAttribute('id', 'gp');
    prev.setAttribute('type', 'button');
    prev.setAttribute('aria-label', 'Previous');
    applyElementLayout(doc, prev, section, 'prev', options);
    const counter = el(doc, 'span', '', validCount ? '1/' + validCount : '0/0');
    counter.setAttribute('id', 'gc');
    const next = el(doc, 'button', '', d.nextLabel || '›');
    next.setAttribute('id', 'gn');
    next.setAttribute('type', 'button');
    next.setAttribute('aria-label', 'Next');
    applyElementLayout(doc, next, section, 'next', options);

    gnav.appendChild(prev);
    gnav.appendChild(counter);
    gnav.appendChild(next);
    gal.appendChild(gnav);
    wrap.appendChild(gal);

    appendExtras(doc, section, options, sec, wrap);
    sec.appendChild(wrap);
    return sec;
  }

  // Template photo grid: title + optional text + the collection grid
  // pattern (data.grid; empty srcs are slots to fill in from the panel).
  function renderGallerySection(doc, section, options) {
    const d = section.data || {};
    const sec = el(doc, 'section', 'site-section');
    sec.setAttribute('id', section.id);
    const wrap = el(doc, 'div', 'wrap');
    if (d.title) {
      const h2 = el(doc, 'h2', '', d.title);
      applyElementLayout(doc, h2, section, 'title', options);
      wrap.appendChild(h2);
    }
    if (d.text) {
      const lead = el(doc, 'p', 'lead ctr', d.text);
      applyElementLayout(doc, lead, section, 'text', options);
      wrap.appendChild(lead);
    }
    const gridNode = buildCollectionGrid(doc, d.grid, options, section);
    if (gridNode) wrap.appendChild(gridNode);

    appendExtras(doc, section, options, sec, wrap);
    sec.appendChild(wrap);
    return sec;
  }

  // Template carousel: same pattern as the collection carousel (track +
  // prev/next + counter, swipe via native scroll-snap), but with IDs
  // derived from the section id so a second carousel never fights the
  // built-in ones over #track/#gc/#gp/#gn. The .gal-template class is
  // what src/public-app.js wires.
  function renderCarouselSection(doc, section, options) {
    const d = section.data || {};
    const sec = el(doc, 'section', 'site-section');
    sec.setAttribute('id', section.id);
    const wrap = el(doc, 'div', 'wrap');
    if (d.title) {
      const h2 = el(doc, 'h2', '', d.title);
      applyElementLayout(doc, h2, section, 'title', options);
      wrap.appendChild(h2);
    }
    // The optional text was a dead form field: the form offered it but the
    // site never showed it. It renders like the gallery's text now.
    if (d.text) {
      const lead = el(doc, 'p', 'lead ctr', d.text);
      applyElementLayout(doc, lead, section, 'text', options);
      wrap.appendChild(lead);
    }

    const safe = String(section.id || 'gal').replace(/[^A-Za-z0-9_-]/g, '') || 'gal';
    const gal = el(doc, 'div', 'gal gal-template');
    const track = el(doc, 'div', 'track');
    track.setAttribute('id', 'track-' + safe);

    const items = Array.isArray(d.items) ? d.items : [];
    let validCount = 0;
    items.forEach((item, idx) => {
      const src = resolveAssetSrc(item && item.src, options.assetBase);
      if (!src) return;
      validCount += 1;
      const img = doc.createElement('img');
      img.setAttribute('src', src);
      img.setAttribute('alt', (item && item.alt) || '');
      img.setAttribute('loading', 'lazy');
      applyElementLayout(doc, img, section, 'item-' + (idx + 1), options);
      track.appendChild(img);
    });
    gal.appendChild(track);

    const gnav = el(doc, 'div', 'gnav');
    const prev = el(doc, 'button', '', d.prevLabel || '‹');
    prev.setAttribute('id', 'gp-' + safe);
    prev.setAttribute('type', 'button');
    prev.setAttribute('aria-label', 'Previous');
    const counter = el(doc, 'span', '', validCount ? '1/' + validCount : '0/0');
    counter.setAttribute('id', 'gc-' + safe);
    const next = el(doc, 'button', '', d.nextLabel || '›');
    next.setAttribute('id', 'gn-' + safe);
    next.setAttribute('type', 'button');
    next.setAttribute('aria-label', 'Next');

    gnav.appendChild(prev);
    gnav.appendChild(counter);
    gnav.appendChild(next);
    gal.appendChild(gnav);
    wrap.appendChild(gal);

    appendExtras(doc, section, options, sec, wrap);
    sec.appendChild(wrap);
    return sec;
  }

  // Template contact form: name + message, no backend — submit opens
  // WhatsApp with the message prefilled (src/public-app.js wires it).
  // The number comes from data.whatsapp (digits only, country code + number).
  function renderFormSection(doc, section, options) {
    const d = section.data || {};
    const sec = el(doc, 'section', 'site-section');
    sec.setAttribute('id', section.id);
    const wrap = el(doc, 'div', 'wrap ctr');
    if (d.title) {
      const h2 = el(doc, 'h2', '', d.title);
      applyElementLayout(doc, h2, section, 'title', options);
      wrap.appendChild(h2);
    }
    if (d.text) {
      const lead = el(doc, 'p', 'lead', d.text);
      applyElementLayout(doc, lead, section, 'text', options);
      wrap.appendChild(lead);
    }

    const form = el(doc, 'form', 'contact-form');
    form.setAttribute('data-whatsapp', String(d.whatsapp || '').replace(/\D/g, ''));
    const nameInput = doc.createElement('input');
    nameInput.setAttribute('type', 'text');
    nameInput.setAttribute('name', 'name');
    nameInput.setAttribute('placeholder', d.nameLabel || 'Tu nombre');
    nameInput.setAttribute('required', '');
    form.appendChild(nameInput);
    const msgInput = doc.createElement('textarea');
    msgInput.setAttribute('name', 'message');
    msgInput.setAttribute('placeholder', d.messageLabel || 'Tu mensaje');
    msgInput.setAttribute('rows', '4');
    msgInput.setAttribute('required', '');
    form.appendChild(msgInput);
    const submit = el(doc, 'button', 'canvas-button canvas-button-gold canvas-button-size-medium canvas-button-shadow-soft canvas-button-shape-pill', d.buttonLabel || 'Enviar por WhatsApp');
    submit.setAttribute('type', 'submit');
    applyElementLayout(doc, submit, section, 'button', options);
    form.appendChild(submit);
    const status = el(doc, 'p', 'form-status', '');
    status.hidden = true;
    form.appendChild(status);

    wrap.appendChild(form);

    appendExtras(doc, section, options, sec, wrap);
    sec.appendChild(wrap);
    return sec;
  }

  function renderReservationsSection(doc, section, options) {
    const d = section.data || {};
    const sec = el(doc, 'section', 'site-section');
    sec.setAttribute('id', section.id);
    const wrap = el(doc, 'div', 'wrap ctr');
    if (d.title) {
      const h2 = el(doc, 'h2', '', d.title);
      applyElementLayout(doc, h2, section, 'title', options);
      wrap.appendChild(h2);
    }
    if (d.text) {
      const lead = el(doc, 'p', 'lead', d.text);
      applyElementLayout(doc, lead, section, 'text', options);
      wrap.appendChild(lead);
    }
    const href = safeHref(d.buttonHref, true);
    if (href && d.buttonLabel) {
      const btns = el(doc, 'div', 'btns');
      btns.style.justifyContent = 'center';
      const cta = el(doc, 'a', 'btn', d.buttonLabel);
      buildLinkAttributes(cta, href);
      applyElementLayout(doc, cta, section, 'button', options);
      btns.appendChild(cta);
      wrap.appendChild(btns);
    }

    appendExtras(doc, section, options, sec, wrap);
    sec.appendChild(wrap);
    return sec;
  }

  function renderHowtoSection(doc, section, options) {
    const d = section.data || {};
    const sec = el(doc, 'section', 'site-section how');
    sec.setAttribute('id', section.id);
    const wrap = el(doc, 'div', 'wrap');
    if (d.title) {
      const h2 = el(doc, 'h2', '', d.title);
      applyElementLayout(doc, h2, section, 'title', options);
      wrap.appendChild(h2);
    }
    if (d.lead) {
      const lead = el(doc, 'p', 'lead ctr', d.lead);
      applyElementLayout(doc, lead, section, 'lead', options);
      wrap.appendChild(lead);
    }

    const ph = el(doc, 'div', 'ph');
    (Array.isArray(d.images) ? d.images : []).forEach((imgRef, idx) => {
      const src = resolveAssetSrc(imgRef && imgRef.src, options.assetBase);
      if (!src) return;
      const img = el(doc, 'img', imgRef.tall ? 'tall' : '');
      img.setAttribute('src', src);
      img.setAttribute('alt', imgRef.alt || '');
      img.setAttribute('loading', 'lazy');
      applyElementLayout(doc, img, section, 'image-' + (idx + 1), options);
      ph.appendChild(img);
    });
    wrap.appendChild(ph);

    const steps = Array.isArray(d.steps) ? d.steps : [];
    if (steps.length) {
      const ol = el(doc, 'ol', 'steps');
      steps.forEach((stepText, idx) => {
        if (typeof stepText === 'string' && stepText.trim()) {
          const li = el(doc, 'li', '', stepText);
          applyElementLayout(doc, li, section, 'step-' + (idx + 1), options);
          ol.appendChild(li);
        }
      });
      wrap.appendChild(ol);
    }

    appendExtras(doc, section, options, sec, wrap);
    sec.appendChild(wrap);
    return sec;
  }

  function renderSubscribeSection(doc, section, options) {
    const d = section.data || {};
    const sec = el(doc, 'section', 'site-section sub');
    sec.setAttribute('id', section.id);
    const wrap = el(doc, 'div', 'wrap two');

    const left = doc.createElement('div');
    if (d.title) {
      const h2 = el(doc, 'h2', '', d.title);
      h2.style.textAlign = 'left';
      applyElementLayout(doc, h2, section, 'title', options);
      left.appendChild(h2);
    }
    if (d.text) {
      const txt = el(doc, 'p', 'lead', d.text);
      applyElementLayout(doc, txt, section, 'text', options);
      left.appendChild(txt);
    }
    wrap.appendChild(left);

    const right = doc.createElement('div');
    const form = doc.createElement('form');
    form.setAttribute('id', 'sub');
    form.setAttribute('data-recipient', d.recipientEmail || '');
    form.setAttribute('data-confirmation', d.confirmationText || 'Your email app will open to confirm.');

    const input = doc.createElement('input');
    input.setAttribute('type', 'email');
    input.setAttribute('id', 'email');
    input.setAttribute('placeholder', d.emailPlaceholder || 'Email');
    input.setAttribute('aria-label', d.emailPlaceholder || 'Email');
    input.setAttribute('required', '');
    input.setAttribute('autocomplete', 'email');

    const submit = el(doc, 'button', 'btn', d.buttonLabel || 'Register');
    submit.setAttribute('type', 'submit');
    applyElementLayout(doc, submit, section, 'button', options);

    const msg = el(doc, 'div', '');
    msg.setAttribute('id', 'msg');
    msg.setAttribute('role', 'status');

    form.appendChild(input);
    form.appendChild(submit);
    right.appendChild(form);
    right.appendChild(msg);
    wrap.appendChild(right);

    appendExtras(doc, section, options, sec, wrap);
    sec.appendChild(wrap);
    return sec;
  }

  function renderContactSection(doc, section, options) {
    const d = section.data || {};
    const sec = el(doc, 'section', 'site-section ct');
    sec.setAttribute('id', section.id);
    const wrap = el(doc, 'div', 'wrap two');

    const left = doc.createElement('div');
    if (d.title) {
      const h2 = el(doc, 'h2', '', d.title);
      applyElementLayout(doc, h2, section, 'title', options);
      left.appendChild(h2);
    }
    if (d.displayEmail) {
      const mailH3 = el(doc, 'h3', '', 'Write to us at the following email address: ' + d.displayEmail);
      applyElementLayout(doc, mailH3, section, 'email', options);
      left.appendChild(mailH3);
    }
    if (d.lead) {
      const lead = el(doc, 'p', 'lead', d.lead);
      applyElementLayout(doc, lead, section, 'lead', options);
      left.appendChild(lead);
    }
    const ctaHref = safeHref(d.ctaHref, true);
    if (ctaHref && d.ctaLabel) {
      const btns = el(doc, 'div', 'btns');
      const cta = el(doc, 'a', 'btn', d.ctaLabel);
      buildLinkAttributes(cta, ctaHref);
      applyElementLayout(doc, cta, section, 'cta', options);
      btns.appendChild(cta);
      left.appendChild(btns);
    }
    wrap.appendChild(left);

    const right = doc.createElement('div');
    if (d.businessName) {
      const biz = el(doc, 'h3', '', d.businessName);
      applyElementLayout(doc, biz, section, 'business', options);
      right.appendChild(biz);
    }

    const contactP = doc.createElement('p');
    const mailTarget = d.email || d.displayEmail || '';
    if (mailTarget) {
      const mailHref = safeHref('mailto:' + mailTarget, true);
      if (mailHref) {
        const mailA = el(doc, 'a', '', mailTarget);
        mailA.setAttribute('href', mailHref);
        applyElementLayout(doc, mailA, section, 'emailLink', options);
        contactP.appendChild(mailA);
      }
    }
    if (d.phone) {
      if (contactP.childNodes.length) contactP.appendChild(doc.createElement('br'));
      const telHref = safeHref('tel:' + String(d.phone).replace(/[^+0-9]/g, ''), true);
      if (telHref) {
        const telA = el(doc, 'a', '', d.phone);
        telA.setAttribute('href', telHref);
        applyElementLayout(doc, telA, section, 'phone', options);
        contactP.appendChild(telA);
      }
    }
    if (contactP.childNodes.length) right.appendChild(contactP);

    if (Array.isArray(d.hours) && d.hours.length) {
      const h3 = el(doc, 'h3', '', d.hoursHeading || 'Hours');
      h3.style.marginTop = '1.5rem';
      right.appendChild(h3);
      const table = doc.createElement('table');
      d.hours.forEach((row, idx) => {
        const tr = doc.createElement('tr');
        applyElementLayout(doc, tr, section, 'hours-' + (idx + 1), options);
        tr.appendChild(el(doc, 'td', '', (row && row.day) || ''));
        tr.appendChild(el(doc, 'td', '', (row && row.value) || ''));
        table.appendChild(tr);
      });
      right.appendChild(table);
    }
    wrap.appendChild(right);

    appendExtras(doc, section, options, sec, wrap);
    sec.appendChild(wrap);
    return sec;
  }

  function renderCustomSection(doc, section, options) {
    const d = section.data || {};
    const s = section.settings || {};
    const layout = schema.CUSTOM_LAYOUTS.includes(s.layout) ? s.layout : 'split';
    const sec = el(doc, 'section', 'custom-user-section layout-' + layout);
    sec.setAttribute('id', section.id);

    const bg = schema.sanitizeHexColor(s.background, '#262626');
    const color = schema.sanitizeHexColor(s.color, '#f2f2f2');
    const fontStack = schema.FONT_STACKS[s.font] || schema.FONT_STACKS.sans;
    const gap = Math.max(0, Math.min(100, Number(d.spacing) || 20));
    const align = ['left', 'center', 'right'].includes(d.align) ? d.align : 'left';

    sec.style.setProperty('--custom-bg', bg);
    sec.style.setProperty('--custom-color', color);
    sec.style.setProperty('--custom-font', fontStack);
    sec.style.setProperty('--custom-gap', gap + 'px');
    sec.style.textAlign = align;

    const wrap = el(doc, 'div', 'wrap');
    const headingText = d.title || section.title || '';
    if (headingText) {
      const h2 = el(doc, 'h2', '', headingText);
      if (d.fontSize) {
        h2.style.fontSize = Math.max(16, Math.min(72, Number(d.fontSize) * 1.5)) + 'px';
      }
      applyElementLayout(doc, h2, section, 'title', options);
      wrap.appendChild(h2);
    }

    const textNode = d.text
      ? (() => {
          const p = el(doc, 'p', 'custom-copy', d.text);
          p.style.fontSize = Math.max(10, Math.min(72, Number(d.fontSize) || 18)) + 'px';
          p.style.fontWeight = d.bold ? '700' : '400';
          p.style.fontStyle = d.italic ? 'italic' : 'normal';
          p.style.textDecoration = d.underline ? 'underline' : 'none';
          applyElementLayout(doc, p, section, 'text', options);
          return p;
        })()
      : null;

    const imgSrc = d.image && d.image.src ? resolveAssetSrc(d.image.src, options.assetBase) : '';
    const imgNode = imgSrc && layout !== 'text-overlay'
      ? (() => {
          const img = doc.createElement('img');
          img.setAttribute('src', imgSrc);
          img.setAttribute('alt', (d.image && d.image.alt) || headingText || 'Imagen de la sección');
          img.setAttribute('loading', 'lazy');
          return img;
        })()
      : null;
    if (imgNode) applyElementLayout(doc, imgNode, section, 'image', options);

    if (layout === 'text-overlay' && imgSrc) {
      sec.style.backgroundImage =
        'linear-gradient(rgba(8,8,36,.62),rgba(8,8,36,.62)),url("' + imgSrc.replace(/"/g, '%22') + '")';
      sec.style.backgroundSize = 'cover';
      sec.style.backgroundPosition = 'center';
    }

    if (layout === 'image-left' || (d.contentOrder === 'image-text' && imgNode)) {
      if (imgNode) wrap.appendChild(imgNode);
      if (textNode) wrap.appendChild(textNode);
    } else {
      if (textNode) wrap.appendChild(textNode);
      if (imgNode) wrap.appendChild(imgNode);
    }

    if (d.video) {
      const videoBox = buildExternalVideoFrame(doc, d.video, headingText || 'Video', true);
      if (videoBox) {
        applyElementLayout(doc, videoBox, section, 'video', options);
        wrap.appendChild(videoBox);
      }
    }

    appendExtras(doc, section, options, sec, wrap);
    sec.appendChild(wrap);
    return sec;
  }

  function renderSection(doc, section, options) {
    if (!section || section.visible === false) return null;
    switch (section.kind) {
      case 'hero':
        return renderHeroSection(doc, section, options);
      case 'welcome':
        return renderWelcomeSection(doc, section, options);
      case 'video':
        return renderVideoSection(doc, section, options);
      case 'marketing':
        return renderMarketingSection(doc, section, options);
      case 'events':
        return renderEventsOrIdentitySection(doc, section, options, false);
      case 'collection':
        return renderCollectionSection(doc, section, options);
      case 'gallery':
        return renderGallerySection(doc, section, options);
      case 'carousel':
        return renderCarouselSection(doc, section, options);
      case 'form':
        return renderFormSection(doc, section, options);
      case 'identity':
        return renderEventsOrIdentitySection(doc, section, options, true);
      case 'howto':
        return renderHowtoSection(doc, section, options);
      case 'subscribe':
        return renderSubscribeSection(doc, section, options);
      case 'reservations':
        return renderReservationsSection(doc, section, options);
      case 'contact':
        return renderContactSection(doc, section, options);
      case 'custom':
      default:
        return renderCustomSection(doc, section, options);
    }
  }

  function applyThemeVariables(doc, site) {
    const root = doc.documentElement;
    if (!root || !root.style || !site || !site.theme) return;
    const palette = site.theme.palette || {};
    const map = {
      bg: '--bg',
      surface: '--surface',
      ink: '--ink',
      muted: '--muted',
      gold: '--gold',
      goldHi: '--gold-hi',
      line: '--line',
      cream: '--cream'
    };
    Object.keys(map).forEach(key => {
      if (schema.isHexColor(palette[key])) {
        root.style.setProperty(map[key], palette[key]);
      }
    });
    const fonts = site.theme.fonts || {};
    if (fonts.heading) {
      root.style.setProperty('--type', '"' + String(fonts.heading).replace(/"/g, '') + '", "Courier New", monospace');
    }
    if (fonts.body) {
      root.style.setProperty('--sans', '"' + String(fonts.body).replace(/"/g, '') + '", system-ui, sans-serif');
    }
    if (fonts.logo) {
      root.style.setProperty('--logo', '"' + String(fonts.logo).replace(/"/g, '') + '", "Arial Black", sans-serif');
    }
  }

  function renderSite(contentInput, mountNode, options) {
    const opts = options || {};
    const doc = opts.document || (mountNode && mountNode.ownerDocument) || globalThis.document;
    if (!doc || !mountNode) {
      throw new Error('renderSite requires a valid mountNode and document.');
    }

    const data = schema.normalizeContentV2(contentInput);
    applyThemeVariables(doc, data.site);

    mountNode.textContent = '';
    const fragment = doc.createDocumentFragment();

    // 1. Promo bar
    if (data.site.promo && data.site.promo.enabled && data.site.promo.text) {
      fragment.appendChild(el(doc, 'div', 'promo', data.site.promo.text));
    }

    // 2. Sticky Header & Navigation
    const header = el(doc, 'header', 'site-header');
    const hWrap = el(doc, 'div', 'wrap');
    const brand = el(doc, 'a', 'brand');
    brand.setAttribute('href', '#home');
    brand.setAttribute('aria-label', data.site.brand.logoAlt || data.site.brand.name);
    const logoSrc = resolveAssetSrc(data.site.brand.logoSrc, opts.assetBase);
    if (logoSrc) {
      const logoImg = doc.createElement('img');
      logoImg.setAttribute('src', logoSrc);
      logoImg.setAttribute('alt', data.site.brand.logoAlt || data.site.brand.name);
      brand.appendChild(logoImg);
    } else {
      brand.appendChild(el(doc, 'b', '', data.site.brand.name));
    }
    hWrap.appendChild(brand);

    const menuBtn = el(doc, 'button', '', '☰');
    menuBtn.setAttribute('id', 'menu');
    menuBtn.setAttribute('type', 'button');
    menuBtn.setAttribute('aria-label', 'Menu');
    menuBtn.setAttribute('aria-expanded', 'false');
    menuBtn.setAttribute('aria-controls', 'nav');

    // Cart icon next to the hamburger: a plain link to #subscribe, the same
    // destination as the menu's "Tienda" item. There is no shop yet (WhatsApp
    // only), so this is not a cart drawer or a checkout.
    const actions = el(doc, 'div', 'header-actions');
    const cartLink = el(doc, 'a', 'cart-btn');
    cartLink.setAttribute('id', 'cart');
    cartLink.setAttribute('aria-label', 'Tienda');
    cartLink.setAttribute('title', 'Tienda');
    buildLinkAttributes(cartLink, '#subscribe');
    cartLink.appendChild(buildCartIcon(doc));
    actions.appendChild(cartLink);
    actions.appendChild(menuBtn);
    hWrap.appendChild(actions);

    const nav = doc.createElement('nav');
    nav.setAttribute('id', 'nav');
    nav.setAttribute('aria-label', 'Main');
    (data.navigation.items || []).forEach(item => {
      if (!item || item.visible === false) return;
      const href = safeHref(item.href, true);
      if (!href) return;
      // El botón de inicio (Home) lleva oro brillante como el metal, no
      // el dorado plano. El texto va dentro de un span ajustado a la
      // palabra: el degradado debe cubrir solo la palabra, no toda la
      // fila del menú. La fila es ancha y el enlace ocupa todo su ancho,
      // así que un degradado sobre el enlace solo deja ver una franja
      // plana del medio en las letras (así se vio en ls1te0y9h y en
      // mkz4suv2x). La clase va por el helper el() (className), no por
      // classList: los dobles de prueba del renderer no implementan
      // classList.
      const a = el(doc, 'a', '', '');
      if (item.id === 'home') {
        a.appendChild(el(doc, 'span', 'home-link-text', item.label));
      } else {
        a.textContent = item.label;
      }
      buildLinkAttributes(a, href);
      nav.appendChild(a);
    });
    hWrap.appendChild(nav);
    header.appendChild(hWrap);
    fragment.appendChild(header);

    // 3. Main Sections
    const main = doc.createElement('main');
    main.setAttribute('id', 'home');
    // The collection grid's data lives in the collection section, but it
    // renders after Identity's closing text (see renderEventsOrIdentitySection).
    const collectionSection = (data.sections || []).find(s => s.kind === 'collection');
    const renderOpts = Object.assign({}, opts, {
      collectionGrid: collectionSection && collectionSection.data ? collectionSection.data.grid : [],
      collectionSection: collectionSection || null
    });
    (data.sections || []).forEach(section => {
      if (opts.onlySectionId && section.id !== opts.onlySectionId) return;
      const rendered = renderSection(doc, section, renderOpts);
      if (rendered) main.appendChild(rendered);
    });
    fragment.appendChild(main);

    // 4. Footer
    const footer = el(doc, 'footer', 'site-footer');
    footer.appendChild(el(doc, 'div', 'wrap', data.site.footer.copyright));
    fragment.appendChild(footer);

    // 5. Cookie Banner (optional)
    if (opts.showCookies !== false && data.site.cookies && data.site.cookies.enabled) {
      const cookies = doc.createElement('div');
      cookies.setAttribute('id', 'cookies');
      cookies.setAttribute('hidden', '');
      cookies.appendChild(el(doc, 'span', '', data.site.cookies.message));
      const actions = el(doc, 'div', 'cookie-actions');
      const decline = el(doc, 'button', 'btn', data.site.cookies.declineLabel || 'Decline');
      decline.setAttribute('id', 'no');
      decline.setAttribute('type', 'button');
      const accept = el(doc, 'button', 'btn', data.site.cookies.acceptLabel || 'Accept');
      accept.setAttribute('id', 'yes');
      accept.setAttribute('type', 'button');
      actions.appendChild(decline);
      actions.appendChild(accept);
      cookies.appendChild(actions);
      fragment.appendChild(cookies);
    }

    mountNode.appendChild(fragment);
    return data;
  }

  return {
    resolveAssetSrc,
    safeHref,
    buttonClassName,
    buttonBackground,
    buildButtonIcon,
    canvasElementKeys,
    zoomTransformFor,
    applyImageZoom,
    renderSection,
    renderSite
  };
});
