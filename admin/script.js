// Estructura inicial de secciones por defecto
// 1. Importar el SDK modular de Firebase y Cloud Firestore
import { initializeApp } from "https://www.gstatic.com/firebasejs/11.1.0/firebase-app.js";
import { getFirestore, doc, getDoc, setDoc } from "https://www.gstatic.com/firebasejs/11.1.0/firebase-firestore.js";

// 2. Credenciales de tu proyecto (cópialas del final de tu index.html principal o de Firebase > Configuración del proyecto)
const firebaseConfig = {
  apiKey: "AIzaSyD3ThLorN1OW6QX_hEkYHU1sa4N7jH0DnQ",
  authDomain: "la-web-del-alquimista-sin-hoger.firebaseapp.com",
  projectId: "la-web-del-alquimista-sin-hoger",
  storageBucket: "la-web-del-alquimista-sin-hoger.firebasestorage.app",
  messagingSenderId: "493521987950",
  appId: "1:493521987950:web:9b3d89f4ff114c8aebb97f"
};

// 3. Inicializar Firebase y apuntar al documento único donde se guardará la web
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const contenidoRef = doc(db, "sitio", "contenido");

const DEFAULT_SECTIONS = [
  {
    id: 'Inicio',
    label: 'Inicio',
    color: 'red',
    fields: [
      { path: 'promo', label: 'Banner de descuento', type: 'text' },
      { path: 'hero.title', label: 'Título principal', type: 'text' },
      { path: 'hero.l1', label: 'Frase 1', type: 'text' },
      { path: 'hero.l2', label: 'Frase 2', type: 'text' }
    ]
  },
  {
    id: 'Bienvenida',
    label: 'Bienvenida',
    color: 'white',
    fields: [
      { path: 'welcome.title', label: 'Título', type: 'text' },
      { path: 'welcome.h1', label: 'Subtítulo 1', type: 'text' },
      { path: 'welcome.t1', label: 'Texto 1', type: 'area' },
      { path: 'welcome.h2', label: 'Subtítulo 2', type: 'text' },
      { path: 'welcome.t2', label: 'Texto 2', type: 'area' }
    ]
  },
  {
    id: 'Video',
    label: 'Video',
    color: 'red',
    fields: [
      { path: 'videoId', label: 'Código del video de Youtube (lo que va después de v=)', type: 'text' }
    ]
  },
  {
    id: 'Eventos',
    label: 'Eventos',
    color: 'blue',
    fields: [0, 1, 2, 3].flatMap(i => [
      { path: `events.${i}.title`, label: `Evento ${i + 1} - Título`, type: 'h' },
      { path: `events.${i}.sub`, label: 'Subtítulo', type: 'text' },
      { path: `events.${i}.img`, label: 'Foto', type: 'img' }
    ])
  },
  {
    id: 'Colección',
    label: 'Colección',
    color: 'gold',
    fields: [
      ...[0, 1].flatMap(i => [
        { path: `identity.${i}.title`, label: `Identity Pursuit ${i + 1} - Título`, type: 'h' },
        { path: `identity.${i}.sub`, label: 'Subtítulo', type: 'text' },
        { path: `identity.${i}.img`, label: 'Foto', type: 'img' }
      ]),
      { path: 'subscribe.title', label: 'Suscripción - Título', type: 'h' },
      { path: 'subscribe.text', label: 'Texto', type: 'area' }
    ]
  },
  {
    id: 'Contacto',
    label: 'Contacto',
    color: 'white',
    fields: [
      { path: 'contact.email', label: 'Correo', type: 'text' },
      { path: 'contact.phone', label: 'Teléfono', type: 'text' }
    ]
  }
];

let C = { _sections: structuredClone(DEFAULT_SECTIONS) };
let cur = 0, token = '', demo = false, dirty = false, pickFor = '';

const $ = id => document.getElementById(id);
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));
const src = p => !p ? '' : (/^data:|^https?:\/\//.test(p) ? p : '/' + p.replace(/^\/+/, ''));
const get = p => p.split('.').reduce((a, k) => (a == null ? null : a[k]), C);

function set(p, v) {
  const k = p.split('.');
  let o = C;
  k.slice(0, -1).forEach(x => {
    if (typeof o[x] !== 'object' || o[x] === null) o[x] = {};
    o = o[x];
  });
  o[k[k.length - 1]] = v;
}

function toast(m) {
  const t = $('toast');
  if (!t) return;
  t.textContent = m;
  t.hidden = false;
  clearTimeout(toast.t);
  toast.t = setTimeout(() => { t.hidden = true; }, 3200);
}

function mark(d) {
  dirty = d;
  const saveBtn = $('save');
  if (saveBtn) saveBtn.classList.toggle('dirty', d);
}

const imgF = p => `
  <div class="im">
    <div class="pv" style="background-image:url('${esc(src(get(p)))}')"></div>
    <div class="bt">
      <button type="button" class="up" data-act="pick:${esc(p)}">Elegir de la galería</button>
      <label class="up">Subir nueva<input type="file" accept="image/*" data-up="${esc(p)}" hidden></label>
    </div>
  </div>`;

const fieldHTML = ({ path, label, type }, idx) => {
  const delBtn = `<button type="button" class="del-f" data-act="delField:${idx}" style="float:right;font-size:.75rem;opacity:.75;background:none;border:none;color:var(--red,#ff6b6b);cursor:pointer">Eliminar</button>`;
  if (type === 'h') return `<h3>${esc(label)} ${delBtn}</h3>`;
  if (type === 'img') return `<label><span>${esc(label)} ${delBtn}</span>${imgF(path)}</label>`;
  if (type === 'area') return `<label><span>${esc(label)} ${delBtn}</span><textarea data-p="${esc(path)}">${esc(get(path))}</textarea></label>`;
  return `<label><span>${esc(label)} ${delBtn}</span><input data-p="${esc(path)}" value="${esc(get(path))}"></label>`;
};

function renderTabs() {
  if (!Array.isArray(C._sections) || !C._sections.length) {
    C._sections = structuredClone(DEFAULT_SECTIONS);
  }
  if (cur >= C._sections.length) cur = 0;

  const tabsHtml = C._sections.map((s, i) =>
    `<button type="button" class="${i === cur ? 'on' : ''}" data-tab="${i}" style="--c:var(--${s.color || 'white'})">${esc(s.label)}</button>`
  ).join('');

  $('tabs').innerHTML = tabsHtml + `<button type="button" id="btnAddSec" style="--c:var(--gold);border-style:dashed">+ Sección</button>`;

  $('tabs').querySelectorAll('[data-tab]').forEach(btn => {
    btn.onclick = () => {
      cur = Number(btn.dataset.tab);
      render();
    };
  });

  const addSecBtn = $('btnAddSec');
  if (addSecBtn) addSecBtn.onclick = addSection;
}

function render() {
  renderTabs();
  const sec = C._sections[cur];
  if (!sec) return;

  const panel = $('panel');
  panel.style.setProperty('--c', `var(--${sec.color || 'white'})`);

  const headerControls = `
    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:.5rem;margin-bottom:1rem;padding-bottom:.6rem;border-bottom:1px solid var(--line,rgba(255,255,255,.12))">
      <span style="font-size:.85rem;opacity:.85">Sección activa: <strong>${esc(sec.label)}</strong></span>
      <div style="display:flex;gap:.5rem">
        <button type="button" class="up" data-act="addField">+ Agregar campo</button>
        ${C._sections.length > 1 ? `<button type="button" class="up" data-act="delSec" style="border-color:var(--red,#e63946);color:var(--red,#ff6b6b)">Eliminar sección</button>` : ''}
      </div>
    </div>`;

  const fieldsHtml = (sec.fields || []).map((f, idx) => fieldHTML(f, idx)).join('');
  panel.innerHTML = headerControls + (fieldsHtml || '<p style="opacity:.6;font-size:.9rem">Esta sección aún no tiene campos. Pulsa "+ Agregar campo".</p>');
}

function slugify(text) {
  return text
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '') || 'seccion';
}

function addSection() {
  const label = prompt('Nombre de la nueva sección:');
  if (!label || !label.trim()) return;

  const slug = slugify(label) + '_' + Date.now().toString(36).slice(-4);
  const colors = ['red', 'white', 'blue', 'gold'];
  const color = colors[C._sections.length % colors.length];

  C._sections.push({
    id: slug,
    label: label.trim(),
    color,
    fields: [
      { path: `custom.${slug}.title`, label: 'Título', type: 'text' },
      { path: `custom.${slug}.text`, label: 'Contenido', type: 'area' },
      { path: `custom.${slug}.img`, label: 'Imagen', type: 'img' }
    ]
  });

  cur = C._sections.length - 1;
  mark(true);
  render();
  toast('Sección creada. Recuerda pulsar Guardar.');
}

function deleteSection(idx) {
  const sec = C._sections[idx];
  if (!sec || !confirm(`¿Seguro que deseas eliminar la sección "${sec.label}"?`)) return;

  C._sections.splice(idx, 1);
  if (cur >= C._sections.length) cur = Math.max(0, C._sections.length - 1);
  mark(true);
  render();
  toast('Sección eliminada. Pulsa Guardar para confirmar.');
}

function addField() {
  const sec = C._sections[cur];
  if (!sec) return;

  const label = prompt('Nombre del nuevo campo (ej. Subtítulo, Descripción, Foto):');
  if (!label || !label.trim()) return;

  const typeChoice = prompt(
    'Elige el tipo de campo escribiendo el número:\n1 = Texto corto\n2 = Párrafo / Área de texto\n3 = Imagen / Galería\n4 = Encabezado divisor',
    '1'
  );
  if (typeChoice === null) return;

  const typeMap = { '1': 'text', '2': 'area', '3': 'img', '4': 'h' };
  const type = typeMap[typeChoice.trim()] || 'text';

  const key = slugify(label) + '_' + Date.now().toString(36).slice(-3);
  const baseId = slugify(sec.id || sec.label);
  const path = `custom.${baseId}.${key}`;

  sec.fields = sec.fields || [];
  sec.fields.push({ path, label: label.trim(), type });
  mark(true);
  render();
}

function deleteField(fieldIdx) {
  const sec = C._sections[cur];
  if (!sec || !sec.fields || !sec.fields[fieldIdx]) return;
  if (!confirm(`¿Eliminar el campo "${sec.fields[fieldIdx].label}"?`)) return;

  sec.fields.splice(fieldIdx, 1);
  mark(true);
  render();
}

$('panel').oninput = e => {
  if (e.target.dataset.p) {
    set(e.target.dataset.p, e.target.value);
    mark(true);
  }
};

$('panel').onchange = async e => {
  const p = e.target.dataset.up;
  if (!p) return;
  const f = e.target.files && e.target.files[0];
  e.target.value = '';
  if (!f) return;

  toast('Procesando foto…');
  try {
    const im = await createImageBitmap(f);
    const k = Math.min(1, 1400 / im.width);
    const c = document.createElement('canvas');
    c.width = Math.round(im.width * k);
    c.height = Math.round(im.height * k);
    c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
    const url = c.toDataURL('image/jpeg', 0.82);

    if (demo) {
      set(p, url);
      mark(true);
      render();
      return toast('Foto cargada en modo demostración.');
    }

    const cleanName = f.name.replace(/\.[^.]+$/, '') + '.jpg';
    const r = await api('upload', { name: cleanName, data: url.split(',')[1] });
    set(p, r.path);
    mark(true);
    render();
    toast('Foto subida. Pulsa Guardar.');
  } catch (err) {
    toast(err.message || 'No se pudo subir la imagen');
  }
};

$('panel').onclick = e => {
  const btn = e.target.closest('[data-act]');
  if (!btn) return;
  const act = btn.dataset.act;

  if (act === 'addField') {
    addField();
  } else if (act === 'delSec') {
    deleteSection(cur);
  } else if (act.startsWith('delField:')) {
    deleteField(Number(act.split(':')[1]));
  } else if (act.startsWith('pick:')) {
    pickFor = act.slice(5);
    openGallery();
  }
};

async function openGallery() {
  if (demo) return toast('La galería en servidor requiere conectar el backend (no disponible en modo demo)');
  const modal = $('modal');
  const grid = $('grid');
  if (!modal || !grid) return toast('No se encontró el contenedor de galería en index.html');

  modal.hidden = false;
  grid.innerHTML = 'Cargando galería…';
  try {
    const r = await api('list', {});
    const files = r.files || [];
    if (!files.length) {
      grid.innerHTML = '<p>No hay imágenes guardadas en la galería.</p>';
      return;
    }
    grid.innerHTML = files.map(f =>
      `<img src="/${esc(f)}" data-file="${esc(f)}" alt="" style="cursor:pointer">`
    ).join('');

    grid.querySelectorAll('img[data-file]').forEach(img => {
      img.onclick = () => {
        set(pickFor, img.dataset.file);
        mark(true);
        render();
        modal.hidden = true;
      };
    });
  } catch (err) {
    grid.innerHTML = 'Error al cargar la galería: ' + esc(err.message);
  }
}

async function api(b, body) { try { await setDoc(contenidoRef, body); return { ok: true }; } catch (err) { console.error(err); throw err; } }.

function lock() {
  $('app').hidden = true;
  $('login').hidden = false;
  token = '';
  try { sessionStorage.removeItem('t'); } catch (_) {}
}

async function enter() {
  // 1. Oculta la pantalla de login y muestra el panel de edición
  $('login').hidden = true;
  $('app').hidden = false;

  try {
    // 2. Consulta el documento directamente en Firestore (evita caché viejo)
    const docRef = doc(db, 'config', 'content'); // <-- Ajustaremos colección y documento aquí
    const snap = await getDoc(docRef);

    if (snap.exists()) {
      const data = snap.data();
      hydrateContent(data); // Hidrata y valida la estructura con tu función de la línea 523
    } else {
      // Si el documento aún no existe en Firestore, inicializa con estructura base limpia
      hydrateContent({});
    }
  } catch (err) {
    console.error('Error al cargar contenido desde Firestore:', err);
    toast('Error al cargar datos de Firestore');
    C = {};
    hydrateContent({});
  }

  // 3. Clona las secciones base para control de cambios y dibuja la interfaz
  if (Array.isArray(C._sections) && C._sections.length) {
    C._sections = structuredClone(C._sections);
  }
  mark(false);
  render();
}

async function login() {
  const pw = $('pw').value;
  if (!pw) return;
  try {
    const r = await fetch('/api/admin?a=login', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ password: pw })
    });
    let j;
    try { j = await r.json(); } catch (_) { throw new Error('Sin servidor'); }
    if (!r.ok) return toast(j.error || 'Contraseña incorrecta');
    token = j.token;
    demo = false;
    try { sessionStorage.setItem('t', token); } catch (_) {}
    $('pw').value = '';
    enter();
  } catch (_) {
    demo = true;
    enter();
    toast('Modo demostración: aún no hay servidor conectado');
  }
}

if ($('go')) $('go').onclick = login;
if ($('pw')) $('pw').onkeydown = e => { if (e.key === 'Enter') login(); };
if ($('out')) $('out').onclick = () => { if (!dirty || confirm('Hay cambios sin guardar. ¿Salir?')) lock(); };
if ($('closeModal')) $('closeModal').onclick = () => { $('modal').hidden = true; };

if ($('save')) {
  $('save').onclick = async () => {
    if (demo) return toast('Modo demostración: conecta /api/admin en Vercel para guardar cambios reales');
    toast('Guardando…');
    try {
      await api('save', { content: C });
      mark(false);
      toast('Guardado. Tu página se actualizará en segundos.');
    } catch (err) {
      toast(err.message || 'Error al guardar');
    }
  };
}

addEventListener('beforeunload', e => {
  if (dirty) {
    e.preventDefault();
    e.returnValue = '';
  }
});

try {
  token = sessionStorage.getItem('t') || '';
  if (token) enter();
} catch (_) {}

// ID del contenedor superior donde se dibujan los botones Inicio, Bienvenida, etc.
const TABS_ID = 'tabs';

// Claves bloqueadas para evitar contaminación de prototipos (Prototype Pollution)
const FORBIDDEN_KEYS = new Set(['__proto__', 'prototype', 'constructor', '_sections']);

// Colores disponibles para los puntos indicadores de cada pestaña
const SECTION_COLORS = [
  { value: 'red', label: 'Rojo', hex: '#ef4444' },
  { value: 'blue', label: 'Azul', hex: '#3b82f6' },
  { value: 'purple', label: 'Morado', hex: '#a855f7' },
  { value: 'gold', label: 'Dorado', hex: '#eab308' },
  { value: 'green', label: 'Verde', hex: '#22c55e' }
];

// Estado local de la interfaz para abrir/cerrar formularios de creación
let uiState = {
  addingSection: false,
  addingField: false
};

/**
 * Escapa caracteres HTML completos para prevenir XSS al inyectar innerHTML.
 */
const esc = s =>
  String(s == null ? '' : s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

/**
 * Convierte cualquier texto ("Nueva Sección!") en un identificador seguro ("nueva_seccion").
 */
function slugify(text) {
  const clean = String(text || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');

  if (!clean || FORBIDDEN_KEYS.has(clean)) {
    return 'sec_' + Date.now().toString(36);
  }
  return clean;
}

/**
 * Lectura y escritura segura en rutas anidadas de C (ej. "custom.testimonios.titulo").
 */
function get(path) {
  if (!path || typeof path !== 'string') return '';
  return path.split('.').reduce((acc, key) => {
    if (FORBIDDEN_KEYS.has(key)) return '';
    return acc && acc[key] != null ? acc[key] : '';
  }, C);
}

function set(path, value) {
  if (!path || typeof path !== 'string') return;
  const keys = path.split('.').filter(k => k && !FORBIDDEN_KEYS.has(k));
  if (!keys.length) return;

  let ref = C;
  for (let i = 0; i < keys.length - 1; i++) {
    const k = keys[i];
    if (typeof ref[k] !== 'object' || ref[k] === null || Array.isArray(ref[k])) {
      ref[k] = {};
    }
    ref = ref[k];
  }
  ref[keys[keys.length - 1]] = value;
}

/**
 * IMPORTANTE: Llama a esta función cuando cargues los datos del servidor en enter().
 * Evita que un JSON antiguo sin `_sections` borre las secciones por defecto.
 */
function hydrateContent(serverData) {
  const base = serverData && typeof serverData === 'object' ? structuredClone(serverData) : {};
  const defaultIds = new Set(DEFAULT_SECTIONS.map(s => s.id));

  if (Array.isArray(base._sections) && base._sections.length > 0) {
    // Asegurar integridad mínima en cada sección cargada
    base._sections = base._sections
      .filter(s => s && typeof s === 'object' && s.id && s.label)
      .map(s => ({
        id: String(s.id),
        label: String(s.label),
        color: String(s.color || 'purple'),
        isCustom: s.isCustom ?? !defaultIds.has(s.id),
        fields: Array.isArray(s.fields) ? s.fields : []
      }));
  } else {
    base._sections = structuredClone(DEFAULT_SECTIONS).map(s => ({
      ...s,
      isCustom: false
    }));
  }

  C = base;
  if (cur >= C._sections.length) cur = 0;
}

/**
 * Crea una nueva sección en C._sections y activa la bandera de cambios sin guardar.
 */
function createSection(rawLabel, color = 'purple') {
  const label = String(rawLabel || '').trim();
  if (!label) {
    toast('Escribe un nombre para la sección.');
    return false;
  }

  hydrateContent(C);
  const baseSlug = slugify(label);
  let uniqueId = baseSlug;
  let counter = 2;

  while (C._sections.some(sec => sec.id.toLowerCase() === uniqueId.toLowerCase())) {
    uniqueId = `${baseSlug}_${counter++}`;
  }

  const validColor = SECTION_COLORS.some(c => c.value === color) ? color : 'purple';

  C._sections.push({
    id: uniqueId,
    label,
    color: validColor,
    isCustom: true,
    fields: []
  });

  cur = C._sections.length - 1;
  uiState.addingSection = false;
  uiState.addingField = true; // Abrir directo el creador de campos para la sección nueva
  mark(true);
  render();
  toast(`Sección "${label}" creada. Recuerda pulsar Guardar.`);
  return true;
}

/**
 * Elimina únicamente secciones personalizadas y limpia su nodo de datos en C.custom.
 */
function deleteCurrentSection() {
  const sec = C._sections?.[cur];
  if (!sec) return;

  if (!sec.isCustom) {
    toast('Las secciones base del sitio no se pueden eliminar.');
    return;
  }

  if (!confirm(`¿Eliminar la sección "${sec.label}" y todos sus campos?`)) return;

  if (C.custom && Object.prototype.hasOwnProperty.call(C.custom, sec.id)) {
    delete C.custom[sec.id];
  }

  C._sections.splice(cur, 1);
  cur = Math.max(0, cur - 1);
  mark(true);
  render();
  toast('Sección eliminada. Pulsa Guardar para aplicar.');
}

/**
 * Agrega un campo nuevo (texto corto, párrafo o imagen) a la sección activa.
 */
function addFieldToSection(rawLabel, type = 'text') {
  const sec = C._sections?.[cur];
  if (!sec) return false;

  const label = String(rawLabel || '').trim();
  if (!label) {
    toast('Escribe una etiqueta para el campo.');
    return false;
  }

  const allowedTypes = new Set(['text', 'textarea', 'image']);
  const finalType = allowedTypes.has(type) ? type : 'text';

  const secSlug = slugify(sec.id);
  const fieldSlug = slugify(label);
  let path = `custom.${secSlug}.${fieldSlug}`;
  let counter = 2;

  while (sec.fields.some(f => f.path === path)) {
    path = `custom.${secSlug}.${fieldSlug}_${counter++}`;
  }

  sec.fields.push({
    path,
    label,
    type: finalType,
    isCustom: true
  });

  // Inicializar clave vacía en el objeto C para mantener consistencia en el JSON
  if (get(path) === '') set(path, '');

  uiState.addingField = false;
  mark(true);
  render();
  toast(`Campo "${label}" añadido.`);
  return true;
}

/**
 * Elimina un campo personalizado dentro de la sección actual.
 */
function removeFieldFromSection(fieldIndex) {
  const sec = C._sections?.[cur];
  const field = sec?.fields?.[fieldIndex];
  if (!field) return;

  if (!field.isCustom && !sec.isCustom) {
    toast('Los campos originales de la plantilla están protegidos.');
    return;
  }

  if (!confirm(`¿Quitar el campo "${field.label}"?`)) return;

  sec.fields.splice(fieldIndex, 1);
  mark(true);
  render();
}

/**
 * Renderiza pestañas superiores + botón "+ Sección" y el panel de edición.
 */
function render() {
  if (!Array.isArray(C._sections) || !C._sections.length) {
    hydrateContent(C);
  }

  const tabsEl = $(TABS_ID);
  const panelEl = $('panel');
  if (!tabsEl || !panelEl) return;

  // 1. Dibujar barra de pestañas + botón de nueva sección
  tabsEl.innerHTML =
    C._sections
      .map((sec, idx) => {
        const activeClass = idx === cur ? 'active' : '';
        const dotColor = SECTION_COLORS.find(c => c.value === sec.color)?.hex || '#a855f7';
        return `
          <button type="button" class="tab-btn ${activeClass}" data-tab-idx="${idx}">
            <span class="tab-dot" style="background:${dotColor}"></span>
            ${esc(sec.label)}
          </button>
        `;
      })
      .join('') +
    `<button type="button" class="tab-btn tab-add-btn" data-action="toggle-add-section">
      + Nueva sección
    </button>`;

  const activeSec = C._sections[cur];
  if (!activeSec) return;

  // 2. Bloque desplegable para crear nueva sección
  const newSectionFormHTML = uiState.addingSection
    ? `
      <div class="builder-box">
        <div class="builder-header">Crear nueva sección</div>
        <div class="builder-row">
          <input id="new-sec-label" type="text" placeholder="Ej. Testimonios o Preguntas" maxlength="40" />
          <select id="new-sec-color">
            ${SECTION_COLORS.map(c => `<option value="${c.value}">${esc(c.label)}</option>`).join('')}
          </select>
          <button type="button" class="btn-primary-sm" data-action="confirm-add-section">Crear</button>
          <button type="button" class="btn-ghost-sm" data-action="cancel-add-section">Cancelar</button>
        </div>
      </div>
    `
    : '';

  // 3. Campos de la sección activa (compatibles con tus listeners data-p y data-up)
  const fieldsHTML = activeSec.fields.length
    ? activeSec.fields
        .map((f, fIdx) => {
          const val = get(f.path);
          const canDelete = f.isCustom || activeSec.isCustom;
          const deleteBtn = canDelete
            ? `<button type="button" class="field-del-btn" data-action="remove-field" data-fidx="${fIdx}" title="Eliminar campo">✕</button>`
            : '';

          if (f.type === 'image') {
            const previewUrl = typeof src === 'function' ? src(val) : val;
            return `
              <div class="field-group">
                <div class="field-label-row">
                  <label>${esc(f.label)}</label>
                  ${deleteBtn}
                </div>
                <div class="img-field-row">
                  <div class="img-thumb">
                    ${previewUrl ? `<img src="${esc(previewUrl)}" alt="${esc(f.label)}" />` : ''}
                  </div>
                  <label class="btn-upload">
                    Cambiar foto
                    <input type="file" accept="image/*" data-up="${esc(f.path)}" hidden />
                  </label>
                </div>
              </div>
            `;
          }

          if (f.type === 'textarea') {
            return `
              <div class="field-group">
                <div class="field-label-row">
                  <label>${esc(f.label)}</label>
                  ${deleteBtn}
                </div>
                <textarea rows="4" data-p="${esc(f.path)}">${esc(val)}</textarea>
              </div>
            `;
          }

          return `
            <div class="field-group">
              <div class="field-label-row">
                <label>${esc(f.label)}</label>
                ${deleteBtn}
              </div>
              <input type="text" value="${esc(val)}" data-p="${esc(f.path)}" />
            </div>
          `;
        })
        .join('')
    : `<p class="empty-fields-msg">Esta sección aún no tiene campos. Agrega el primero abajo.</p>`;

  // 4. Controles inferiores para agregar campos o borrar sección personalizada
  const addFieldHTML = uiState.addingField
    ? `
      <div class="builder-box">
        <div class="builder-header">Nuevo campo en "${esc(activeSec.label)}"</div>
        <div class="builder-row">
          <input id="new-field-label" type="text" placeholder="Ej. Subtítulo o Foto de portada" maxlength="50" />
          <select id="new-field-type">
            <option value="text">Texto corto</option>
            <option value="textarea">Párrafo / Texto largo</option>
            <option value="image">Imagen</option>
          </select>
          <button type="button" class="btn-primary-sm" data-action="confirm-add-field">Añadir campo</button>
          <button type="button" class="btn-ghost-sm" data-action="cancel-add-field">Cancelar</button>
        </div>
      </div>
    `
    : `
      <div class="section-actions-footer">
        <button type="button" class="btn-ghost-sm" data-action="toggle-add-field">+ Agregar campo</button>
        ${
          activeSec.isCustom
            ? `<button type="button" class="btn-danger-sm" data-action="delete-section">Eliminar sección</button>`
            : ''
        }
      </div>
    `;

  panelEl.innerHTML = newSectionFormHTML + fieldsHTML + addFieldHTML;
}

/**
 * Delegación única de eventos para pestañas y botones de estructura (sin onclick inline).
 */
document.addEventListener('click', e => {
  const tabBtn = e.target.closest('[data-tab-idx]');
  if (tabBtn) {
    cur = Number(tabBtn.dataset.tabIdx);
    uiState.addingField = false;
    render();
    return;
  }

  const actionBtn = e.target.closest('[data-action]');
  if (!actionBtn) return;

  const action = actionBtn.dataset.action;

  switch (action) {
    case 'toggle-add-section':
      uiState.addingSection = !uiState.addingSection;
      render();
      if (uiState.addingSection) $('new-sec-label')?.focus();
      break;

    case 'cancel-add-section':
      uiState.addingSection = false;
      render();
      break;

    case 'confirm-add-section':
      createSection($('new-sec-label')?.value, $('new-sec-color')?.value);
      break;

    case 'delete-section':
      deleteCurrentSection();
      break;

    case 'toggle-add-field':
      uiState.addingField = true;
      render();
      $('new-field-label')?.focus();
      break;

    case 'cancel-add-field':
      uiState.addingField = false;
      render();
      break;

    case 'confirm-add-field':
      addFieldToSection($('new-field-label')?.value, $('new-field-type')?.value);
      break;

    case 'remove-field':
      removeFieldFromSection(Number(actionBtn.dataset.fidx));
      break;
  }
});
