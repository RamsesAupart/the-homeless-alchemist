import { initializeApp } from "https://www.gstatic.com/firebasejs/11.1.0/firebase-app.js";
import { getFirestore, doc, getDoc, setDoc } from "https://www.gstatic.com/firebasejs/11.1.0/firebase-firestore.js";

// 2. Credenciales del proyecto Firebase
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

// Estructura inicial de secciones por defecto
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

const TABS_ID = 'tabs';
const FORBIDDEN_KEYS = new Set(['__proto__', 'prototype', 'constructor', '_sections']);
const SECTION_COLORS = [
  { value: 'red', label: 'Rojo', hex: '#ef4444' },
  { value: 'white', label: 'Blanco', hex: '#ffffff' },
  { value: 'blue', label: 'Azul', hex: '#3b82f6' },
  { value: 'purple', label: 'Morado', hex: '#a855f7' },
  { value: 'gold', label: 'Dorado', hex: '#eab308' },
  { value: 'green', label: 'Verde', hex: '#22c55e' }
];

let C = { _sections: structuredClone(DEFAULT_SECTIONS) };
let cur = 0, token = '', demo = false, dirty = false, pickFor = '';
let uiState = {
  addingSection: false,
  addingField: false
};

const $ = id => document.getElementById(id);

const esc = s =>
  String(s == null ? '' : s)
    .replace(/&/g, '&')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '"')
    .replace(/'/g, ''');

const src = p => !p ? '' : (/^data:|^https?:\/\//.test(p) ? p : '/' + p.replace(/^\/+/, ''));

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

/**
 * Hidrata y valida los datos cargados desde Firestore conservando las secciones base.
 */
function hydrateContent(serverData) {
  const base = serverData && typeof serverData === 'object' ? structuredClone(serverData) : {};
  const defaultIds = new Set(DEFAULT_SECTIONS.map(s => s.id));

  if (Array.isArray(base._sections) && base._sections.length > 0) {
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
  uiState.addingField = true;
  mark(true);
  render();
  toast(`Sección "${label}" creada. Recuerda pulsar Guardar.`);
  return true;
}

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

function addFieldToSection(rawLabel, type = 'text') {
  const sec = C._sections?.[cur];
  if (!sec) return false;

  const label = String(rawLabel || '').trim();
  if (!label) {
    toast('Escribe una etiqueta para el campo.');
    return false;
  }

  const allowedTypes = new Set(['text', 'textarea', 'image', 'h']);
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

  if (finalType !== 'h' && get(path) === '') set(path, '');

  uiState.addingField = false;
  mark(true);
  render();
  toast(`Campo "${label}" añadido.`);
  return true;
}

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
 * Renderiza pestañas superiores, formularios de secciones/campos y controles de edición.
 * Soporta tanto los tipos originales ('area', 'img', 'h') como los nuevos ('textarea', 'image').
 */
function render() {
  if (!Array.isArray(C._sections) || !C._sections.length) {
    hydrateContent(C);
  }

  const tabsEl = $(TABS_ID);
  const panelEl = $('panel');
  if (!tabsEl || !panelEl) return;

  // 1. Barra de pestañas
  tabsEl.innerHTML =
    C._sections
      .map((sec, idx) => {
        const isActive = idx === cur;
        const dotColor = SECTION_COLORS.find(c => c.value === sec.color)?.hex || '#a855f7';
        return `
          <button type="button" class="tab-btn ${isActive ? 'active on' : ''}" data-tab-idx="${idx}" style="--c:var(--${sec.color || 'white'})">
            <span class="tab-dot" style="background:${dotColor}"></span>
            ${esc(sec.label)}
          </button>
        `;
      })
      .join('') +
    `<button type="button" class="tab-btn tab-add-btn" data-action="toggle-add-section" style="--c:var(--gold);border-style:dashed">
      + Nueva sección
    </button>`;

  const activeSec = C._sections[cur];
  if (!activeSec) return;

  panelEl.style.setProperty('--c', `var(--${activeSec.color || 'white'})`);

  // 2. Formulario desplegable para crear nueva sección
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

  // 3. Campos de la sección activa
  const fieldsHTML = activeSec.fields.length
    ? activeSec.fields
        .map((f, fIdx) => {
          const val = get(f.path);
          const canDelete = f.isCustom || activeSec.isCustom;
          const deleteBtn = canDelete
            ? `<button type="button" class="field-del-btn" data-action="remove-field" data-fidx="${fIdx}" title="Eliminar campo">✕</button>`
            : '';

          if (f.type === 'h') {
            return `<h3>${esc(f.label)} ${deleteBtn}</h3>`;
          }

          if (f.type === 'image' || f.type === 'img') {
            const previewUrl = src(val);
            return `
              <div class="field-group">
                <div class="field-label-row">
                  <label>${esc(f.label)}</label>
                  ${deleteBtn}
                </div>
                <div class="im img-field-row">
                  <div class="pv img-thumb" style="background-image:url('${esc(previewUrl)}')">
                    ${previewUrl ? `<img src="${esc(previewUrl)}" alt="${esc(f.label)}" style="max-width:100%;max-height:120px;display:block" />` : ''}
                  </div>
                  <div class="bt">
                    <button type="button" class="up" data-act="pick:${esc(f.path)}">Elegir de la galería</button>
                    <label class="up btn-upload">
                      Subir nueva
                      <input type="file" accept="image/*" data-up="${esc(f.path)}" hidden />
                    </label>
                  </div>
                </div>
              </div>
            `;
          }

          if (f.type === 'textarea' || f.type === 'area') {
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

  // 4. Pie de acciones para agregar campos o borrar sección personalizada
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
            <option value="h">Encabezado divisor</option>
          </select>
          <button type="button" class="btn-primary-sm" data-action="confirm-add-field">Añadir campo</button>
          <button type="button" class="btn-ghost-sm" data-action="cancel-add-field">Cancelar</button>
        </div>
      </div>
    `
    : `
      <div class="section-actions-footer" style="margin-top:1rem;display:flex;gap:.5rem;flex-wrap:wrap">
        <button type="button" class="up btn-ghost-sm" data-action="toggle-add-field">+ Agregar campo</button>
        ${
          activeSec.isCustom
            ? `<button type="button" class="up btn-danger-sm" data-action="delete-section" style="border-color:var(--red,#e63946);color:var(--red,#ff6b6b)">Eliminar sección</button>`
            : ''
        }
      </div>
    `;

  panelEl.innerHTML = newSectionFormHTML + fieldsHTML + addFieldHTML;
}

// Eventos de edición de texto e imágenes en el panel
if ($('panel')) {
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
      const k = Math.min(1, 1000 / im.width);
      const c = document.createElement('canvas');
      c.width = Math.round(im.width * k);
      c.height = Math.round(im.height * k);
      c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
      const dataUrl = c.toDataURL('image/jpeg', 0.78);

      if (!demo && token) {
        try {
          const cleanName = f.name.replace(/\.[^.]+$/, '') + '.jpg';
          const r = await fetch('/api/admin?a=upload', {
            method: 'POST',
            headers: {
              'content-type': 'application/json',
              authorization: 'Bearer ' + token
            },
            body: JSON.stringify({ name: cleanName, data: dataUrl.split(',')[1] })
          });
          if (r.ok) {
            const j = await r.json();
            if (j && j.path) {
              set(p, j.path);
              mark(true);
              render();
              return toast('Foto subida. Pulsa Guardar.');
            }
          }
        } catch (_) {}
      }

      set(p, dataUrl);
      mark(true);
      render();
      toast('Foto lista. Pulsa Guardar para enviarla a Firestore.');
    } catch (err) {
      toast(err.message || 'No se pudo procesar la imagen');
    }
  };

  $('panel').onclick = e => {
    const btn = e.target.closest('[data-act]');
    if (!btn) return;
    const act = btn.dataset.act;
    if (act.startsWith('pick:')) {
      pickFor = act.slice(5);
      openGallery();
    }
  };
}

// Delegación global para pestañas y constructor de secciones/campos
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

async function openGallery() {
  const modal = $('modal');
  const grid = $('grid');
  if (!modal || !grid) return toast('No se encontró el contenedor de galería en el HTML');

  modal.hidden = false;
  grid.innerHTML = 'Cargando galería…';
  try {
    const r = await fetch('/api/admin?a=list', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        ...(token ? { authorization: 'Bearer ' + token } : {})
      },
      body: '{}'
    });
    if (!r.ok) throw new Error('Galería en servidor no disponible; usa el botón "Subir nueva".');
    const j = await r.json();
    const files = j.files || [];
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
    grid.innerHTML = esc(err.message || 'Usa "Subir nueva" para cargar imágenes directamente.');
  }
}

function lock() {
  if ($('app')) $('app').hidden = true;
  if ($('login')) $('login').hidden = false;
  token = '';
  try { sessionStorage.removeItem('t'); } catch (_) {}
}

/**
 * Revisa recursivamente el objeto de contenido para bloquear URLs peligrosas
 * (javascript:, vbscript:, data:text/html, etc.) antes de guardar en Firestore.
 */
function validarUrlsEnObjeto(obj, ruta = '') {
  const ESQUEMA_PELIGROSO = /^\s*(javascript|vbscript|file):/i;
  const DATA_NO_IMAGEN = /^\s*data:(?!image\/(png|jpe?g|webp|gif);base64,)/i;

  if (typeof obj === 'string') {
    if (ESQUEMA_PELIGROSO.test(obj) || DATA_NO_IMAGEN.test(obj)) {
      return { ok: false, ruta: ruta || 'campo desconocido', valor: obj.slice(0, 40) };
    }
    return { ok: true };
  }

  if (Array.isArray(obj)) {
    for (let i = 0; i < obj.length; i++) {
      const res = validarUrlsEnObjeto(obj[i], `${ruta}[${i}]`);
      if (!res.ok) return res;
    }
    return { ok: true };
  }

  if (obj && typeof obj === 'object') {
    for (const [k, v] of Object.entries(obj)) {
      if (FORBIDDEN_KEYS.has(k) && k !== '_sections') continue;
      const res = validarUrlsEnObjeto(v, ruta ? `${ruta}.${k}` : k);
      if (!res.ok) return res;
    }
  }

  return { ok: true };
}

/**
 * Guarda el contenido en Firestore previa validación de seguridad de URLs.
 */
async function save() {
  const saveBtn = $('save');
  if (saveBtn) saveBtn.disabled = true;

  try {
    const check = validarUrlsEnObjeto(C);
    if (!check.ok) {
      toast(`Guardado bloqueado: enlace no permitido en "${check.ruta}".`);
      return false;
    }

    toast('Guardando cambios…');
    await setDoc(contenidoRef, C);
    mark(false);
    toast('Cambios guardados correctamente en Firestore.');
    return true;
  } catch (err) {
    console.error('Error al guardar en Firestore:', err);
    toast(err.message || 'No se pudo guardar en Firestore.');
    return false;
  } finally {
    if (saveBtn) saveBtn.disabled = false;
  }
}

/**
 * Carga inicial del panel leyendo directamente doc(db, "sitio", "contenido") en Firestore
 */
async function enter() {
  if ($('login')) $('login').hidden = true;
  if ($('app')) $('app').hidden = false;

  try {
    const snap = await getDoc(contenidoRef);

    if (snap.exists()) {
      const data = snap.data();
      hydrateContent(data);
    } else {
      hydrateContent({});
    }
  } catch (err) {
    console.error('Error al cargar desde Firestore:', err);
    toast('No se pudo leer Firestore; se cargó la estructura base.');
    hydrateContent({});
  }

  render();
}

async function login() {
  demo = false;
  token = 'firestore-direct';
  try {
    sessionStorage.setItem('t', token);
  } catch (_) {}
  await enter();
}

// Eventos de barra superior y modal
if ($('save')) $('save').onclick = save;
if ($('logout')) $('logout').onclick = lock;
if ($('go')) $('go').onclick = login;
if ($('close')) {
  $('close').onclick = () => {
    if ($('modal')) $('modal').hidden = true;
  };
}

// Aviso antes de salir si hay cambios sin guardar
window.addEventListener('beforeunload', e => {
  if (dirty) {
    e.preventDefault();
    e.returnValue = '';
  }
});

// Arranque automático si ya había sesión activa en esta pestaña
try {
  const savedToken = sessionStorage.getItem('t');
  if (savedToken) {
    token = savedToken;
    enter();
  }
} catch (_) {
};
