const SECTION_PRESETS = {
  hero: {
    height: 620,
    boxes: [
      { role: 'background', type: 'shape', x: 0, y: 0, width: 960, height: 620, zIndex: 0, backgroundColor: 'transparent', backgroundImage: '' },
      { role: 'title', type: 'text', x: 80, y: 120, width: 800, height: 110, zIndex: 2, fontSize: 56, fontWeight: '700' },
      { role: 'subtitle', type: 'text', x: 80, y: 245, width: 800, height: 70, zIndex: 3, fontSize: 28 },
      { role: 'body', type: 'text', x: 80, y: 330, width: 760, height: 70, zIndex: 4, fontSize: 22 },
      { role: 'image', type: 'image', x: 560, y: 350, width: 320, height: 220, zIndex: 1 }
    ]
  },
  editorial: {
    height: 540,
    boxes: [
      { role: 'background', type: 'shape', x: 0, y: 0, width: 960, height: 540, zIndex: 0, backgroundColor: 'transparent', backgroundImage: '' },
      { role: 'title', type: 'text', x: 50, y: 45, width: 860, height: 80, zIndex: 2, fontSize: 38, fontWeight: '600' },
      { role: 'body', type: 'text', x: 50, y: 155, width: 410, height: 250, zIndex: 3, fontSize: 19 },
      { role: 'body-secondary', type: 'text', x: 500, y: 155, width: 410, height: 250, zIndex: 4, fontSize: 19 },
      { role: 'image', type: 'image', x: 610, y: 155, width: 300, height: 250, zIndex: 1 }
    ]
  },
  gallery: {
    height: 620,
    boxes: [
      { role: 'background', type: 'shape', x: 0, y: 0, width: 960, height: 620, zIndex: 0, backgroundColor: 'transparent', backgroundImage: '' },
      { role: 'title', type: 'text', x: 40, y: 35, width: 880, height: 70, zIndex: 2, fontSize: 36, fontWeight: '600' },
      { role: 'card', type: 'image', x: 30, y: 150, width: 205, height: 280, zIndex: 3 },
      { role: 'card', type: 'image', x: 255, y: 150, width: 205, height: 280, zIndex: 4 },
      { role: 'card', type: 'image', x: 480, y: 150, width: 205, height: 280, zIndex: 5 },
      { role: 'card', type: 'image', x: 705, y: 150, width: 205, height: 280, zIndex: 6 }
    ]
  },
  closing: {
    height: 440,
    boxes: [
      { role: 'background', type: 'shape', x: 0, y: 0, width: 960, height: 440, zIndex: 0, backgroundColor: 'transparent', backgroundImage: '' },
      { role: 'title', type: 'text', x: 60, y: 45, width: 840, height: 80, zIndex: 2, fontSize: 38, fontWeight: '600' },
      { role: 'body', type: 'text', x: 120, y: 155, width: 720, height: 120, zIndex: 3, fontSize: 20 },
      { role: 'image', type: 'image', x: 650, y: 280, width: 220, height: 130, zIndex: 1 }
    ]
  }
};

const PRESET_BY_SECTION = {
  home: 'hero',
  welcome: 'editorial',
  events: 'gallery',
  collection: 'gallery',
  identity: 'gallery',
  subscribe: 'closing',
  contact: 'closing'
};

function presetForSection(sectionId, override) {
  const key = override || PRESET_BY_SECTION[sectionId] || (String(sectionId).indexOf('custom-') === 0 ? 'editorial' : 'editorial');
  return SECTION_PRESETS[key] || SECTION_PRESETS.editorial;
}

function applyPresetFallback(sectionId, elements, override) {
  if (sectionId === 'navigation') return Array.isArray(elements) ? elements : [];
  const preset = presetForSection(sectionId, override);
  const used = Object.create(null);
  const has = value => value !== undefined && value !== null && value !== '' && Number.isFinite(Number(value));

  const normalized = (Array.isArray(elements) ? elements : []).map((element, index) => {
    const item = element && typeof element === 'object' ? element : {};
    const role = item.role || '';
    let fallback = role ? preset.boxes.find(box => box.role === role) : null;
    if (!fallback) {
      const candidates = preset.boxes.filter(box => box.type === item.type && box.role !== 'background');
      const count = used[item.type] || 0;
      fallback = candidates[Math.min(count, Math.max(0, candidates.length - 1))] || preset.boxes[index] || preset.boxes[0];
      used[item.type] = count + 1;
    }

    const bgColor = item.backgroundColor !== undefined ? item.backgroundColor : (fallback.backgroundColor !== undefined ? fallback.backgroundColor : 'transparent');
    const bgImage = item.backgroundImage !== undefined ? item.backgroundImage : (fallback.backgroundImage !== undefined ? fallback.backgroundImage : '');

    return {
      ...fallback,
      ...item,
      x: has(item.x) ? Number(item.x) : fallback.x,
      y: has(item.y) ? Number(item.y) : fallback.y,
      width: has(item.width) ? Number(item.width) : (has(item.w) ? Number(item.w) : fallback.width),
      height: has(item.height) ? Number(item.height) : (has(item.h) ? Number(item.h) : fallback.height),
      zIndex: has(item.zIndex) ? Number(item.zIndex) : (has(item.z) ? Number(item.z) : fallback.zIndex),
      rotation: has(item.rotation) ? Number(item.rotation) : 0,
      opacity: has(item.opacity) ? Number(item.opacity) : 1,
      visible: item.visible !== false,
      backgroundColor: bgColor,
      backgroundImage: bgImage,
      isBackground: item.isBackground === true || role === 'background' || fallback.role === 'background'
    };
  });

  // Completa únicamente tipos de caja ausentes; nunca sustituye ni reubica las cajas guardadas.
  const counts = normalized.reduce((map, item) => {
    map[item.type] = (map[item.type] || 0) + 1;
    return map;
  }, Object.create(null));

  const roleCounts = Object.create(null);
  preset.boxes.forEach(box => {
    roleCounts[box.role] = (roleCounts[box.role] || 0) + 1;
    if ((counts[box.type] || 0) > 0) {
      counts[box.type]--;
      return;
    }
    const role = box.role || box.type;
    const ordinal = roleCounts[role];
    normalized.push({
      ...box,
      id: sectionId + '-preset-' + role + '-' + ordinal,
      name: box.role === 'background' ? 'Fondo de sección' : box.role === 'image' ? 'Imagen de sección' : box.role === 'card' ? 'Tarjeta ' + ordinal : box.role === 'title' ? 'Título' : 'Bloque ' + ordinal,
      content: '',
      src: '',
      backgroundImage: '',
      isBackground: box.role === 'background',
      rotation: 0,
      opacity: 1,
      visible: true,
      color: '#ffffff',
      fontFamily: 'inherit',
      fontWeight: box.fontWeight || '400'
    });
    counts[box.type] = (counts[box.type] || 0) + 1;
  });

  return normalized;
}

const SECTION_DEFS = [
  { id: 'navigation', label: 'Navegación', selector: 'header', height: 120 },
  { id: 'home', label: 'Inicio', selector: '#hero', height: 620 },
  { id: 'welcome', label: 'Bienvenida', selector: '#welcome', height: 540 },
  { id: 'video', label: 'Vídeo', selector: '#video', height: 540 },
  { id: 'marketing', label: 'Marketing', selector: '#marketing', height: 460 },
  { id: 'events', label: 'Eventos', selector: '#events', height: 620 },
  { id: 'collection', label: 'Colección', selector: '#collection', height: 620 },
  { id: 'identity', label: 'Identidad', selector: '#identity', height: 620 },
  { id: 'play', label: 'Cómo jugar', selector: '#play', height: 540 },
  { id: 'subscribe', label: 'Suscripción', selector: '#subscribe', height: 420 },
  { id: 'contact', label: 'Contacto', selector: '#contact', height: 420 }
];

let C = {}, token = '', dirty = false, contentSha = '', blobFiles = [];
const undoStack = [], redoStack = [];
let lastSnapshot = null, historyApplying = false, inspectorOpen = true, publicPreviewTimer = null;
const state = { activeSectionId: 'home', selectedElementId: null, zoom: 1, siteSections: {} };

window.AlchemistEditorState = state;
window.AlchemistEditorData = () => C;

const $ = id => document.getElementById(id);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const get = p => p.split('.').reduce((o, k) => (o == null ? o : o[k]), C);
function set(p, v) {
  const a = p.split('.');
  let o = C;
  for (const k of a.slice(0, -1)) {
    if (!o[k] || typeof o[k] !== 'object') o[k] = {};
    o = o[k];
  }
  o[a.at(-1)] = v;
}

function normalizeSectionToCanvas(sectionId, raw = {}, presetOverride) {
  const elements = Array.isArray(raw.elements) ? raw.elements : [];
  const legacyLayout = raw.layout && typeof raw.layout === 'object' ? raw.layout : {};
  const fromLayout = Object.entries(legacyLayout).map(([key, box], idx) => ({
    ...box,
    id: box.id || sectionId + '-' + key + '-' + idx,
    type: box.type || 'text',
    name: box.name || key,
    content: box.content ?? box.text ?? '',
    src: box.src ?? box.image ?? box.url ?? ''
  }));
  const fromBlocks = Array.isArray(raw.blocks) ? raw.blocks.map((block, idx) => ({
    ...block,
    id: block.id || sectionId + '-block-' + idx,
    type: block.type || 'text',
    name: block.name || block.type || 'Bloque ' + (idx + 1),
    fontFamily: block.fontFamily || block.style?.fontFamily || 'inherit',
    fontSize: block.fontSize ?? block.style?.fontSize ?? 16,
    content: block.content ?? block.text ?? '',
    src: block.src ?? block.image ?? block.url ?? ''
  })) : [];
  const source = elements.length ? elements : (fromLayout.length ? fromLayout : fromBlocks);
  const preset = presetForSection(sectionId, presetOverride);
  return {
    ...raw,
    id: sectionId,
    height: Number(raw.height || preset.height || 540),
    elements: applyPresetFallback(sectionId, source, presetOverride)
  };
}

function defaultElements(id) {
  const map = {
    navigation: [['text', 'Marca', 'UNMASK', 30, 24, 260, 70]],
    home: [
      ['text', 'Título', C.hero?.title || 'UNMASK THE GAME.', 80, 120, 800, 110],
      ['text', 'Frase principal', C.hero?.l1 || '', 80, 245, 800, 70],
      ['text', 'Frase secundaria', C.hero?.l2 || '', 80, 330, 800, 70]
    ],
    welcome: [
      ['text', 'Título', C.welcome?.title || '', 50, 45, 860, 80],
      ['text', 'Texto', C.welcome?.t1 || '', 50, 155, 410, 190],
      ['text', 'Texto secundario', C.welcome?.t2 || '', 500, 155, 410, 190]
    ],
    video: [
      ['text', 'Título', C.sectionTitles?.video || '', 50, 35, 860, 70],
      ['video', 'Vídeo', C.videoUrl || C.videoId || '', 180, 135, 600, 340]
    ],
    marketing: [['text', 'Promoción', C.promo || '', 60, 60, 840, 110]],
    events: [
      ['text', 'Título', C.sectionTitles?.events || '', 40, 35, 880, 70],
      ...(C.events || []).slice(0, 4).map((x, i) => ['image', 'Evento ' + (i + 1), x.title || '', 30 + i * 225, 150, 205, 280, x.img || ''])
    ],
    collection: [
      ['text', 'Título', C.sectionTitles?.collection || '', 40, 35, 880, 70],
      ...(C.gallery || []).slice(0, 5).map((x, i) => ['image', 'Imagen ' + (i + 1), '', 30 + i * 180, 160, 160, 220, x])
    ],
    identity: [
      ['text', 'Título', C.sectionTitles?.identity || '', 40, 35, 880, 70],
      ...(C.identity || []).map((x, i) => ['image', 'Identidad ' + (i + 1), x.title || '', 120 + i * 360, 150, 300, 280, x.img || ''])
    ],
    play: [['text', 'Título', C.sectionTitles?.play || '', 50, 35, 860, 70]],
    subscribe: [
      ['text', 'Título', C.subscribe?.title || '', 60, 45, 840, 80],
      ['text', 'Descripción', C.subscribe?.text || '', 120, 155, 720, 120]
    ],
    contact: [
      ['text', 'Título', C.sectionTitles?.contact || '', 50, 35, 860, 70],
      ['text', 'Correo', C.contact?.displayEmail || C.contact?.email || '', 80, 150, 800, 60]
    ]
  };

  const bindings = {
    home: ['hero.title', 'hero.l1', 'hero.l2'],
    welcome: ['welcome.title', 'welcome.t1', 'welcome.t2'],
    video: ['sectionTitles.video', C.videoUrl ? 'videoUrl' : 'videoId'],
    marketing: ['promo'],
    events: ['sectionTitles.events'],
    collection: ['sectionTitles.collection'],
    identity: ['sectionTitles.identity'],
    play: ['sectionTitles.play'],
    subscribe: ['subscribe.title', 'subscribe.text'],
    contact: ['sectionTitles.contact', 'contact.displayEmail']
  };

  return (map[id] || []).map((v, i) => {
    const item = {
      id: id + '-element-' + i,
      type: v[0],
      name: v[1],
      content: v[2],
      x: v[3],
      y: v[4],
      width: v[5],
      height: v[6],
      src: v[7] || '',
      rotation: 0,
      zIndex: i + 1,
      opacity: 1,
      visible: true,
      backgroundColor: 'transparent',
      color: '#ffffff',
      fontFamily: 'inherit',
      fontSize: v[0] === 'text' ? 28 : 16,
      fontWeight: '400'
    };
    if (id === 'events' && i > 0) {
      item.binding = 'events.' + (i - 1) + '.img';
      item.bindingField = 'src';
      item.contentBinding = 'events.' + (i - 1) + '.title';
    } else if (id === 'collection' && i > 0) {
      item.binding = 'gallery.' + (i - 1);
      item.bindingField = 'src';
    } else if (id === 'identity' && i > 0) {
      item.binding = 'identity.' + (i - 1) + '.img';
      item.bindingField = 'src';
      item.contentBinding = 'identity.' + (i - 1) + '.title';
    } else if (bindings[id]?.[i]) {
      item.binding = bindings[id][i];
    }
    return item;
  });
}

function buildSiteSections() {
  C.sectionEditors = C.sectionEditors && typeof C.sectionEditors === 'object' ? C.sectionEditors : {};
  SECTION_DEFS.forEach(def => {
    const raw = C.sectionEditors[def.id] || {};
    const normalized = normalizeSectionToCanvas(def.id, raw);
    if (!normalized.elements.length) normalized.elements = defaultElements(def.id);
    normalized.elements = applyPresetFallback(def.id, normalized.elements);
    if (!raw.height) normalized.height = def.height;
    state.siteSections[def.id] = normalized;
  });

  (Array.isArray(C.customSections) ? C.customSections : []).forEach((item, i) => {
    const id = 'custom-' + String(item.id || i);
    const raw = C.sectionEditors[id] || item.editor || {};
    const section = normalizeSectionToCanvas(id, raw, item.preset || item.template);
    if (!section.elements.length) {
      section.elements = [
        { id: id + '-title', type: 'text', name: 'Título', content: item.title || '', binding: 'customSections.' + i + '.title', x: 40, y: 35, width: 880, height: 80, rotation: 0, zIndex: 1, opacity: 1, visible: true, color: item.color || '#fff', backgroundColor: 'transparent', fontFamily: 'inherit', fontSize: 30, fontWeight: '600' },
        { id: id + '-body', type: 'text', name: 'Texto', content: item.text || '', binding: 'customSections.' + i + '.text', x: 40, y: 140, width: 880, height: 180, rotation: 0, zIndex: 2, opacity: 1, visible: true, color: item.color || '#fff', backgroundColor: 'transparent', fontFamily: 'inherit', fontSize: 18, fontWeight: '400' }
      ];
    }
    section.elements = applyPresetFallback(id, section.elements, item.preset || item.template);
    state.siteSections[id] = section;
  });
}
