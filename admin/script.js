// Panel de administración. Los datos se guardan en content.json mediante /api/admin.
const DEFAULT_CONTENT = {
  home: { discountBanner: "", title: "", phrase1: "", phrase2: "" },
  welcome: { title: "", subtitle1: "", text1: "", subtitle2: "", text2: "" },
  video: { youtubeId: "" },
  events: [{ title: "", subtitle: "", image: "" }],
  collection: [{ title: "", subtitle: "", image: "" }],
  gallery: [{ url: "", caption: "" }],
  store: [{ name: "", price: "", description: "", image: "" }],
  contact: { email: "", phone: "" }
};

const SECTIONS = [
  { title: "Inicio", color: "red", fields: [
    ["home.discountBanner", "Banner promocional"],
    ["home.title", "Título principal"],
    ["home.phrase1", "Frase 1"],
    ["home.phrase2", "Frase 2"]
  ]},
  { title: "Bienvenida", color: "blue", fields: [
    ["welcome.title", "Título"],
    ["welcome.subtitle1", "Subtítulo 1"],
    ["welcome.text1", "Texto 1", "area"],
    ["welcome.subtitle2", "Subtítulo 2"],
    ["welcome.text2", "Texto 2", "area"]
  ]},
  { title: "Video", color: "gold", fields: [
    ["video.youtubeId", "ID del video de YouTube"]
  ]},
  { title: "Eventos", color: "white", fields: [
    ["events.0.title", "Título del evento"],
    ["events.0.subtitle", "Descripción del evento"],
    ["events.0.image", "Imagen del evento", "image"]
  ]},
  { title: "Colección", color: "red", fields: [
    ["collection.0.title", "Título del producto"],
    ["collection.0.subtitle", "Descripción"],
    ["collection.0.image", "Imagen", "image"]
  ]},
  { title: "Galería", color: "blue", fields: [
    ["gallery.0.url", "Imagen de galería", "image"],
    ["gallery.0.caption", "Descripción de imagen"]
  ]},
  { title: "Tienda", color: "gold", fields: [
    ["store.0.name", "Nombre del producto"],
    ["store.0.price", "Precio"],
    ["store.0.description", "Descripción", "area"],
    ["store.0.image", "Imagen del producto", "image"]
  ]},
  { title: "Contacto", color: "white", fields: [
    ["contact.email", "Correo electrónico"],
    ["contact.phone", "Teléfono"]
  ]}
];

let content = structuredClone(DEFAULT_CONTENT);
let activeSection = 0;
let token = "";
let dirty = false;

const $ = id => document.getElementById(id);
const escapeHtml = value => String(value ?? "").replace(/[&<>"']/g, char => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
}[char]));

function getValue(path) {
  return path.split(".").reduce((value, key) => value == null ? undefined : value[key], content) ?? "";
}

function setValue(path, value) {
  const keys = path.split(".");
  let target = content;
  for (const key of keys.slice(0, -1)) {
    if (target[key] == null || typeof target[key] !== "object") target[key] = {};
    target = target[key];
  }
  target[keys[keys.length - 1]] = value;
}

function imageSource(value) {
  if (!value) return "";
  return /^(https?:\/\/|data:)/i.test(value) ? value : "/" + String(value).replace(/^\/+/, "");
}

function showToast(message) {
  const toast = $("toast");
  toast.textContent = message;
  toast.hidden = false;
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => { toast.hidden = true; }, 3200);
}

function markDirty(value) {
  dirty = value;
  $("save").classList.toggle("dirty", value);
}

function normalizeContent(data) {
  const base = structuredClone(DEFAULT_CONTENT);
  if (!data || typeof data !== "object" || Array.isArray(data)) return base;
  return {
    ...base,
    ...data,
    home: { ...base.home, ...(data.home || {}) },
    welcome: { ...base.welcome, ...(data.welcome || {}) },
    video: { ...base.video, ...(data.video || {}) },
    events: Array.isArray(data.events) && data.events.length ? data.events : base.events,
    collection: Array.isArray(data.collection) && data.collection.length ? data.collection : base.collection,
    gallery: Array.isArray(data.gallery) && data.gallery.length ? data.gallery : base.gallery,
    store: Array.isArray(data.store) && data.store.length ? data.store : base.store,
    contact: { ...base.contact, ...(data.contact || {}) }
  };
}

function render() {
  $("tabs").innerHTML = SECTIONS.map((section, index) =>
    `<button type="button" data-tab="${index}" class="${index === activeSection ? "on" : ""}" style="--c:var(--${section.color})">${escapeHtml(section.title)}</button>`
  ).join("");

  const section = SECTIONS[activeSection];
  const panel = $("panel");
  panel.style.setProperty("--c", `var(--${section.color})`);
  panel.innerHTML = section.fields.map(([path, label, type]) => {
    const value = getValue(path);
    if (type === "image") {
      const url = imageSource(value);
      return `<div class="field-group"><label>${escapeHtml(label)}</label><div class="im"><div class="pv" style="background-image:url('${escapeHtml(url)}')"></div><label class="up">Subir imagen<input type="file" accept="image/*" data-upload="${escapeHtml(path)}" hidden></label></div></div>`;
    }
    if (type === "area") {
      return `<label>${escapeHtml(label)}<textarea rows="4" data-path="${escapeHtml(path)}">${escapeHtml(value)}</textarea></label>`;
    }
    return `<label>${escapeHtml(label)}<input type="text" data-path="${escapeHtml(path)}" value="${escapeHtml(value)}"></label>`;
  }).join("");
}

async function api(action, payload = {}) {
  const response = await fetch("/api/admin?a=" + encodeURIComponent(action), {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ ...payload, token })
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) {
    if (response.status === 401 && action !== "login") lock();
    throw new Error(result.error || "No se pudo completar la operación.");
  }
  return result;
}

function lock() {
  $("app").hidden = true;
  $("login").hidden = false;
  token = "";
  try { sessionStorage.removeItem("t"); } catch (_) {}
}

async function enter() {
  $("login").hidden = true;
  $("app").hidden = false;
  try {
    const response = await fetch("/content.json", { cache: "no-store" });
    if (!response.ok) throw new Error("No se pudo leer content.json");
    content = normalizeContent(await response.json());
  } catch (error) {
    content = structuredClone(DEFAULT_CONTENT);
    showToast("No se pudo cargar el contenido existente. Se muestran campos vacíos.");
  }
  markDirty(false);
  render();
}

async function login() {
  const password = $("pw").value;
  if (!password) return;
  try {
    const response = await fetch("/api/admin?a=login", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ password })
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(result.error || "No se pudo iniciar sesión.");
    token = result.token;
    try { sessionStorage.setItem("t", token); } catch (_) {}
    $("pw").value = "";
    await enter();
  } catch (error) {
    showToast(error.message || "No se pudo conectar con el servidor.");
  }
}

$("tabs").addEventListener("click", event => {
  const button = event.target.closest("[data-tab]");
  if (!button) return;
  activeSection = Number(button.dataset.tab);
  render();
});

$("panel").addEventListener("input", event => {
  const path = event.target.dataset.path;
  if (!path) return;
  setValue(path, event.target.value);
  markDirty(true);
});

$("panel").addEventListener("change", async event => {
  const path = event.target.dataset.upload;
  const file = event.target.files?.[0];
  if (!path || !file) return;
  event.target.value = "";
  showToast("Preparando imagen…");
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, 1400 / bitmap.width);
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext("2d").drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL("image/jpeg", 0.82);
    const result = await api("upload", {
      name: file.name.replace(/\.[^.]+$/, ""),
      data: dataUrl.split(",")[1]
    });
    setValue(path, result.path);
    markDirty(true);
    render();
    showToast("Imagen subida. Pulsa Guardar para aplicar el cambio.");
  } catch (error) {
    showToast(error.message || "No se pudo subir la imagen.");
  }
});

$("go").addEventListener("click", login);
$("pw").addEventListener("keydown", event => { if (event.key === "Enter") login(); });
$("out").addEventListener("click", () => {
  if (!dirty || confirm("Hay cambios sin guardar. ¿Quieres salir?")) lock();
});
$("save").addEventListener("click", async () => {
  showToast("Guardando cambios…");
  try {
    await api("save", { content });
    markDirty(false);
    showToast("Contenido guardado en GitHub.");
  } catch (error) {
    showToast(error.message || "No se pudieron guardar los cambios.");
  }
});

window.addEventListener("beforeunload", event => {
  if (!dirty) return;
  event.preventDefault();
  event.returnValue = "";
});

try {
  token = sessionStorage.getItem("t") || "";
  if (token) enter();
} catch (_) {}
