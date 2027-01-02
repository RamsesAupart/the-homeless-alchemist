/* Canvas (lienzo) for the static admin (v2).
 * Own draft (canvasDraft_v2) with a base marker, diff + checkbox review,
 * and the in-iframe editing layer (select / drag / resize / guides).
 * The pure core (draft, hash, diff, apply) is Node-testable; the
 * controller (createController) needs a browser document.
 */
(function (root, factory) {
  const schema = typeof module === 'object' && module.exports
    ? require('../shared/schema.js')
    : root.AlchemistSchema;
  const renderer = typeof module === 'object' && module.exports
    ? require('../shared/renderer.js')
    : root.AlchemistRenderer;
  const api = factory(schema, renderer);
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.AlchemistCanvas = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function (schema, renderer) {
  'use strict';

  const CANVAS_DRAFT_KEY = 'canvasDraft_v2';

  const FONT_OPTIONS = Object.freeze([
    { value: 'sans', label: 'Work Sans (texto)' },
    { value: 'type', label: 'Special Elite (máquina de escribir)' },
    { value: 'serif', label: 'Georgia (serif)' },
    { value: 'logo', label: 'Rubik (logo)' }
  ]);

  // Spanish labels for the button-extra controls in the inspector.
  // The values come from shared/schema.js (BUTTON_ICONS, BUTTON_STYLES…).
  const BUTTON_ICON_LABELS = Object.freeze({ facebook: 'Facebook', youtube: 'YouTube', whatsapp: 'WhatsApp', shovel: 'Pala', cart: 'Carrito', play: 'Reproducir', mail: 'Correo', phone: 'Teléfono', star: 'Estrella', heart: 'Corazón' });
  const BUTTON_STYLE_LABELS = Object.freeze({ gold: 'Dorado', dark: 'Oscuro', light: 'Claro', ghost: 'Fantasma' });
  const BUTTON_SIZE_LABELS = Object.freeze({ small: 'Pequeño', medium: 'Mediano', large: 'Grande' });
  const BUTTON_SHADOW_LABELS = Object.freeze({ none: 'Sin sombra', soft: 'Suave', strong: 'Fuerte', striped: 'Rayada', glow: 'Brillo dorado', lift: 'Elevada' });
  const BUTTON_SHAPE_LABELS = Object.freeze({ pill: 'Redondeado', soft: 'Suave', square: 'Cuadrado', round: 'Redonda' });

  function labeledOptions(values, labels) {
    return (values || []).map(v => ({ value: v, label: (labels && labels[v]) || v }));
  }

  const KIND_LABELS = Object.freeze({
    hero: 'Hero',
    welcome: 'Bienvenida',
    video: 'Video',
    marketing: 'Marketing',
    events: 'Eventos',
    collection: 'Colección',
    identity: 'Identity',
    howto: 'Cómo se juega',
    subscribe: 'Suscripción',
    contact: 'Contacto',
    gallery: 'Galería',
    carousel: 'Carrusel',
    form: 'Formulario',
    custom: 'Personalizada'
  });

  const FIELD_LABELS = Object.freeze({
    position: 'Posición',
    size: 'Tamaño',
    zoom: 'Zoom',
    framing: 'Encuadre',
    panX: 'Encuadre X',
    panY: 'Encuadre Y',
    zIndex: 'Capa',
    fontFamily: 'Fuente',
    z: 'Capa',
    content: 'Texto',
    src: 'Imagen',
    link: 'Enlace',
    icon: 'Icono',
    style: 'Estilo',
    visible: 'Visible',
    text: 'Texto',
    href: 'Enlace',
    url: 'Enlace',
    alt: 'Texto alternativo',
    title: 'Título',
    subtitle: 'Subtítulo',
    heading: 'Título',
    video: 'Video',
    phone: 'Teléfono',
    email: 'Correo',
    displayEmail: 'Correo mostrado',
    address: 'Dirección',
    days: 'Días',
    day: 'Día',
    value: 'Valor',
    open: 'Apertura',
    close: 'Cierre',
    closed: 'Cerrado',
    provider: 'Proveedor',
    id: 'ID',
    embedUrl: 'Enlace',
    cover: 'Portada',
    pdfUrl: 'PDF',
    pdfTitle: 'Título del PDF',
    logo: 'Logo',
    cta: 'Botón',
    ctaLabel: 'Texto del botón',
    ctaHref: 'Enlace del botón',
    whatsapp: 'WhatsApp',
    nameLabel: 'Etiqueta del nombre',
    messageLabel: 'Etiqueta del mensaje',
    closingText: 'Texto de cierre',
    businessName: 'Nombre del negocio',
    banner: 'Banner',
    img: 'Imagen',
    image: 'Imagen',
    photos: 'Fotos',
    gallery: 'Galería',
    items: 'Elementos',
    steps: 'Pasos',
    columns: 'Columnas',
    lines: 'Líneas',
    buttons: 'Botones',
    icons: 'Iconos',
    media: 'Medios',
    tall: 'Vertical',
    lead: 'Introducción',
    showDots: 'Puntos del carrusel',
    align: 'Alineación',
    fontSize: 'Tamaño texto',
    background: 'Fondo',
    color: 'Color texto',
    font: 'Fuente',
    layout: 'Disposición',
    surface: 'Superficie',
    hoursHeading: 'Título de horarios',
    linkLabel: 'Texto del enlace',
    linkHref: 'Enlace',
    buttonLabel: 'Texto del botón',
    buttonHref: 'Enlace del botón',
    recipientEmail: 'Correo destino',
    emailPlaceholder: 'Texto del campo de correo',
    confirmationText: 'Texto de confirmación',
    pages: 'Páginas del PDF',
    template: 'Plantilla',
    buttonStyle: 'Estilo',
    buttonSize: 'Tamaño',
    buttonShape: 'Forma',
    buttonShadow: 'Sombra',
    opacity: 'Transparencia',
    prevLabel: 'Botón anterior',
    nextLabel: 'Botón siguiente'
  });

  const isObject = value => value !== null && typeof value === 'object' && !Array.isArray(value);
  function clone(value) {
    return value === undefined ? undefined : JSON.parse(JSON.stringify(value));
  }
  function truncate(text, n) {
    const t = String(text == null ? '' : text);
    return t.length > n ? t.slice(0, n - 1) + '…' : t;
  }

  // Deterministic stringify (sorted keys) so the base hash is stable.
  function stableStringify(value) {
    if (value === null || typeof value !== 'object') return JSON.stringify(value);
    if (Array.isArray(value)) return '[' + value.map(stableStringify).join(',') + ']';
    return '{' + Object.keys(value).sort().map(k => JSON.stringify(k) + ':' + stableStringify(value[k])).join(',') + '}';
  }

  function computeContentHash(content) {
    const s = stableStringify(content);
    let h = 5381;
    for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) >>> 0;
    return ('0000000' + h.toString(16)).slice(-8);
  }

  // ---------------------------------------------------------------------------
  // Draft store (own localStorage key, base marker)
  // ---------------------------------------------------------------------------

  function createDraft(content) {
    return {
      version: 1,
      baseHash: computeContentHash(content),
      baseContent: clone(content),
      content: clone(content)
    };
  }

  function loadDraft(storage, baseContent) {
    const baseHash = computeContentHash(baseContent);
    let raw = null;
    try {
      raw = storage.getItem(CANVAS_DRAFT_KEY);
    } catch (_) {}
    if (!raw) {
      return { draft: createDraft(baseContent), status: 'none', message: '' };
    }
    let parsed = null;
    try {
      parsed = JSON.parse(raw);
    } catch (_) {}
    if (!parsed || !isObject(parsed) || !isObject(parsed.content)) {
      // Clear the damaged value so the warning does not come back on every open.
      try { storage.removeItem(CANVAS_DRAFT_KEY); } catch (_) {}
      return {
        draft: createDraft(baseContent),
        status: 'corrupt',
        message: 'El borrador del lienzo estaba dañado y se volvió a copiar desde el sitio.'
      };
    }
    const hasBaseHash = typeof parsed.baseHash === 'string';
    const draft = {
      version: 1,
      baseHash: hasBaseHash ? parsed.baseHash : baseHash,
      baseContent: isObject(parsed.baseContent) ? schema.normalizeContentV2(parsed.baseContent) : null,
      content: schema.normalizeContentV2(parsed.content)
    };
    if (!hasBaseHash) {
      // A draft without a base marker cannot be trusted: warn instead of
      // assuming it is up to date.
      return {
        draft,
        status: 'stale',
        message: 'El borrador del lienzo es de una versión anterior y no tiene marca de base. Revisa los cambios con cuidado antes de aplicarlos.'
      };
    }
    if (draft.baseHash !== baseHash) {
      return {
        draft,
        status: 'stale',
        message: 'El sitio cambió desde que abriste el lienzo (se editó un formulario después). Revisa los cambios con cuidado: al aplicarlos podrías pisar esa edición.'
      };
    }
    return { draft, status: 'ok', message: '' };
  }

  // Returns false when the browser storage refuses the write (e.g. full),
  // so the caller can warn instead of failing silently.
  function saveDraft(storage, draft) {
    try {
      storage.setItem(CANVAS_DRAFT_KEY, JSON.stringify(draft));
      return true;
    } catch (_) {
      return false;
    }
  }

  function discardDraft(storage, baseContent) {
    const draft = createDraft(baseContent);
    saveDraft(storage, draft);
    return draft;
  }

  // Two-tap discard: the first tap arms it, the second (while still armed)
  // confirms. The window is 30 seconds — long enough for a slow second tap
  // on a phone — and the armed state lives in the controller, not on the
  // button, so re-rendering the toolbar cannot lose it.
  const DISCARD_ARM_MS = 30000;
  function isDiscardArmFresh(armedAt, nowMs, armMs) {
    return armedAt !== 0 && (nowMs - armedAt) < armMs;
  }

  // ---------------------------------------------------------------------------
  // Diff: pending changes between the site (base) and the canvas draft
  // ---------------------------------------------------------------------------

  function sectionLabel(section) {
    if (!section) return '';
    if (section.kind === 'custom') return 'Sección: ' + (section.title || section.id);
    return KIND_LABELS[section.kind] || section.id;
  }

  function elementLabel(section, key) {
    const found = renderer.canvasElementKeys(section).find(k => k.key === key);
    return found ? found.label : key;
  }

  function extraLabel(extra) {
    const base = extra.name || extra.type || 'Extra';
    const snippet = extra.content ? ' «' + truncate(extra.content, 18) + '»' : (extra.src ? ' (imagen)' : '');
    return base + snippet;
  }

  function posOf(entry) {
    return entry ? { dx: entry.dx || 0, dy: entry.dy || 0 } : { dx: 0, dy: 0 };
  }
  function sizeOf(entry) {
    return entry ? { w: entry.w || null, h: entry.h || null } : { w: null, h: null };
  }
  // Zoom + framing of one photo (layout entry): the defaults (100% /
  // centered) are the same as "not set", so they compare equal to a
  // missing entry and never invent a change on their own.
  function zoomOf(entry) {
    return { zoom: (entry && entry.zoom) || 100 };
  }
  function framingOf(entry) {
    return { panX: (entry && entry.panX) || 0, panY: (entry && entry.panY) || 0 };
  }
  function geomPosOf(g) {
    return g ? { x: g.x || 0, y: g.y || 0 } : { x: 0, y: 0 };
  }
  function geomSizeOf(g) {
    return g ? { w: g.w || null, h: g.h || null } : { w: null, h: null };
  }
  function same(a, b) {
    return JSON.stringify(a) === JSON.stringify(b);
  }

  function layoutChange(section, key, field, device, oldValue, newValue) {
    return {
      id: section.id + ':' + key + ':' + field + ':' + device,
      kind: 'layout',
      sectionId: section.id,
      sectionLabel: sectionLabel(section),
      elementKey: key,
      elementLabel: elementLabel(section, key),
      field,
      device,
      oldValue: clone(oldValue),
      newValue: clone(newValue)
    };
  }

  function extraChange(section, extra, field, oldValue, newValue) {
    return {
      id: section.id + ':extra-' + extra.id + ':' + field,
      kind: 'extra',
      sectionId: section.id,
      sectionLabel: sectionLabel(section),
      elementKey: 'extra-' + extra.id,
      elementLabel: extraLabel(extra),
      extraId: extra.id,
      field,
      device: null,
      oldValue: clone(oldValue),
      newValue: clone(newValue)
    };
  }

  // One content change: a field of a built-in element (text, link, image,
  // video, style...) or of the section itself (title, visible, settings).
  // `path` is relative to data (target 'data') or to the section (target
  // 'section'); applyChanges sets the leaf through it.
  function contentChange(section, elementKey, field, path, target, oldValue, newValue) {
    return {
      id: section.id + ':' + elementKey + ':' + field,
      kind: 'content',
      sectionId: section.id,
      sectionLabel: sectionLabel(section),
      elementKey,
      elementLabel: elementKey === 'section' ? 'Ajustes de la sección' : elementLabel(section, elementKey),
      field,
      device: null,
      path: path.slice(),
      target,
      oldValue: clone(oldValue),
      newValue: clone(newValue)
    };
  }

  // Which canvas element owns one data field, so the review modal can name
  // it ("Hero · Botón: Ir · Enlace"). Falls back to the field name itself.
  function contentElementKey(dsec, path) {
    const d = (dsec && dsec.data) || {};
    const top = path[0];
    if (top === 'title') return 'title';
    if (top === 'subtitle') return 'subtitle';
    if (top === 'text') return 'text';
    if (top === 'lead') return 'lead';
    if (top === 'lines') return 'line-' + ((path[1] || 0) + 1);
    if (top === 'img' || top === 'image') return 'image';
    if (top === 'banner') return 'banner';
    if (top === 'photos') return 'photo-' + ((path[1] || 0) + 1);
    if (top === 'gallery') return 'item-' + ((path[1] || 0) + 1);
    if (top === 'items') {
      const i = path[1] || 0;
      const sub = path[2];
      if (sub === 'image') return 'item-' + (i + 1) + '-image';
      if (sub === 'video') return 'item-' + (i + 1) + '-video';
      if (sub === 'title' || sub === 'subtitle') return 'item-' + (i + 1) + '-' + sub;
      return 'item-' + (i + 1);
    }
    if (top === 'buttons') {
      const btn = (Array.isArray(d.buttons) ? d.buttons : [])[path[1] || 0];
      return 'button-' + (btn && btn.id ? btn.id : 'btn-' + ((path[1] || 0) + 1));
    }
    if (top === 'steps') return 'step-' + ((path[1] || 0) + 1);
    if (top === 'columns') return 'column-' + ((path[1] || 0) + 1) + '-' + (path[2] || 'text');
    if (top === 'hours') return 'hours-' + ((path[1] || 0) + 1);
    if (top === 'video') return 'video';
    if (top === 'closingText') return 'closing';
    if (top === 'linkHref' || top === 'linkLabel') return 'link';
    if (top === 'phone') return 'phone';
    if (top === 'businessName') return 'business';
    if (top === 'displayEmail') return 'email';
    if (top === 'email') return 'emailLink';
    if (top === 'pdfUrl') return 'pdfUrl';
    if (top === 'pdfTitle') return 'pdfTitle';
    if (top === 'cover') return 'cover';
    if (top === 'logo') return 'logo';
    if (top === 'ctaLabel' || top === 'ctaHref') return 'cta';
    if (top === 'buttonLabel' || top === 'buttonHref') return 'button';
    if (top === 'whatsapp') return 'button';
    if (top === 'icons') return 'icons';
    if (top === 'media') return 'media-' + ((path[1] || 0) + 1);
    if (top === 'slides') return 'slide-' + ((path[1] || 0) + 1);
    if (top === 'grid') return 'grid-' + ((path[1] || 0) + 1);
    if (top === 'images') return 'image-' + ((path[1] || 0) + 1);
    if (top === 'showDots') return 'section';
    if (top === 'align' || top === 'fontSize') return 'text';
    if (top === 'prevLabel') return 'prev';
    if (top === 'nextLabel') return 'next';
    if (top === 'hoursHeading') return 'section';
    if (top === 'formTitle' || top === 'formText' || top === 'formButton' || top === 'formLink') return 'form';
    return String(top);
  }

  // Display field name for a leaf of the content diff: an array index on
  // its own ("0") says nothing, so lines/steps/photos name what they hold.
  function contentFieldName(path) {
    const last = path[path.length - 1];
    if (typeof last === 'number') {
      if (path[0] === 'lines' || path[0] === 'steps') return 'text';
      if (path[0] === 'photos') return 'src';
      return String(path[0]);
    }
    return String(last);
  }

  // Recursively diff two values; at a leaf push one content change.
  function diffContentValue(dsec, changes, b, d, path, target) {
    if (same(b, d)) return;
    if (isObject(b) && isObject(d)) {
      const keys = new Set([...Object.keys(b), ...Object.keys(d)]);
      for (const k of keys) diffContentValue(dsec, changes, b[k], d[k], path.concat(k), target);
      return;
    }
    if (Array.isArray(b) && Array.isArray(d)) {
      const n = Math.max(b.length, d.length);
      for (let i = 0; i < n; i++) diffContentValue(dsec, changes, b[i], d[i], path.concat(i), target);
      return;
    }
    const elementKey = target === 'data' ? contentElementKey(dsec, path) : 'section';
    changes.push(contentChange(dsec, elementKey, contentFieldName(path), path, target, b, d));
  }

  // Content changes of one section: every data field except the layout map
  // (handled above), plus the section's own title, visibility and settings.
  function diffSectionContent(bsec, dsec, changes) {
    const bData = (bsec.data && typeof bsec.data === 'object') ? bsec.data : {};
    const dData = (dsec.data && typeof dsec.data === 'object') ? dsec.data : {};
    const keys = new Set([...Object.keys(bData), ...Object.keys(dData)]);
    for (const key of keys) {
      if (key === 'layout') continue;
      diffContentValue(dsec, changes, bData[key], dData[key], [key], 'data');
    }
    if (bsec.title !== dsec.title) {
      changes.push(contentChange(dsec, 'section', 'title', ['title'], 'section', bsec.title, dsec.title));
    }
    if ((bsec.visible !== false) !== (dsec.visible !== false)) {
      changes.push(contentChange(dsec, 'section', 'visible', ['visible'], 'section', bsec.visible !== false, dsec.visible !== false));
    }
    const bSet = (bsec.settings && typeof bsec.settings === 'object') ? bsec.settings : {};
    const dSet = (dsec.settings && typeof dsec.settings === 'object') ? dsec.settings : {};
    const sKeys = new Set([...Object.keys(bSet), ...Object.keys(dSet)]);
    for (const key of sKeys) {
      diffContentValue(dsec, changes, bSet[key], dSet[key], ['settings', key], 'section');
    }
  }

  function getPendingChanges(baseContent, draftContent) {
    const base = schema.normalizeContentV2(baseContent);
    const draft = schema.normalizeContentV2(draftContent);
    const changes = [];
    const baseById = new Map(base.sections.map(s => [s.id, s]));

    for (const dsec of draft.sections) {
      const bsec = baseById.get(dsec.id);
      if (!bsec) continue; // Section added via forms after the draft copy: not a canvas change.

      // Built-in element layout (position/size/zIndex/fontFamily, desktop + mobile).
      const bLayout = (bsec.data && bsec.data.layout) || {};
      const dLayout = (dsec.data && dsec.data.layout) || {};
      const keys = new Set([...Object.keys(bLayout), ...Object.keys(dLayout)]);
      const addressable = new Set(renderer.canvasElementKeys(bsec).map(k => k.key));
      for (const key of keys) {
        if (!addressable.has(key)) continue; // Layout for an element that no longer exists.
        const b = schema.normalizeLayoutEntry(bLayout[key]);
        const d = schema.normalizeLayoutEntry(dLayout[key]);
        if (!same(posOf(b), posOf(d))) {
          changes.push(layoutChange(bsec, key, 'position', 'desktop', posOf(b), posOf(d)));
        }
        if (!same(sizeOf(b), sizeOf(d))) {
          changes.push(layoutChange(bsec, key, 'size', 'desktop', sizeOf(b), sizeOf(d)));
        }
        if ((b ? b.zIndex || null : null) !== (d ? d.zIndex || null : null)) {
          changes.push(layoutChange(bsec, key, 'zIndex', 'desktop', b ? b.zIndex || null : null, d ? d.zIndex || null : null));
        }
        if ((b ? b.fontFamily || null : null) !== (d ? d.fontFamily || null : null)) {
          changes.push(layoutChange(bsec, key, 'fontFamily', 'desktop', b ? b.fontFamily || null : null, d ? d.fontFamily || null : null));
        }
        if ((b ? b.color || null : null) !== (d ? d.color || null : null)) {
          changes.push(layoutChange(bsec, key, 'color', 'desktop', b ? b.color || null : null, d ? d.color || null : null));
        }
        if ((b ? b.fontSize || null : null) !== (d ? d.fontSize || null : null)) {
          changes.push(layoutChange(bsec, key, 'fontSize', 'desktop', b ? b.fontSize || null : null, d ? d.fontSize || null : null));
        }
        if (!same(zoomOf(b), zoomOf(d))) {
          changes.push(layoutChange(bsec, key, 'zoom', 'desktop', zoomOf(b).zoom, zoomOf(d).zoom));
        }
        if (!same(framingOf(b), framingOf(d))) {
          changes.push(layoutChange(bsec, key, 'framing', 'desktop', framingOf(b), framingOf(d)));
        }
        const bMob = b && b.mobile ? b.mobile : null;
        const dMob = d && d.mobile ? d.mobile : null;
        if (!same(posOf(bMob), posOf(dMob))) {
          changes.push(layoutChange(bsec, key, 'position', 'mobile', posOf(bMob), posOf(dMob)));
        }
        if (!same(sizeOf(bMob), sizeOf(dMob))) {
          changes.push(layoutChange(bsec, key, 'size', 'mobile', sizeOf(bMob), sizeOf(dMob)));
        }
        if ((bMob ? bMob.zIndex || null : null) !== (dMob ? dMob.zIndex || null : null)) {
          changes.push(layoutChange(bsec, key, 'zIndex', 'mobile', bMob ? bMob.zIndex || null : null, dMob ? dMob.zIndex || null : null));
        }
        if ((bMob ? bMob.fontFamily || null : null) !== (dMob ? dMob.fontFamily || null : null)) {
          changes.push(layoutChange(bsec, key, 'fontFamily', 'mobile', bMob ? bMob.fontFamily || null : null, dMob ? dMob.fontFamily || null : null));
        }
        if ((bMob ? bMob.color || null : null) !== (dMob ? dMob.color || null : null)) {
          changes.push(layoutChange(bsec, key, 'color', 'mobile', bMob ? bMob.color || null : null, dMob ? dMob.color || null : null));
        }
        if ((bMob ? bMob.fontSize || null : null) !== (dMob ? dMob.fontSize || null : null)) {
          changes.push(layoutChange(bsec, key, 'fontSize', 'mobile', bMob ? bMob.fontSize || null : null, dMob ? dMob.fontSize || null : null));
        }
        if (!same(zoomOf(bMob), zoomOf(dMob))) {
          changes.push(layoutChange(bsec, key, 'zoom', 'mobile', zoomOf(bMob).zoom, zoomOf(dMob).zoom));
        }
        if (!same(framingOf(bMob), framingOf(dMob))) {
          changes.push(layoutChange(bsec, key, 'framing', 'mobile', framingOf(bMob), framingOf(dMob)));
        }
      }

      // Extras (added / removed / moved / resized / edited).
      const bEx = new Map((bsec.extras || []).map(e => [e.id, e]));
      const dEx = new Map((dsec.extras || []).map(e => [e.id, e]));
      for (const [id, ex] of dEx) {
        if (!bEx.has(id)) changes.push(extraChange(dsec, ex, 'added', null, ex));
      }
      for (const [id, ex] of bEx) {
        if (!dEx.has(id)) changes.push(extraChange(bsec, ex, 'removed', ex, null));
      }
      for (const [id, ex] of dEx) {
        const bx = bEx.get(id);
        if (!bx) continue;
        const bg = schema.normalizeGeometry(bx.geometry);
        const dg = schema.normalizeGeometry(ex.geometry);
        if (!same(geomPosOf(bg), geomPosOf(dg))) {
          changes.push(extraChange(dsec, ex, 'position', geomPosOf(bg), geomPosOf(dg)));
        }
        if (!same(geomSizeOf(bg), geomSizeOf(dg))) {
          changes.push(extraChange(dsec, ex, 'size', geomSizeOf(bg), geomSizeOf(dg)));
        }
        if ((bg ? bg.z || 0 : 0) !== (dg ? dg.z || 0 : 0)) {
          changes.push(extraChange(dsec, ex, 'z', bg ? bg.z || 0 : 0, dg ? dg.z || 0 : 0));
        }
        ['content', 'src', 'link', 'icon', 'style', 'visible', 'zoom', 'panX', 'panY'].forEach(field => {
          if (!same(bx[field], ex[field])) {
            changes.push(extraChange(dsec, ex, field, bx[field], ex[field]));
          }
        });
      }

      // Built-in content (text, link, image, video, style...) + the
      // section's own title, visibility and settings. Without this the
      // review modal only ever saw layout and extras, so an Inspector
      // text/image/button edit never appeared as a pending change and
      // "Aplicar" silently dropped it.
      diffSectionContent(bsec, dsec, changes);
    }

    return changes;
  }

  function applyLayoutField(target, field, value) {
    if (field === 'position') {
      target.dx = value.dx;
      target.dy = value.dy;
    } else if (field === 'size') {
      target.w = value.w;
      target.h = value.h;
    } else if (field === 'zIndex') {
      target.zIndex = value;
    } else if (field === 'fontFamily') {
      target.fontFamily = value;
    } else if (field === 'color') {
      target.color = value;
    } else if (field === 'fontSize') {
      target.fontSize = value;
    } else if (field === 'zoom') {
      target.zoom = value;
    } else if (field === 'framing') {
      target.panX = value ? value.panX : null;
      target.panY = value ? value.panY : null;
    }
  }

  // Set a nested value, creating objects/arrays along the path as needed.
  function setPath(root, path, value) {
    let node = root;
    for (let i = 0; i < path.length - 1; i++) {
      const k = path[i];
      const next = path[i + 1];
      if (node[k] === undefined || node[k] === null || typeof node[k] !== 'object') {
        node[k] = typeof next === 'number' ? [] : {};
      }
      node = node[k];
    }
    node[path[path.length - 1]] = value;
  }

  // Copy only the given changes onto a copy of baseContent.
  // Used both for "apply approved" (onto state.content) and for
  // "re-base the draft" (onto the new state.content, with the
  // still-pending changes on top).
  function applyChanges(baseContent, changes) {
    const out = clone(baseContent);
    if (!Array.isArray(out.sections)) out.sections = [];
    for (const ch of changes || []) {
      const sec = out.sections.find(s => s.id === ch.sectionId);
      if (!sec) continue;
      if (ch.kind === 'layout') {
        sec.data = sec.data || {};
        sec.data.layout = sec.data.layout || {};
        let entry = sec.data.layout[ch.elementKey];
        if (!isObject(entry)) entry = sec.data.layout[ch.elementKey] = {};
        let target = entry;
        if (ch.device === 'mobile') {
          if (!isObject(entry.mobile)) entry.mobile = {};
          target = entry.mobile;
        }
        applyLayoutField(target, ch.field, ch.newValue);
      } else if (ch.kind === 'content') {
        const root = ch.target === 'section' ? sec : (sec.data = sec.data || {});
        setPath(root, ch.path, clone(ch.newValue));
      } else if (ch.kind === 'extra') {
        sec.extras = sec.extras || [];
        if (ch.field === 'added') {
          if (!sec.extras.some(e => e.id === ch.extraId)) sec.extras.push(clone(ch.newValue));
        } else if (ch.field === 'removed') {
          sec.extras = sec.extras.filter(e => e.id !== ch.extraId);
        } else if (ch.field === 'position' || ch.field === 'size' || ch.field === 'z') {
          const ex = sec.extras.find(e => e.id === ch.extraId);
          if (ex) {
            ex.geometry = isObject(ex.geometry) ? ex.geometry : {};
            if (ch.field === 'position') {
              ex.geometry.x = ch.newValue.x;
              ex.geometry.y = ch.newValue.y;
            } else if (ch.field === 'size') {
              ex.geometry.w = ch.newValue.w;
              ex.geometry.h = ch.newValue.h;
            } else {
              ex.geometry.z = ch.newValue;
            }
          }
        } else {
          const ex = sec.extras.find(e => e.id === ch.extraId);
          if (ex) ex[ch.field] = clone(ch.newValue);
        }
      }
    }
    return schema.normalizeContentV2(out);
  }

  // Remove one device's fields from a layout entry (desktop or mobile).
  // Returns the pruned entry, or null when nothing is left.
  function removeLayoutDevice(rawEntry, device) {
    const entry = schema.normalizeLayoutEntry(rawEntry);
    if (!entry) return null;
    if (device === 'mobile') {
      delete entry.mobile;
    } else {
      delete entry.dx;
      delete entry.dy;
      delete entry.w;
      delete entry.h;
      delete entry.zIndex;
      delete entry.fontFamily;
    }
    return Object.keys(entry).length ? entry : null;
  }

  // Stagger for new extras so they don't all stack at (40,40).
  function staggerExtraPosition(index) {
    const slot = Math.max(0, index || 0);
    return { x: 40 + (slot % 4) * 56, y: 40 + Math.floor(slot / 4) * 56 };
  }

  // Next free layer for a new extra: above the highest existing one,
  // at least 10 (so a deleted layer number is never reused).
  function nextExtraZ(extras) {
    let max = 0;
    (extras || []).forEach(e => {
      const g = schema.normalizeGeometry(e && e.geometry);
      if (g && g.z > max) max = g.z;
    });
    return Math.max(10, max + 1);
  }

  // Re-base a canvas draft onto a newer site content, keeping only the
  // canvas changes that don't clash with what the forms changed.
  // A change clashes when it touches the same (section, element, field,
  // device) as a form change. Returns { content, kept, dropped }.
  function rebaseDraft(baseOld, baseNew, draftContent) {
    const formChanges = getPendingChanges(baseOld, baseNew);
    const draftChanges = getPendingChanges(baseOld, draftContent);
    const touched = new Set(formChanges.map(c => c.id));
    const kept = draftChanges.filter(c => !touched.has(c.id));
    const dropped = draftChanges.filter(c => touched.has(c.id));
    return { content: applyChanges(baseNew, kept), kept, dropped };
  }

  // Target top-left of an element rect after aligning it inside a section
  // rect. h: 'left' | 'center' | 'right' | null; v: 'top' | 'middle' |
  // 'bottom' | null. Null keeps that axis where it is.
  function alignRect(elRect, sectionRect, h, v) {
    let left = elRect.left;
    let top = elRect.top;
    if (h === 'left') left = sectionRect.left;
    else if (h === 'center') left = sectionRect.left + (sectionRect.width - elRect.width) / 2;
    else if (h === 'right') left = sectionRect.left + sectionRect.width - elRect.width;
    if (v === 'top') top = sectionRect.top;
    else if (v === 'middle') top = sectionRect.top + (sectionRect.height - elRect.height) / 2;
    else if (v === 'bottom') top = sectionRect.top + sectionRect.height - elRect.height;
    return { left: Math.round(left), top: Math.round(top) };
  }

  // Box for an image resized to a new width: the height always comes from
  // the photo's own natural shape, never from the box's current size, and
  // it honors the photo's CSS caps (max-width / max-height in px, or
  // Infinity when there is none). The box used to take its height from the
  // rendered box — for the mask banner that height was already the
  // max-height crop (34rem), so every resize re-cropped the photo and it
  // looked like a zoom into one part instead of the whole photo scaled.
  // newW/naturalW/naturalH in px; maxW/maxH in px or Infinity.
  // Drags snap to an 8 px grid, so a resize never lands on an odd pixel.
  // A reset is different: it must return the EXACT size the Inspector
  // showed before the shrink (1101x544 on desktop, 358x342 on the phone),
  // so with `exact` the grid rounding is skipped and only whole pixels
  // remain — 1101 rounded to the grid is 1104, which is exactly the 3 px
  // the live reset was off by on both widths.
  function imageResizeBox(newW, naturalW, naturalH, maxW, maxH, exact) {
    let w = exact
      ? Math.max(24, Math.round(newW))
      : Math.max(24, Math.round(newW / 8) * 8);
    // The cap is a maximum: round it down so the box never shows wider
    // than the photo is allowed to render.
    if (Number.isFinite(maxW)) {
      w = exact
        ? Math.min(w, Math.max(24, Math.round(maxW)))
        : Math.min(w, Math.max(24, Math.floor(maxW / 8) * 8));
    }
    let h = w;
    if (naturalW > 0 && naturalH > 0) {
      const uncapped = w * naturalH / naturalW;
      const capped = Number.isFinite(maxH) ? Math.min(uncapped, maxH) : uncapped;
      h = exact
        ? Math.max(24, Math.round(capped))
        : Math.max(24, Math.round(capped / 8) * 8);
    }
    return { w, h };
  }

  // Geometry for an image extra that just got its photo: keep the current
  // width, take the height from the photo's own shape, so the box never
  // starts distorted (a 280x180 box holding a 1100x1052 photo used to
  // jump shape on the first resize, which read as "deformed").
  function fitImageGeometry(geometry, naturalW, naturalH) {
    const g = Object.assign({}, geometry || {});
    const w = Math.max(24, Math.round(((g.w) || 280) / 8) * 8);
    let h = g.h || 64;
    if (naturalW > 0 && naturalH > 0) {
      h = Math.max(24, Math.min(1600, Math.round((w * naturalH / naturalW) / 8) * 8));
    }
    g.w = w;
    g.h = h;
    return g;
  }

  // How far the visible part of a zoomed photo can pan inside its
  // frame, in percent of the frame: the photo is shown with object-fit
  // cover, so at zoom z its displayed size is the frame scaled by the
  // cover factor and by z; the overflow beyond the frame on each side
  // is the pan range. At 100% there is no overflow to pan into.
  // Pure, so the Inspector clamp and the pan drag share it.
  function maxPanShift(frameW, frameH, naturalW, naturalH, zoom) {
    const z = Number(zoom) || 100;
    if (!(frameW > 0) || !(frameH > 0) || !(naturalW > 0) || !(naturalH > 0) || z <= 100) return { x: 0, y: 0 };
    const cover = Math.max(frameW / naturalW, frameH / naturalH);
    const dispW = naturalW * cover * z / 100;
    const dispH = naturalH * cover * z / 100;
    const shiftX = Math.max(0, (dispW - frameW) / 2 / frameW * 100);
    const shiftY = Math.max(0, (dispH - frameH) / 2 / frameH * 100);
    return { x: Math.round(shiftX * 10) / 10, y: Math.round(shiftY * 10) / 10 };
  }

  // Clamp a pan to the range the current zoom allows (see maxPanShift):
  // zooming out must pull a stored pan back, or the photo would sit
  // off-center with background showing at the edge.
  function clampPan(panX, panY, maxShift) {
    const mx = maxShift ? (maxShift.x || 0) : 0;
    const my = maxShift ? (maxShift.y || 0) : 0;
    const cx = Math.min(mx, Math.max(-mx, Number(panX) || 0));
    const cy = Math.min(my, Math.max(-my, Number(panY) || 0));
    return { panX: Math.round(cx * 10) / 10, panY: Math.round(cy * 10) / 10 };
  }

  // Natural size of a photo by URL, for adopting its shape when it is
  // inserted. Resolves null when the photo cannot be loaded (the caller
  // keeps the default box). In Node there is no Image, so it resolves
  // null there too.
  function loadImageSize(src) {
    return new Promise(resolve => {
      if (typeof Image === 'undefined' || !src) { resolve(null); return; }
      const img = new Image();
      img.onload = () => resolve({ w: img.naturalWidth || 0, h: img.naturalHeight || 0 });
      img.onerror = () => resolve(null);
      img.src = src;
    });
  }

  // Keep a dragged box inside its section: the photo must never fly
  // off-screen while Ramses drags it with his finger (2027-01-01 21:34
  // CST — it ended up at X -448, Y -143, half outside the hero, and he
  // lost sight of it). Viewport coords; sectionRect is a
  // getBoundingClientRect-like { left, top, width, height }. When the
  // element is wider/taller than the section, it can slide but must keep
  // covering the section — it can never leave it entirely. Without a
  // section rect the box is returned as-is.
  function clampBoxInSection(left, top, w, h, sectionRect) {
    if (!sectionRect || !Number.isFinite(sectionRect.left) || !Number.isFinite(sectionRect.top) ||
      !Number.isFinite(sectionRect.width) || !Number.isFinite(sectionRect.height)) {
      return { x: Math.round(left), y: Math.round(top) };
    }
    let minX = sectionRect.left;
    let maxX = sectionRect.left + sectionRect.width - w;
    if (maxX < minX) { const t = minX; minX = maxX; maxX = t; }
    let minY = sectionRect.top;
    let maxY = sectionRect.top + sectionRect.height - h;
    if (maxY < minY) { const t = minY; minY = maxY; maxY = t; }
    return {
      x: Math.min(Math.max(left, minX), maxX),
      y: Math.min(Math.max(top, minY), maxY)
    };
  }

  // The selection box as the user must see it: the element's own box,
  // clamped into the iframe viewport with a minimum size, so a tiny or
  // displaced element (the banner at 96x88, X -96) still shows a box
  // with four distinct corners instead of a single dot. The drag math
  // never reads this box — it only reads the press point — so clamping
  // the display cannot change what a drag does.
  const MIN_SELECTION_PX = 48;
  function visibleSelectionBox(rect, vw, vh) {
    const w = Math.min(Math.max(rect.width || 0, MIN_SELECTION_PX), Number.isFinite(vw) ? vw : Infinity);
    const h = Math.min(Math.max(rect.height || 0, MIN_SELECTION_PX), Number.isFinite(vh) ? vh : Infinity);
    const left = Math.min(Math.max(rect.left || 0, 0), Math.max(0, (Number.isFinite(vw) ? vw : w) - w));
    const top = Math.min(Math.max(rect.top || 0, 0), Math.max(0, (Number.isFinite(vh) ? vh : h) - h));
    return { left, top, width: w, height: h };
  }

  // Closest yellow handle to a press point, within maxDist px of the
  // handle CENTER. Pure, so the touch rule is unit-testable (see
  // handleAtPoint for why the center matters on touch).
  function nearestHandleCenter(points, x, y, maxDist) {
    let best = null;
    let bestD = Infinity;
    for (const p of points || []) {
      const d = Math.hypot(x - p.x, y - p.y);
      if (d < bestD) { bestD = d; best = p.handle; }
    }
    return bestD <= maxDist ? best : null;
  }

  // A resize starts ONLY from a deliberate grab directly on a yellow
  // handle. On touch a finger is wide: a press that lands on the photo
  // near a corner used to catch the handle and collapse the photo to its
  // minimum (Ramses, 21:34 CST — the mask went from 954×544 to 96×88 in
  // one swipe). So on touch the press must land close to a handle CENTER
  // (12 px); anything else on the element moves it. Mouse/pen are
  // precise, so they keep the element hit test.
  const TOUCH_HANDLE_RADIUS_PX = 12;

  // Natural ("base") size for an element: what "Restablecer tamaño"
  // restores with one tap, without moving it and without discarding the
  // draft. It is the size the site was PUBLISHED with (baseEntry), or
  // automatic when the site never stored a size for it. It is never
  // computed from the live canvas: the old code returned the section
  // width for images, which is just the container the photo happens to
  // sit in — on the fg1dw2pij desktop canvas the section was 3351 px
  // wide, so the reset "restored" 3351x544, the size the photo already
  // had, and looked dead. A null width/height means "no override"
  // (clear it), so the element goes back to automatic.
  function naturalSizeBox(kind, baseEntry) {
    if (baseEntry && (baseEntry.w != null || baseEntry.h != null)) {
      return { w: baseEntry.w != null ? baseEntry.w : null, h: baseEntry.h != null ? baseEntry.h : null };
    }
    return { w: null, h: null };
  }

  function formatValue(field, value) {
    if (value === undefined || value === null) return '—';
    if (field === 'position') {
      const x = value.dx !== undefined ? value.dx : value.x;
      const y = value.dy !== undefined ? value.dy : value.y;
      return '(' + x + ', ' + y + ')';
    }
    if (field === 'size') {
      return (value.w == null ? 'auto' : value.w + ' px') + ' × ' + (value.h == null ? 'auto' : value.h + ' px');
    }
    if (field === 'fontFamily') {
      const opt = FONT_OPTIONS.find(o => o.value === value);
      return opt ? opt.label : String(value);
    }
    if (field === 'fontSize') return value + ' px';
    if (field === 'zoom') return value + '%';
    if (field === 'framing') {
      const x = value.panX || 0;
      const y = value.panY || 0;
      return '(X ' + x + '%, Y ' + y + '%)';
    }
    if (field === 'panX') return value + '%';
    if (field === 'panY') return value + '%';
    if (field === 'visible') return value ? 'Sí' : 'No';
    if (field === 'icon') return value ? String(value) : 'Sin icono';
    if (field === 'style') {
      if (!isObject(value)) return String(value);
      const parts = ['buttonStyle', 'buttonSize', 'buttonShape', 'buttonShadow']
        .map(k => value[k]).filter(Boolean);
      if (value.background) parts.push('fondo ' + value.background);
      if (value.color) parts.push('texto ' + value.color);
      if (value.opacity !== undefined && value.opacity !== null && value.opacity !== '') parts.push('opacidad ' + value.opacity + '%');
      return parts.join(' · ') || '—';
    }
    if (field === 'content' || field === 'src' || field === 'link') {
      return '«' + truncate(String(value), 40) + '»';
    }
    if (field === 'video' && isObject(value) && value.url) {
      return '«' + truncate(String(value.url), 40) + '»';
    }
    if (isObject(value)) return '«' + truncate(JSON.stringify(value), 40) + '»';
    if (Array.isArray(value)) return value.length + ' elementos';
    return String(value);
  }

  function diffLabel(change) {
    const where = change.sectionLabel + ' · ' + change.elementLabel + (change.device === 'mobile' ? ' (móvil)' : '');
    if (change.field === 'added') return where + ' · añadido';
    if (change.field === 'removed') return where + ' · eliminado';
    return where + ' · ' + (FIELD_LABELS[change.field] || change.field) + ': ' +
      formatValue(change.field, change.oldValue) + ' → ' + formatValue(change.field, change.newValue);
  }

  // ---------------------------------------------------------------------------
  // Layers list + tab activation gate
  // ---------------------------------------------------------------------------

  function listCanvasElements(section) {
    const items = renderer.canvasElementKeys(section).map(k => ({
      canvasId: section.id + ':' + k.key,
      key: k.key,
      label: k.label,
      kind: 'builtin'
    }));
    (section.extras || []).forEach(ex => {
      items.push({
        canvasId: section.id + ':extra-' + ex.id,
        key: 'extra-' + ex.id,
        label: extraLabel(ex),
        kind: 'extra',
        extra: ex
      });
    });
    return items;
  }

  // Full settings of one built-in canvas element, in the same terms the
  // section form edits it (see auditoria-formulario-lienzo): the text, the
  // link destination, the image (src + alt), a hero button's style, the
  // video URL, the vertical flag of a how-to photo, one hours row. Each
  // group is null when the element has no such setting. Pure (it only
  // touches the section passed in), so the panel tests can check the
  // form↔canvas coverage without a browser.
  function elementSettings(sec, key) {
    const d = (sec && sec.data) || {};
    const out = { text: null, href: null, image: null, buttonStyle: null, video: null, tall: null, hours: null, textStyle: null };
    const T = (value, set) => ({ value, set });
    const findHeroButton = id => {
      const buttons = Array.isArray(d.buttons) ? d.buttons : [];
      let found = null;
      for (let i = 0; i < buttons.length; i++) {
        const b = buttons[i];
        if (b && (b.id === id || ('btn-' + (i + 1)) === id)) { found = b; break; }
      }
      return found;
    };
    const imgOf = obj => (obj && typeof obj === 'object')
      ? {
          src: obj.src || '', alt: obj.alt || '',
          setSrc: v => { obj.src = String(v || '').trim(); },
          setAlt: v => { obj.alt = String(v || ''); }
        }
      : null;
    const videoOf = (get, set, title) => ({
      url: (get() && get().url) || '',
      set: raw => {
        const val = String(raw || '').trim();
        if (!val) { set(null); return true; }
        const parsed = schema.parseExternalVideo(val, title);
        if (!parsed) return false;
        set(parsed);
        return true;
      }
    });
    let mm = null;

    // --- text (same fields the section form edits) ---
    if (key === 'title') out.text = T(d.title || '', v => { d.title = v; sec.title = v; });
    else if ((mm = /^line-(\d+)$/.exec(key)) && Array.isArray(d.lines) && d.lines[+mm[1] - 1] !== undefined) {
      const i = +mm[1] - 1;
      out.text = T(d.lines[i] || '', v => { d.lines[i] = v; });
    } else if (key === 'subtitle') out.text = T(d.subtitle || '', v => { d.subtitle = v; });
    else if (key === 'text') out.text = T(d.text || '', v => { d.text = v; });
    else if (key === 'lead') out.text = T(d.lead || '', v => { d.lead = v; });
    // FIX (audit A5): the closing text lives in d.closingText — the old
    // mapping wrote d.closing, a field the renderer never reads, so the
    // Inspector edit was silently lost on re-render.
    else if (key === 'closing') out.text = T(d.closingText || '', v => { d.closingText = v; });
    else if (key === 'link') out.text = T(d.linkLabel || '', v => { d.linkLabel = v; });
    else if ((mm = /^button-(.+)$/.exec(key))) {
      const found = findHeroButton(mm[1]);
      if (found) out.text = T(found.label || '', v => { found.label = v; });
    } else if (key === 'button') out.text = T(d.buttonLabel || '', v => { d.buttonLabel = v; });
    else if (key === 'cta') out.text = T(d.ctaLabel || '', v => { d.ctaLabel = v; });
    else if (key === 'email') out.text = T(d.displayEmail || '', v => { d.displayEmail = v; });
    else if (key === 'emailLink') out.text = T(d.email || '', v => { d.email = v; });
    else if (key === 'phone') out.text = T(d.phone || '', v => { d.phone = v; });
    else if (key === 'business') out.text = T(d.businessName || '', v => { d.businessName = v; });
    else if ((mm = /^column-(\d+)-(heading|text)$/.exec(key))) {
      const col = (Array.isArray(d.columns) ? d.columns : [])[+mm[1] - 1];
      const field = mm[2];
      if (col) out.text = T(col[field] || '', v => { col[field] = v; });
    } else if ((mm = /^item-(\d+)-(title|subtitle)$/.exec(key))) {
      const item = (Array.isArray(d.items) ? d.items : [])[+mm[1] - 1];
      const field = mm[2];
      if (item) out.text = T(item[field] || '', v => { item[field] = v; });
    } else if ((mm = /^step-(\d+)$/.exec(key)) && typeof (Array.isArray(d.steps) ? d.steps : [])[+mm[1] - 1] === 'string') {
      const i = +mm[1] - 1;
      out.text = T(d.steps[i], v => { d.steps[i] = v; });
    } else if (key === 'prev') out.text = T(d.prevLabel || '', v => { d.prevLabel = v; });
    else if (key === 'next') out.text = T(d.nextLabel || '', v => { d.nextLabel = v; });

    // --- link destination ---
    if ((mm = /^button-(.+)$/.exec(key))) {
      const found = findHeroButton(mm[1]);
      if (found) out.href = T(found.href || '', v => { found.href = v; });
    } else if (key === 'link') out.href = T(d.linkHref || '', v => { d.linkHref = v; });
    else if (key === 'button' && sec.kind === 'reservations') out.href = T(d.buttonHref || '', v => { d.buttonHref = v; });
    else if (key === 'button' && sec.kind === 'form') out.href = T(d.whatsapp || '', v => { d.whatsapp = String(v || '').replace(/\D/g, ''); });
    else if (key === 'cta') out.href = T(d.ctaHref || '', v => { d.ctaHref = v; });

    // --- image (src + alt, like the form's image control) ---
    if (key === 'banner') out.image = imgOf(d.banner);
    else if (key === 'image') out.image = imgOf(d.image);
    else if ((mm = /^slide-(\d+)$/.exec(key))) out.image = imgOf((Array.isArray(d.slides) ? d.slides : [])[+mm[1] - 1]);
    else if ((mm = /^item-(\d+)-image$/.exec(key))) {
      const item = (Array.isArray(d.items) ? d.items : [])[+mm[1] - 1];
      out.image = imgOf(item && item.image);
    } else if ((mm = /^item-(\d+)$/.exec(key))) out.image = imgOf((Array.isArray(d.items) ? d.items : [])[+mm[1] - 1]);
    else if ((mm = /^grid-(\d+)$/.exec(key))) out.image = imgOf((Array.isArray(d.grid) ? d.grid : [])[+mm[1] - 1]);
    else if ((mm = /^image-(\d+)$/.exec(key))) {
      const im = (Array.isArray(d.images) ? d.images : [])[+mm[1] - 1];
      out.image = imgOf(im);
      if (im) out.tall = { value: !!im.tall, set: v => { im.tall = !!v; } };
    }

    // --- hero button style: the form offers style/size/shape/shadow
    // (no icon, no custom colors), so the Inspector offers the same ---
    if ((mm = /^button-(.+)$/.exec(key))) {
      const found = findHeroButton(mm[1]);
      if (found) {
        out.buttonStyle = {
          style: found.style || 'gold', size: found.size || 'medium',
          shape: found.shape || 'pill', shadow: found.shadow || 'soft',
          set: (field, v) => { found[field] = v; }
        };
      }
    }

    // --- video (YouTube/Vimeo URL, parsed like the form does) ---
    if (key === 'video') {
      out.video = videoOf(() => d.video, v => { d.video = v; }, d.title || sec.title || 'Video');
    } else if ((mm = /^item-(\d+)-video$/.exec(key))) {
      const item = (Array.isArray(d.items) ? d.items : [])[+mm[1] - 1];
      if (item) out.video = videoOf(() => item.video, v => { item.video = v; }, item.title || 'Video');
    }

    // --- one hours row: day + value in a single element ---
    if ((mm = /^hours-(\d+)$/.exec(key))) {
      const row = (Array.isArray(d.hours) ? d.hours : [])[+mm[1] - 1];
      if (row) {
        out.hours = {
          day: row.day || '', value: row.value || '',
          setDay: v => { row.day = v; }, setValue: v => { row.value = v; }
        };
      }
    }

    // --- custom section text style: the form offers alignment + text size
    // for the section text, so the text element offers them too ---
    if (key === 'text' && sec.kind === 'custom') {
      out.textStyle = {
        align: d.align || 'left',
        fontSize: d.fontSize || 18,
        setAlign: v => { d.align = v; },
        setFontSize: v => { d.fontSize = Number(v) || 18; }
      };
    }
    return out;
  }

  // Editable text of a built-in canvas element: the text group of
  // elementSettings. Images and the banner have no text: null.
  function layoutTextTarget(sec, key) {
    return elementSettings(sec, key).text;
  }

  // The Lienzo tab starts OFF; only the Lienzo button turns it on.
  function createCanvasGate() {
    const gate = {
      enabled: false,
      activate() {
        gate.enabled = true;
        return gate.enabled;
      },
      canOpen() {
        return gate.enabled;
      }
    };
    return gate;
  }

  // ---------------------------------------------------------------------------
  // Browser controller (iframe, selection, drag/resize, tab UI, review)
  // ---------------------------------------------------------------------------

  // Injected into the canvas iframe document (fixed overlay: viewport coords).
  const IFRAME_STYLE = [
    // Unselected elements let a vertical finger swipe scroll the page; only
    // the selected element grabs the touch for dragging/resizing.
    '[data-canvas-id] { cursor: move; touch-action: pan-y; }',
    '[data-canvas-id].canvas-selected { touch-action: none; }',
    '#canvas-overlay { position: fixed; inset: 0; pointer-events: none; z-index: 9999; }',
    '.canvas-sel-box { position: absolute; border: 2px solid #d4a82a; box-shadow: 0 0 0 1px rgba(0,0,0,.35); box-sizing: border-box; }',
    '.canvas-handle { position: absolute; width: 20px; height: 20px; margin: -10px 0 0 -10px; background: #d4a82a; border: 2px solid #fff; border-radius: 50%; pointer-events: auto; cursor: nwse-resize; box-sizing: border-box; }',
    '.canvas-handle[data-handle="ne"], .canvas-handle[data-handle="sw"] { cursor: nesw-resize; }',
    '.canvas-guide { position: absolute; background: #e85d8a; pointer-events: none; }',
    '.canvas-guide.v { width: 1px; top: 0; bottom: 0; }',
    '.canvas-guide.h { height: 1px; left: 0; right: 0; }',
    // Canvas-only safety net: a photo whose box was sized wrong must still
    // show whole and undistorted (object-fit: contain), never stretched
    // or cropped. The public page keeps its own rules.
    '.section-extras img, .ev img, .ph img { object-fit: contain; }',
    // The yellow dot is the aim target on a phone (32 px), but only its
    // inner 24 px starts a resize (see handleAtPoint): a finger landing
    // on the photo near a corner must move the photo, not catch the
    // handle and collapse it.
    '@media (pointer: coarse) { .canvas-handle { width: 32px; height: 32px; margin: -16px 0 0 -16px; } }'
  ].join('\n');

  function parseCanvasId(canvasId) {
    const idx = String(canvasId || '').indexOf(':');
    if (idx < 0) return null;
    const sectionId = canvasId.slice(0, idx);
    const key = canvasId.slice(idx + 1);
    const isExtra = key.indexOf('extra-') === 0;
    return { sectionId, key, isExtra, extraId: isExtra ? key.slice(6) : null };
  }

  function createController(opts) {
    if (typeof document === 'undefined') throw new Error('El lienzo necesita un navegador.');
    const doc = document;
    const frame = opts.getFrame();
    if (!frame) throw new Error('Falta el iframe del lienzo (#canvas-frame).');

    let draft = null;
    let draftStatus = 'ok';
    let draftMessage = '';
    let selectedId = null;
    let activeSectionId = null;
    let device = opts.getDevice() || 'desktop';
    let frameReady = false;
    let frameLoading = false;
    let listenersAttached = false;
    let saveTimer = null;
    let saveFailedShown = false;
    let extraSeq = 0;
    let drag = null;
    // "Encuadre" mode (session only, never saved): the selected photo
    // whose drag pans the visible part inside its frame instead of
    // moving the element. Cleared whenever the selection changes.
    let framingId = null;
    // Two-finger pinch resize in progress (see onPointerDown).
    let pinch = null;
    let tabRoot = null;
    let layersCard = null;
    let inspectorCard = null;
    let toolbarCount = null;
    let statusNote = null;
    let reviewWired = false;
    let discardArmedAt = 0;
    let discardArmTimer = null;
    let toolbarDiscardBtn = null;
    // Undo ("Deshacer"): snapshots of the canvas draft content, one per
    // saved change. The stack holds states AFTER each change (the first
    // entry is the draft as opened), so undo pops the current state and
    // restores the previous one. saveNow is the funnel: every canvas
    // mutation saves through it, so every change lands one snapshot.
    let undoStack = [];
    let undoLastAt = 0;
    let skipUndoPush = false;

    const storage = (typeof window !== 'undefined' && window.localStorage) ? window.localStorage : null;

    function baseContent() {
      return opts.getContent();
    }

    function ensureDraft() {
      if (draft) return draft;
      const res = loadDraft(storage, baseContent());
      draft = res.draft;
      draftStatus = res.status;
      draftMessage = res.message;
      if (!activeSectionId && draft.content.sections.length) {
        activeSectionId = draft.content.sections[0].id;
      }
      if (!undoStack.length) resetUndoStack();
      return draft;
    }

    function saveSoon() {
      clearTimeout(saveTimer);
      saveTimer = setTimeout(saveNow, 250);
    }
    function saveNow() {
      clearTimeout(saveTimer);
      if (!draft) return;
      const ok = saveDraft(storage, draft);
      if (!ok) {
        if (!saveFailedShown) {
          saveFailedShown = true;
          opts.showToast('No se pudo guardar el borrador del lienzo (almacenamiento lleno).', true);
        }
      } else {
        saveFailedShown = false;
        pushUndoSnapshot();
      }
      notifyDraftChange();
    }

    // One undo step per saved change: identical consecutive states (two
    // saves of the same content) never push, so undo never lands on a
    // no-op. The stack is capped so a long session cannot grow it
    // without bound.
    function pushUndoSnapshot() {
      if (skipUndoPush) { skipUndoPush = false; return; }
      if (!draft) return;
      const snap = stableStringify(draft.content);
      const last = undoStack[undoStack.length - 1];
      if (last && last.hash === snap) return;
      undoStack.push({ content: clone(draft.content), hash: snap, at: Date.now() });
      if (undoStack.length > 50) undoStack.splice(0, undoStack.length - 50);
      undoLastAt = Date.now();
    }

    function resetUndoStack() {
      undoStack = draft
        ? [{ content: clone(draft.content), hash: stableStringify(draft.content), at: 0 }]
        : [];
    }

    // "Deshacer": one step back in the canvas draft (move, resize, text,
    // image or settings change). Returns false when there is nothing to
    // undo. A pending debounced save is flushed first, so a change made
    // a moment ago is undoable even before its 250 ms save fires.
    function undo() {
      ensureDraft();
      if (saveTimer) { clearTimeout(saveTimer); saveTimer = null; saveNow(); }
      if (undoStack.length < 2) return false;
      undoStack.pop();
      const prev = undoStack[undoStack.length - 1];
      draft.content = clone(prev.content);
      undoLastAt = Date.now();
      skipUndoPush = true;
      saveNow();
      renderCanvas();
      if (selectedId && !selectedElement()) selectedId = null;
      refreshMounted();
      opts.showToast('Se deshizo el último cambio del lienzo.');
      notifyDraftChange();
      return true;
    }

    // Tell the panel header the draft changed, so its badge can show the
    // pending canvas changes too (not only the form edits).
    function notifyDraftChange() {
      if (typeof opts.onDraftChange === 'function') opts.onDraftChange();
    }

    // Recompute the stale-base warning from the live site content, on every
    // return to the tab — not only the first time it opens.
    function refreshDraftStatus() {
      if (!draft) return;
      const currentHash = computeContentHash(baseContent());
      if (draft.baseHash !== currentHash) {
        draftStatus = 'stale';
        draftMessage = 'El sitio cambió desde que abriste el lienzo (se editó un formulario después). Revisa los cambios con cuidado: al aplicarlos podrías pisar esa edición.';
      } else if (draftStatus === 'stale') {
        draftStatus = 'ok';
        draftMessage = '';
      }
      refreshStatus();
    }

    // Re-base the draft onto the current site content, keeping only the
    // canvas changes that don't clash with the form edits.
    function rebaseKeepingNonConflicting() {
      ensureDraft();
      if (!draft.baseContent) {
        opts.showToast('Este borrador es de antes de la marca de base: no se puede conservar por campo. Descarta el borrador para volver a copiar desde el sitio.', true);
        return;
      }
      const res = rebaseDraft(draft.baseContent, baseContent(), draft.content);
      draft.content = res.content;
      draft.baseContent = clone(baseContent());
      draft.baseHash = computeContentHash(baseContent());
      draftStatus = 'ok';
      draftMessage = '';
      saveNow();
      resetUndoStack();
      renderCanvas();
      refreshMounted();
      opts.showToast('Borrador actualizado desde el sitio: se conservaron ' + res.kept.length +
        ' cambio(s) del lienzo y se descartaron ' + res.dropped.length + ' que chocaban con el formulario.');
    }

    // The form just changed the site content while the canvas is open:
    // when the canvas draft holds no changes of its own, re-copy from
    // the site so the canvas preview shows the form edit (the audit
    // found the canvas kept showing the old title after a form edit).
    // With pending canvas changes, keep the stale warning instead — the
    // user decides with "Conservar lo que no choca".
    function syncWithSite() {
      ensureDraft();
      if (!draft) return false;
      const currentHash = computeContentHash(baseContent());
      if (draft.baseHash === currentHash) return false;
      // Pending means the CANVAS changed something since it copied the
      // site (draft vs its own base) — not the form edit itself, which
      // is exactly what this sync is adopting.
      if (draft.baseContent && getPendingChanges(draft.baseContent, draft.content).length) {
        // The canvas has its own changes: merge the form edits in when
        // none of them clash with a canvas change. A form title edit and
        // a canvas banner move touch different fields, so they merge
        // cleanly and the new title is visible as soon as the canvas
        // opens — that is the live desktop case (the form edit showed
        // the old title plus the stale warning until "Conservar lo que
        // no choca"). When a form edit DOES touch the same field the
        // canvas changed, keep the draft and the stale warning: the user
        // decides with "Conservar lo que no choca", as before.
        const res = rebaseDraft(draft.baseContent, baseContent(), draft.content);
        if (res.dropped.length) {
          refreshDraftStatus();
          return false;
        }
        draft.content = res.content;
        draft.baseContent = clone(baseContent());
        draft.baseHash = currentHash;
        draftStatus = 'ok';
        draftMessage = '';
        saveNow();
        resetUndoStack();
        renderCanvas();
        refreshMounted();
        notifyDraftChange();
        return true;
      }
      draft = createDraft(baseContent());
      draftStatus = 'ok';
      draftMessage = '';
      selectedId = null;
      resetUndoStack();
      saveDraft(storage, draft);
      renderCanvas();
      refreshMounted();
      notifyDraftChange();
      return true;
    }

    // Clear one device's layout fields for an element (mobile override
    // removal, or desktop reset). Returns false when there was nothing.
    function clearDeviceLayout(sectionId, key, targetDevice) {
      const sec = getDraftSection(sectionId);
      if (!sec || !sec.data || !sec.data.layout) return false;
      const raw = sec.data.layout[key];
      if (!isObject(raw)) return false;
      const cleaned = removeLayoutDevice(raw, targetDevice);
      if (cleaned) sec.data.layout[key] = cleaned;
      else delete sec.data.layout[key];
      if (!Object.keys(sec.data.layout).length) delete sec.data.layout;
      return true;
    }

    function getDraftSection(sectionId) {
      ensureDraft();
      return draft.content.sections.find(s => s.id === sectionId) || null;
    }

    function getEffectiveEntry(sectionId, key) {
      const sec = getDraftSection(sectionId);
      if (!sec) return null;
      const raw = sec.data && sec.data.layout ? sec.data.layout[key] : null;
      const entry = schema.normalizeLayoutEntry(raw);
      if (!entry) return null;
      const out = Object.assign({}, entry);
      delete out.mobile;
      if (device === 'mobile' && entry.mobile) Object.assign(out, entry.mobile);
      return out;
    }

    function getExtraGeometry(sectionId, key) {
      const sec = getDraftSection(sectionId);
      if (!sec) return null;
      const extra = (sec.extras || []).find(e => 'extra-' + e.id === key);
      if (!extra || !extra.geometry) return null;
      return schema.normalizeGeometry(extra.geometry);
    }

    // Write one layout field. forceDevice 'desktop' pins the write to the
    // shared entry (used for zIndex: the layer order is one list, not one
    // per device, so reordering must never invent a mobile override).
    function setLayoutField(sectionId, key, field, value, forceDevice) {
      const sec = getDraftSection(sectionId);
      if (!sec) return;
      sec.data = sec.data || {};
      sec.data.layout = sec.data.layout || {};
      let entry = sec.data.layout[key];
      if (!isObject(entry)) entry = sec.data.layout[key] = {};
      const targetDevice = forceDevice || device;
      if (targetDevice === 'mobile') {
        entry.mobile = isObject(entry.mobile) ? entry.mobile : {};
        entry.mobile[field] = value;
      } else {
        entry[field] = value;
        if (field === 'zIndex' && isObject(entry.mobile)) {
          // A layer change applies everywhere: drop any mobile z override
          // so the new shared value takes effect on both devices.
          delete entry.mobile.zIndex;
        }
      }
      const norm = schema.normalizeLayoutEntry(entry);
      if (norm) sec.data.layout[key] = norm;
      else delete sec.data.layout[key];
      if (!Object.keys(sec.data.layout).length) delete sec.data.layout;
    }

    // --- Canvas iframe -------------------------------------------------------

    function frameHtml() {
      const base = opts.siteBaseUrl();
      return [
        '<!DOCTYPE html>',
        '<html lang="en"><head>',
        '<meta charset="utf-8">',
        '<meta name="viewport" content="width=device-width,initial-scale=1">',
        '<base href="' + String(base).replace(/"/g, '&quot;') + '">',
        '<link rel="preconnect" href="https://fonts.googleapis.com">',
        '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>',
        '<link href="https://fonts.googleapis.com/css2?family=Rubik:wght@700;800&family=Special+Elite&family=Work+Sans:wght@400;500;600;700&display=swap" rel="stylesheet">',
        '<link rel="stylesheet" href="shared/public.css">',
        '<script src="shared/schema.js"><\/script>',
        '<script src="shared/renderer.js"><\/script>',
        '</head><body><div id="canvas-app"></div></body></html>'
      ].join('');
    }

    function initFrame(onReady) {
      if (frameLoading) return;
      frameLoading = true;
      frame.onload = () => {
        frameLoading = false;
        frameReady = true;
        attachFrameListeners();
        if (typeof onReady === 'function') onReady();
      };
      frame.srcdoc = frameHtml();
    }

    function renderCanvas() {
      ensureDraft();
      if (!frameReady || !frame.contentDocument || !frame.contentDocument.getElementById('canvas-app')) {
        initFrame(() => renderCanvas());
        return;
      }
      const fdoc = frame.contentDocument;
      const fwin = frame.contentWindow;
      if (!fwin.AlchemistRenderer) {
        opts.showToast('No se pudo cargar el lienzo (falta el renderer).', true);
        return;
      }
      const mount = fdoc.getElementById('canvas-app');
      if (!mount) return;
      // Keep the iframe's scroll position: re-rendering the canvas used to
      // jump back to the top on every layer reorder.
      const scroller = fdoc.documentElement || fdoc.body;
      const prevScroll = scroller ? { x: scroller.scrollLeft || 0, y: scroller.scrollTop || 0 } : null;
      const content = opts.prepareContent(draft.content);
      fwin.AlchemistRenderer.renderSite(content, mount, {
        document: fdoc,
        assetBase: '',
        eagerMedia: true,
        showCookies: false,
        canvasMode: true,
        device
      });
      if (prevScroll && scroller) {
        scroller.scrollLeft = prevScroll.x;
        scroller.scrollTop = prevScroll.y;
      }
      ensureOverlay(fdoc);
      positionOverlay();
    }

    function ensureOverlay(fdoc) {
      if (!fdoc.getElementById('canvas-layer-style')) {
        const st = fdoc.createElement('style');
        st.id = 'canvas-layer-style';
        st.textContent = IFRAME_STYLE;
        fdoc.head.appendChild(st);
      }
      if (!fdoc.getElementById('canvas-overlay')) {
        const ov = fdoc.createElement('div');
        ov.id = 'canvas-overlay';
        const box = fdoc.createElement('div');
        box.className = 'canvas-sel-box';
        box.style.display = 'none';
        ov.appendChild(box);
        // Eight handles, PowerPoint-style: the 4 corners resize
        // proportionally, the 4 edge midpoints stretch one dimension
        // only (top/bottom = height, left/right = width). All 8 share
        // the same dot (32 px on touch, see IFRAME_STYLE) and the same
        // 12 px center rule, so a finger on the photo near an edge
        // still moves it — only a deliberate grab of a dot resizes.
        const HANDLE_CURSORS = { nw: 'nwse-resize', se: 'nwse-resize', ne: 'nesw-resize', sw: 'nesw-resize', n: 'ns-resize', s: 'ns-resize', e: 'ew-resize', w: 'ew-resize' };
        ['nw', 'n', 'ne', 'e', 'se', 's', 'sw', 'w'].forEach(h => {
          const handle = fdoc.createElement('div');
          handle.className = 'canvas-handle';
          handle.setAttribute('data-handle', h);
          handle.style.display = 'none';
          handle.style.cursor = HANDLE_CURSORS[h];
          ov.appendChild(handle);
        });
        const gv = fdoc.createElement('div');
        gv.className = 'canvas-guide v';
        gv.style.display = 'none';
        ov.appendChild(gv);
        const gh = fdoc.createElement('div');
        gh.className = 'canvas-guide h';
        gh.style.display = 'none';
        ov.appendChild(gh);
        fdoc.body.appendChild(ov);
      }
    }

    function selectedElement() {
      if (!selectedId || !frame.contentDocument) return null;
      return frame.contentDocument.querySelector('[data-canvas-id="' + selectedId + '"]');
    }

    function positionOverlay() {
      const fdoc = frame.contentDocument;
      if (!fdoc) return;
      const ov = fdoc.getElementById('canvas-overlay');
      if (!ov) return;
      const el = selectedElement();
      const box = ov.querySelector('.canvas-sel-box');
      const handles = Array.from(ov.querySelectorAll('.canvas-handle'));
      // Mark the selected element so touch drags grab it (unselected ones
      // keep scrolling the page on a vertical swipe).
      Array.from(fdoc.querySelectorAll('[data-canvas-id].canvas-selected')).forEach(n => {
        n.classList.remove('canvas-selected');
      });
      if (el) el.classList.add('canvas-selected');
      if (!el) {
        box.style.display = 'none';
        handles.forEach(h => { h.style.display = 'none'; });
        return;
      }
      const rect = el.getBoundingClientRect();
      const fwin = fdoc.defaultView;
      const vw = fwin && Number.isFinite(fwin.innerWidth) ? fwin.innerWidth : Infinity;
      const vh = fwin && Number.isFinite(fwin.innerHeight) ? fwin.innerHeight : Infinity;
      // The selection box is what the user grabs: it must stay visible
      // even when the element itself is tiny or displaced off-canvas
      // (the banner at 96x88, X -96, showed a single golden dot — the
      // four handles had all been clamped onto the same viewport edge).
      // The box is clamped into view with a minimum size, so its four
      // corners are always four distinct, grabbable points on screen.
      const vis = visibleSelectionBox(rect, vw, vh);
      box.style.display = 'block';
      box.style.left = vis.left + 'px';
      box.style.top = vis.top + 'px';
      box.style.width = vis.width + 'px';
      box.style.height = vis.height + 'px';
      const corners = {
        nw: [vis.left, vis.top],
        n: [vis.left + vis.width / 2, vis.top],
        ne: [vis.left + vis.width, vis.top],
        e: [vis.left + vis.width, vis.top + vis.height / 2],
        se: [vis.left + vis.width, vis.top + vis.height],
        s: [vis.left + vis.width / 2, vis.top + vis.height],
        sw: [vis.left, vis.top + vis.height],
        w: [vis.left, vis.top + vis.height / 2]
      };
      handles.forEach(h => {
        const c = corners[h.getAttribute('data-handle')];
        h.style.display = 'block';
        h.style.left = c[0] + 'px';
        h.style.top = c[1] + 'px';
      });
    }

    function showGuides(guideX, guideY) {
      const fdoc = frame.contentDocument;
      if (!fdoc) return;
      const ov = fdoc.getElementById('canvas-overlay');
      if (!ov) return;
      const gv = ov.querySelector('.canvas-guide.v');
      const gh = ov.querySelector('.canvas-guide.h');
      if (guideX !== null && guideX !== undefined) {
        gv.style.display = 'block';
        gv.style.left = guideX + 'px';
      } else {
        gv.style.display = 'none';
      }
      if (guideY !== null && guideY !== undefined) {
        gh.style.display = 'block';
        gh.style.top = guideY + 'px';
      } else {
        gh.style.display = 'none';
      }
    }

    function hideGuides() {
      showGuides(null, null);
    }

    // --- Pointer: select / drag / resize -------------------------------------

    function attachFrameListeners() {
      if (listenersAttached) return;
      const fdoc = frame.contentDocument;
      const fwin = frame.contentWindow;
      if (!fdoc || !fwin) return;
      listenersAttached = true;
      fdoc.addEventListener('pointerdown', onPointerDown, true);
      fdoc.addEventListener('pointermove', onPointerMove, true);
      fdoc.addEventListener('pointerup', onPointerUp, true);
      fdoc.addEventListener('pointercancel', onPointerUp, true);
      // If the press is released outside the iframe (or the iframe loses
      // focus mid-drag), no pointerup ever reaches us: drop the drag
      // instead of leaving the resize handle "active".
      fwin.addEventListener('blur', cancelDrag);
      fdoc.addEventListener('click', e => e.preventDefault(), true);
      fdoc.addEventListener('scroll', () => positionOverlay(), true);
      fwin.addEventListener('resize', () => positionOverlay());
    }

    // Tapping an element opens its full settings: besides selecting it,
    // tell the panel to show the Inspector sub-tab of the same screen
    // (the "each thing matches what is touched" principle). Programmatic
    // re-selects keep using select() and do not jump.
    function tapSelect(canvasId) {
      select(canvasId);
      // When the element was picked from Capas, it may be off-screen
      // (tiny, displaced): scroll it into view so its handles can be
      // grabbed. A tap on the canvas itself is already on screen, so
      // the check is a no-op there. The scroll listener repositions the
      // overlay once the element is in view.
      const el = selectedElement();
      if (el && typeof el.scrollIntoView === 'function' && frame.contentWindow) {
        const r = el.getBoundingClientRect();
        const vw = frame.contentWindow.innerWidth || Infinity;
        const vh = frame.contentWindow.innerHeight || Infinity;
        if (r.right < 0 || r.bottom < 0 || r.left > vw || r.top > vh) {
          el.scrollIntoView({ block: 'nearest' });
        }
      }
      if (typeof opts.onSelectElement === 'function') opts.onSelectElement(canvasId);
    }

    // Which yellow handle (if any) a press grabs: the closest handle
    // CENTER within a small radius — 16 px for mouse/pen, 12 px for
    // touch (see TOUCH_HANDLE_RADIUS_PX). A press must land close to a
    // handle center to resize; anything else on the element moves it.
    // Mouse used to rely on the hit test alone (the press had to land
    // exactly on the 20 px dot), so a press a few px off the dot —
    // e.g. aimed at a handle sitting off-screen on a very wide element
    // — silently became a move drag instead of a resize (fg1dw2pij
    // desktop: every corner drag only moved the photo). The distance
    // rule catches those near-misses on both pointer types; the touch
    // radius stays 12 px, so a finger on the photo near a corner still
    // moves it instead of collapsing it.
    const MOUSE_HANDLE_RADIUS_PX = 16;
    // Which handle (if any) a press lands on. Two ways, in order:
    // 1. The press lands ON a handle dot (the hit test the mouse path
    //    always had, round 3) — a deliberate grab resizes, full stop.
    // 2. The press lands a few px off a dot but within the radius of a
    //    handle CENTER (the distance rule, round 4 for touch, round 7
    //    for mouse too): aiming at a 20 px dot and missing by a few px
    //    must still resize, not silently become a move — on a very wide
    //    element the right handles sit off-screen, and a press aimed at
    //    one lands on the element instead of the dot (the 3351 desktop
    //    case). The radius is 12 px on touch, 16 px on mouse/pen.
    // A press anywhere else is a body press: it moves.
    function handleAtPoint(e) {
      if (!e) return null;
      const fdoc = frame.contentDocument;
      if (!fdoc) return null;
      const ov = fdoc.getElementById('canvas-overlay');
      if (!ov) return null;
      const direct = e.target && e.target.closest && e.target.closest('.canvas-handle');
      if (direct && direct.style && direct.style.display !== 'none') return direct;
      const radius = e.pointerType === 'touch' ? TOUCH_HANDLE_RADIUS_PX : MOUSE_HANDLE_RADIUS_PX;
      const points = Array.from(ov.querySelectorAll('.canvas-handle'))
        .filter(h => h && h.style && h.style.display !== 'none' && typeof h.getBoundingClientRect === 'function')
        .map(h => {
          const r = h.getBoundingClientRect();
          return { x: r.left + r.width / 2, y: r.top + r.height / 2, handle: h };
        });
      return nearestHandleCenter(points, e.clientX, e.clientY, radius);
    }

    function onPointerDown(e) {
      // A second finger while a drag is in progress starts a pinch
      // (two-finger resize) instead of a second drag — but only on a
      // photo, where the pinch resizes its box proportionally. Any other
      // second finger is ignored, so it can never hijack the drag.
      if (drag && e.pointerId !== undefined && drag.pointerId !== undefined && e.pointerId !== drag.pointerId) {
        if (drag.kind === 'image' && !pinch) startPinch(e);
        return;
      }
      if (pinch) return; // a pinch owns both fingers until one lifts
      const handleEl = handleAtPoint(e);
      let targetEl = null;
      if (handleEl && selectedId) {
        targetEl = selectedElement();
      } else {
        targetEl = e.target && e.target.closest ? e.target.closest('[data-canvas-id]') : null;
        // A touch that lands on a handle's outer ring is still a press on
        // the photo corner: it moves the selected element, it never
        // deselects it (the distance rule above said "not a handle").
        if (!targetEl && selectedId && e.target && e.target.closest && e.target.closest('.canvas-handle')) {
          targetEl = selectedElement();
        }
      }
      if (!targetEl) {
        select(null);
        return;
      }
      const canvasId = targetEl.getAttribute('data-canvas-id');
      const parsed = parseCanvasId(canvasId);
      if (!parsed) return;
      const alreadySelected = selectedId === canvasId;
      tapSelect(canvasId);
      // On touch the first tap used to only select: the page had to keep
      // scrolling on a swipe, so the drag started on the NEXT touch.
      // That made dragging feel broken — Ramses taps the photo and drags
      // in one motion, and nothing moved. Now the first touch selects
      // AND starts the drag; a vertical swipe still scrolls, because
      // the press does not preventDefault (the element's touch-action:
      // pan-y lets the browser scroll) and the browser ends the drag
      // with pointercancel. Only a press on an already-selected element,
      // or on a handle, prevents the scroll outright.
      if (e.pointerType !== 'touch' || handleEl || alreadySelected) e.preventDefault();
      const rect = targetEl.getBoundingClientRect();
      // A flow extra (no geometry yet) drags with its real rendered size,
      // not the assumed 280×64, so the snap guides line up with the element.
      const geom = parsed.isExtra ? getExtraGeometry(parsed.sectionId, parsed.key) : null;
      // "Encuadre" on: dragging the photo pans the visible part inside
      // its frame (the element itself does not move). Handles still
      // resize while framing is on. The mode is decided here, from this
      // press alone — nothing from a previous drag survives the release
      // (see cancelDrag).
      const framing = !handleEl && isZoomableImage(parsed, targetEl) && framingId === canvasId;
      drag = {
        canvasId,
        sectionId: parsed.sectionId,
        key: parsed.key,
        isExtra: parsed.isExtra,
        kind: elementResizeKind(parsed, targetEl),
        mode: handleEl ? 'resize' : (framing ? 'pan' : 'move'),
        handle: handleEl ? handleEl.getAttribute('data-handle') : null,
        armed: false,
        pointerId: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        lastX: e.clientX,
        lastY: e.clientY,
        el: targetEl,
        rect: { left: rect.left, top: rect.top, width: rect.width, height: rect.height },
        startEntry: getEffectiveEntry(parsed.sectionId, parsed.key),
        startGeom: geom || { x: 40, y: 40, w: rect.width, h: rect.height, z: 0 },
        startPan: framing ? zoomEntryOf(parsed) : null,
        live: null
      };
    }

    // Two-finger pinch: the second finger turns the drag in progress
    // into a proportional resize of the photo's box (like a corner
    // drag). The pinch scales the box around its CENTER, so the photo
    // stays where the fingers hold it instead of sliding away. The
    // Inspector zoom slider stays the control for zooming the photo
    // INSIDE its frame; the pinch is for the box size.
    function startPinch(e) {
      const d = drag;
      if (!d) return;
      // A move/pan already in progress is saved first, so the pinch
      // starts from the element as it stands — nothing is lost.
      if (d.armed && d.live) commitLive(d);
      drag = null;
      hideGuides();
      const first = { x: d.lastX, y: d.lastY };
      const second = { x: e.clientX, y: e.clientY };
      const startDist = Math.hypot(second.x - first.x, second.y - first.y);
      if (!(startDist > 0)) return;
      const parsed = parseCanvasId(d.canvasId);
      if (!parsed) return;
      const entry = getEffectiveEntry(parsed.sectionId, parsed.key);
      const geom = parsed.isExtra ? getExtraGeometry(parsed.sectionId, parsed.key) : null;
      pinch = {
        canvasId: d.canvasId,
        sectionId: parsed.sectionId,
        key: parsed.key,
        isExtra: parsed.isExtra,
        pointerIds: [d.pointerId, e.pointerId],
        points: { first, second },
        startDist,
        startW: parsed.isExtra ? (geom ? geom.w : d.rect.width) : ((entry && entry.w) || d.rect.width),
        startH: parsed.isExtra ? (geom ? geom.h : d.rect.height) : ((entry && entry.h) || d.rect.height),
        startDx: (entry && entry.dx) || 0,
        startDy: (entry && entry.dy) || 0,
        startX: parsed.isExtra && geom ? geom.x : 0,
        startY: parsed.isExtra && geom ? geom.y : 0,
        el: d.el,
        rect: d.rect,
        live: null
      };
      if (typeof e.preventDefault === 'function') e.preventDefault();
    }

    function pinchMove(e) {
      if (!pinch) return;
      const idx = pinch.pointerIds.indexOf(e.pointerId);
      if (idx < 0) return;
      if (idx === 0) pinch.points.first = { x: e.clientX, y: e.clientY };
      else pinch.points.second = { x: e.clientX, y: e.clientY };
      const dist = Math.hypot(
        pinch.points.second.x - pinch.points.first.x,
        pinch.points.second.y - pinch.points.first.y
      );
      if (!(dist > 0) || !(pinch.startDist > 0) || !(pinch.startW > 0)) return;
      const factor = dist / pinch.startDist;
      // Proportional, like a corner drag: one factor for both sides, so
      // the photo keeps its shape. The width stays on the 8 px grid;
      // the height follows by the box's own ratio (see resizeDrag).
      let newW = Math.max(24, Math.round(pinch.startW * factor / 8) * 8);
      const secRect = sectionRectFor(pinch.el, { sectionId: pinch.sectionId });
      if (secRect && Number.isFinite(secRect.width) && secRect.width > 0) {
        newW = Math.min(newW, Math.floor(secRect.width / 8) * 8);
      }
      const newH = Math.max(24, Math.round(pinch.startH * newW / pinch.startW));
      const dw = newW - pinch.startW;
      const dh = newH - pinch.startH;
      const el = pinch.el;
      el.style.width = newW + 'px';
      el.style.height = newH + 'px';
      // The photo must fill its frame while it is being pinched (the
      // same pinning as a resize drag).
      const inner = el.querySelector ? el.querySelector('img') : null;
      if (inner && inner.style) { inner.style.height = '100%'; inner.style.maxHeight = 'none'; }
      if (pinch.isExtra) {
        const newX = Math.round((pinch.startX - dw / 2) / 8) * 8;
        const newY = Math.round((pinch.startY - dh / 2) / 8) * 8;
        el.style.left = newX + 'px';
        el.style.top = newY + 'px';
        pinch.live = { x: newX, y: newY, w: newW, h: newH };
      } else {
        // Scale around the center: the top-left moves by half the
        // growth, so the photo stays under the fingers instead of
        // sliding away. A slide keeps its zoom transform behind the
        // new offset (the img carries both).
        const newDx = Math.round((pinch.startDx - dw / 2) / 8) * 8;
        const newDy = Math.round((pinch.startDy - dh / 2) / 8) * 8;
        let transform = 'translate(' + newDx + 'px, ' + newDy + 'px)';
        if (el.tagName === 'IMG') {
          const zt = renderer.zoomTransformFor(zoomEntryOf({ sectionId: pinch.sectionId, key: pinch.key, isExtra: false }));
          if (zt) transform += ' ' + zt;
        }
        el.style.transform = transform;
        pinch.live = { dx: newDx, dy: newDy, w: newW, h: newH };
      }
      positionOverlay();
    }

    function endPinch(commit) {
      if (!pinch) return;
      const p = pinch;
      pinch = null;
      hideGuides();
      if (!commit || !p.live) {
        positionOverlay();
        return;
      }
      // The pinch writes like a resize drag (see commitLive).
      commitLive({ isExtra: p.isExtra, sectionId: p.sectionId, key: p.key, live: p.live });
      positionOverlay();
      refreshToolbar();
      refreshInspector();
    }

    function onPointerMove(e) {
      // A pinch owns both fingers: its moves resize, the drag is gone.
      if (pinch) {
        if (typeof e.preventDefault === 'function') e.preventDefault();
        pinchMove(e);
        return;
      }
      if (!drag) return;
      // One finger only: a move from any OTHER pointer (a second finger
      // resting on the screen, a palm) must never hijack the drag — that
      // is what made dragging feel broken on the phone (the photo jumped
      // to the other finger). Events without a pointer id (tests, old
      // browsers) still match.
      if (drag.pointerId !== undefined && e.pointerId !== undefined && e.pointerId !== drag.pointerId) return;
      // The press is gone but no pointerup reached us (it happened outside
      // the iframe): this move is not a drag. Drop it without saving, or
      // the element keeps resizing after the release. Touch has
      // pointercancel for the same case, and some touch browsers deliver
      // moves with buttons 0 mid-drag — so the guard only applies to
      // mouse/pen, or a touch drag would die halfway.
      if (e.pointerType !== 'touch' && typeof e.buttons === 'number' && e.buttons === 0) {
        cancelDrag();
        return;
      }
      e.preventDefault();
      drag.lastX = e.clientX;
      drag.lastY = e.clientY;
      const dx = e.clientX - drag.startX;
      const dy = e.clientY - drag.startY;
      // Ignore tiny wiggles: a 1 px move used to count as a move and the
      // magnet could then shift the element up to 8 px.
      if (!drag.armed) {
        if (Math.hypot(dx, dy) < 4) return;
        drag.armed = true;
      }
      if (drag.mode === 'move') moveDrag(dx, dy);
      else if (drag.mode === 'pan') panDrag(dx, dy);
      else resizeDrag(dx, dy);
      positionOverlay();
    }

    // Drop an in-flight drag without saving it: used when the release was
    // missed (pointerup outside the iframe, window blur). The drag state
    // must never survive the release, or the next drag on the element
    // keeps resizing it instead of moving it. A pinch in progress is
    // dropped with it, also without saving.
    function cancelDrag() {
      if (pinch) endPinch(false);
      if (!drag) return;
      drag = null;
      hideGuides();
      positionOverlay();
    }

    function onPointerUp(e) {
      if (pinch) {
        if (e && e.pointerId !== undefined && pinch.pointerIds.indexOf(e.pointerId) < 0) return;
        endPinch(true);
        return;
      }
      if (!drag) return;
      if (drag.pointerId !== undefined && e && e.pointerId !== undefined && e.pointerId !== drag.pointerId) return;
      const d = drag;
      drag = null;
      hideGuides();
      if (!d.live) {
        positionOverlay();
        return;
      }
      commitLive(d);
      positionOverlay();
      refreshToolbar();
      refreshInspector();
    }

    // Snap a moving edge: 8px grid, plus guides (section center, sibling
    // edges) within 6px. Coordinates are viewport (client) coords.
    // Always returns the section center too, so the guides stay visible
    // while dragging instead of only flashing within 6px of a snap line.
    function snapMove(newLeft, newTop, w, h, el) {
      const section = el.closest ? el.closest('section, .hero') : null;
      const sectionRect = section ? section.getBoundingClientRect() : null;
      let guideX = null;
      let guideY = null;
      let x = Math.round(newLeft / 8) * 8;
      let y = Math.round(newTop / 8) * 8;
      let centerX = null;
      let centerY = null;
      if (sectionRect) {
        centerX = sectionRect.left + sectionRect.width / 2;
        centerY = sectionRect.top + sectionRect.height / 2;
        if (Math.abs(newLeft + w / 2 - centerX) <= 6) {
          x = Math.round(centerX - w / 2);
          guideX = centerX;
        }
        if (Math.abs(newTop + h / 2 - centerY) <= 6) {
          y = Math.round(centerY - h / 2);
          guideY = centerY;
        }
        const siblings = section.querySelectorAll('[data-canvas-id]');
        for (const sib of siblings) {
          if (sib === el) continue;
          const r = sib.getBoundingClientRect();
          if (guideX === null) {
            if (Math.abs(newLeft - r.left) <= 6) {
              x = Math.round(r.left);
              guideX = r.left;
            } else if (Math.abs(newLeft + w / 2 - (r.left + r.width / 2)) <= 6) {
              x = Math.round(r.left + r.width / 2 - w / 2);
              guideX = r.left + r.width / 2;
            } else if (Math.abs(newLeft + w - r.right) <= 6) {
              x = Math.round(r.right - w);
              guideX = r.right;
            }
          }
          if (guideY === null) {
            if (Math.abs(newTop - r.top) <= 6) {
              y = Math.round(r.top);
              guideY = r.top;
            } else if (Math.abs(newTop + h / 2 - (r.top + r.height / 2)) <= 6) {
              y = Math.round(r.top + r.height / 2 - h / 2);
              guideY = r.top + r.height / 2;
            } else if (Math.abs(newTop + h - r.bottom) <= 6) {
              y = Math.round(r.bottom - h);
              guideY = r.bottom;
            }
          }
        }
      }
      return { x, y, guideX, guideY, centerX, centerY };
    }

    // The section an element belongs to, as a viewport rect. Most elements
    // sit inside their section, so closest() finds it. The hero banner
    // does NOT: the mask div is a sibling of the .hero div (the renderer
    // appends it after the hero), so closest('section, .hero') is null
    // and the clamp silently did nothing — the photo flew to X -520.
    // Fallback: the section's own root by id (the hero div has id="hero",
    // other sections carry id=section id), unioned with the element's own
    // natural box (without its current offset) so the banner's place below
    // the hero stays inside the bounds. Last resort: the visible page, so
    // the element can never leave the document entirely.
    function sectionRectFor(el, parsed, naturalRect) {
      const direct = el && el.closest ? el.closest('section, .hero') : null;
      if (direct && typeof direct.getBoundingClientRect === 'function') {
        const r = direct.getBoundingClientRect();
        if (r && Number.isFinite(r.width) && Number.isFinite(r.height)) return r;
      }
      const fdoc = frame.contentDocument;
      const root = parsed && parsed.sectionId && fdoc && typeof fdoc.getElementById === 'function'
        ? fdoc.getElementById(parsed.sectionId) : null;
      const natural = naturalRect || (el && typeof el.getBoundingClientRect === 'function' ? el.getBoundingClientRect() : null);
      if (root && typeof root.getBoundingClientRect === 'function') {
        const rr = root.getBoundingClientRect();
        if (!natural) return rr;
        const left = Math.min(rr.left, natural.left);
        const top = Math.min(rr.top, natural.top);
        return {
          left,
          top,
          width: Math.max(rr.left + rr.width, natural.left + natural.width) - left,
          height: Math.max(rr.top + rr.height, natural.top + natural.height) - top
        };
      }
      if (fdoc && fdoc.documentElement && typeof fdoc.documentElement.getBoundingClientRect === 'function') {
        return fdoc.documentElement.getBoundingClientRect();
      }
      return null;
    }

    // Clamp a dragged box (viewport coords) inside its section, so the
    // element can never be dragged off-screen.
    function clampMoveToSection(x, y, w, h, el, parsed, naturalRect) {
      return clampBoxInSection(x, y, w, h, sectionRectFor(el, parsed, naturalRect));
    }

    // The visible canvas: a dragged element must never leave the part of
    // the page the user can actually see. The section clamp alone lets the
    // banner travel the whole hero height upward — its union rect starts at
    // the hero top, which the user has usually scrolled above the viewport
    // by the time he grabs the photo — so live it flew off the top (Y -304,
    // then -480/-495 on desktop, -172 on the phone) and covered the header.
    // Keeping the element's top-left corner inside the visible viewport
    // (with a 48 px strip so it stays grabbable) stops that on both axes,
    // on desktop and on the phone. Viewport coords, like the drag math.
    // Without a frame viewport the box is returned as-is.
    function clampToVisibleViewport(x, y) {
      if (!frame || !frame.contentWindow) return { x, y };
      const vw = frame.contentWindow.innerWidth;
      const vh = frame.contentWindow.innerHeight;
      if (!vw || !vh || !Number.isFinite(vw) || !Number.isFinite(vh)) return { x, y };
      const M = MIN_SELECTION_PX; // at least this much of the element stays visible
      return {
        x: Math.min(Math.max(x, 0), Math.max(0, vw - M)),
        y: Math.min(Math.max(y, 0), Math.max(0, vh - M))
      };
    }

    function moveDrag(dx, dy) {
      const el = drag.el;
      if (drag.isExtra) {
        // Geometry x/y are section-relative; snapping works in viewport
        // coords, so convert the snapped edge back to section coords.
        const section = el.closest ? el.closest('section, .hero') : null;
        const sectionRect = section ? section.getBoundingClientRect() : null;
        const snapped = snapMove(drag.rect.left + dx, drag.rect.top + dy, drag.startGeom.w, drag.startGeom.h, el);
        // The box stays inside its section: a finger drag must never
        // carry the element off-screen (Ramses lost the photo at X -448).
        // The clamped box is the one that lands — the snapped box used
        // to be converted back instead, so the clamp was computed and
        // then thrown away.
        const clamped = clampBoxInSection(snapped.x, snapped.y, drag.startGeom.w, drag.startGeom.h, sectionRect);
        // Then inside the visible viewport: the section can extend above
        // it when the user has scrolled, so the section clamp alone lets
        // the element fly off the top of the screen (see
        // clampToVisibleViewport).
        const visible = clampToVisibleViewport(clamped.x, clamped.y);
        let newX = visible.x;
        let newY = visible.y;
        if (sectionRect) {
          newX = Math.round(visible.x - sectionRect.left);
          newY = Math.round(visible.y - sectionRect.top);
        }
        el.style.left = newX + 'px';
        el.style.top = newY + 'px';
        drag.live = { x: newX, y: newY };
        showGuides(snapped.guideX !== null && snapped.guideX !== undefined ? snapped.guideX : snapped.centerX,
          snapped.guideY !== null && snapped.guideY !== undefined ? snapped.guideY : snapped.centerY);
      } else {
        const entry = drag.startEntry || {};
        const startDx = entry.dx || 0;
        const startDy = entry.dy || 0;
        const naturalLeft = drag.rect.left - startDx;
        const naturalTop = drag.rect.top - startDy;
        const snapped = snapMove(naturalLeft + startDx + dx, naturalTop + startDy + dy, drag.rect.width, drag.rect.height, el);
        // The banner has no section ancestor (its mask div sits next to
        // the .hero div), so the clamp resolves its section from the
        // section root by id — without that it silently did nothing.
        const clamped = clampMoveToSection(snapped.x, snapped.y, drag.rect.width, drag.rect.height, el,
          { sectionId: drag.sectionId },
          { left: naturalLeft, top: naturalTop, width: drag.rect.width, height: drag.rect.height });
        // Then inside the visible viewport: the section rect starts at the
        // hero top, which is usually scrolled above the screen, so the
        // section clamp alone let the banner travel to Y -495 and cover
        // the header. The viewport clamp stops it at the screen edge.
        const visible = clampToVisibleViewport(clamped.x, clamped.y);
        const newDx = visible.x - naturalLeft;
        const newDy = visible.y - naturalTop;
        el.style.transform = 'translate(' + newDx + 'px, ' + newDy + 'px)';
        drag.live = { dx: newDx, dy: newDy };
        showGuides(snapped.guideX !== null && snapped.guideX !== undefined ? snapped.guideX : snapped.centerX,
          snapped.guideY !== null && snapped.guideY !== undefined ? snapped.guideY : snapped.centerY);
      }
    }

    // The photo an element shows, with its own natural shape and CSS caps
    // in px (max-width / max-height from the computed style, or Infinity).
    // Used when resizing an image: the box must follow the photo, never
    // the other way around. Returns null when the photo is not loaded yet.
    // Only pixel caps count: a percentage max-width ("100%" — the site's
    // img rule) is NOT 100 px, and parseFloat used to read it as exactly
    // that, so every resize and every "Restablecer tamaño" capped the
    // photo at 96 px wide and it collapsed to 96x88 (Ramses, 2027-01-01).
    // Computed rem values already arrive in px, so the px check keeps them.
    function photoMetrics(el) {
      if (!el) return null;
      const img = el.tagName === 'IMG' ? el : (el.querySelector ? el.querySelector('img') : null);
      if (!img || !img.naturalWidth || !img.naturalHeight) return null;
      let maxW = Infinity;
      let maxH = Infinity;
      try {
        const fwin = frame.contentWindow;
        if (fwin && typeof fwin.getComputedStyle === 'function') {
          const cs = fwin.getComputedStyle(img);
          const mw = pxValue(cs.maxWidth);
          const mh = pxValue(cs.maxHeight);
          if (mw !== null) maxW = mw;
          if (mh !== null) maxH = mh;
        }
      } catch (e) { /* computed style unavailable: caps stay infinite */ }
      return { naturalW: img.naturalWidth, naturalH: img.naturalHeight, maxW, maxH };
    }

    // A computed CSS length in px, or null when it is not a pixel value
    // ('none', 'auto', '100%', ...). Percentages are relative to the
    // container, not an absolute cap, so they must never be read as px.
    function pxValue(value) {
      const raw = String(value || '').trim();
      if (!/^-?\d+(\.\d+)?px$/.test(raw)) return null;
      const n = parseFloat(raw);
      return Number.isFinite(n) ? n : null;
    }

    // Whether the selected element is a photo that can zoom inside its
    // own frame: the banner, a hero slide, or a positioned image extra
    // (it has a frame that clips). Other built-in photos (event,
    // identity, grid) have no clipping frame, so a zoom there would
    // spill over the section — their Inspector gets no Zoom control.
    function isZoomableImage(parsed, el) {
      if (!parsed) return false;
      if (parsed.isExtra) {
        const sec = getDraftSection(parsed.sectionId);
        const ex = sec && (sec.extras || []).find(e => 'extra-' + e.id === parsed.key);
        return !!(ex && ex.type === 'image' && schema.normalizeGeometry(ex.geometry));
      }
      return parsed.key === 'banner' || /^slide-\d+$/.test(parsed.key);
    }

    // The photo's current zoom + pan (layout entry for built-ins, the
    // extra itself for extras). Defaults: the whole photo, centered.
    function zoomEntryOf(parsed) {
      if (!parsed) return { zoom: 100, panX: 0, panY: 0 };
      if (parsed.isExtra) {
        const sec = getDraftSection(parsed.sectionId);
        const ex = sec && (sec.extras || []).find(e => 'extra-' + e.id === parsed.key);
        return { zoom: (ex && ex.zoom) || 100, panX: (ex && ex.panX) || 0, panY: (ex && ex.panY) || 0 };
      }
      const entry = getEffectiveEntry(parsed.sectionId, parsed.key) || {};
      return { zoom: entry.zoom || 100, panX: entry.panX || 0, panY: entry.panY || 0 };
    }

    // Pull a stored pan back inside the range the current zoom allows
    // (see clampPan): zooming out must re-center the photo, or it would
    // sit off-center with background showing at the edge.
    function clampZoomPan(parsed, zoom) {
      const el = selectedElement();
      const entry = zoomEntryOf(parsed);
      const m = photoMetrics(el);
      const rect = el && typeof el.getBoundingClientRect === 'function' ? el.getBoundingClientRect() : null;
      if (!m || !rect || !rect.width || !rect.height) return { panX: entry.panX, panY: entry.panY };
      const max = maxPanShift(rect.width, rect.height, m.naturalW, m.naturalH, zoom);
      return clampPan(entry.panX, entry.panY, max);
    }

    // Write one zoom value (slider or −/+ button): the zoom itself,
    // then the pan re-clamped to the new zoom, then the photo repainted
    // in place (no re-render, or the slider would lose focus). The
    // caller saves (the slider's change event, the buttons).
    function setZoomValue(parsed, zoom) {
      const z = Math.min(200, Math.max(50, Math.round(Number(zoom) || 100)));
      if (parsed.isExtra) {
        const sec = getDraftSection(parsed.sectionId);
        const ex = sec && (sec.extras || []).find(e => 'extra-' + e.id === parsed.key);
        if (!ex) return;
        ex.zoom = z === 100 ? null : z;
        const clamped = clampZoomPan(parsed, z);
        ex.panX = clamped.panX || null;
        ex.panY = clamped.panY || null;
      } else {
        setLayoutField(parsed.sectionId, parsed.key, 'zoom', z === 100 ? null : z);
        const clamped = clampZoomPan(parsed, z);
        setLayoutField(parsed.sectionId, parsed.key, 'panX', clamped.panX || null);
        setLayoutField(parsed.sectionId, parsed.key, 'panY', clamped.panY || null);
      }
      applyZoomLive();
    }

    // Paint the framed part on the selected photo in place (no
    // re-render): the same transform the renderer paints on the public
    // page, so the canvas shows exactly what the site will show. When
    // the framing is back to default, the zoom transform is cleared
    // and the photo goes back to its own rendering (a slide keeps its
    // layout offset; a frame photo keeps filling its frame).
    function applyZoomLive() {
      const el = selectedElement();
      if (!el) return;
      const parsed = parseCanvasId(selectedId);
      if (!parsed || !isZoomableImage(parsed, el)) return;
      const entry = zoomEntryOf(parsed);
      const isSlide = !parsed.isExtra && /^slide-\d+$/.test(parsed.key);
      const layout = isSlide ? (getEffectiveEntry(parsed.sectionId, parsed.key) || {}) : {};
      const img = el.tagName === 'IMG' ? el : (el.querySelector ? el.querySelector('img') : null);
      if (!img || !img.style) return;
      const framed = renderer.applyImageZoom(img, entry, layout.dx, layout.dy);
      if (framed) {
        if (el.tagName !== 'IMG') el.style.overflow = 'hidden';
        return;
      }
      if (isSlide) {
        img.style.transform = (layout.dx || layout.dy)
          ? 'translate(' + (layout.dx || 0) + 'px, ' + (layout.dy || 0) + 'px)' : '';
      } else if (parsed.isExtra) {
        img.style.transform = '';
      } else {
        img.style.transform = '';
        img.style.width = '';
        img.style.objectFit = '';
        if (el.style && el.style.height) { img.style.height = '100%'; img.style.maxHeight = 'none'; }
        else { img.style.height = ''; img.style.maxHeight = ''; }
        el.style.overflow = '';
      }
    }

    // Pan the visible part inside the frame (Encuadre mode): the finger
    // delta becomes a percent of the frame — 1:1, so crossing the whole
    // frame pans the whole visible range — clamped to what the zoom
    // allows. The element itself does not move. The pan is computed
    // from the drag's START pan plus the total delta, so it never
    // accumulates across moves.
    function panDrag(dx, dy) {
      const el = drag.el;
      const parsed = parseCanvasId(drag.canvasId);
      if (!parsed || !drag.startPan) return;
      const rect = drag.rect;
      const m = photoMetrics(el);
      if (!rect || !rect.width || !rect.height || !m) return;
      const entry = zoomEntryOf(parsed);
      const max = maxPanShift(rect.width, rect.height, m.naturalW, m.naturalH, entry.zoom);
      const next = clampPan(
        drag.startPan.panX + dx / rect.width * 100,
        drag.startPan.panY + dy / rect.height * 100,
        max
      );
      drag.live = { panX: next.panX, panY: next.panY };
      if (parsed.isExtra) {
        const sec = getDraftSection(parsed.sectionId);
        const ex = sec && (sec.extras || []).find(e => 'extra-' + e.id === parsed.key);
        if (!ex) return;
        ex.panX = next.panX || null;
        ex.panY = next.panY || null;
      } else {
        setLayoutField(parsed.sectionId, parsed.key, 'panX', next.panX || null);
        setLayoutField(parsed.sectionId, parsed.key, 'panY', next.panY || null);
      }
      applyZoomLive();
    }
    // How this element resizes in the Lienzo. Text boxes resize by width
    // only: the text reflows inside the box and the height follows it, so
    // a narrower box never clips its text. Images resize by width only
    // too, keeping their shape (the height follows the width). Anything
    // else resizes freely in both directions, as before.
    function elementResizeKind(parsed, el) {
      if (!parsed) return 'other';
      if (parsed.isExtra) {
        const sec = getDraftSection(parsed.sectionId);
        const ex = sec && (sec.extras || []).find(e => 'extra-' + e.id === parsed.key);
        if (ex && ex.type === 'image') return 'image';
        if (ex && (ex.type === 'text' || ex.type === 'button')) return 'text';
        return 'other';
      }
      if (parsed.key === 'image' || parsed.key === 'banner') return 'image';
      if (parsed.key === 'title' || /^line-\d+$/.test(parsed.key) || parsed.key === 'subtitle' ||
        parsed.key === 'text' || parsed.key === 'lead' || parsed.key === 'closing' ||
        parsed.key === 'link' || /^button-/.test(parsed.key) ||
        /^column-\d+-(heading|text)$/.test(parsed.key) ||
        /^item-\d+-(title|subtitle)$/.test(parsed.key) || /^step-\d+$/.test(parsed.key) ||
        parsed.key === 'cta' || parsed.key === 'email' || parsed.key === 'emailLink' ||
        parsed.key === 'phone' || parsed.key === 'business' ||
        parsed.key === 'prev' || parsed.key === 'next') return 'text';
      if (el && el.tagName === 'IMG') return 'image';
      return 'other';
    }

    function resizeDrag(dx, dy) {
      const el = drag.el;
      const handle = drag.handle || 'se';
      const kind = drag.kind || 'other';
      const startW = drag.isExtra
        ? drag.startGeom.w
        : (drag.startEntry && drag.startEntry.w) || drag.rect.width;
      const startH = drag.isExtra
        ? drag.startGeom.h
        : (drag.startEntry && drag.startEntry.h) || drag.rect.height;
      let newW = startW + (handle.indexOf('e') >= 0 ? dx : handle.indexOf('w') >= 0 ? -dx : 0);
      newW = Math.max(24, Math.round(newW / 8) * 8);
      let newH;
      // Edge handles (top/bottom/left/right) stretch ONE dimension, like
      // PowerPoint; corner handles scale the whole box. Which one a drag
      // is comes from the handle name alone.
      const verticalOnly = handle === 'n' || handle === 's';
      if (kind === 'text') {
        if (verticalOnly) {
          // Top/bottom edge: the text box grows taller (its height is a
          // floor — the text still reflows and the box grows with it).
          // The width is untouched, so no width override is written.
          newH = Math.max(24, Math.round((startH + (handle === 's' ? dy : -dy)) / 8) * 8);
          el.style.height = newH + 'px';
          drag.live = drag.isExtra ? { w: startW, h: newH } : { h: newH };
        } else {
          // Width only; the height follows the reflowed text. The live box
          // grows as the text wraps, and the committed height is a floor
          // (extras) or nothing at all (built-ins, so it stays automatic).
          el.style.width = newW + 'px';
          el.style.height = '';
          if (drag.isExtra) {
            const measured = (typeof el.scrollHeight === 'number' && el.scrollHeight > 0) ? el.scrollHeight : startH;
            newH = Math.max(24, Math.round(measured / 8) * 8);
            drag.live = { w: newW, h: newH };
          } else {
            drag.live = { w: newW, h: null };
          }
        }
      } else if (kind === 'image') {
        if (verticalOnly) {
          // Top/bottom edge: the frame gets taller or shorter, the width
          // stays — the photo re-crops inside it (cover), it never
          // stretches. The box ratio changes on purpose: this is the
          // PowerPoint edge handle, not a proportional resize. No width
          // override is written for built-ins (the photo stays full
          // width); extras always carry their geometry.
          newH = Math.max(24, Math.round((startH + (handle === 's' ? dy : -dy)) / 8) * 8);
          newW = startW;
          drag.live = drag.isExtra ? { w: newW, h: newH } : { w: undefined, h: newH };
        } else if (handle === 'e' || handle === 'w') {
          // Left/right edge: the width changes, the height stays — the
          // photo re-crops inside the frame (cover), it never stretches
          // and the box ratio changes on purpose. This is the
          // PowerPoint edge handle: it changes the shape horizontally,
          // unlike a corner drag, which scales the whole box. The width
          // still never grows past the section (same cap as corners).
          const secRect = sectionRectFor(el, { sectionId: drag.sectionId });
          if (secRect && Number.isFinite(secRect.width) && secRect.width > 0) {
            newW = Math.min(newW, Math.floor(secRect.width / 8) * 8);
          }
          newH = startH;
          drag.live = { w: newW, h: newH };
        } else {
          // Corners only: ONE scale factor from the box itself
          // (newW / startW) — the height follows the width by the box's
          // own ratio, to the nearest pixel. The old code derived the
          // height from the photo's natural ratio and snapped it to the
          // 8 px grid, so a diagonal drag applied nearly equal pixel
          // deltas to both sides and the ratio drifted with the drag
          // angle (phone: 358x342 -> 336x320, 1.050 vs 1.047; 272x264,
          // 1.030). The width stays on the grid (it is the driver's
          // aligned value); the height is exact, so the ratio survives
          // the drag.
          // A photo resized in the canvas never grows wider than its
          // section: the banner's max-width is 100% (no absolute cap),
          // so without this a long drag could push it past the section
          // edge.
          const secRect = sectionRectFor(el, { sectionId: drag.sectionId });
          if (secRect && Number.isFinite(secRect.width) && secRect.width > 0) {
            newW = Math.min(newW, Math.floor(secRect.width / 8) * 8);
          }
          newH = startW > 0
            ? Math.max(24, Math.round(startH * newW / startW))
            : Math.max(24, Math.round(startH / 8) * 8);
          drag.live = { w: newW, h: newH };
        }
        el.style.width = newW + 'px';
        el.style.height = newH + 'px';
        // The photo must fill its frame while it is being resized: the
        // <img> keeps its 34rem cap, so without this it sticks out of
        // a shorter frame for the whole drag. The renderer pins the
        // same rule once the size is committed (see renderHeroSection).
        const inner = el.querySelector ? el.querySelector('img') : null;
        if (inner && inner.style) { inner.style.height = '100%'; inner.style.maxHeight = 'none'; }
      } else {
        newH = startH + (handle.indexOf('s') >= 0 ? dy : handle.indexOf('n') >= 0 ? -dy : 0);
        newH = Math.max(24, Math.round(newH / 8) * 8);
        el.style.width = newW + 'px';
        el.style.height = newH + 'px';
        drag.live = { w: newW, h: newH };
      }
      if (drag.isExtra) {
        const g = drag.startGeom;
        let newX = g.x;
        let newY = g.y;
        if (handle.indexOf('w') >= 0) newX = Math.round((g.x + dx) / 8) * 8;
        if (handle.indexOf('n') >= 0) newY = Math.round((g.y + dy) / 8) * 8;
        el.style.left = newX + 'px';
        el.style.top = newY + 'px';
        drag.live.x = newX;
        drag.live.y = newY;
      } else {
        const entry = drag.startEntry || {};
        let newDx = entry.dx || 0;
        let newDy = entry.dy || 0;
        if (handle.indexOf('w') >= 0) newDx = Math.round(((entry.dx || 0) + dx) / 8) * 8;
        if (handle.indexOf('n') >= 0) newDy = Math.round(((entry.dy || 0) + dy) / 8) * 8;
        el.style.transform = 'translate(' + newDx + 'px, ' + newDy + 'px)';
        drag.live.dx = newDx;
        drag.live.dy = newDy;
      }
    }

    function commitLive(d) {
      ensureDraft();
      if (d.isExtra) {
        const sec = getDraftSection(d.sectionId);
        if (!sec) return;
        const ex = (sec.extras || []).find(e => 'extra-' + e.id === d.key);
        if (!ex) return;
        ex.geometry = ex.geometry || {};
        if (d.live.x !== undefined) ex.geometry.x = d.live.x;
        if (d.live.y !== undefined) ex.geometry.y = d.live.y;
        if (d.live.w !== undefined) ex.geometry.w = d.live.w;
        // A null height means "no height" (text/image resize clears it);
        // geometry always carries a height, so a null here is skipped and
        // the previous height stays instead of becoming the 64px default.
        if (d.live.h !== undefined && d.live.h !== null) ex.geometry.h = d.live.h;
        // A pan drag (Encuadre) writes the visible part, not the box.
        if (d.live.panX !== undefined) ex.panX = d.live.panX || null;
        if (d.live.panY !== undefined) ex.panY = d.live.panY || null;
        ex.geometry = schema.normalizeGeometry(ex.geometry) || { x: 40, y: 40, w: 280, h: 64, z: 0 };
      } else {
        if (d.live.dx !== undefined) setLayoutField(d.sectionId, d.key, 'dx', d.live.dx);
        if (d.live.dy !== undefined) setLayoutField(d.sectionId, d.key, 'dy', d.live.dy);
        if (d.live.w !== undefined) setLayoutField(d.sectionId, d.key, 'w', d.live.w);
        if (d.live.h !== undefined) setLayoutField(d.sectionId, d.key, 'h', d.live.h);
        if (d.live.panX !== undefined) setLayoutField(d.sectionId, d.key, 'panX', d.live.panX || null);
        if (d.live.panY !== undefined) setLayoutField(d.sectionId, d.key, 'panY', d.live.panY || null);
      }
      saveSoon();
    }

    function select(canvasId) {
      // "Encuadre" is a mode for one photo: picking another element (or
      // nothing) turns it off, so a later drag moves the new element
      // instead of panning the old photo's framing.
      if (canvasId !== selectedId) framingId = null;
      selectedId = canvasId || null;
      if (canvasId) {
        const parsed = parseCanvasId(canvasId);
        if (parsed) activeSectionId = parsed.sectionId;
      }
      positionOverlay();
      refreshLayers();
      refreshInspector();
    }

    // --- Tab UI: toolbar, layers, inspector ----------------------------------

    function cel(tag, className, text) {
      const node = doc.createElement(tag);
      if (className) node.className = className;
      if (typeof text === 'string' && text.length) node.textContent = text;
      return node;
    }

    function cbtn(label, className, onClick) {
      const b = cel('button', className || 'btn small', label);
      b.type = 'button';
      b.addEventListener('click', onClick);
      return b;
    }

    function refreshStatus() {
      if (!statusNote) return;
      statusNote.textContent = '';
      if (draftStatus === 'corrupt' || draftStatus === 'stale') {
        statusNote.hidden = false;
        statusNote.className = 'status-note warn';
        statusNote.appendChild(doc.createTextNode(draftMessage));
        if (draftStatus === 'stale' && draft && draft.baseContent) {
          statusNote.appendChild(doc.createTextNode(' '));
          statusNote.appendChild(cbtn('Conservar lo que no choca', 'btn small', () => rebaseKeepingNonConflicting()));
        }
      } else {
        statusNote.hidden = true;
      }
    }

    function refreshToolbar() {
      if (!toolbarCount) return;
      const n = draft ? getPendingChanges(baseContent(), draft.content).length : 0;
      toolbarCount.textContent = n ? 'Revisar cambios (' + n + ')' : 'Revisar cambios';
    }

    function refreshLayers() {
      if (!layersCard) return;
      ensureDraft();
      layersCard.textContent = '';
      const head = cel('div', 'card-head');
      head.appendChild(cel('h2', '', 'Capas'));
      layersCard.appendChild(head);
      const list = cel('div', 'canvas-layers');
      draft.content.sections.forEach(sec => {
        const secBox = cel('div', 'canvas-layer-section');
        const secHead = cel('button', 'canvas-layer-section-head' + (sec.id === activeSectionId ? ' active' : ''));
        secHead.type = 'button';
        secHead.appendChild(cel('strong', '', sectionLabel(sec)));
        secHead.appendChild(cel('small', '', listCanvasElements(sec).length + ' elementos'));
        secHead.addEventListener('click', () => {
          activeSectionId = sec.id;
          refreshLayers();
        });
        secBox.appendChild(secHead);
        if (sec.id === activeSectionId) {
          const items = cel('div', 'canvas-layer-items');
          listCanvasElements(sec).forEach(item => {
            const row = cel('div', 'canvas-layer-item' + (item.canvasId === selectedId ? ' selected' : ''));
            const pick = cel('button', 'canvas-layer-item-btn', item.label);
            pick.type = 'button';
            pick.addEventListener('click', () => tapSelect(item.canvasId));
            row.appendChild(pick);
            const acts = cel('div', 'canvas-layer-actions');
            const up = cbtn('↑', 'btn small', () => bumpZ(item, 1));
            up.title = 'Subir una capa';
            const down = cbtn('↓', 'btn small', () => bumpZ(item, -1));
            down.title = 'Bajar una capa';
            acts.appendChild(up);
            acts.appendChild(down);
            if (item.kind === 'extra') {
              const rm = cbtn('×', 'btn small danger', () => deleteExtra(item));
              rm.title = 'Eliminar del lienzo';
              acts.appendChild(rm);
            }
            row.appendChild(acts);
            items.appendChild(row);
          });
          secBox.appendChild(items);
        }
        list.appendChild(secBox);
      });
      layersCard.appendChild(list);
    }

    function bumpZ(item, delta) {
      ensureDraft();
      if (item.kind === 'extra') {
        const parsed = parseCanvasId(item.canvasId);
        const sec = getDraftSection(parsed.sectionId);
        const ex = sec && (sec.extras || []).find(e => 'extra-' + e.id === item.key);
        if (!ex) return;
        if (!ex.geometry) {
          opts.showToast('Ese elemento está en el flujo del texto: muévelo primero en el lienzo para fijar su posición.', false);
          return;
        }
        const g = schema.normalizeGeometry(ex.geometry) || { x: 40, y: 40, w: 280, h: 64, z: 0 };
        ex.geometry = g;
        ex.geometry.z = Math.max(0, Math.min(100, (g.z || 0) + delta));
      } else {
        const parsed = parseCanvasId(item.canvasId);
        const entry = getEffectiveEntry(parsed.sectionId, parsed.key) || {};
        // The layer order is shared: write z to the base entry, never to a
        // mobile override, or reordering on mobile would invent one.
        setLayoutField(parsed.sectionId, parsed.key, 'zIndex', Math.max(0, Math.min(100, (entry.zIndex || 0) + delta)), 'desktop');
      }
      saveSoon();
      renderCanvas();
      refreshToolbar();
    }

    function deleteExtra(item) {
      ensureDraft();
      const parsed = parseCanvasId(item.canvasId);
      const sec = getDraftSection(parsed.sectionId);
      if (!sec) return;
      sec.extras = (sec.extras || []).filter(e => e.id !== parsed.extraId);
      if (selectedId === item.canvasId) selectedId = null;
      saveSoon();
      renderCanvas();
      refreshLayers();
      refreshToolbar();
      refreshInspector();
    }

    // Align the selected element inside its section (Paso 8).
    // h: 'left' | 'center' | 'right'; v: 'top' | 'middle' | 'bottom'.
    // The size the site was published with, for one element (the draft
    // may have moved/resized it since). Used by "Restablecer tamaño".
    function getBaseEntry(sectionId, key) {
      const base = baseContent();
      if (!base || !base.sections) return null;
      const sec = base.sections.find(s => s.id === sectionId);
      if (!sec || !sec.data || !sec.data.layout) return null;
      const entry = schema.normalizeLayoutEntry(sec.data.layout[key]);
      return entry || null;
    }

    // "Restablecer tamaño": one tap puts the selected element back to
    // the size the site was published with — a photo with no published
    // size goes back to automatic (full section width), not to a size
    // computed from the live canvas (see naturalSizeBox: on a very wide
    // canvas that "restored" the size the photo already had). The zoom
    // goes back with it: 100% and centered, so one tap puts the photo
    // fully back as published (recoverable with Deshacer). Position
    // (dx/dy for built-ins, x/y for extras) is untouched.
    function resetSizeSelected() {
      if (!selectedId) return;
      const parsed = parseCanvasId(selectedId);
      if (!parsed) return;
      const el = selectedElement();
      if (!el) return;
      const kind = elementResizeKind(parsed, el);
      if (parsed.isExtra) {
        const sec = getDraftSection(parsed.sectionId);
        const ex = sec && (sec.extras || []).find(e => 'extra-' + e.id === parsed.key);
        if (!ex) return;
        // An extra the site published goes back to its published size;
        // one added in the draft (never published) goes back to the
        // photo's natural size at the section width, or to the size it
        // is created with when it is not a photo.
        const baseEx = getBaseExtra(parsed.sectionId, parsed.extraId);
        const baseGeom = baseEx ? schema.normalizeGeometry(baseEx.geometry) : null;
        let box = { w: 280, h: 64 };
        if (baseGeom && (baseGeom.w || baseGeom.h)) {
          box = { w: baseGeom.w, h: baseGeom.h };
        } else if (kind === 'image') {
          const m = photoMetrics(el);
          // A section width of 0 (the frame mid-switch, not laid out)
          // would shrink the photo to its minimum: fall back to the
          // frame width, and to the photo's own width after that.
          const sectionRect = sectionRectFor(el, parsed);
          const fwin = frame.contentWindow;
          let sectionW = sectionRect ? sectionRect.width
            : (fwin && Number.isFinite(fwin.innerWidth) ? fwin.innerWidth : 0);
          if (!Number.isFinite(sectionW) || sectionW < 24) {
            sectionW = (fwin && Number.isFinite(fwin.innerWidth) && fwin.innerWidth >= 24)
              ? fwin.innerWidth : (m ? m.naturalW : 280);
          }
          if (m) box = imageResizeBox(sectionW, m.naturalW, m.naturalH, m.maxW, m.maxH, true);
        }
        ex.geometry = ex.geometry || {};
        ex.geometry.w = box.w;
        ex.geometry.h = box.h;
        ex.geometry = schema.normalizeGeometry(ex.geometry) || { x: 40, y: 40, w: 280, h: 64, z: 0 };
        // The zoom goes back with the box (see below).
        if (kind === 'image') { ex.zoom = null; ex.panX = null; ex.panY = null; }
      } else {
        const base = getBaseEntry(parsed.sectionId, parsed.key);
        const box = naturalSizeBox(kind, base);
        // A null size clears the override (the element goes back to
        // automatic); dx/dy are never written here.
        setLayoutField(parsed.sectionId, parsed.key, 'w', box.w);
        setLayoutField(parsed.sectionId, parsed.key, 'h', box.h);
        // The zoom goes back with the box: 100% and centered, so one
        // tap puts the photo fully back as the site published it.
        if (kind === 'image') {
          setLayoutField(parsed.sectionId, parsed.key, 'zoom', null);
          setLayoutField(parsed.sectionId, parsed.key, 'panX', null);
          setLayoutField(parsed.sectionId, parsed.key, 'panY', null);
        }
      }
      saveSoon();
      renderCanvas();
      refreshInspector();
      refreshToolbar();
    }

    // The extra as the site published it (the draft may have
    // moved/resized it since). Used by "Restablecer tamaño".
    function getBaseExtra(sectionId, extraId) {
      const base = baseContent();
      if (!base || !base.sections) return null;
      const sec = base.sections.find(s => s.id === sectionId);
      if (!sec || !Array.isArray(sec.extras)) return null;
      return sec.extras.find(e => e.id === extraId) || null;
    }

    function alignSelected(h, v) {
      if (!selectedId) return;
      const el = selectedElement();
      if (!el || !frame.contentDocument) return;
      const parsed = parseCanvasId(selectedId);
      if (!parsed) return;
      // The banner has no section ancestor (see sectionRectFor): resolve
      // its section from the section root by id, or aligning does nothing.
      const eRect0 = el.getBoundingClientRect();
      const entry0 = getEffectiveEntry(parsed.sectionId, parsed.key) || {};
      const sRect = sectionRectFor(el, parsed,
        { left: eRect0.left - (entry0.dx || 0), top: eRect0.top - (entry0.dy || 0), width: eRect0.width, height: eRect0.height });
      if (!sRect) return;
      const eRect = el.getBoundingClientRect();
      const target = alignRect(
        { left: eRect.left, top: eRect.top, width: eRect.width, height: eRect.height },
        { left: sRect.left, top: sRect.top, width: sRect.width, height: sRect.height },
        h, v
      );
      if (parsed.isExtra) {
        const sec = getDraftSection(parsed.sectionId);
        const ex = sec && (sec.extras || []).find(e => 'extra-' + e.id === parsed.key);
        if (!ex) return;
        ex.geometry = schema.normalizeGeometry(ex.geometry) || { x: 40, y: 40, w: 280, h: 64, z: 0 };
        ex.geometry.x = Math.round(target.left - sRect.left);
        ex.geometry.y = Math.round(target.top - sRect.top);
        ex.geometry = schema.normalizeGeometry(ex.geometry) || { x: 40, y: 40, w: 280, h: 64, z: 0 };
      } else {
        const entry = getEffectiveEntry(parsed.sectionId, parsed.key) || {};
        const naturalLeft = eRect.left - (entry.dx || 0);
        const naturalTop = eRect.top - (entry.dy || 0);
        if (h) setLayoutField(parsed.sectionId, parsed.key, 'dx', Math.round(target.left - naturalLeft));
        if (v) setLayoutField(parsed.sectionId, parsed.key, 'dy', Math.round(target.top - naturalTop));
      }
      saveSoon();
      renderCanvas();
      refreshInspector();
      refreshToolbar();
    }

    function numField(labelText, value, onInput, onCommit) {
      const label = cel('label', 'field', labelText);
      const input = doc.createElement('input');
      input.type = 'number';
      input.value = value === null || value === undefined || value === '' ? '' : String(value);
      input.addEventListener('input', () => {
        const n = input.value === '' ? null : Number(input.value);
        onInput(Number.isFinite(n) ? n : null);
      });
      if (typeof onCommit === 'function') {
        input.addEventListener('change', () => onCommit());
      }
      label.appendChild(input);
      return label;
    }

    function selectField(labelText, options, value, onChange) {
      const label = cel('label', 'field', labelText);
      const sel = doc.createElement('select');
      options.forEach(opt => {
        const o = doc.createElement('option');
        o.value = opt.value;
        o.textContent = opt.label;
        if (opt.value === value) o.selected = true;
        sel.appendChild(o);
      });
      sel.addEventListener('change', () => onChange(sel.value));
      label.appendChild(sel);
      return label;
    }

    // Native color-scale picker. onInput fires while picking (no
    // re-render, or the native picker would close); onCommit fires when
    // the picker closes. The "Quitar" button clears the custom color so
    // the button falls back to its style (gold/dark…).
    function colorField(labelText, value, fallback, onInput, onCommit) {
      const label = cel('label', 'field', labelText);
      const wrap = cel('div', 'topbar-actions');
      const input = doc.createElement('input');
      input.type = 'color';
      input.value = value || fallback || '#d4a82a';
      input.addEventListener('input', () => onInput(input.value));
      if (typeof onCommit === 'function') input.addEventListener('change', () => onCommit());
      wrap.appendChild(input);
      const clearBtn = cbtn(value ? 'Quitar color' : 'Sin color propio', 'btn small', () => {
        onInput('');
        if (typeof onCommit === 'function') onCommit();
      });
      wrap.appendChild(clearBtn);
      label.appendChild(wrap);
      return label;
    }

    // Opacity slider (0-100%). Same split as colorField: live on input,
    // re-render only on change so the drag is not interrupted.
    function rangeField(labelText, value, onInput, onCommit) {
      const label = cel('label', 'field', labelText);
      const wrap = cel('div', 'topbar-actions');
      const input = doc.createElement('input');
      input.type = 'range';
      input.min = '0';
      input.max = '100';
      input.step = '1';
      const start = value === undefined || value === null || value === '' ? 100 : value;
      input.value = String(start);
      const out = cel('span', '', input.value + '%');
      input.addEventListener('input', () => {
        out.textContent = input.value + '%';
        onInput(Number(input.value));
      });
      if (typeof onCommit === 'function') input.addEventListener('change', () => onCommit());
      wrap.appendChild(input);
      wrap.appendChild(out);
      label.appendChild(wrap);
      return label;
    }

    function textField(labelText, value, onCommit) {
      const label = cel('label', 'field', labelText);
      const input = doc.createElement('input');
      input.type = 'text';
      input.value = value == null ? '' : String(value);
      input.addEventListener('change', () => onCommit(input.value));
      label.appendChild(input);
      return label;
    }

    function liveApply(mutator) {
      const el = selectedElement();
      if (el) mutator(el);
      positionOverlay();
    }

    // Position and size as plain text, never as boxes: Ramses never types
    // these numbers — they fill themselves in when he drags or resizes.
    // The readout refreshes whenever the Inspector does (select, end of
    // a drag/resize, commit), so it always shows the live box.
    function positionReadout(parsed) {
      const note = cel('div', 'status-note');
      const el = selectedElement();
      const rect = el && typeof el.getBoundingClientRect === 'function' ? el.getBoundingClientRect() : null;
      let pos = '';
      let size = '';
      if (parsed.isExtra) {
        const g = getExtraGeometry(parsed.sectionId, parsed.key) || { x: 40, y: 40, w: 280, h: 64 };
        pos = 'Posición: X ' + g.x + ' · Y ' + g.y;
        // A 0x0 rect means the element is not laid out right now (the
        // frame hidden or reloading after a device switch) — it is not
        // a size, so the stored geometry is shown instead.
        size = (rect && rect.width > 0 && rect.height > 0)
          ? ('Tamaño: ' + Math.round(rect.width) + ' × ' + Math.round(rect.height) + ' px')
          : ('Tamaño: ' + g.w + ' × ' + g.h + ' px');
      } else {
        const entry = getEffectiveEntry(parsed.sectionId, parsed.key) || {};
        pos = 'Desplazamiento: X ' + (entry.dx || 0) + ' · Y ' + (entry.dy || 0);
        const measured = rect && rect.width > 0 && rect.height > 0;
        if (measured && (entry.w || entry.h || elementResizeKind(parsed, el) !== 'image')) {
          size = 'Tamaño: ' + Math.round(rect.width) + ' × ' + Math.round(rect.height) + ' px';
        } else if (entry.w || entry.h) {
          size = 'Tamaño: ' + (entry.w || 'auto') + ' × ' + (entry.h || 'auto') + ' px';
        } else {
          // An image with no stored size fills its section: the live
          // rect is the container's width, not the photo's size (3351
          // on the wide desktop canvas), so showing it as "the size"
          // misleads. Text keeps its live size: the text defines its
          // own box, so the rect is the text's size.
          size = 'Tamaño: automático';
        }
      }
      note.textContent = pos + ' — ' + size;
      return note;
    }

    function refreshInspector() {
      if (!inspectorCard) return;
      inspectorCard.textContent = '';
      const head = cel('div', 'card-head');
      head.appendChild(cel('h2', '', 'Inspector'));
      inspectorCard.appendChild(head);
      if (!selectedId) {
        inspectorCard.appendChild(cel('div', 'status-note', 'Toca un elemento en el lienzo o en la lista de capas para ver sus medidas.'));
        const sec = activeSectionId ? getDraftSection(activeSectionId) : null;
        if (sec) buildSectionSettings(inspectorCard, sec);
        return;
      }
      const parsed = parseCanvasId(selectedId);
      if (!parsed) {
        inspectorCard.appendChild(cel('div', 'status-note', 'Elemento no reconocido.'));
        return;
      }
      const sec = getDraftSection(parsed.sectionId);
      if (!sec) {
        inspectorCard.appendChild(cel('div', 'status-note', 'La sección ya no existe en el borrador.'));
        return;
      }
      const item = listCanvasElements(sec).find(i => i.canvasId === selectedId);
      inspectorCard.appendChild(cel('strong', '', sectionLabel(sec) + ' · ' + (item ? item.label : selectedId)));
      inspectorCard.appendChild(cel('div', 'status-note',
        'Editando: ' + (device === 'mobile' ? 'Móvil (390px)' : 'Escritorio') +
        '. Los cambios se guardan solo en el borrador del lienzo.'));
      const grid = cel('div', 'field-grid');
      if (parsed.isExtra) buildExtraInspector(grid, sec, parsed);
      else buildLayoutInspector(grid, sec, parsed);
      inspectorCard.appendChild(grid);
      const alignRow = cel('div', 'canvas-align-row');
      alignRow.appendChild(cel('strong', '', 'Alinear:'));
      [['left', 'Izquierda'], ['center', 'Centro'], ['right', 'Derecha']].forEach(pair => {
        alignRow.appendChild(cbtn(pair[1], 'btn small', () => alignSelected(pair[0], null)));
      });
      [['top', 'Arriba'], ['middle', 'Medio'], ['bottom', 'Abajo']].forEach(pair => {
        alignRow.appendChild(cbtn(pair[1], 'btn small', () => alignSelected(null, pair[0])));
      });
      inspectorCard.appendChild(alignRow);
    }

    // The element's current text color as a hex value, for the color
    // picker fallback: the picker must open on the color the text
    // actually has, not on a guess.
    function textColorOf(node) {
      try {
        const fwin = frame.contentWindow;
        if (node && fwin && typeof fwin.getComputedStyle === 'function') {
          const cs = fwin.getComputedStyle(node);
          const m = /^rgb\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*\)$/.exec(String(cs.color || ''));
          if (m) {
            const hex = [1, 2, 3].map(i => ('0' + Math.min(255, parseInt(m[i], 10)).toString(16)).slice(-2)).join('');
            return '#' + hex;
          }
        }
      } catch (e) { /* fall through to the default */ }
      return '#1a1206';
    }

    // Zoom + framing for one photo, in the Inspector: a slider (50–200%)
    // with big −/+ buttons, and the "Encuadre" switch that makes dragging
    // pan the visible part inside the frame instead of moving the element.
    // The box never changes size when zooming — only what the frame shows.
    // Live updates repaint the photo in place (no re-render, or the slider
    // would lose focus); the draft is saved when the slider is released
    // or a button is tapped.
    function zoomControl(parsed) {
      const wrap = cel('div', 'field-grid');
      const current = zoomEntryOf(parsed);
      const label = cel('label', 'field', 'Zoom de la foto');
      const row = cel('div', 'topbar-actions');
      const input = doc.createElement('input');
      input.type = 'range';
      input.min = '50';
      input.max = '200';
      input.step = '5';
      input.setAttribute('aria-label', 'Zoom de la foto');
      input.value = String(current.zoom);
      const out = cel('span', '', current.zoom + '%');
      const syncSlider = () => {
        const now = zoomEntryOf(parsed);
        input.value = String(now.zoom);
        out.textContent = now.zoom + '%';
      };
      const minus = cbtn('−', 'btn', () => {
        setZoomValue(parsed, zoomEntryOf(parsed).zoom - 10);
        syncSlider();
        saveSoon();
        refreshToolbar();
      });
      const plus = cbtn('+', 'btn', () => {
        setZoomValue(parsed, zoomEntryOf(parsed).zoom + 10);
        syncSlider();
        saveSoon();
        refreshToolbar();
      });
      input.addEventListener('input', () => {
        out.textContent = input.value + '%';
        setZoomValue(parsed, Number(input.value));
      });
      input.addEventListener('change', () => {
        saveSoon();
        renderCanvas();
        select(selectedId);
      });
      row.appendChild(minus);
      row.appendChild(input);
      row.appendChild(plus);
      row.appendChild(out);
      label.appendChild(row);
      wrap.appendChild(label);
      // "Encuadre": dragging pans the visible part inside the frame.
      const frameLabel = cel('label', 'field inline');
      const frameCb = doc.createElement('input');
      frameCb.type = 'checkbox';
      frameCb.checked = framingId === selectedId;
      frameCb.addEventListener('change', () => {
        framingId = frameCb.checked ? selectedId : null;
        refreshInspector();
      });
      frameLabel.appendChild(frameCb);
      frameLabel.appendChild(doc.createTextNode('Encuadre: arrastrar mueve lo que se ve, no la foto'));
      wrap.appendChild(frameLabel);
      if (framingId === selectedId) {
        wrap.appendChild(cel('div', 'status-note',
          'Encuadre activado: arrastra la foto y se mueve la parte visible dentro de su marco; la foto no se mueve de su lugar. Pan: X ' + current.panX + '% · Y ' + current.panY + '%.'));
      }
      return wrap;
    }

    function buildLayoutInspector(grid, sec, parsed) {
      const entry = getEffectiveEntry(parsed.sectionId, parsed.key) || {};
      const commit = () => {
        saveSoon();
        refreshToolbar();
      };
      // Apply one settings change, repaint the canvas and keep the element
      // selected, so the Inspector stays on what was just touched.
      const applySettings = () => {
        commit();
        renderCanvas();
        select(selectedId);
      };
      // Full settings of the touched element (audit A1–A5): the same fields
      // the section form offers for it, so touching the text, the photo or
      // the button opens ITS configuration — not just position and font.
      const settings = elementSettings(sec, parsed.key);
      if (settings.text) {
        grid.appendChild(textField('Texto', settings.text.value, val => {
          settings.text.set(val);
          applySettings();
        }));
      }
      if (settings.href) {
        grid.appendChild(textField('Enlace (ancla o URL)', settings.href.value, val => {
          settings.href.set(val);
          applySettings();
        }));
      }
      if (settings.image) {
        const srcRow = cel('div', 'field-grid');
        srcRow.appendChild(textField('Ruta / URL de imagen', settings.image.src, val => {
          settings.image.setSrc(val);
          applySettings();
        }));
        const pickBtn = cbtn('Elegir de biblioteca', 'btn small', () => {
          if (typeof opts.openMediaPicker === 'function') {
            opts.openMediaPicker(src => {
              settings.image.setSrc(src);
              applySettings();
            });
          }
        });
        srcRow.appendChild(pickBtn);
        grid.appendChild(srcRow);
        grid.appendChild(textField('Texto alternativo (alt)', settings.image.alt, val => {
          settings.image.setAlt(val);
          applySettings();
        }));
      }
      if (settings.buttonStyle) {
        const bs = settings.buttonStyle;
        const setButtonStyle = (field, val) => {
          bs.set(field, val);
          applySettings();
        };
        const rowB1 = cel('div', 'field-row-2');
        rowB1.appendChild(selectField('Estilo del botón', labeledOptions(schema.BUTTON_STYLES, BUTTON_STYLE_LABELS), bs.style, val => setButtonStyle('style', val)));
        rowB1.appendChild(selectField('Tamaño del botón', labeledOptions(schema.BUTTON_SIZES, BUTTON_SIZE_LABELS), bs.size, val => setButtonStyle('size', val)));
        grid.appendChild(rowB1);
        const rowB2 = cel('div', 'field-row-2');
        rowB2.appendChild(selectField('Forma del botón', labeledOptions(schema.BUTTON_SHAPES, BUTTON_SHAPE_LABELS), bs.shape, val => setButtonStyle('shape', val)));
        rowB2.appendChild(selectField('Sombra del botón', labeledOptions(schema.BUTTON_SHADOWS, BUTTON_SHADOW_LABELS), bs.shadow, val => setButtonStyle('shadow', val)));
        grid.appendChild(rowB2);
      }
      if (settings.textStyle) {
        const ts = settings.textStyle;
        const rowT = cel('div', 'field-row-2');
        rowT.appendChild(selectField('Alineación del texto', [
          { value: 'left', label: 'Izquierda' }, { value: 'center', label: 'Centro' }, { value: 'right', label: 'Derecha' }
        ], ts.align, val => { ts.setAlign(val); applySettings(); }));
        rowT.appendChild(numField('Tamaño texto (px)', ts.fontSize, val => { ts.setFontSize(val); }, applySettings));
        grid.appendChild(rowT);
      }
      // Color and size of the text itself (the audit found the title
      // Inspector had neither): they write layout color/fontSize, so the
      // renderer applies them and the review diff sees them. Custom
      // sections already have their own size control (textStyle above),
      // so only the color is added there — never two size boxes.
      if (elementResizeKind(parsed, selectedElement()) === 'text') {
        const commitText = () => { commit(); renderCanvas(); refreshInspector(); };
        const rowT2 = cel('div', 'field-row-2');
        rowT2.appendChild(colorField('Color del texto', entry.color || '', textColorOf(selectedElement()), val => {
          setLayoutField(parsed.sectionId, parsed.key, 'color', val || null);
          liveApply(node => { node.style.color = val || ''; });
        }, commitText));
        if (!settings.textStyle) {
          rowT2.appendChild(numField('Tamaño texto (px)', entry.fontSize || '', val => {
            setLayoutField(parsed.sectionId, parsed.key, 'fontSize', val || null);
            liveApply(node => { node.style.fontSize = val ? val + 'px' : ''; });
          }, commitText));
        }
        grid.appendChild(rowT2);
      }
      if (settings.video) {
        grid.appendChild(textField('Enlace de video (YouTube o Vimeo)', settings.video.url, val => {
          if (!settings.video.set(val)) {
            opts.showToast('Solo se permiten enlaces válidos de YouTube o Vimeo.', true);
          }
          applySettings();
        }));
      }
      if (settings.tall) {
        const tallLabel = cel('label', 'field inline');
        const tallCb = doc.createElement('input');
        tallCb.type = 'checkbox';
        tallCb.checked = settings.tall.value;
        tallCb.addEventListener('change', () => {
          settings.tall.set(tallCb.checked);
          applySettings();
        });
        tallLabel.appendChild(tallCb);
        tallLabel.appendChild(doc.createTextNode('Formato vertical (.tall)'));
        grid.appendChild(tallLabel);
      }
      if (settings.hours) {
        grid.appendChild(textField('Día', settings.hours.day, val => {
          settings.hours.setDay(val);
          applySettings();
        }));
        grid.appendChild(textField('Horario', settings.hours.value, val => {
          settings.hours.setValue(val);
          applySettings();
        }));
      }
      // Zoom + framing, only for a photo that has a frame to zoom inside.
      if (isZoomableImage(parsed, selectedElement())) {
        grid.appendChild(zoomControl(parsed));
      }
      // No number boxes for position/size here: they fill themselves in
      // as plain text when the element is dragged or resized.
      grid.appendChild(positionReadout(parsed));
      const row3 = cel('div', 'field-row-2');
      row3.appendChild(selectField('Fuente', [{ value: '', label: '— (la del sitio)' }].concat(FONT_OPTIONS), entry.fontFamily || '', val => {
        setLayoutField(parsed.sectionId, parsed.key, 'fontFamily', val || null);
        liveApply(el => {
          el.style.fontFamily = val && schema.FONT_STACKS[val] ? schema.FONT_STACKS[val] : '';
        });
        commit();
      }));
      row3.appendChild(numField('Capa (z, más alto = encima)', entry.zIndex || 0, val => {
        // The layer order is shared, not per device.
        setLayoutField(parsed.sectionId, parsed.key, 'zIndex', val || 0, 'desktop');
        liveApply(el => {
          el.style.zIndex = val ? String(val) : '';
          if (val) el.style.position = 'relative';
        });
      }, commit));
      grid.appendChild(row3);
      // Fine inspector: remove this device's overrides. On mobile the
      // button drops the mobile override (back to the desktop position);
      // on desktop it resets the element to its place on the site.
      const rawEntry = (sec.data && sec.data.layout) ? sec.data.layout[parsed.key] : null;
      const hasMobile = !!(rawEntry && isObject(rawEntry.mobile) && Object.keys(rawEntry.mobile).length);
      const row4 = cel('div', 'field-row-2');
      if (device === 'mobile' && hasMobile) {
        row4.appendChild(cbtn('Quitar cambios de móvil', 'btn small', () => {
          clearDeviceLayout(parsed.sectionId, parsed.key, 'mobile');
          saveSoon();
          renderCanvas();
          refreshInspector();
          refreshToolbar();
        }));
      } else {
        row4.appendChild(cbtn('Restablecer posición', 'btn small', () => {
          clearDeviceLayout(parsed.sectionId, parsed.key, 'desktop');
          saveSoon();
          renderCanvas();
          refreshInspector();
          refreshToolbar();
        }));
      }
      // One tap back to the published size (see resetSizeSelected): a
      // photo with no published size goes back to automatic, and its
      // zoom goes back to 100% centered with it. Position is untouched.
      row4.appendChild(cbtn('Restablecer tamaño', 'btn small', () => { resetSizeSelected(); }));
      grid.appendChild(row4);
    }

    function buildExtraInspector(grid, sec, parsed) {
      const extra = (sec.extras || []).find(e => e.id === parsed.extraId);
      if (!extra) {
        grid.appendChild(cel('div', 'status-note', 'El elemento ya no existe en el borrador.'));
        return;
      }
      const g = schema.normalizeGeometry(extra.geometry) || { x: 40, y: 40, w: 280, h: 64, z: 0 };
      const commit = () => {
        saveSoon();
        refreshToolbar();
      };
      const setGeom = (field, val) => {
        extra.geometry = schema.normalizeGeometry(extra.geometry) || { x: 40, y: 40, w: 280, h: 64, z: 0 };
        extra.geometry[field] = val;
        extra.geometry = schema.normalizeGeometry(extra.geometry) || { x: 40, y: 40, w: 280, h: 64, z: 0 };
      };
      // No number boxes for position/size here either: plain text that
      // fills itself in when the element is dragged or resized.
      grid.appendChild(positionReadout(parsed));
      const row3 = cel('div', 'field-row-2');
      row3.appendChild(numField('Capa (z, más alto = encima)', g.z || 0, val => {
        setGeom('z', val || 0);
        liveApply(el => { el.style.zIndex = val ? String(val) : ''; });
      }, commit));
      const visLabel = cel('label', 'field inline');
      const visCb = doc.createElement('input');
      visCb.type = 'checkbox';
      visCb.checked = extra.visible !== false;
      visCb.addEventListener('change', () => {
        extra.visible = visCb.checked;
        commit();
        renderCanvas();
      });
      visLabel.appendChild(visCb);
      visLabel.appendChild(doc.createTextNode('Visible en el sitio'));
      row3.appendChild(visLabel);
      grid.appendChild(row3);

      if (extra.type === 'text' || extra.type === 'button') {
        grid.appendChild(textField('Texto', extra.content || '', val => {
          extra.content = val;
          commit();
          renderCanvas();
          select(selectedId);
        }));
      }
      // Color and size of an extra text (a button extra already has its
      // own text color above): they write extra.style, which the renderer
      // applies and the review diff tracks.
      if (extra.type === 'text') {
        const style = isObject(extra.style) ? extra.style : {};
        const commitTextExtra = () => { commit(); renderCanvas(); select(selectedId); };
        const rowT = cel('div', 'field-row-2');
        rowT.appendChild(colorField('Color del texto', style.color || '', textColorOf(selectedElement()), val => {
          extra.style = isObject(extra.style) ? extra.style : {};
          extra.style.color = val;
          commit();
          liveApply(node => { node.style.color = val || ''; });
        }, commitTextExtra));
        rowT.appendChild(numField('Tamaño texto (px)', style.fontSize || '', val => {
          extra.style = isObject(extra.style) ? extra.style : {};
          extra.style.fontSize = val || null;
          commit();
          liveApply(node => { node.style.fontSize = val ? val + 'px' : ''; });
        }, commitTextExtra));
        grid.appendChild(rowT);
      }
      if (extra.type === 'button') {
        grid.appendChild(textField('Enlace (ancla o URL)', extra.link || '', val => {
          extra.link = val;
          commit();
          renderCanvas();
          select(selectedId);
        }));
        grid.appendChild(selectField('Icono', [{ value: '', label: 'Sin icono' }].concat(labeledOptions(schema.BUTTON_ICONS, BUTTON_ICON_LABELS)), extra.icon || '', val => {
          extra.icon = val;
          commit();
          renderCanvas();
          select(selectedId);
        }));
        // Style controls for a button extra: same dropdown pattern as the
        // font picker above; they write extra.style.* in the canvas draft.
        const setButtonStyle = (field, val) => {
          extra.style = isObject(extra.style) ? extra.style : {};
          extra.style[field] = val;
          commit();
          renderCanvas();
          select(selectedId);
        };
        const style = isObject(extra.style) ? extra.style : {};
        const row4 = cel('div', 'field-row-2');
        row4.appendChild(selectField('Estilo del botón', labeledOptions(schema.BUTTON_STYLES, BUTTON_STYLE_LABELS), style.buttonStyle || 'gold', val => setButtonStyle('buttonStyle', val)));
        row4.appendChild(selectField('Tamaño del botón', labeledOptions(schema.BUTTON_SIZES, BUTTON_SIZE_LABELS), style.buttonSize || 'medium', val => setButtonStyle('buttonSize', val)));
        grid.appendChild(row4);
        const row5 = cel('div', 'field-row-2');
        row5.appendChild(selectField('Forma del botón', labeledOptions(schema.BUTTON_SHAPES, BUTTON_SHAPE_LABELS), style.buttonShape || 'pill', val => setButtonStyle('buttonShape', val)));
        row5.appendChild(selectField('Sombra del botón', labeledOptions(schema.BUTTON_SHADOWS, BUTTON_SHADOW_LABELS), style.buttonShadow || 'soft', val => setButtonStyle('buttonShadow', val)));
        grid.appendChild(row5);
        // Custom colors: native color-scale picker + transparency slider.
        // Live updates write the draft and repaint the selected button in
        // place (no re-render while picking, or the picker would close);
        // the canvas re-renders when the picker closes / the slider is
        // released. A custom color overrides the gold/dark style only
        // while set; "Quitar color" falls back to the style.
        const applyColorLive = (field, val) => {
          extra.style = isObject(extra.style) ? extra.style : {};
          extra.style[field] = val;
          saveSoon();
          refreshToolbar();
          liveApply(el => {
            if (field === 'background') {
              const bg = renderer.buttonBackground(extra.style.buttonStyle || 'gold', val, extra.style.opacity);
              if (bg) el.style.background = bg;
              else el.style.background = '';
            }
            if (field === 'color') el.style.color = val || '';
          });
        };
        const commitColors = () => { renderCanvas(); select(selectedId); };
        const row6 = cel('div', 'field-row-2');
        row6.appendChild(colorField('Color de fondo', style.background || '', style.buttonStyle === 'dark' ? '#0b1f3a' : '#d4a82a', val => applyColorLive('background', val), commitColors));
        row6.appendChild(colorField('Color del texto', style.color || '', style.buttonStyle === 'dark' ? '#f4e9d0' : '#1a1206', val => applyColorLive('color', val), commitColors));
        grid.appendChild(row6);
        const row7 = cel('div', 'field-row-2');
        row7.appendChild(rangeField('Transparencia del fondo', style.opacity, val => {
          extra.style = isObject(extra.style) ? extra.style : {};
          extra.style.opacity = val;
          saveSoon();
          refreshToolbar();
          liveApply(el => {
            const bg = renderer.buttonBackground(extra.style.buttonStyle || 'gold', extra.style.background, val);
            if (bg) el.style.background = bg;
            else el.style.background = '';
          });
        }, commitColors));
        grid.appendChild(row7);
      }
      if (extra.type === 'image') {
        const srcRow = cel('div', 'field-grid');
        srcRow.appendChild(textField('Ruta / URL de imagen', extra.src || '', val => {
          extra.src = val.trim();
          commit();
          renderCanvas();
          select(selectedId);
          adoptExtraImageAspect(parsed.sectionId, extra.id);
        }));
        const pickBtn = cbtn('Elegir de biblioteca', 'btn small', () => {
          if (typeof opts.openMediaPicker === 'function') {
            opts.openMediaPicker(src => {
              extra.src = src;
              commit();
              renderCanvas();
              refreshLayers();
              select(selectedId);
              adoptExtraImageAspect(parsed.sectionId, extra.id);
            });
          }
        });
        srcRow.appendChild(pickBtn);
        grid.appendChild(srcRow);
      }
      // Zoom + framing for a photo extra (it has a frame; flow photos
      // without geometry do not).
      if (extra.type === 'image' && isZoomableImage(parsed, selectedElement())) {
        grid.appendChild(zoomControl(parsed));
      }
      // One tap back to the natural size (see resetSizeSelected), next to
      // where the layout Inspector keeps its reset buttons. Position is
      // untouched, and the draft is not discarded.
      const rowSize = cel('div', 'field-row-2');
      rowSize.appendChild(cbtn('Restablecer tamaño', 'btn small', () => { resetSizeSelected(); }));
      grid.appendChild(rowSize);
    }

    // Section-level settings (audit C7): what no single element owns —
    // visible on the site, and for custom sections layout/font/alignment/
    // colors/text size. They live in the Inspector when nothing is selected,
    // so the whole section is editable from this one place too. They write
    // to the Lienzo draft, like every other Inspector field.
    function buildSectionSettings(parent, sec) {
      const head = cel('div', 'card-head');
      head.appendChild(cel('h2', '', 'Ajustes de la sección'));
      parent.appendChild(head);
      parent.appendChild(cel('strong', '', sectionLabel(sec)));
      const grid = cel('div', 'field-grid');
      const commitSection = () => { saveSoon(); refreshToolbar(); };
      const visLabel = cel('label', 'field inline');
      const visCb = doc.createElement('input');
      visCb.type = 'checkbox';
      visCb.checked = sec.visible !== false;
      visCb.addEventListener('change', () => {
        sec.visible = visCb.checked;
        commitSection();
        renderCanvas();
      });
      visLabel.appendChild(visCb);
      visLabel.appendChild(doc.createTextNode('Visible en el sitio'));
      grid.appendChild(visLabel);
      if (sec.kind === 'hero') {
        const dotsLabel = cel('label', 'field inline');
        const dotsCb = doc.createElement('input');
        dotsCb.type = 'checkbox';
        dotsCb.checked = sec.data && sec.data.showDots !== false;
        dotsCb.addEventListener('change', () => {
          if (!sec.data || typeof sec.data !== 'object') sec.data = {};
          sec.data.showDots = dotsCb.checked;
          commitSection();
          renderCanvas();
        });
        dotsLabel.appendChild(dotsCb);
        dotsLabel.appendChild(doc.createTextNode('Mostrar puntos del carrusel (navegación del hero)'));
        grid.appendChild(dotsLabel);
      }
      if (sec.kind === 'custom') {
        const s = sec.settings && typeof sec.settings === 'object' ? sec.settings : (sec.settings = {});
        const d = sec.data && typeof sec.data === 'object' ? sec.data : (sec.data = {});
        const row1 = cel('div', 'field-row-2');
        row1.appendChild(selectField('Disposición', schema.CUSTOM_LAYOUTS.map(v => ({ value: v, label: v })), s.layout || 'split', val => { s.layout = val; commitSection(); renderCanvas(); }));
        row1.appendChild(selectField('Fuente', [
          { value: 'sans', label: 'Work Sans' }, { value: 'type', label: 'Special Elite' }, { value: 'serif', label: 'Georgia Serif' }
        ], s.font || 'sans', val => { s.font = val; commitSection(); renderCanvas(); }));
        grid.appendChild(row1);
        const row2 = cel('div', 'field-row-2');
        row2.appendChild(selectField('Alineación', [
          { value: 'left', label: 'Izquierda' }, { value: 'center', label: 'Centro' }, { value: 'right', label: 'Derecha' }
        ], d.align || 'left', val => { d.align = val; commitSection(); renderCanvas(); }));
        row2.appendChild(numField('Tamaño texto (px)', d.fontSize || 18, val => { d.fontSize = Number(val) || 18; }, commitSection));
        grid.appendChild(row2);
        const row3 = cel('div', 'field-row-2');
        row3.appendChild(colorField('Fondo', s.background || '', '#262626', val => { s.background = val; saveSoon(); refreshToolbar(); }, () => { renderCanvas(); }));
        row3.appendChild(colorField('Color texto', s.color || '', '#f2f2f2', val => { s.color = val; saveSoon(); refreshToolbar(); }, () => { renderCanvas(); }));
        grid.appendChild(row3);
      }
      parent.appendChild(grid);
      parent.appendChild(cel('div', 'status-note', 'Estos ajustes van al borrador del lienzo: revísalos con "Revisar cambios".'));
    }

    // The Lienzo tools, split so the section editor can host them as its
    // own tabs (Formulario | Capas | Inspector): the tools card, the Capas
    // list and the Inspector are three pieces of the same screen, not a
    // separate window. renderTab still renders all three together.
    function renderToolsInto(parent) {
      ensureDraft();
      refreshDraftStatus();
      statusNote = cel('div', 'status-note');
      parent.appendChild(statusNote);
      refreshStatus();

      const tool = cel('div', 'card');
      const toolHead = cel('div', 'card-head');
      toolHead.appendChild(cel('h2', '', 'Lienzo'));
      const devBtn = cbtn(device === 'mobile' ? 'Editando: Móvil (390px)' : 'Editando: Escritorio', 'btn small', () => {
        const next = device === 'mobile' ? 'desktop' : 'mobile';
        if (typeof opts.onDeviceChange === 'function') opts.onDeviceChange(next);
        else setDevice(next);
      });
      devBtn.id = 'canvas-device-btn';
      toolHead.appendChild(devBtn);
      const fsBtn = cbtn(doc.body.classList.contains('canvas-fullscreen') ? 'Salir de pantalla completa' : '⛶ Pantalla completa', 'btn small', () => toggleFullscreen());
      fsBtn.id = 'canvas-fullscreen-btn';
      toolHead.appendChild(fsBtn);
      tool.appendChild(toolHead);

      const addRow = cel('div', 'topbar-actions');
      addRow.appendChild(cel('strong', '', 'Agregar:'));
      addRow.appendChild(cbtn('+ Texto', 'btn small', () => addExtra('text')));
      addRow.appendChild(cbtn('+ Imagen', 'btn small', () => addExtra('image')));
      addRow.appendChild(cbtn('+ Botón', 'btn small', () => addExtra('button')));
      tool.appendChild(addRow);

      const reviewRow = cel('div', 'topbar-actions');
      toolbarCount = cbtn('Revisar cambios', 'btn small primary', () => openReview());
      toolbarCount.id = 'canvas-review-btn';
      reviewRow.appendChild(toolbarCount);
      const discardBtn = cbtn(
        isDiscardArmFresh(discardArmedAt, Date.now(), DISCARD_ARM_MS)
          ? '¿Seguro? Se pierden formulario y lienzo' : 'Descartar borrador',
        'btn small danger', () => armDiscard());
      toolbarDiscardBtn = discardBtn;
      reviewRow.appendChild(discardBtn);
      tool.appendChild(reviewRow);

      tool.appendChild(cel('div', 'status-note',
        'Los cambios se guardan solo en el borrador del lienzo, en este navegador. Nada pasa al sitio hasta que lo revises y confirmes con las casillas.'));
      parent.appendChild(tool);
      refreshToolbar();
    }

    function renderLayersInto(parent) {
      ensureDraft();
      refreshDraftStatus();
      layersCard = cel('div', 'card');
      parent.appendChild(layersCard);
      refreshLayers();
    }

    function renderInspectorInto(parent) {
      ensureDraft();
      refreshDraftStatus();
      statusNote = cel('div', 'status-note');
      parent.appendChild(statusNote);
      refreshStatus();
      inspectorCard = cel('div', 'card');
      parent.appendChild(inspectorCard);
      refreshInspector();
    }

    // Refresh the mounted tool cards in place (after discarding or applying
    // the draft, when the editor pane is showing the sub-tabs instead of
    // the old full Lienzo tab).
    function refreshMounted() {
      if (layersCard) refreshLayers();
      if (inspectorCard) refreshInspector();
      if (toolbarCount) refreshToolbar();
      refreshStatus();
    }

    // The section the form is showing: keep the Capas list and the empty
    // Inspector ("Ajustes de la sección") on the same section. Switching
    // sections clears an element selection from another section, so the
    // Inspector never shows one section's element while the form shows
    // another.
    function setActiveSection(sectionId) {
      ensureDraft();
      if (sectionId) {
        if (selectedId) {
          const parsed = parseCanvasId(selectedId);
          if (!parsed || parsed.sectionId !== sectionId) selectedId = null;
        }
        activeSectionId = sectionId;
      }
      refreshLayers();
      refreshInspector();
    }

    function renderTab(rootNode) {
      ensureDraft();
      refreshDraftStatus();
      tabRoot = rootNode;
      rootNode.textContent = '';
      const wrap = cel('div', 'canvas-tab');
      renderToolsInto(wrap);
      renderLayersInto(wrap);
      renderInspectorInto(wrap);
      rootNode.appendChild(wrap);
    }

    function refreshDiscardButtons() {
      const armed = isDiscardArmFresh(discardArmedAt, Date.now(), DISCARD_ARM_MS);
      const label = armed ? '¿Seguro? Se pierden formulario y lienzo' : 'Descartar borrador';
      if (toolbarDiscardBtn) toolbarDiscardBtn.textContent = label;
      const modalBtn = doc.getElementById('btn-canvas-discard');
      if (modalBtn) modalBtn.textContent = label;
    }

    function disarmDiscard() {
      discardArmedAt = 0;
      if (discardArmTimer) { clearTimeout(discardArmTimer); discardArmTimer = null; }
      refreshDiscardButtons();
    }

    // Discard the canvas draft and re-copy from the site. No toast and
    // no form reset here: discardDraftNow adds both, and the panel's own
    // "Recargar content.json" button uses this core directly.
    function discardDraftCore() {
      draft = discardDraft(storage, baseContent());
      draftStatus = 'ok';
      draftMessage = '';
      selectedId = null;
      disarmDiscard();
      resetUndoStack();
      renderCanvas();
      refreshMounted();
      notifyDraftChange();
    }

    function discardDraftNow() {
      discardDraftCore();
      // One "Descartar borrador" discards BOTH drafts: the panel resets
      // the form draft too (the audit found discarding only the canvas
      // draft left the form edits behind, and vice versa).
      if (typeof opts.onDiscardDraft === 'function') opts.onDiscardDraft();
      opts.showToast('Se descartaron los borradores del formulario y del lienzo: se copió de nuevo desde el sitio.');
    }

    // Two taps: the first arms the discard, the second (within 30 seconds)
    // confirms it. Returns true when it discarded, so the review modal can
    // hide itself only on the confirming tap.
    function armDiscard() {
      if (isDiscardArmFresh(discardArmedAt, Date.now(), DISCARD_ARM_MS)) {
        discardDraftNow();
        return true;
      }
      discardArmedAt = Date.now();
      refreshDiscardButtons();
      if (discardArmTimer) clearTimeout(discardArmTimer);
      discardArmTimer = setTimeout(() => { disarmDiscard(); }, DISCARD_ARM_MS);
      return false;
    }

    // An image extra that just got its photo takes the photo's shape at
    // its current width (see fitImageGeometry): the box starts true to
    // the photo, so the first resize feels proportional instead of
    // jumping from the 280x180 creation box to the photo's aspect.
    function adoptExtraImageAspect(sectionId, extraId) {
      const sec = getDraftSection(sectionId);
      const ex = sec && (sec.extras || []).find(e => e.id === extraId);
      if (!ex || ex.type !== 'image' || !ex.src) return;
      loadImageSize(opts.siteBaseUrl() + String(ex.src)).then(size => {
        if (!size || !size.w || !size.h) return;
        const s2 = getDraftSection(sectionId);
        const ex2 = s2 && (s2.extras || []).find(e => e.id === extraId);
        if (!ex2) return;
        ex2.geometry = schema.normalizeGeometry(fitImageGeometry(ex2.geometry, size.w, size.h)) ||
          { x: 40, y: 40, w: 280, h: 64, z: 0 };
        saveNow();
        renderCanvas();
        refreshLayers();
        refreshToolbar();
        tapSelect(sectionId + ':extra-' + extraId);
      });
    }

    // --- Add elements ("dibujitos") ------------------------------------------

    function addExtra(type) {
      ensureDraft();
      const sectionId = activeSectionId || (draft.content.sections[0] && draft.content.sections[0].id);
      if (!sectionId) return;
      const sec = getDraftSection(sectionId);
      if (!sec) return;
      sec.extras = sec.extras || [];
      // Stagger the starting position so new extras don't all stack at
      // (40,40), and give each a unique id and a layer above the rest.
      const pos = staggerExtraPosition(sec.extras.length);
      const z = nextExtraZ(sec.extras);
      const id = 'extra-' + Date.now().toString(36) + '-' + (++extraSeq);
      let extra = null;
      if (type === 'text') {
        extra = { id, type: 'text', name: 'Texto nuevo', content: 'Texto nuevo', src: '', link: '', visible: true, style: {}, geometry: { x: pos.x, y: pos.y, w: 280, h: 64, z } };
      } else if (type === 'image') {
        extra = { id, type: 'image', name: 'Imagen nueva', content: '', src: '', link: '', visible: true, style: {}, geometry: { x: pos.x, y: pos.y, w: 280, h: 180, z } };
      } else {
        extra = { id, type: 'button', name: 'Botón nuevo', content: 'Botón', src: '', link: '#contact', visible: true, style: {}, geometry: { x: pos.x, y: pos.y, w: 200, h: 56, z } };
      }
      sec.extras.push(extra);
      saveNow();
      renderCanvas();
      refreshLayers();
      refreshToolbar();
      tapSelect(sectionId + ':extra-' + id);
      if (type === 'image' && typeof opts.openMediaPicker === 'function') {
        opts.openMediaPicker(src => {
          const s2 = getDraftSection(sectionId);
          const ex2 = s2 && (s2.extras || []).find(e => e.id === id);
          if (!ex2) return;
          ex2.src = src;
          saveNow();
          renderCanvas();
          refreshLayers();
          refreshToolbar();
          tapSelect(sectionId + ':extra-' + id);
          adoptExtraImageAspect(sectionId, id);
        }, () => {
          // The picker was closed without choosing: remove the ghost extra
          // instead of leaving an invisible element in the layers list.
          const s2 = getDraftSection(sectionId);
          const ex2 = s2 && (s2.extras || []).find(e => e.id === id);
          if (ex2 && !ex2.src) {
            s2.extras = (s2.extras || []).filter(e => e.id !== id);
            if (selectedId === sectionId + ':extra-' + id) selectedId = null;
            saveNow();
            renderCanvas();
            refreshLayers();
            refreshToolbar();
            refreshInspector();
          }
        });
      }
    }

    // --- Review modal (checkbox approval) ------------------------------------

    function openReview() {
      ensureDraft();
      const modal = doc.getElementById('canvas-review-modal');
      const list = doc.getElementById('canvas-review-list');
      const warning = doc.getElementById('canvas-review-warning');
      if (!modal || !list) return;
      const baseHash = computeContentHash(baseContent());
      const rebaseBtn = doc.getElementById('btn-canvas-rebase');
      if (warning) {
        if (draft.baseHash !== baseHash) {
          warning.hidden = false;
          warning.textContent = 'El sitio cambió desde que abriste el lienzo. Si aplicas cambios, revisa que no pisen la edición nueva de un formulario. Puedes descartar el borrador y volver a copiar desde el sitio, o conservar solo los cambios que no chocan con el formulario.';
          if (rebaseBtn) rebaseBtn.hidden = !draft.baseContent;
        } else {
          warning.hidden = true;
          if (rebaseBtn) rebaseBtn.hidden = true;
        }
      }
      const changes = getPendingChanges(baseContent(), draft.content);
      list.textContent = '';
      if (!changes.length) {
        list.appendChild(cel('div', 'status-note', 'No hay cambios pendientes en el lienzo.'));
      } else {
        changes.forEach(ch => {
          const row = cel('label', 'field inline canvas-review-row');
          const cb = doc.createElement('input');
          cb.type = 'checkbox';
          cb.checked = true;
          cb.dataset.changeId = ch.id;
          row.appendChild(cb);
          row.appendChild(doc.createTextNode(diffLabel(ch)));
          list.appendChild(row);
        });
      }
      modal.hidden = false;
      wireReviewButtons();
    }

    function wireReviewButtons() {
      if (reviewWired) return;
      reviewWired = true;
      const modal = doc.getElementById('canvas-review-modal');
      if (!modal) return;
      doc.getElementById('btn-canvas-close-review').addEventListener('click', () => {
        modal.hidden = true;
      });
      modal.addEventListener('click', e => {
        if (e.target === modal) modal.hidden = true;
      });
      doc.getElementById('btn-canvas-select-all').addEventListener('click', () => {
        modal.querySelectorAll('#canvas-review-list input[type="checkbox"]').forEach(cb => { cb.checked = true; });
      });
      doc.getElementById('btn-canvas-select-none').addEventListener('click', () => {
        modal.querySelectorAll('#canvas-review-list input[type="checkbox"]').forEach(cb => { cb.checked = false; });
      });
      doc.getElementById('btn-canvas-apply').addEventListener('click', applyReview);
      doc.getElementById('btn-canvas-rebase')?.addEventListener('click', () => {
        modal.hidden = true;
        rebaseKeepingNonConflicting();
      });
      doc.getElementById('btn-canvas-discard').addEventListener('click', () => {
        if (armDiscard()) modal.hidden = true;
      });
    }

    function applyReview() {
      const modal = doc.getElementById('canvas-review-modal');
      const list = doc.getElementById('canvas-review-list');
      if (!modal || !list) return;
      const checked = Array.from(list.querySelectorAll('input[type="checkbox"]:checked')).map(cb => cb.dataset.changeId);
      const all = getPendingChanges(baseContent(), draft.content);
      const approved = all.filter(ch => checked.includes(ch.id));
      const pending = all.filter(ch => !checked.includes(ch.id));
      if (!approved.length) {
        opts.showToast('No marcaste ningún cambio.', true);
        return;
      }
      const newContent = opts.onApplyApproved(approved);
      // Re-base the draft on the new site content, keeping the
      // still-pending (unchecked) changes on top of it.
      draft.content = applyChanges(newContent, pending);
      draft.baseContent = clone(newContent);
      draft.baseHash = computeContentHash(newContent);
      draftStatus = 'ok';
      draftMessage = '';
      saveNow();
      resetUndoStack();
      modal.hidden = true;
      selectedId = null;
      renderCanvas();
      refreshMounted();
      opts.showToast('Se aplicaron ' + approved.length + ' cambio(s) a la vista previa.' +
        (pending.length ? ' Quedan ' + pending.length + ' pendiente(s) en el lienzo.' : ''));
    }

    function toggleFullscreen() {
      const on = doc.body.classList.toggle('canvas-fullscreen');
      const btn = doc.getElementById('canvas-fullscreen-btn');
      if (btn) btn.textContent = on ? 'Salir de pantalla completa' : '⛶ Pantalla completa';
      if (on) doc.addEventListener('keydown', onFullscreenKey);
      else doc.removeEventListener('keydown', onFullscreenKey);
      return on;
    }

    function onFullscreenKey(e) {
      if (e.key === 'Escape' && doc.body.classList.contains('canvas-fullscreen')) toggleFullscreen();
    }

    // --- Lifecycle -----------------------------------------------------------

    function activate() {
      ensureDraft();
      refreshDraftStatus();
      renderCanvas();
      if (tabRoot) renderTab(tabRoot);
      refreshStatus();
      notifyDraftChange();
    }

    function setDevice(next) {
      device = next === 'mobile' ? 'mobile' : 'desktop';
      renderCanvas();
      refreshInspector();
      const devBtn = doc.getElementById('canvas-device-btn');
      if (devBtn) devBtn.textContent = device === 'mobile' ? 'Editando: Móvil (390px)' : 'Editando: Escritorio';
    }

    return {
      renderTab,
      renderToolsInto,
      renderLayersInto,
      renderInspectorInto,
      refreshMounted,
      setActiveSection,
      renderCanvas,
      activate,
      setDevice,
      toggleFullscreen,
      openReview,
      rebaseKeepingNonConflicting,
      syncWithSite,
      undo,
      canUndo() { return undoStack.length >= 2; },
      lastChangeAt() { return undoLastAt; },
      saveNow,
      discardDraft() { discardDraftCore(); },
      getPendingCount() {
        ensureDraft();
        return getPendingChanges(baseContent(), draft.content).length;
      },
      getDraft() {
        ensureDraft();
        return draft;
      },
      getDraftStatus() {
        return { status: draftStatus, message: draftMessage };
      }
    };
  }

  return {
    CANVAS_DRAFT_KEY,
    DISCARD_ARM_MS,
    isDiscardArmFresh,
    FONT_OPTIONS,
    stableStringify,
    computeContentHash,
    createDraft,
    loadDraft,
    saveDraft,
    discardDraft,
    getPendingChanges,
    applyChanges,
    diffLabel,
    listCanvasElements,
    createCanvasGate,
    elementSettings,
    removeLayoutDevice,
    staggerExtraPosition,
    nextExtraZ,
    rebaseDraft,
    alignRect,
    imageResizeBox,
    maxPanShift,
    clampPan,
    clampBoxInSection,
    nearestHandleCenter,
    naturalSizeBox,
    visibleSelectionBox,
    fitImageGeometry,
    loadImageSize,
    createController
  };
});
