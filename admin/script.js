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

async function api(a, body) {
  const r = await fetch('/api/admin?a=' + a, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'authorization': 'Bearer ' + token
    },
    body: JSON.stringify(body)
  });
  let j = {};
  try { j = await r.json(); } catch (_) {}
  if (!r.ok) {
    if (r.status === 401 && a !== 'login') lock();
    throw new Error(j.error || 'Error de comunicación con el servidor');
  }
  return j;
}

function lock() {
  $('app').hidden = true;
  $('login').hidden = false;
  token = '';
  try { sessionStorage.removeItem('t'); } catch (_) {}
}

async function enter() {
  $('login').hidden = true;
  $('app').hidden = false;
  try {
    const r = await fetch('/content.json', { cache: 'no-cache' });
    if (r.ok) {
      const data = await r.json();
      C = (data && typeof data === 'object') ? data : {};
    } else {
      C = {};
    }
  } catch (_) {
    C = {};
  }

  if (!Array.isArray(C._sections) || !C._sections.length) {
    C._sections = structuredClone(DEFAULT_SECTIONS);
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
