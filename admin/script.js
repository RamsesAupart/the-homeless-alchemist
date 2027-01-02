/* Static Admin Studio for The Homeless Alchemist (v2).
 * Zero-backend editor: uses shared/schema.js, shared/renderer.js,
 * client-side Canvas WebP conversion, and GitHub Contents API commits.
 */
(function (root) {
  'use strict';

  const DRAFT_KEY = 'alchemist_admin_draft_v2';
  const SESSION_TOKEN_KEY = 'alchemist_admin_session_v2';
  const LOGIN_API_URL = '/api/login';
  const schema = root.AlchemistSchema;
  const renderer = root.AlchemistRenderer;
  const mediaWebp = root.AlchemistMediaWebp;
  const gh = root.AlchemistGitHub;

  const state = {
    content: null,
    activeTab: 'sections',
    activeSectionId: 'hero',
    previewVisible: true,
    previewViewport: 'desktop',
    previewScope: 'all',
    dirty: false,
    busy: false,
    pendingUploads: new Map(), // path -> { path, base64, objectUrl, originalSize, webpSize, savingsPercent, width, height }
    ghConfig: gh.loadConfig(),
    ghToken: '',
    ghStatus: null,
    modalCallback: null,
    modalCancel: null,
    previewReady: false,
    // The Lienzo is a view inside the section editor screen, not a
    // separate tab: canvasOn shows the canvas iframe in the preview pane,
    // and sectionSubTab picks which part of that screen the editor shows
    // (Formulario | Capas | Inspector) — the canvas tools are part of the
    // form screen, at the same level as the form itself.
    canvasOn: false,
    sectionSubTab: 'form',
    canvasController: null,
    // Undo ("Deshacer") for form edits: snapshots of state.content, one
    // per saved change (same after-change pattern as the canvas draft
    // stack in canvas.js). The header button undoes whichever side
    // changed last — form or canvas — so one button covers both.
    undoStack: [],
    undoLastAt: 0
  };

  state.ghToken = gh.loadToken(state.ghConfig.storageMode);

  const $ = id => document.getElementById(id);

  function showToast(message, isError) {
    const toast = $('toast');
    if (!toast) return;
    toast.textContent = message;
    toast.style.borderColor = isError ? 'var(--adm-danger)' : 'var(--adm-gold)';
    toast.hidden = false;
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => {
      toast.hidden = true;
    }, 4200);
  }

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (typeof text === 'string' && text.length) node.textContent = text;
    return node;
  }

  function makeField(labelText, inputNode) {
    const label = el('label', 'field');
    label.appendChild(document.createTextNode(labelText));
    label.appendChild(inputNode);
    return label;
  }

  function makeInput(type, value, onInput, placeholder) {
    const input = document.createElement('input');
    input.type = type || 'text';
    input.value = value == null ? '' : String(value);
    if (placeholder) input.placeholder = placeholder;
    input.addEventListener('input', () => onInput(input.value, input));
    return input;
  }

  function makeTextarea(value, onInput, placeholder) {
    const ta = document.createElement('textarea');
    ta.value = value == null ? '' : String(value);
    if (placeholder) ta.placeholder = placeholder;
    ta.addEventListener('input', () => onInput(ta.value, ta));
    return ta;
  }

  function makeSelect(options, value, onChange) {
    const sel = document.createElement('select');
    options.forEach(opt => {
      const o = document.createElement('option');
      o.value = opt.value;
      o.textContent = opt.label;
      if (opt.value === value) o.selected = true;
      sel.appendChild(o);
    });
    sel.addEventListener('change', () => onChange(sel.value));
    return sel;
  }

  function makeCheckbox(labelText, checked, onChange) {
    const label = el('label', 'field inline');
    const cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.checked = Boolean(checked);
    cb.addEventListener('change', () => onChange(cb.checked));
    label.appendChild(cb);
    label.appendChild(document.createTextNode(labelText));
    return label;
  }

  // Spanish labels for the button-extra icon picker. The values come from
  // shared/schema.js (BUTTON_ICONS); '' means no icon.
  const BUTTON_ICON_LABELS = { facebook: 'Facebook', youtube: 'YouTube', whatsapp: 'WhatsApp', shovel: 'Pala', cart: 'Carrito', play: 'Reproducir', mail: 'Correo', phone: 'Teléfono', star: 'Estrella', heart: 'Corazón' };
  function buttonIconOptions() {
    return [{ value: '', label: 'Sin icono' }].concat(
      (schema.BUTTON_ICONS || []).map(v => ({ value: v, label: BUTTON_ICON_LABELS[v] || v }))
    );
  }

  // Spanish labels for the button style dropdowns in the section form.
  const BUTTON_STYLE_LABELS = { gold: 'Dorado', dark: 'Oscuro', light: 'Claro', ghost: 'Fantasma' };
  const BUTTON_SIZE_LABELS = { small: 'Pequeño', medium: 'Mediano', large: 'Grande' };
  const BUTTON_SHAPE_LABELS = { pill: 'Redondeado', soft: 'Suave', square: 'Cuadrado', round: 'Redonda' };
  const BUTTON_SHADOW_LABELS = { none: 'Sin sombra', soft: 'Suave', strong: 'Fuerte', striped: 'Rayada', glow: 'Brillo dorado', lift: 'Elevada' };
  function buttonStyleOptions(list, labels) {
    return (list || []).map(v => ({ value: v, label: (labels && labels[v]) || v }));
  }

  // Color-scale picker for a button (native <input type=color>) + a
  // "Quitar" button that clears the custom color (falls back to the style).
  function makeColorInput(value, fallback, onChange) {
    const wrap = el('div', 'topbar-actions');
    const input = makeInput('color', value || fallback || '#d4a82a', val => onChange(val));
    wrap.appendChild(input);
    const clear = el('button', 'btn small', value ? 'Quitar color' : 'Sin color propio');
    clear.type = 'button';
    clear.onclick = () => onChange('');
    wrap.appendChild(clear);
    return wrap;
  }

  // Opacity slider (0-100%) with a live % readout.
  function makeRangeInput(value, onChange) {
    const wrap = el('div', 'topbar-actions');
    const input = document.createElement('input');
    input.type = 'range';
    input.min = '0';
    input.max = '100';
    input.step = '1';
    const start = value === undefined || value === null || value === '' ? 100 : value;
    input.value = String(start);
    const out = el('span', '', input.value + '%');
    input.addEventListener('input', () => {
      out.textContent = input.value + '%';
      onChange(Number(input.value));
    });
    wrap.appendChild(input);
    wrap.appendChild(out);
    return wrap;
  }

  function siteBaseUrl() {
    const dir = location.href.endsWith('/') ? location.href : location.href + '/';
    return new URL('../', dir).href;
  }

  function resolvePreviewThumb(src) {
    const clean = String(src || '').trim();
    if (!clean) return '';
    const staged = state.pendingUploads.get(clean);
    if (staged && staged.objectUrl) return staged.objectUrl;
    if (/^(?:https?:|blob:)/i.test(clean)) return clean;
    return siteBaseUrl() + clean.replace(/^\/+/, '');
  }

  function registerMediaInContent(path, alt, sectionId) {
    if (!state.content || !path) return;
    if (!Array.isArray(state.content.media)) state.content.media = [];
    const exists = state.content.media.find(m => m.src === path);
    if (exists) {
      if (alt) exists.alt = alt;
      return;
    }
    state.content.media.push({
      id: 'media-' + (state.content.media.length + 1) + '-' + Date.now().toString(36),
      src: path,
      alt: alt || '',
      section: sectionId || state.activeSectionId || 'general',
      format: schema.detectImageFormat(path),
      external: schema.isExternalUrl(path)
    });
  }

  function saveLocalDraft() {
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(state.content));
    } catch (_) {}
  }

  function clearLocalDraft() {
    try {
      localStorage.removeItem(DRAFT_KEY);
    } catch (_) {}
    const banner = $('draft-banner');
    if (banner) banner.hidden = true;
  }

  // Pending canvas-draft changes also count as "cambios sin publicar" in
  // the main header — not only the form edits. When the canvas was never
  // opened in this session, a draft saved earlier (same browser) still
  // counts: the header must not claim "Sin cambios pendientes" while the
  // lienzo holds unapplied changes.
  function canvasPendingCount() {
    if (state.canvasController) {
      try { return state.canvasController.getPendingCount(); } catch (_) { return 0; }
    }
    if (!root.AlchemistCanvas || !state.content) return 0;
    try {
      const raw = localStorage.getItem(root.AlchemistCanvas.CANVAS_DRAFT_KEY);
      if (!raw) return 0;
      const parsed = JSON.parse(raw);
      if (!parsed || !parsed.content) return 0;
      return root.AlchemistCanvas.getPendingChanges(state.content, parsed.content).length;
    } catch (_) { return 0; }
  }

  function updateStatusBadges() {
    const dirtyBadge = $('dirty-badge');
    if (dirtyBadge) {
      const pendingCount = state.pendingUploads.size;
      const canvasPending = canvasPendingCount();
      if (state.dirty || pendingCount > 0 || canvasPending > 0) {
        dirtyBadge.className = 'badge warn';
        dirtyBadge.textContent = pendingCount
          ? 'Cambios pendientes (' + pendingCount + ' .webp por subir)'
          : 'Cambios sin publicar';
      } else {
        dirtyBadge.className = 'badge ok';
        dirtyBadge.textContent = 'Sin cambios pendientes';
      }
    }

    const ghBadge = $('gh-badge');
    if (ghBadge) {
      if (state.ghToken) {
        ghBadge.className = 'badge ok';
        ghBadge.textContent =
          'GitHub: ' + state.ghConfig.owner + '/' + state.ghConfig.repo + '@' + state.ghConfig.branch;
      } else {
        ghBadge.className = 'badge';
        ghBadge.textContent = 'GitHub: sin token';
      }
    }

    const pubBtn = $('btn-publish-top');
    if (pubBtn) pubBtn.disabled = state.busy;
    refreshUndoButton();
  }

  function markDirty(shouldRenderForm) {
    state.dirty = true;
    saveLocalDraft();
    pushFormUndoSnapshot();
    // The canvas preview follows form edits: when its draft holds no
    // changes of its own it re-copies from the site (see syncWithSite).
    if (state.canvasController && typeof state.canvasController.syncWithSite === 'function') {
      state.canvasController.syncWithSite();
    }
    updateStatusBadges();
    renderPreview();
    if (shouldRenderForm) renderActiveTab();
  }

  function pushFormUndoSnapshot() {
    if (!state.content) return;
    const snap = JSON.stringify(state.content);
    const last = state.undoStack[state.undoStack.length - 1];
    if (last && last.hash === snap) return;
    state.undoStack.push({ content: JSON.parse(snap), hash: snap, at: Date.now() });
    if (state.undoStack.length > 50) state.undoStack.splice(0, state.undoStack.length - 50);
    state.undoLastAt = Date.now();
  }

  function resetFormUndoStack() {
    state.undoStack = state.content
      ? [{ content: JSON.parse(JSON.stringify(state.content)), hash: JSON.stringify(state.content), at: 0 }]
      : [];
  }

  function refreshUndoButton() {
    const btn = $('btn-undo-top');
    if (!btn) return;
    const canvasCan = state.canvasController && typeof state.canvasController.canUndo === 'function'
      ? state.canvasController.canUndo() : false;
    btn.disabled = !(state.undoStack.length >= 2 || canvasCan);
  }

  // "Deshacer": one step back, whichever side changed last — the canvas
  // draft or the form. Returns true when something was undone.
  function undoLastChange() {
    const ctrl = state.canvasController;
    const canvasCan = ctrl && typeof ctrl.canUndo === 'function' ? ctrl.canUndo() : false;
    const canvasAt = ctrl && typeof ctrl.lastChangeAt === 'function' ? ctrl.lastChangeAt() : 0;
    if (canvasCan && canvasAt >= state.undoLastAt) {
      const done = ctrl.undo();
      refreshUndoButton();
      return done;
    }
    if (state.undoStack.length < 2) {
      showToast('No hay cambios que deshacer.');
      return false;
    }
    state.undoStack.pop();
    const prev = state.undoStack[state.undoStack.length - 1];
    state.content = JSON.parse(JSON.stringify(prev.content));
    state.undoLastAt = Date.now();
    state.dirty = true;
    saveLocalDraft();
    if (state.canvasController && typeof state.canvasController.syncWithSite === 'function') {
      state.canvasController.syncWithSite();
    }
    updateStatusBadges();
    renderActiveTab();
    renderPreview();
    showToast('Se deshizo el último cambio.');
    return true;
  }

  function buildPreviewDocumentClone(sourceContent) {
    const copy = JSON.parse(JSON.stringify(sourceContent || state.content));
    const mapSrc = value => {
      const staged = state.pendingUploads.get(String(value || '').trim());
      return staged ? staged.objectUrl : value;
    };

    if (copy.site && copy.site.brand) {
      copy.site.brand.logoSrc = mapSrc(copy.site.brand.logoSrc);
    }

    (copy.sections || []).forEach(sec => {
      const d = sec.data || {};
      if (Array.isArray(d.slides)) d.slides.forEach(s => { if (s) s.src = mapSrc(s.src); });
      if (d.banner) d.banner.src = mapSrc(d.banner.src);
      if (d.image) d.image.src = mapSrc(d.image.src);
      if (Array.isArray(d.images)) d.images.forEach(img => { if (img) img.src = mapSrc(img.src); });
      if (Array.isArray(d.items)) {
        d.items.forEach(item => {
          if (item && item.image) item.image.src = mapSrc(item.image.src);
          else if (item && item.src) item.src = mapSrc(item.src);
        });
      }
      if (Array.isArray(sec.extras)) {
        sec.extras.forEach(ex => { if (ex && ex.src) ex.src = mapSrc(ex.src); });
      }
    });

    return copy;
  }

  function ensurePreviewFrameReady(onReady) {
    const frame = $('preview-frame');
    if (!frame) return;
    if (state.previewReady && frame.contentDocument && frame.contentDocument.getElementById('preview-app')) {
      onReady(frame.contentDocument);
      return;
    }

    const base = siteBaseUrl();
    const html = [
      '<!DOCTYPE html>',
      '<html lang="en"><head>',
      '<meta charset="utf-8">',
      '<meta name="viewport" content="width=device-width,initial-scale=1">',
      '<base href="' + base.replace(/"/g, '&quot;') + '">',
      '<link rel="preconnect" href="https://fonts.googleapis.com">',
      '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>',
      '<link href="https://fonts.googleapis.com/css2?family=Rubik:wght@700;800&family=Special+Elite&family=Work+Sans:wght@400;500;600;700&display=swap" rel="stylesheet">',
      '<link rel="stylesheet" href="shared/public.css">',
      '</head><body><div id="preview-app"></div></body></html>'
    ].join('');

    frame.onload = () => {
      state.previewReady = true;
      if (frame.contentDocument) onReady(frame.contentDocument);
    };
    frame.srcdoc = html;
  }

  // The preview tab is 100% read-only: it only shows state.content.
  // No interactions are wired inside it (no menu, dots or gallery
  // controls); the live site keeps those, and the canvas has its own.
  function renderPreview() {
    if (!state.content || !state.previewVisible) return;
    ensurePreviewFrameReady(doc => {
      const mount = doc.getElementById('preview-app');
      if (!mount) return;
      const previewContent = buildPreviewDocumentClone();
      renderer.renderSite(previewContent, mount, {
        document: doc,
        assetBase: '',
        eagerMedia: true,
        showCookies: false,
        onlySectionId: state.previewScope === 'section' ? state.activeSectionId : null
      });
    });
  }

  async function handleWebpConversion(file, sectionId, altText, onDone) {
    try {
      const converted = await mediaWebp.convertFileToWebp(file, {
        maxWidth: 1600,
        maxHeight: 1600,
        quality: 0.82
      });
      state.pendingUploads.set(converted.path, converted);
      registerMediaInContent(converted.path, altText || converted.originalName, sectionId);
      showToast(
        'Convertido a WebP: ' +
          mediaWebp.formatBytes(converted.originalSize) +
          ' → ' +
          mediaWebp.formatBytes(converted.webpSize) +
          ' (' +
          (converted.savingsPercent >= 0 ? '-' + converted.savingsPercent : '+' + Math.abs(converted.savingsPercent)) +
          '%)'
      );
      if (typeof onDone === 'function') onDone(converted);
      markDirty(true);
    } catch (err) {
      showToast(err && err.message ? err.message : 'Error al convertir a WebP', true);
    }
  }

  function openMediaModal(onPick, onCancel) {
    state.modalCallback = onPick;
    state.modalCancel = typeof onCancel === 'function' ? onCancel : null;
    const modal = $('media-modal');
    const grid = $('media-modal-grid');
    if (!modal || !grid) return;
    grid.textContent = '';

    const items = [];
    const seen = new Set();

    state.pendingUploads.forEach(up => {
      seen.add(up.path);
      items.push({ src: up.path, alt: up.originalName, badge: 'Nuevo .webp' });
    });

    (state.content.media || []).forEach(m => {
      if (!m || !m.src || seen.has(m.src)) return;
      seen.add(m.src);
      items.push({ src: m.src, alt: m.alt || '', badge: m.format || '' });
    });

    if (!items.length) {
      grid.appendChild(el('p', '', 'No hay imágenes registradas todavía.'));
    } else {
      items.forEach(item => {
        const tile = el('div', 'media-tile');
        const img = document.createElement('img');
        img.src = resolvePreviewThumb(item.src);
        img.alt = item.alt || item.src;
        img.loading = 'lazy';
        tile.appendChild(img);

        const body = el('div', 'media-tile-body');
        body.appendChild(el('code', '', item.src));
        if (item.badge) body.appendChild(el('span', 'badge', item.badge));
        const pickBtn = el('button', 'btn small primary', 'Usar imagen');
        pickBtn.type = 'button';
        pickBtn.onclick = () => {
          modal.hidden = true;
          state.modalCancel = null;
          if (typeof state.modalCallback === 'function') state.modalCallback(item.src, item.alt);
        };
        body.appendChild(pickBtn);
        tile.appendChild(body);
        grid.appendChild(tile);
      });
    }

    modal.hidden = false;
  }

  function buildImageControl(opts) {
    const box = el('div', 'subcard');
    if (opts.title) {
      const head = el('div', 'subcard-head');
      head.appendChild(el('strong', '', opts.title));
      box.appendChild(head);
    }

    const row = el('div', 'media-picker-row');
    const thumb = el('img', 'thumb');
    thumb.alt = opts.alt || 'Vista previa';
    thumb.src = resolvePreviewThumb(opts.src) || 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw==';
    row.appendChild(thumb);

    const fields = el('div', 'field-grid');
    fields.appendChild(
      makeField(
        'Ruta / URL de imagen',
        makeInput('text', opts.src || '', val => {
          thumb.src = resolvePreviewThumb(val) || thumb.src;
          opts.onChangeSrc(val.trim());
          markDirty(false);
        })
      )
    );

    if (typeof opts.onChangeAlt === 'function') {
      fields.appendChild(
        makeField(
          'Texto alternativo (alt)',
          makeInput('text', opts.alt || '', val => {
            opts.onChangeAlt(val);
            markDirty(false);
          })
        )
      );
    }

    const actions = el('div', 'media-actions');
    const uploadLabel = el('label', 'btn small primary file-label');
    uploadLabel.appendChild(document.createTextNode('Subir y convertir a .webp'));
    const fileInput = document.createElement('input');
    fileInput.type = 'file';
    fileInput.accept = 'image/*';
    fileInput.onchange = async () => {
      const file = fileInput.files && fileInput.files[0];
      if (!file) return;
      await handleWebpConversion(file, opts.sectionId, opts.alt || '', converted => {
        opts.onChangeSrc(converted.path);
      });
    };
    uploadLabel.appendChild(fileInput);
    actions.appendChild(uploadLabel);

    const pickBtn = el('button', 'btn small', 'Elegir de biblioteca');
    pickBtn.type = 'button';
    pickBtn.onclick = () => {
      openMediaModal((pickedSrc, pickedAlt) => {
        opts.onChangeSrc(pickedSrc);
        if (typeof opts.onChangeAlt === 'function' && !opts.alt && pickedAlt) {
          opts.onChangeAlt(pickedAlt);
        }
        markDirty(true);
      });
    };
    actions.appendChild(pickBtn);
    fields.appendChild(actions);

    row.appendChild(fields);
    box.appendChild(row);
    return box;
  }

  function buildVideoControl(label, videoObj, defaultTitle, onChange) {
    const box = el('div', 'subcard');
    const currentUrl = videoObj && videoObj.url ? videoObj.url : '';
    const status = el('div', 'status-note');

    const updateStatus = raw => {
      const val = String(raw || '').trim();
      if (!val) {
        status.className = 'status-note';
        status.textContent = 'Sin video asignado. Solo enlaces externos de YouTube o Vimeo.';
        return;
      }
      const parsed = schema.parseExternalVideo(val, defaultTitle);
      if (parsed) {
        status.className = 'status-note ok';
        status.textContent = '✓ ' + parsed.provider.toUpperCase() + ' válido (' + parsed.embedUrl + ')';
      } else {
        status.className = 'status-note err';
        status.textContent = 'Solo se permiten enlaces externos válidos de YouTube o Vimeo.';
      }
    };

    updateStatus(currentUrl);
    box.appendChild(
      makeField(
        label || 'Enlace de video (solo YouTube / Vimeo)',
        makeInput('url', currentUrl, val => {
          updateStatus(val);
          const trimmed = val.trim();
          if (!trimmed) {
            onChange(null);
            markDirty(false);
            return;
          }
          const parsed = schema.parseExternalVideo(trimmed, defaultTitle);
          if (parsed) {
            onChange(parsed);
            markDirty(false);
          }
        }, 'https://www.youtube.com/watch?v=... o https://vimeo.com/...')
      )
    );
    box.appendChild(status);
    return box;
  }

  function renderSectionForm(section) {
    const card = el('div', 'card');
    const head = el('div', 'card-head');
    head.appendChild(el('h2', '', (section.title || section.id) + ' (' + section.kind + ')'));
    const headControls = el('div', 'topbar-actions');
    headControls.appendChild(
      makeCheckbox('Visible en el sitio', section.visible !== false, checked => {
        section.visible = checked;
        markDirty(true);
      })
    );
    // Template-born sections (data.template) can be deleted like the
    // hand-made custom ones; the original core sections cannot.
    if (section.kind === 'custom' || (section.data && section.data.template)) {
      const delBtn = el('button', 'btn small danger', 'Eliminar sección');
      delBtn.type = 'button';
      delBtn.onclick = () => {
        state.content.sections = state.content.sections.filter(s => s.id !== section.id);
        state.activeSectionId = (state.content.sections[0] && state.content.sections[0].id) || '';
        markDirty(true);
      };
      headControls.appendChild(delBtn);
    }
    head.appendChild(headControls);
    card.appendChild(head);

    const d = section.data || (section.data = {});
    const body = el('div', 'field-grid');

    if (section.kind === 'hero') {
      body.appendChild(
        makeField('Título principal (H1)', makeInput('text', d.title || '', val => {
          d.title = val;
          section.title = val;
          markDirty(false);
        }))
      );

      const linesBox = el('div', 'subcard');
      const lHead = el('div', 'subcard-head');
      lHead.appendChild(el('strong', '', 'Líneas de subtítulo'));
      const addLine = el('button', 'btn small', '+ Línea');
      addLine.type = 'button';
      addLine.onclick = () => {
        d.lines = Array.isArray(d.lines) ? d.lines : [];
        d.lines.push('');
        markDirty(true);
      };
      lHead.appendChild(addLine);
      linesBox.appendChild(lHead);
      (d.lines || []).forEach((line, idx) => {
        const row = el('div', 'password-row');
        row.appendChild(makeInput('text', line, val => {
          d.lines[idx] = val;
          markDirty(false);
        }));
        const rm = el('button', 'btn small danger', 'Quitar');
        rm.type = 'button';
        rm.onclick = () => {
          d.lines.splice(idx, 1);
          markDirty(true);
        };
        row.appendChild(rm);
        linesBox.appendChild(row);
      });
      body.appendChild(linesBox);

      const btnsBox = el('div', 'subcard');
      const bHead = el('div', 'subcard-head');
      bHead.appendChild(el('strong', '', 'Botones de acción del Hero'));
      const addBtn = el('button', 'btn small', '+ Botón');
      addBtn.type = 'button';
      addBtn.onclick = () => {
        d.buttons = Array.isArray(d.buttons) ? d.buttons : [];
        d.buttons.push(schema.normalizeButton({ label: 'Nuevo botón', href: '#contact' }, d.buttons.length));
        markDirty(true);
      };
      bHead.appendChild(addBtn);
      btnsBox.appendChild(bHead);
      (d.buttons || []).forEach((btn, idx) => {
        const sub = el('div', 'subcard');
        const subHead = el('div', 'subcard-head');
        subHead.appendChild(el('strong', '', 'Botón #' + (idx + 1)));
        const rm = el('button', 'btn small danger', 'Eliminar');
        rm.type = 'button';
        rm.onclick = () => {
          d.buttons.splice(idx, 1);
          markDirty(true);
        };
        subHead.appendChild(rm);
        sub.appendChild(subHead);

        const r1 = el('div', 'field-row-2');
        r1.appendChild(makeField('Texto', makeInput('text', btn.label, val => { btn.label = val; markDirty(false); })));
        r1.appendChild(makeField('Destino (ancla o URL)', makeInput('text', btn.href, val => { btn.href = val; markDirty(false); })));
        sub.appendChild(r1);

        const r2 = el('div', 'field-row-4');
        r2.appendChild(makeField('Estilo', makeSelect(
          schema.BUTTON_STYLES.map(v => ({ value: v, label: v })),
          btn.style,
          val => { btn.style = val; markDirty(false); }
        )));
        r2.appendChild(makeField('Tamaño', makeSelect(
          schema.BUTTON_SIZES.map(v => ({ value: v, label: v })),
          btn.size,
          val => { btn.size = val; markDirty(false); }
        )));
        r2.appendChild(makeField('Forma', makeSelect(
          schema.BUTTON_SHAPES.map(v => ({ value: v, label: v })),
          btn.shape,
          val => { btn.shape = val; markDirty(false); }
        )));
        r2.appendChild(makeField('Sombra', makeSelect(
          schema.BUTTON_SHADOWS.map(v => ({ value: v, label: v })),
          btn.shadow || 'soft',
          val => { btn.shadow = val; markDirty(false); }
        )));
        sub.appendChild(r2);
        btnsBox.appendChild(sub);
      });
      body.appendChild(btnsBox);

      const slidesBox = el('div', 'subcard');
      const sHead = el('div', 'subcard-head');
      sHead.appendChild(el('strong', '', 'Imágenes del carrusel Hero'));
      const addSlide = el('button', 'btn small', '+ Slide');
      addSlide.type = 'button';
      addSlide.onclick = () => {
        d.slides = Array.isArray(d.slides) ? d.slides : [];
        d.slides.push({ src: '', alt: '' });
        markDirty(true);
      };
      sHead.appendChild(addSlide);
      slidesBox.appendChild(sHead);
      (d.slides || []).forEach((slide, idx) => {
        const ctrl = buildImageControl({
          title: 'Slide #' + (idx + 1),
          src: slide.src,
          alt: slide.alt,
          sectionId: section.id,
          onChangeSrc: val => { slide.src = val; },
          onChangeAlt: val => { slide.alt = val; }
        });
        const rm = el('button', 'btn small danger', 'Quitar slide');
        rm.type = 'button';
        rm.onclick = () => { d.slides.splice(idx, 1); markDirty(true); };
        ctrl.querySelector('.subcard-head').appendChild(rm);
        slidesBox.appendChild(ctrl);
      });
      body.appendChild(slidesBox);

      body.appendChild(makeCheckbox('Mostrar puntos del carrusel (navegación del hero)', d.showDots !== false, checked => {
        d.showDots = checked; markDirty(false);
      }));

      d.banner = d.banner || { src: '', alt: '' };
      body.appendChild(buildImageControl({
        title: 'Imagen banner inferior (mask)',
        src: d.banner.src,
        alt: d.banner.alt,
        sectionId: section.id,
        onChangeSrc: val => { d.banner.src = val; },
        onChangeAlt: val => { d.banner.alt = val; }
      }));
    } else if (section.kind === 'welcome') {
      body.appendChild(makeField('Título', makeInput('text', d.title || '', val => {
        d.title = val; section.title = val; markDirty(false);
      })));
      d.columns = Array.isArray(d.columns) ? d.columns : [{ heading: '', text: '' }, { heading: '', text: '' }];
      d.columns.forEach((col, idx) => {
        const sub = el('div', 'subcard');
        sub.appendChild(el('strong', '', 'Columna ' + (idx + 1)));
        sub.appendChild(makeField('Subtítulo', makeInput('text', col.heading || '', val => { col.heading = val; markDirty(false); })));
        sub.appendChild(makeField('Texto', makeTextarea(col.text || '', val => { col.text = val; markDirty(false); })));
        body.appendChild(sub);
      });
      d.image = d.image || { src: '', alt: '' };
      body.appendChild(buildImageControl({
        title: 'Imagen de sección',
        src: d.image.src,
        alt: d.image.alt,
        sectionId: section.id,
        onChangeSrc: val => { d.image.src = val; },
        onChangeAlt: val => { d.image.alt = val; }
      }));
    } else if (section.kind === 'video') {
      body.appendChild(makeField('Título', makeInput('text', d.title || '', val => {
        d.title = val; section.title = val; markDirty(false);
      })));
      body.appendChild(makeField('Subtítulo', makeInput('text', d.subtitle || '', val => {
        d.subtitle = val; markDirty(false);
      })));
      body.appendChild(buildVideoControl('Enlace de video (YouTube o Vimeo)', d.video, d.title, parsed => {
        d.video = parsed;
      }));
    } else if (section.kind === 'marketing') {
      body.appendChild(makeField('Título', makeInput('text', d.title || '', val => {
        d.title = val; section.title = val; markDirty(false);
      })));
      const r = el('div', 'field-row-2');
      r.appendChild(makeField('Texto del enlace', makeInput('text', d.linkLabel || '', val => { d.linkLabel = val; markDirty(false); })));
      r.appendChild(makeField('URL del enlace (ej. PDF)', makeInput('url', d.linkHref || '', val => { d.linkHref = val; markDirty(false); })));
      body.appendChild(r);
      d.image = d.image || { src: '', alt: '' };
      body.appendChild(buildImageControl({
        title: 'Imagen de marketing',
        src: d.image.src,
        alt: d.image.alt,
        sectionId: section.id,
        onChangeSrc: val => { d.image.src = val; },
        onChangeAlt: val => { d.image.alt = val; }
      }));
      // The PDF viewer gallery (data.pages) has no editor yet: it only shows
      // a note, so the editor never breaks on the new field and the gallery
      // is never silently wiped by saving from the panel.
      if (Array.isArray(d.pages) && d.pages.length) {
        const shown = d.pages.filter(p => p && p.src).length;
        body.appendChild(el('p', 'field-hint',
          'Visor del PDF: ' + shown + ' de ' + d.pages.length +
          ' páginas (se cambian en el contenido, no aquí).'));
      }
    } else if (section.kind === 'events' || section.kind === 'identity') {
      body.appendChild(makeField('Título de sección', makeInput('text', d.title || '', val => {
        d.title = val; section.title = val; markDirty(false);
      })));
      const addItem = el('button', 'btn small', '+ Añadir tarjeta');
      addItem.type = 'button';
      addItem.onclick = () => {
        d.items = Array.isArray(d.items) ? d.items : [];
        d.items.push({ title: 'Nuevo elemento', subtitle: '', image: { src: '', alt: '' } });
        markDirty(true);
      };
      body.appendChild(addItem);

      (d.items || []).forEach((item, idx) => {
        item.image = item.image || { src: '', alt: '' };
        const sub = el('div', 'subcard');
        const subHead = el('div', 'subcard-head');
        subHead.appendChild(el('strong', '', 'Elemento #' + (idx + 1)));
        const rm = el('button', 'btn small danger', 'Eliminar');
        rm.type = 'button';
        rm.onclick = () => { d.items.splice(idx, 1); markDirty(true); };
        subHead.appendChild(rm);
        sub.appendChild(subHead);

        const r = el('div', 'field-row-2');
        r.appendChild(makeField('Título', makeInput('text', item.title || '', val => { item.title = val; markDirty(false); })));
        r.appendChild(makeField('Subtítulo', makeInput('text', item.subtitle || '', val => { item.subtitle = val; markDirty(false); })));
        sub.appendChild(r);
        sub.appendChild(buildImageControl({
          src: item.image.src,
          alt: item.image.alt,
          sectionId: section.id,
          onChangeSrc: val => { item.image.src = val; },
          onChangeAlt: val => { item.image.alt = val; }
        }));
        sub.appendChild(buildVideoControl('Enlace de video (YouTube o Vimeo)', item.video, item.title, parsed => {
          item.video = parsed;
        }));
        body.appendChild(sub);
      });

      if (section.kind === 'identity') {
        body.appendChild(makeField('Frase de cierre', makeTextarea(d.closingText || '', val => {
          d.closingText = val; markDirty(false);
        })));
      }
    } else if (section.kind === 'collection') {
      body.appendChild(makeField('Título', makeInput('text', d.title || '', val => {
        d.title = val; section.title = val; markDirty(false);
      })));
      const navRow = el('div', 'field-row-2');
      navRow.appendChild(makeField('Botón anterior', makeInput('text', d.prevLabel || '‹', val => { d.prevLabel = val; markDirty(false); })));
      navRow.appendChild(makeField('Botón siguiente', makeInput('text', d.nextLabel || '›', val => { d.nextLabel = val; markDirty(false); })));
      body.appendChild(navRow);

      const addPhoto = el('button', 'btn small', '+ Añadir foto a la galería');
      addPhoto.type = 'button';
      addPhoto.onclick = () => {
        d.items = Array.isArray(d.items) ? d.items : [];
        d.items.push({ src: '', alt: '' });
        markDirty(true);
      };
      body.appendChild(addPhoto);

      (d.items || []).forEach((item, idx) => {
        const ctrl = buildImageControl({
          title: 'Foto #' + (idx + 1),
          src: item.src,
          alt: item.alt,
          sectionId: section.id,
          onChangeSrc: val => { item.src = val; },
          onChangeAlt: val => { item.alt = val; }
        });
        const rm = el('button', 'btn small danger', 'Quitar');
        rm.type = 'button';
        rm.onclick = () => { d.items.splice(idx, 1); markDirty(true); };
        ctrl.querySelector('.subcard-head').appendChild(rm);
        body.appendChild(ctrl);
      });

      body.appendChild(el('strong', '', 'Cuadrícula de la colección (debajo del carrusel)'));
      const addGrid = el('button', 'btn small', '+ Añadir foto a la cuadrícula');
      addGrid.type = 'button';
      addGrid.onclick = () => {
        d.grid = Array.isArray(d.grid) ? d.grid : [];
        d.grid.push({ src: '', alt: '' });
        markDirty(true);
      };
      body.appendChild(addGrid);

      (d.grid || []).forEach((item, idx) => {
        const ctrl = buildImageControl({
          title: 'Cuadrícula #' + (idx + 1),
          src: item.src,
          alt: item.alt,
          sectionId: section.id,
          onChangeSrc: val => { item.src = val; },
          onChangeAlt: val => { item.alt = val; }
        });
        const rm = el('button', 'btn small danger', 'Quitar');
        rm.type = 'button';
        rm.onclick = () => { d.grid.splice(idx, 1); markDirty(true); };
        ctrl.querySelector('.subcard-head').appendChild(rm);
        body.appendChild(ctrl);
      });
    } else if (section.kind === 'gallery') {
      // Template: photo grid (reuse the collection grid renderer).
      body.appendChild(makeField('Título', makeInput('text', d.title || '', val => {
        d.title = val; section.title = val; markDirty(false);
      })));
      body.appendChild(makeField('Texto (opcional)', makeTextarea(d.text || '', val => { d.text = val; markDirty(false); })));
      const addGalPhoto = el('button', 'btn small', '+ Añadir foto a la galería');
      addGalPhoto.type = 'button';
      addGalPhoto.onclick = () => {
        d.grid = Array.isArray(d.grid) ? d.grid : [];
        d.grid.push({ src: '', alt: '' });
        markDirty(true);
      };
      body.appendChild(addGalPhoto);
      (d.grid || []).forEach((item, idx) => {
        const ctrl = buildImageControl({
          title: 'Foto #' + (idx + 1),
          src: item.src,
          alt: item.alt,
          sectionId: section.id,
          onChangeSrc: val => { item.src = val; },
          onChangeAlt: val => { item.alt = val; }
        });
        const rm = el('button', 'btn small danger', 'Quitar');
        rm.type = 'button';
        rm.onclick = () => { d.grid.splice(idx, 1); markDirty(true); };
        ctrl.querySelector('.subcard-head').appendChild(rm);
        body.appendChild(ctrl);
      });
    } else if (section.kind === 'carousel') {
      // Template: photo carousel (reuse the gallery renderer).
      body.appendChild(makeField('Título', makeInput('text', d.title || '', val => {
        d.title = val; section.title = val; markDirty(false);
      })));
      body.appendChild(makeField('Texto (opcional)', makeTextarea(d.text || '', val => { d.text = val; markDirty(false); })));
      const addCarPhoto = el('button', 'btn small', '+ Añadir foto al carrusel');
      addCarPhoto.type = 'button';
      addCarPhoto.onclick = () => {
        d.items = Array.isArray(d.items) ? d.items : [];
        d.items.push({ src: '', alt: '' });
        markDirty(true);
      };
      body.appendChild(addCarPhoto);
      (d.items || []).forEach((item, idx) => {
        const ctrl = buildImageControl({
          title: 'Foto #' + (idx + 1),
          src: item.src,
          alt: item.alt,
          sectionId: section.id,
          onChangeSrc: val => { item.src = val; },
          onChangeAlt: val => { item.alt = val; }
        });
        const rm = el('button', 'btn small danger', 'Quitar');
        rm.type = 'button';
        rm.onclick = () => { d.items.splice(idx, 1); markDirty(true); };
        ctrl.querySelector('.subcard-head').appendChild(rm);
        body.appendChild(ctrl);
      });
    } else if (section.kind === 'form') {
      // Template: contact form — submit opens WhatsApp (no backend).
      body.appendChild(makeField('Título', makeInput('text', d.title || '', val => {
        d.title = val; section.title = val; markDirty(false);
      })));
      body.appendChild(makeField('Texto', makeTextarea(d.text || '', val => { d.text = val; markDirty(false); })));
      body.appendChild(makeField('Número de WhatsApp (solo dígitos, con código de país)', makeInput('text', d.whatsapp || '', val => { d.whatsapp = val.replace(/\D/g, ''); markDirty(false); }, 'Ej. 521234567890')));
      body.appendChild(makeField('Texto del botón', makeInput('text', d.buttonLabel || '', val => { d.buttonLabel = val; markDirty(false); })));
      body.appendChild(makeField('Etiqueta del campo de nombre', makeInput('text', d.nameLabel || '', val => { d.nameLabel = val; markDirty(false); })));
      body.appendChild(makeField('Etiqueta del campo de mensaje', makeInput('text', d.messageLabel || '', val => { d.messageLabel = val; markDirty(false); })));
    } else if (section.kind === 'howto') {
      body.appendChild(makeField('Título', makeInput('text', d.title || '', val => {
        d.title = val; section.title = val; markDirty(false);
      })));
      body.appendChild(makeField('Introducción', makeTextarea(d.lead || '', val => { d.lead = val; markDirty(false); })));

      const addImg = el('button', 'btn small', '+ Añadir imagen');
      addImg.type = 'button';
      addImg.onclick = () => {
        d.images = Array.isArray(d.images) ? d.images : [];
        d.images.push({ src: '', alt: '', tall: false });
        markDirty(true);
      };
      body.appendChild(addImg);
      (d.images || []).forEach((imgRef, idx) => {
        const ctrl = buildImageControl({
          title: 'Imagen #' + (idx + 1),
          src: imgRef.src,
          alt: imgRef.alt,
          sectionId: section.id,
          onChangeSrc: val => { imgRef.src = val; },
          onChangeAlt: val => { imgRef.alt = val; }
        });
        ctrl.appendChild(makeCheckbox('Formato vertical (.tall)', imgRef.tall, checked => {
          imgRef.tall = checked; markDirty(false);
        }));
        const rm = el('button', 'btn small danger', 'Quitar');
        rm.type = 'button';
        rm.onclick = () => { d.images.splice(idx, 1); markDirty(true); };
        ctrl.querySelector('.subcard-head').appendChild(rm);
        body.appendChild(ctrl);
      });

      const stepsBox = el('div', 'subcard');
      const sHead = el('div', 'subcard-head');
      sHead.appendChild(el('strong', '', 'Pasos numerados'));
      const addStep = el('button', 'btn small', '+ Paso');
      addStep.type = 'button';
      addStep.onclick = () => {
        d.steps = Array.isArray(d.steps) ? d.steps : [];
        d.steps.push('');
        markDirty(true);
      };
      sHead.appendChild(addStep);
      stepsBox.appendChild(sHead);
      (d.steps || []).forEach((step, idx) => {
        const row = el('div', 'password-row');
        row.appendChild(makeTextarea(step, val => { d.steps[idx] = val; markDirty(false); }));
        const rm = el('button', 'btn small danger', 'Quitar');
        rm.type = 'button';
        rm.onclick = () => { d.steps.splice(idx, 1); markDirty(true); };
        row.appendChild(rm);
        stepsBox.appendChild(row);
      });
      body.appendChild(stepsBox);
    } else if (section.kind === 'subscribe') {
      body.appendChild(makeField('Título', makeInput('text', d.title || '', val => {
        d.title = val; section.title = val; markDirty(false);
      })));
      body.appendChild(makeField('Descripción', makeTextarea(d.text || '', val => { d.text = val; markDirty(false); })));
      const r = el('div', 'field-row-2');
      r.appendChild(makeField('Placeholder email', makeInput('text', d.emailPlaceholder || 'Email', val => { d.emailPlaceholder = val; markDirty(false); })));
      r.appendChild(makeField('Texto del botón', makeInput('text', d.buttonLabel || 'Register', val => { d.buttonLabel = val; markDirty(false); })));
      body.appendChild(r);
      const r2 = el('div', 'field-row-2');
      r2.appendChild(makeField('Correo destinatario', makeInput('email', d.recipientEmail || '', val => { d.recipientEmail = val; markDirty(false); })));
      r2.appendChild(makeField('Mensaje de confirmación', makeInput('text', d.confirmationText || '', val => { d.confirmationText = val; markDirty(false); })));
      body.appendChild(r2);
    } else if (section.kind === 'contact') {
      body.appendChild(makeField('Título', makeInput('text', d.title || '', val => {
        d.title = val; section.title = val; markDirty(false);
      })));
      const r = el('div', 'field-row-3');
      r.appendChild(makeField('Correo mostrado', makeInput('email', d.displayEmail || '', val => { d.displayEmail = val; markDirty(false); })));
      r.appendChild(makeField('Correo enlace mailto', makeInput('email', d.email || '', val => { d.email = val; markDirty(false); })));
      r.appendChild(makeField('Teléfono', makeInput('text', d.phone || '', val => { d.phone = val; markDirty(false); })));
      body.appendChild(r);
      body.appendChild(makeField('Texto descriptivo', makeTextarea(d.lead || '', val => { d.lead = val; markDirty(false); })));
      const r2 = el('div', 'field-row-3');
      r2.appendChild(makeField('Texto botón CTA', makeInput('text', d.ctaLabel || '', val => { d.ctaLabel = val; markDirty(false); })));
      r2.appendChild(makeField('Enlace CTA', makeInput('url', d.ctaHref || '', val => { d.ctaHref = val; markDirty(false); })));
      r2.appendChild(makeField('Nombre del negocio', makeInput('text', d.businessName || '', val => { d.businessName = val; markDirty(false); })));
      body.appendChild(r2);

      const hrsBox = el('div', 'subcard');
      hrsBox.appendChild(el('strong', '', 'Horarios'));
      (d.hours || []).forEach(row => {
        const hRow = el('div', 'field-row-2');
        hRow.appendChild(makeField('Día', makeInput('text', row.day, val => { row.day = val; markDirty(false); })));
        hRow.appendChild(makeField('Horario', makeInput('text', row.value, val => { row.value = val; markDirty(false); })));
        hrsBox.appendChild(hRow);
      });
      body.appendChild(hrsBox);
    } else if (section.kind === 'reservations') {
      body.appendChild(makeField('Título', makeInput('text', d.title || '', val => {
        d.title = val; section.title = val; markDirty(false);
      })));
      body.appendChild(makeField('Texto', makeTextarea(d.text || '', val => { d.text = val; markDirty(false); })));
      const r = el('div', 'field-row-2');
      r.appendChild(makeField('Texto del botón', makeInput('text', d.buttonLabel || '', val => { d.buttonLabel = val; markDirty(false); })));
      r.appendChild(makeField('Enlace del botón', makeInput('url', d.buttonHref || '', val => { d.buttonHref = val; markDirty(false); })));
      body.appendChild(r);
    } else if (section.kind === 'custom') {
      const s = section.settings || (section.settings = {});
      body.appendChild(makeField('Título', makeInput('text', d.title || section.title || '', val => {
        d.title = val; section.title = val; markDirty(false);
      })));
      body.appendChild(makeField('Contenido de texto', makeTextarea(d.text || '', val => { d.text = val; markDirty(false); })));

      const r1 = el('div', 'field-row-3');
      r1.appendChild(makeField('Disposición', makeSelect(
        schema.CUSTOM_LAYOUTS.map(v => ({ value: v, label: v })),
        s.layout || 'split',
        val => { s.layout = val; markDirty(false); }
      )));
      r1.appendChild(makeField('Fuente', makeSelect(
        [{ value: 'sans', label: 'Work Sans' }, { value: 'type', label: 'Special Elite' }, { value: 'serif', label: 'Georgia Serif' }],
        s.font || 'sans',
        val => { s.font = val; markDirty(false); }
      )));
      r1.appendChild(makeField('Alineación', makeSelect(
        [{ value: 'left', label: 'Izquierda' }, { value: 'center', label: 'Centro' }, { value: 'right', label: 'Derecha' }],
        d.align || 'left',
        val => { d.align = val; markDirty(false); }
      )));
      body.appendChild(r1);

      const r2 = el('div', 'field-row-3');
      r2.appendChild(makeField('Fondo', makeInput('color', s.background || '#262626', val => { s.background = val; markDirty(false); })));
      r2.appendChild(makeField('Color texto', makeInput('color', s.color || '#f2f2f2', val => { s.color = val; markDirty(false); })));
      r2.appendChild(makeField('Tamaño texto (px)', makeInput('number', d.fontSize || 18, val => { d.fontSize = Number(val) || 18; markDirty(false); })));
      body.appendChild(r2);

      d.image = d.image || { src: '', alt: '' };
      body.appendChild(buildImageControl({
        title: 'Imagen de sección',
        src: d.image.src,
        alt: d.image.alt,
        sectionId: section.id,
        onChangeSrc: val => { d.image.src = val; },
        onChangeAlt: val => { d.image.alt = val; }
      }));

      body.appendChild(buildVideoControl('Video externo (YouTube o Vimeo)', d.video, d.title || section.title, parsed => {
        d.video = parsed;
      }));

      // Buttons of this custom section (section.extras with type 'button'):
      // text, link and icon, edited on the same draft the Lienzo uses.
      const buttonExtras = (section.extras || []).filter(ex => ex.type === 'button');
      if (buttonExtras.length) {
        const btnsBox = el('div', 'subcard');
        const bHead = el('div', 'subcard-head');
        bHead.appendChild(el('strong', '', 'Botones de la sección'));
        btnsBox.appendChild(bHead);
        buttonExtras.forEach((ex, idx) => {
          const sub = el('div', 'subcard');
          const subHead = el('div', 'subcard-head');
          subHead.appendChild(el('strong', '', 'Botón #' + (idx + 1) + ' · ' + (ex.name || ex.content || ex.id)));
          sub.appendChild(subHead);

          const r1 = el('div', 'field-row-2');
          r1.appendChild(makeField('Texto del botón', makeInput('text', ex.content || '', val => { ex.content = val; markDirty(false); })));
          r1.appendChild(makeField('Enlace del botón', makeInput('text', ex.link || '', val => { ex.link = val; markDirty(false); })));
          sub.appendChild(r1);

          sub.appendChild(makeField('Icono', makeSelect(
            buttonIconOptions(),
            ex.icon || '',
            val => { ex.icon = val; markDirty(false); }
          )));
          // Style, size, shape, shadow + custom colors + opacity: the
          // same controls the Lienzo inspector offers. A custom color
          // overrides the style only while set; "Quitar color" falls
          // back to the style (gold/dark…).
          const st = () => (ex.style && typeof ex.style === 'object' ? ex.style : (ex.style = {}));
          const r2 = el('div', 'field-row-4');
          r2.appendChild(makeField('Estilo', makeSelect(buttonStyleOptions(schema.BUTTON_STYLES, BUTTON_STYLE_LABELS), st().buttonStyle || 'gold', val => { st().buttonStyle = val; markDirty(false); })));
          r2.appendChild(makeField('Tamaño', makeSelect(buttonStyleOptions(schema.BUTTON_SIZES, BUTTON_SIZE_LABELS), st().buttonSize || 'medium', val => { st().buttonSize = val; markDirty(false); })));
          r2.appendChild(makeField('Forma', makeSelect(buttonStyleOptions(schema.BUTTON_SHAPES, BUTTON_SHAPE_LABELS), st().buttonShape || 'pill', val => { st().buttonShape = val; markDirty(false); })));
          r2.appendChild(makeField('Sombra', makeSelect(buttonStyleOptions(schema.BUTTON_SHADOWS, BUTTON_SHADOW_LABELS), st().buttonShadow || 'soft', val => { st().buttonShadow = val; markDirty(false); })));
          sub.appendChild(r2);
          const r3 = el('div', 'field-row-2');
          r3.appendChild(makeField('Color de fondo', makeColorInput(st().background || '', st().buttonStyle === 'dark' ? '#0b1f3a' : '#d4a82a', val => { st().background = val; markDirty(false); })));
          r3.appendChild(makeField('Color del texto', makeColorInput(st().color || '', st().buttonStyle === 'dark' ? '#f4e9d0' : '#1a1206', val => { st().color = val; markDirty(false); })));
          sub.appendChild(r3);
          sub.appendChild(makeField('Transparencia del fondo', makeRangeInput(st().opacity, val => { st().opacity = val; markDirty(false); })));
          btnsBox.appendChild(sub);
        });
        body.appendChild(btnsBox);
      }
    }

    if (Array.isArray(section.extras) && section.extras.length) {
      const extrasBox = el('div', 'subcard');
      extrasBox.appendChild(el('strong', '', 'Elementos extra migrados (' + section.extras.length + ')'));
      section.extras.forEach((ex, idx) => {
        const row = el('div', 'subcard');
        const rowHead = el('div', 'subcard-head');
        rowHead.appendChild(el('strong', '', (ex.name || ex.type) + ' · ' + (ex.content || ex.src || ex.id)));
        const rm = el('button', 'btn small danger', 'Eliminar');
        rm.type = 'button';
        rm.onclick = () => {
          section.extras.splice(idx, 1);
          markDirty(true);
        };
        rowHead.appendChild(rm);
        row.appendChild(rowHead);
        row.appendChild(makeCheckbox('Mostrar en el sitio', ex.visible !== false, checked => {
          ex.visible = checked;
          markDirty(false);
        }));
        extrasBox.appendChild(row);
      });
      body.appendChild(extrasBox);
    }

    card.appendChild(body);
    return card;
  }

  // The section editor: Formulario | Capas | Inspector, three tabs of
  // the SAME screen, at the same level — the canvas tools are part of the
  // form ("ser parte del formulario"), not a separate window and not a
  // box nested inside the form. The Lienzo button decides whether the
  // preview pane shows the canvas; these tabs decide which tools the
  // editor shows.
  function renderSectionEditor(section) {
    const wrap = el('div', 'section-editor');
    const bar = el('nav', 'tabs-bar section-subtabs');
    bar.setAttribute('aria-label', 'Herramientas de la sección');
    [['form', 'Formulario'], ['layers', 'Capas'], ['inspector', 'Inspector']].forEach(([key, label]) => {
      const b = el('button', 'subtab-btn' + (state.sectionSubTab === key ? ' active' : ''));
      b.type = 'button';
      b.textContent = label;
      b.onclick = () => {
        state.sectionSubTab = key;
        if (key !== 'form') ensureCanvasController();
        renderActiveTab();
      };
      bar.appendChild(b);
    });
    wrap.appendChild(bar);

    if (state.sectionSubTab === 'form') {
      wrap.appendChild(renderSectionForm(section));
      return wrap;
    }
    // Capas / Inspector: the canvas tools, on the draft. The controller
    // follows the section the form is showing.
    const ctrl = ensureCanvasController();
    if (!ctrl) {
      wrap.appendChild(el('div', 'card', 'El lienzo no está disponible (admin/canvas.js).'));
      return wrap;
    }
    const pane = el('div', 'canvas-subtab');
    if (state.sectionSubTab === 'layers') {
      ctrl.renderToolsInto(pane);
      ctrl.renderLayersInto(pane);
    } else {
      ctrl.renderInspectorInto(pane);
    }
    ctrl.setActiveSection(section.id);
    wrap.appendChild(pane);
    return wrap;
  }

  function renderSectionsTab(rootNode) {
    const layout = el('div', 'sections-layout');
    const sidebar = el('div', 'card');
    const sHead = el('div', 'card-head');
    sHead.appendChild(el('h3', '', 'Secciones (' + state.content.sections.length + ')'));
    const addBtn = el('button', 'btn small primary', '+ Nueva');
    addBtn.type = 'button';
    addBtn.onclick = () => {
      const id = 'custom-section-' + Date.now();
      state.content.sections.push({
        id,
        kind: 'custom',
        visible: true,
        title: 'Nueva sección',
        settings: { surface: 'custom', layout: 'split', background: '#262626', color: '#f2f2f2', font: 'sans' },
        data: {
          title: 'Nueva sección',
          text: 'Describe tu contenido aquí.',
          image: { src: '', alt: 'Nueva sección' },
          video: null,
          align: 'left',
          spacing: 20,
          fontSize: 18,
          bold: false,
          italic: false,
          underline: false,
          contentOrder: 'text-image'
        }
      });
      state.activeSectionId = id;
      markDirty(true);
    };
    sHead.appendChild(addBtn);
    sidebar.appendChild(sHead);
    sidebar.appendChild(el('p', 'sections-hint', 'Toca ↑ o ↓ en cada sección para cambiar su lugar en la página.'));

    const list = el('div', 'section-list');
    state.content.sections.forEach((sec, idx) => {
      const item = el('div', 'section-item' + (sec.id === state.activeSectionId ? ' active' : ''));
      const pick = el('button', 'section-item-btn');
      pick.type = 'button';
      pick.appendChild(el('strong', '', sec.title || sec.id));
      pick.appendChild(el('small', '', sec.kind + (sec.visible === false ? ' · oculta' : '')));
      pick.onclick = () => {
        state.activeSectionId = sec.id;
        renderActiveTab();
        if (state.previewScope === 'section') renderPreview();
      };
      item.appendChild(pick);

      const acts = el('div', 'section-item-actions');
      const up = el('button', 'btn small section-move-btn', '↑');
      up.type = 'button';
      up.title = 'Subir';
      up.setAttribute('aria-label', 'Subir sección');
      up.disabled = idx === 0;
      up.onclick = () => {
        state.content.sections = schema.moveSection(state.content.sections, sec.id, -1);
        markDirty(true);
      };
      const down = el('button', 'btn small section-move-btn', '↓');
      down.type = 'button';
      down.title = 'Bajar';
      down.setAttribute('aria-label', 'Bajar sección');
      down.disabled = idx === state.content.sections.length - 1;
      down.onclick = () => {
        state.content.sections = schema.moveSection(state.content.sections, sec.id, 1);
        markDirty(true);
      };
      acts.appendChild(up);
      acts.appendChild(down);
      item.appendChild(acts);
      list.appendChild(item);
    });
    sidebar.appendChild(list);

    // Templates ("Plantillas"): starter sections the user adds with one
    // tap, then edits like any other section. Each one reuses an existing
    // renderer pattern (photo grid, carousel, PDF cover + link, video
    // cards, WhatsApp form) — no new backend, no PDF viewer.
    const tplCard = el('div', 'subcard');
    const tplHead = el('div', 'subcard-head');
    tplHead.appendChild(el('strong', '', 'Plantillas'));
    tplCard.appendChild(tplHead);
    tplCard.appendChild(el('p', 'sections-hint', 'Añade una sección lista para editar con un toque.'));
    (schema.SECTION_TEMPLATES || []).forEach(tpl => {
      const btn = el('button', 'btn small', '+ ' + tpl.label);
      btn.type = 'button';
      btn.title = tpl.hint || '';
      btn.onclick = () => {
        const section = schema.createTemplateSection(tpl.key, 'template-' + tpl.key + '-' + Date.now());
        if (!section) return;
        state.content.sections.push(section);
        state.activeSectionId = section.id;
        markDirty(true);
      };
      tplCard.appendChild(btn);
      if (tpl.hint) tplCard.appendChild(el('p', 'sections-hint', tpl.hint));
    });
    sidebar.appendChild(tplCard);

    layout.appendChild(sidebar);

    const active = state.content.sections.find(s => s.id === state.activeSectionId) || state.content.sections[0];
    if (active) {
      state.activeSectionId = active.id;
      layout.appendChild(renderSectionEditor(active));
    } else {
      layout.appendChild(el('div', 'card', 'No hay secciones en content.json.'));
    }

    rootNode.appendChild(layout);
  }

  function renderNavigationTab(rootNode) {
    const card = el('div', 'card');
    const head = el('div', 'card-head');
    head.appendChild(el('h2', '', 'Menú de navegación'));
    const addBtn = el('button', 'btn small primary', '+ Añadir enlace');
    addBtn.type = 'button';
    addBtn.onclick = () => {
      state.content.navigation.items.push({
        id: 'nav-' + Date.now(),
        label: 'Nuevo enlace',
        href: '#home',
        visible: true
      });
      markDirty(true);
    };
    head.appendChild(addBtn);
    card.appendChild(head);

    state.content.navigation.items.forEach((item, idx) => {
      const sub = el('div', 'subcard');
      const subHead = el('div', 'subcard-head');
      subHead.appendChild(el('strong', '', 'Enlace #' + (idx + 1) + ' (' + item.id + ')'));
      const controls = el('div', 'topbar-actions');

      const up = el('button', 'btn small', '↑');
      up.type = 'button';
      up.disabled = idx === 0;
      up.onclick = () => {
        const tmp = state.content.navigation.items[idx - 1];
        state.content.navigation.items[idx - 1] = item;
        state.content.navigation.items[idx] = tmp;
        markDirty(true);
      };
      const down = el('button', 'btn small', '↓');
      down.type = 'button';
      down.disabled = idx === state.content.navigation.items.length - 1;
      down.onclick = () => {
        const tmp = state.content.navigation.items[idx + 1];
        state.content.navigation.items[idx + 1] = item;
        state.content.navigation.items[idx] = tmp;
        markDirty(true);
      };
      const rm = el('button', 'btn small danger', 'Eliminar');
      rm.type = 'button';
      rm.onclick = () => {
        state.content.navigation.items.splice(idx, 1);
        markDirty(true);
      };
      controls.appendChild(up);
      controls.appendChild(down);
      controls.appendChild(rm);
      subHead.appendChild(controls);
      sub.appendChild(subHead);

      const row = el('div', 'field-row-2');
      row.appendChild(makeField('Etiqueta', makeInput('text', item.label, val => { item.label = val; markDirty(false); })));
      row.appendChild(makeField('Destino (#ancla o https://...)', makeInput('text', item.href, val => { item.href = val; markDirty(false); })));
      sub.appendChild(row);
      sub.appendChild(makeCheckbox('Visible en menú', item.visible !== false, checked => {
        item.visible = checked;
        markDirty(false);
      }));
      card.appendChild(sub);
    });

    rootNode.appendChild(card);
  }

  function renderSiteTab(rootNode) {
    const site = state.content.site;
    const card = el('div', 'card');
    card.appendChild(el('div', 'card-head')).appendChild(el('h2', '', 'Sitio, marca, fuentes y tema'));

    const r1 = el('div', 'field-row-2');
    r1.appendChild(makeField('Título del sitio (<title>)', makeInput('text', site.title, val => { site.title = val; markDirty(false); })));
    r1.appendChild(makeField('Idioma (lang)', makeInput('text', site.lang, val => { site.lang = val; markDirty(false); })));
    card.appendChild(r1);
    card.appendChild(makeField('Meta descripción', makeInput('text', site.description, val => { site.description = val; markDirty(false); })));

    card.appendChild(buildImageControl({
      title: 'Logo principal de cabecera',
      src: site.brand.logoSrc,
      alt: site.brand.logoAlt,
      sectionId: 'site',
      onChangeSrc: val => { site.brand.logoSrc = val; },
      onChangeAlt: val => { site.brand.logoAlt = val; }
    }));

    const promoBox = el('div', 'subcard');
    promoBox.appendChild(makeCheckbox('Mostrar barra promocional superior', site.promo.enabled !== false, checked => {
      site.promo.enabled = checked; markDirty(false);
    }));
    promoBox.appendChild(makeField('Texto promocional', makeInput('text', site.promo.text || '', val => {
      site.promo.text = val; markDirty(false);
    })));
    card.appendChild(promoBox);

    const cookiesBox = el('div', 'subcard');
    cookiesBox.appendChild(makeCheckbox('Mostrar aviso de cookies', site.cookies.enabled !== false, checked => {
      site.cookies.enabled = checked; markDirty(false);
    }));
    cookiesBox.appendChild(makeField('Mensaje de cookies', makeInput('text', site.cookies.message || '', val => {
      site.cookies.message = val; markDirty(false);
    })));
    const cRow = el('div', 'field-row-2');
    cRow.appendChild(makeField('Texto botón Aceptar', makeInput('text', site.cookies.acceptLabel || 'Accept', val => {
      site.cookies.acceptLabel = val; markDirty(false);
    })));
    cRow.appendChild(makeField('Texto botón Rechazar', makeInput('text', site.cookies.declineLabel || 'Decline', val => {
      site.cookies.declineLabel = val; markDirty(false);
    })));
    cookiesBox.appendChild(cRow);
    card.appendChild(cookiesBox);

    const paletteBox = el('div', 'subcard');
    paletteBox.appendChild(el('strong', '', 'Paleta global'));
    const pGrid = el('div', 'field-row-3');
    Object.keys(site.theme.palette).forEach(key => {
      pGrid.appendChild(makeField(key, makeInput('color', site.theme.palette[key], val => {
        site.theme.palette[key] = val; markDirty(false);
      })));
    });
    paletteBox.appendChild(pGrid);
    card.appendChild(paletteBox);

    const fontsBox = el('div', 'subcard');
    fontsBox.appendChild(el('strong', '', 'Tipografía (solo se cargan las fuentes activas)'));
    const fGrid = el('div', 'field-row-3');
    fGrid.appendChild(makeField('Títulos', makeInput('text', site.theme.fonts.heading, val => { site.theme.fonts.heading = val; markDirty(false); })));
    fGrid.appendChild(makeField('Cuerpo', makeInput('text', site.theme.fonts.body, val => { site.theme.fonts.body = val; markDirty(false); })));
    fGrid.appendChild(makeField('Logo', makeInput('text', site.theme.fonts.logo, val => { site.theme.fonts.logo = val; markDirty(false); })));
    fontsBox.appendChild(fGrid);
    card.appendChild(fontsBox);

    card.appendChild(makeField('Texto del footer', makeInput('text', site.footer.copyright, val => {
      site.footer.copyright = val; markDirty(false);
    })));

    rootNode.appendChild(card);
  }

  function renderMediaTab(rootNode) {
    const card = el('div', 'card');
    const head = el('div', 'card-head');
    head.appendChild(el('h2', '', 'Biblioteca y compresor automático a .webp'));
    const uploadLabel = el('label', 'btn primary file-label');
    uploadLabel.appendChild(document.createTextNode('+ Subir y convertir imágenes a .webp'));
    const fileInput = document.createElement('input');
    fileInput.type = 'file';
    fileInput.accept = 'image/*';
    fileInput.multiple = true;
    fileInput.onchange = async () => {
      const files = Array.from(fileInput.files || []);
      for (const file of files) {
        await handleWebpConversion(file, 'media', file.name);
      }
    };
    uploadLabel.appendChild(fileInput);
    head.appendChild(uploadLabel);
    card.appendChild(head);

    card.appendChild(
      el(
        'div',
        'status-note',
        'Todas las imágenes subidas aquí se redimensionan (máx. 1600 px) y comprimen en el navegador a formato .webp usando <canvas>, listas para guardarse en assets/media/ al publicar en GitHub.'
      )
    );

    if (state.pendingUploads.size) {
      const qBox = el('div', 'subcard');
      qBox.appendChild(el('strong', '', 'Cola pendiente de subida (' + state.pendingUploads.size + ')'));
      const qGrid = el('div', 'media-grid');
      state.pendingUploads.forEach(item => {
        const tile = el('div', 'media-tile');
        const img = document.createElement('img');
        img.src = item.objectUrl;
        img.alt = item.originalName;
        tile.appendChild(img);
        const body = el('div', 'media-tile-body');
        body.appendChild(el('code', '', item.path));
        body.appendChild(
          el(
            'span',
            'badge ok',
            mediaWebp.formatBytes(item.originalSize) + ' → ' + mediaWebp.formatBytes(item.webpSize) +
              ' (' + (item.savingsPercent >= 0 ? '-' + item.savingsPercent : '+' + Math.abs(item.savingsPercent)) + '%)'
          )
        );
        const rm = el('button', 'btn small danger', 'Descartar');
        rm.type = 'button';
        rm.onclick = () => {
          URL.revokeObjectURL(item.objectUrl);
          state.pendingUploads.delete(item.path);
          markDirty(true);
        };
        body.appendChild(rm);
        tile.appendChild(body);
        qGrid.appendChild(tile);
      });
      qBox.appendChild(qGrid);
      card.appendChild(qBox);
    }

    const grid = el('div', 'media-grid');
    (state.content.media || []).forEach(asset => {
      const tile = el('div', 'media-tile');
      const img = document.createElement('img');
      img.src = resolvePreviewThumb(asset.src);
      img.alt = asset.alt || asset.src;
      img.loading = 'lazy';
      tile.appendChild(img);

      const body = el('div', 'media-tile-body');
      body.appendChild(el('code', '', asset.src));
      body.appendChild(
        el(
          'span',
          'badge ' + (asset.external ? 'warn' : asset.format === 'webp' ? 'ok' : ''),
          asset.external ? 'Externa (migrar a .webp)' : asset.format || 'local'
        )
      );
      const copyBtn = el('button', 'btn small', 'Copiar ruta');
      copyBtn.type = 'button';
      copyBtn.onclick = async () => {
        try {
          await navigator.clipboard.writeText(asset.src);
          showToast('Ruta copiada: ' + asset.src);
        } catch (_) {
          showToast('Ruta: ' + asset.src);
        }
      };
      body.appendChild(copyBtn);
      // Insert into the section: the library used to only upload and copy
      // the route — now one tap adds the photo to the active section as a
      // canvas image (movable, resizable in the Lienzo), with the photo's
      // own shape from the start.
      const useBtn = el('button', 'btn small primary', 'Usar en la sección');
      useBtn.type = 'button';
      useBtn.onclick = () => {
        const sec = (state.content.sections || []).find(s => s.id === state.activeSectionId)
          || state.content.sections[0];
        if (!sec) return;
        sec.extras = sec.extras || [];
        const pos = root.AlchemistCanvas
          ? root.AlchemistCanvas.staggerExtraPosition(sec.extras.length) : { x: 40, y: 40 };
        const z = root.AlchemistCanvas
          ? root.AlchemistCanvas.nextExtraZ(sec.extras) : 1;
        const extra = {
          id: 'extra-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 6),
          type: 'image', name: 'Imagen de biblioteca', content: '',
          src: asset.src, link: '', visible: true, style: {},
          geometry: { x: pos.x, y: pos.y, w: 280, h: 180, z }
        };
        sec.extras.push(extra);
        registerMediaInContent(asset.src, asset.alt || '', sec.id);
        markDirty(true);
        showToast('Imagen agregada a la sección «' + (sec.title || sec.id) + '». La puedes mover y cambiar de tamaño en el Lienzo.');
        if (root.AlchemistCanvas && typeof root.AlchemistCanvas.loadImageSize === 'function') {
          root.AlchemistCanvas.loadImageSize(resolvePreviewThumb(asset.src)).then(size => {
            if (!size || !size.w || !size.h) return;
            extra.geometry = root.AlchemistCanvas.fitImageGeometry(extra.geometry, size.w, size.h);
            markDirty(true);
          });
        }
      };
      body.appendChild(useBtn);
      tile.appendChild(body);
      grid.appendChild(tile);
    });
    card.appendChild(grid);
    rootNode.appendChild(card);
  }

  function renderGitHubTab(rootNode) {
    const card = el('div', 'card');
    card.appendChild(el('div', 'card-head')).appendChild(el('h2', '', 'Publicación directa a GitHub (costo $0)'));

    card.appendChild(
      el(
        'div',
        'status-note',
        'Tu Personal Access Token (PAT) nunca sale de tu navegador salvo para autenticarse contra api.github.com. Requiere permiso "Contents: Read and write" sobre el repositorio.'
      )
    );

    const r1 = el('div', 'field-row-3');
    r1.appendChild(makeField('Owner', makeInput('text', state.ghConfig.owner, val => {
      state.ghConfig.owner = val.trim();
      gh.saveConfig(state.ghConfig);
      updateStatusBadges();
    })));
    r1.appendChild(makeField('Repositorio', makeInput('text', state.ghConfig.repo, val => {
      state.ghConfig.repo = val.trim();
      gh.saveConfig(state.ghConfig);
      updateStatusBadges();
    })));
    r1.appendChild(makeField('Rama destino', makeInput('text', state.ghConfig.branch, val => {
      state.ghConfig.branch = val.trim();
      gh.saveConfig(state.ghConfig);
      updateStatusBadges();
    })));
    card.appendChild(r1);

    const tokenInput = makeInput('password', state.ghToken, val => {
      state.ghToken = gh.saveToken(val, state.ghConfig.storageMode);
      updateStatusBadges();
    }, 'github_pat_... o ghp_...');
    const toggleVis = el('button', 'btn small', 'Mostrar');
    toggleVis.type = 'button';
    toggleVis.onclick = () => {
      const show = tokenInput.type === 'password';
      tokenInput.type = show ? 'text' : 'password';
      toggleVis.textContent = show ? 'Ocultar' : 'Mostrar';
    };
    const tokenRow = el('div', 'password-row');
    tokenRow.appendChild(tokenInput);
    tokenRow.appendChild(toggleVis);
    card.appendChild(makeField('GitHub Personal Access Token', tokenRow));

    card.appendChild(
      makeField(
        'Dónde guardar el token en este navegador',
        makeSelect(
          [
            { value: 'session', label: 'Solo esta sesión (sessionStorage — recomendado)' },
            { value: 'local', label: 'Recordar en este navegador (localStorage)' }
          ],
          state.ghConfig.storageMode,
          mode => {
            state.ghConfig.storageMode = mode;
            gh.saveConfig(state.ghConfig);
            gh.saveToken(state.ghToken, mode);
            showToast('Preferencia de almacenamiento actualizada.');
          }
        )
      )
    );

    const commitInput = makeInput('text', 'chore(content): update content.json via static admin', () => {});
    commitInput.id = 'gh-commit-msg';
    card.appendChild(makeField('Mensaje de commit', commitInput));

    const actions = el('div', 'topbar-actions');
    const testBtn = el('button', 'btn', 'Probar conexión');
    testBtn.type = 'button';
    testBtn.onclick = async () => {
      try {
        const res = await gh.testConnection(state.ghConfig, state.ghToken);
        state.ghStatus = {
          ok: true,
          text: 'Conectado a ' + res.fullName + ' (' + res.branch + ')' + (res.canPush ? ' con permiso de escritura.' : ' (SOLO LECTURA: el token no puede hacer push).')
        };
        renderActiveTab();
      } catch (err) {
        state.ghStatus = { ok: false, text: err.message };
        renderActiveTab();
      }
    };

    const pullBtn = el('button', 'btn', 'Cargar content.json desde GitHub');
    pullBtn.type = 'button';
    pullBtn.onclick = async () => {
      try {
        const res = await gh.fetchContentFromGitHub(state.ghConfig, state.ghToken);
        state.content = res.content;
        state.dirty = false;
        clearLocalDraft();
        updateStatusBadges();
        renderPreview();
        renderActiveTab();
        showToast('content.json cargado desde ' + state.ghConfig.branch + '.');
      } catch (err) {
        showToast(err.message, true);
      }
    };

    const pubBtn = el('button', 'btn primary', 'Validar y publicar ahora');
    pubBtn.type = 'button';
    pubBtn.onclick = () => publishToGitHub(commitInput.value);

    const clearBtn = el('button', 'btn danger', 'Borrar token');
    clearBtn.type = 'button';
    clearBtn.onclick = () => {
      state.ghToken = gh.clearToken();
      state.ghStatus = null;
      updateStatusBadges();
      renderActiveTab();
      showToast('Token eliminado de este navegador.');
    };

    actions.appendChild(testBtn);
    actions.appendChild(pullBtn);
    actions.appendChild(pubBtn);
    actions.appendChild(clearBtn);
    card.appendChild(actions);

    if (state.ghStatus) {
      card.appendChild(el('div', 'status-note ' + (state.ghStatus.ok ? 'ok' : 'err'), state.ghStatus.text));
    }

    const validation = schema.validateContentV2(schema.normalizeContentV2(state.content));
    const valNote = el(
      'div',
      'status-note ' + (validation.valid ? 'ok' : 'err'),
      validation.valid
        ? '✓ validateContentV2(): esquema v2 válido y listo para commit.'
        : '✗ Errores de esquema v2: ' + validation.errors.join(' | ')
    );
    card.appendChild(valNote);

    rootNode.appendChild(card);
  }

  async function publishToGitHub(customMessage) {
    if (state.busy) return;
    if (!state.ghToken) {
      state.activeTab = 'github';
      updateTabsUI();
      renderActiveTab();
      showToast('Configura tu Personal Access Token en la pestaña "GitHub y Guardar".', true);
      return;
    }

    const normalized = schema.normalizeContentV2(state.content);
    const validation = schema.validateContentV2(normalized);
    if (!validation.valid) {
      showToast('Corrige los errores antes de publicar: ' + validation.errors[0], true);
      state.activeTab = 'github';
      updateTabsUI();
      renderActiveTab();
      return;
    }

    state.busy = true;
    updateStatusBadges();

    try {
      const result = await gh.publishChanges({
        config: state.ghConfig,
        token: state.ghToken,
        content: normalized,
        pendingUploads: [...state.pendingUploads.values()],
        commitMessage: customMessage || 'chore(content): update content.json via static admin',
        onProgress: msg => showToast(msg)
      });

      state.content = result.content;
      state.pendingUploads.forEach(up => URL.revokeObjectURL(up.objectUrl));
      state.pendingUploads.clear();
      state.dirty = false;
      clearLocalDraft();
      state.ghStatus = {
        ok: true,
        text: 'Publicado en GitHub (' + result.uploadedPaths.length + ' .webp subidas).' + (result.commitUrl ? ' Commit: ' + result.commitUrl : '')
      };
      showToast('Publicado correctamente en GitHub.');
      renderPreview();
      renderActiveTab();
    } catch (err) {
      state.ghStatus = { ok: false, text: err.message };
      showToast(err.message, true);
      if (state.activeTab === 'github') renderActiveTab();
    } finally {
      state.busy = false;
      updateStatusBadges();
    }
  }

  function updateTabsUI() {
    document.querySelectorAll('.tab-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.tab === state.activeTab);
    });
  }

  function setPreviewViewport(vp) {
    state.previewViewport = vp === 'mobile' ? 'mobile' : 'desktop';
    $('preview-stage')?.classList.toggle('mobile', state.previewViewport === 'mobile');
    $('btn-vp-desktop')?.classList.toggle('active', state.previewViewport === 'desktop');
    $('btn-vp-mobile')?.classList.toggle('active', state.previewViewport === 'mobile');
    if (state.canvasController) state.canvasController.setDevice(state.previewViewport);
  }

  // The preview pane shows the read-only preview iframe, except when the
  // Lienzo is on, where it shows the canvas iframe instead. The canvas
  // lives on the same screen as the section form (its tools are the
  // section editor's own sub-tabs), so turning it on never leaves that
  // screen for a separate window.
  function updatePreviewPaneMode() {
    const canvasMode = state.canvasOn;
    const previewFrame = $('preview-frame');
    const canvasFrame = $('canvas-frame');
    if (previewFrame) previewFrame.hidden = canvasMode;
    if (canvasFrame) canvasFrame.hidden = !canvasMode;
    document.querySelector('.preview-pane')?.classList.toggle('canvas-mode', canvasMode);
    const title = $('preview-title');
    if (title) title.textContent = canvasMode ? 'Lienzo (copia editable)' : 'Vista previa (shared/renderer.js)';
    updateCanvasButton();
    if (canvasMode) {
      // The canvas lives in the preview pane, so it cannot be hidden.
      $('workspace')?.classList.remove('preview-hidden');
      state.previewVisible = true;
      $('btn-toggle-preview')?.classList.add('active');
    }
  }

  // The single Lienzo button lives in the preview toolbar, next to the
  // other preview buttons, square like them and with its title. The green
  // dot shows while the canvas is on. Tapping it opens the canvas; tapping
  // it again closes it back to Secciones. There is no second Lienzo control:
  // the old hamburger-menu button and the disabled Lienzo tab are gone, so
  // there is nothing left that only highlights without opening anything.
  function updateCanvasButton() {
    const btn = $('btn-canvas-toolbar');
    if (!btn) return;
    const on = state.canvasOn;
    btn.classList.toggle('canvas-on', on);
    btn.classList.toggle('active', on);
    btn.setAttribute('aria-pressed', String(on));
  }

  function toggleCanvas() {
    if (state.canvasOn) {
      // Close the canvas: back to the read-only preview and the form
      // sub-tab, on the same screen.
      document.body.classList.remove('canvas-fullscreen');
      state.canvasOn = false;
      state.sectionSubTab = 'form';
      state.previewVisible = true;
      $('workspace')?.classList.remove('preview-hidden');
      $('btn-toggle-preview')?.classList.add('active');
      updateCanvasButton();
      updatePreviewPaneMode();
      renderActiveTab();
      renderPreview();
      return;
    }
    activateCanvas();
  }

  // The canvas controller, created on demand (the draft loads from the
  // live site content). Creating it does not switch screens: the tools
  // render as the section editor's own sub-tabs, and the Lienzo button
  // decides whether the preview pane shows the canvas iframe.
  function ensureCanvasController() {
    if (state.canvasController) return state.canvasController;
    if (!root.AlchemistCanvas) {
      showToast('No se pudo cargar el módulo del lienzo (admin/canvas.js).', true);
      return null;
    }
    state.canvasController = root.AlchemistCanvas.createController({
      getContent: () => state.content,
      getDevice: () => state.previewViewport,
      getFrame: () => $('canvas-frame'),
      siteBaseUrl: () => siteBaseUrl(),
      prepareContent: content => buildPreviewDocumentClone(content),
      showToast: (msg, isError) => showToast(msg, isError),
      openMediaPicker: (cb, onCancel) => openMediaModal(cb, onCancel),
      onDeviceChange: vp => setPreviewViewport(vp),
      onDraftChange: () => updateStatusBadges(),
      onDiscardDraft: () => {
        // The canvas "Descartar borrador" discards BOTH drafts: the form
        // draft is cleared and the published content reloaded, then the
        // canvas draft re-copies from it (its base just changed).
        clearLocalDraft();
        loadSiteContent().then(() => {
          if (state.canvasController && typeof state.canvasController.syncWithSite === 'function') {
            state.canvasController.syncWithSite();
          }
        }).catch(err => showToast(err && err.message ? err.message : 'No se pudo recargar el contenido.', true));
      },
      onSelectElement: canvasId => {
        // Touching an element in the Lienzo (or in Capas) opens its full
        // settings: the Inspector sub-tab of the same section screen.
        const cut = typeof canvasId === 'string' ? canvasId.indexOf(':') : -1;
        if (cut > 0) state.activeSectionId = canvasId.slice(0, cut);
        state.sectionSubTab = 'inspector';
        renderActiveTab();
      },
      onApplyApproved: changes => {
        state.content = root.AlchemistCanvas.applyChanges(state.content, changes);
        markDirty(true);
        return state.content;
      }
    });
    return state.canvasController;
  }

  function activateCanvas() {
    const ctrl = ensureCanvasController();
    if (!ctrl) return;
    // The canvas opens on the same screen: the section editor shows its
    // Capas sub-tab and the preview pane shows the canvas iframe.
    state.canvasOn = true;
    state.activeTab = 'sections';
    state.sectionSubTab = 'layers';
    updateTabsUI();
    updatePreviewPaneMode();
    renderActiveTab();
    ctrl.activate();
  }

  function renderActiveTab() {
    const rootNode = $('editor-root');
    if (!rootNode || !state.content) return;
    rootNode.textContent = '';
    updatePreviewPaneMode();

    if (state.activeTab === 'sections') renderSectionsTab(rootNode);
    else if (state.activeTab === 'navigation') renderNavigationTab(rootNode);
    else if (state.activeTab === 'site') renderSiteTab(rootNode);
    else if (state.activeTab === 'media') renderMediaTab(rootNode);
    else if (state.activeTab === 'github') renderGitHubTab(rootNode);
  }

  function wireGlobalEvents() {
    document.querySelectorAll('.tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.body.classList.remove('canvas-fullscreen');
        // Leaving the section editor turns the Lienzo off, like before.
        if (btn.dataset.tab !== 'sections') {
          state.canvasOn = false;
          state.sectionSubTab = 'form';
        }
        state.activeTab = btn.dataset.tab;
        updateTabsUI();
        renderActiveTab();
      });
    });

    $('btn-canvas-toolbar')?.addEventListener('click', () => toggleCanvas());

    $('btn-undo-top')?.addEventListener('click', () => undoLastChange());

    document.addEventListener('keydown', event => {
      if ((event.ctrlKey || event.metaKey) && !event.shiftKey && (event.key === 'z' || event.key === 'Z')) {
        const t = event.target;
        const inField = t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable);
        if (inField) return; // let the field undo its own text
        event.preventDefault();
        undoLastChange();
      }
    });

    $('btn-preview-large')?.addEventListener('click', () => {
      const ws = $('workspace');
      if (!ws) return;
      const large = ws.classList.toggle('preview-large');
      $('btn-preview-large')?.classList.toggle('active', large);
      $('btn-preview-large')?.setAttribute('aria-pressed', String(large));
      if (large) {
        state.previewVisible = true;
        ws.classList.remove('preview-hidden');
        $('btn-toggle-preview')?.classList.add('active');
        renderPreview();
      }
    });

    $('btn-canvas-exit-fs')?.addEventListener('click', () => {
      if (state.canvasController && typeof state.canvasController.toggleFullscreen === 'function') {
        state.canvasController.toggleFullscreen();
      }
    });

    $('btn-toggle-preview')?.addEventListener('click', () => {
      if (state.canvasOn) {
        // "Vista previa" exits the canvas: back to the form sub-tab with
        // the read-only preview visible again.
        document.body.classList.remove('canvas-fullscreen');
        state.canvasOn = false;
        state.sectionSubTab = 'form';
        state.previewVisible = true;
        $('workspace')?.classList.remove('preview-hidden');
        $('btn-toggle-preview')?.classList.add('active');
        updateTabsUI();
        renderActiveTab();
        renderPreview();
        return;
      }
      state.previewVisible = !state.previewVisible;
      $('workspace')?.classList.toggle('preview-hidden', !state.previewVisible);
      $('btn-toggle-preview')?.classList.toggle('active', state.previewVisible);
      if (state.previewVisible) renderPreview();
    });

    // Menú hamburguesa del encabezado, como el de la página pública:
    // abre la lista con los demás controles y se cierra al elegir uno,
    // al pulsar fuera o con Escape.
    const menuBtn = $('btn-topbar-menu');
    const menuList = $('topbar-menu-list');
    if (menuBtn && menuList) {
      const closeMenu = () => {
        menuList.hidden = true;
        menuBtn.setAttribute('aria-expanded', 'false');
      };
      menuBtn.addEventListener('click', event => {
        event.stopPropagation();
        const open = menuList.hidden;
        menuList.hidden = !open;
        menuBtn.setAttribute('aria-expanded', String(open));
      });
      document.addEventListener('click', event => {
        if (!menuList.hidden && !menuList.contains(event.target) && event.target !== menuBtn) closeMenu();
      });
      document.addEventListener('keydown', event => {
        if (event.key === 'Escape') closeMenu();
      });
      menuList.addEventListener('click', event => {
        if (event.target.closest('button, a, label')) closeMenu();
      });
    }

    $('btn-vp-desktop')?.addEventListener('click', () => setPreviewViewport('desktop'));

    $('btn-vp-mobile')?.addEventListener('click', () => setPreviewViewport('mobile'));

    $('btn-scope-all')?.addEventListener('click', () => {
      state.previewScope = 'all';
      $('btn-scope-all')?.classList.add('active');
      $('btn-scope-section')?.classList.remove('active');
      renderPreview();
    });

    $('btn-scope-section')?.addEventListener('click', () => {
      state.previewScope = 'section';
      $('btn-scope-section')?.classList.add('active');
      $('btn-scope-all')?.classList.remove('active');
      renderPreview();
    });

    $('btn-export-json')?.addEventListener('click', () => {
      const normalized = schema.normalizeContentV2(state.content);
      const validation = schema.validateContentV2(normalized);
      if (!validation.valid) {
        showToast('Errores en content.json: ' + validation.errors[0], true);
        return;
      }
      const blob = new Blob([JSON.stringify(normalized, null, 2) + '\n'], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'content.json';
      a.click();
      URL.revokeObjectURL(url);
      showToast('content.json validado y descargado.');
    });

    $('input-import-json')?.addEventListener('change', async event => {
      const file = event.target.files && event.target.files[0];
      if (!file) return;
      try {
        const parsed = JSON.parse(await file.text());
        const normalized = schema.normalizeContentV2(parsed);
        const validation = schema.validateContentV2(normalized);
        if (!validation.valid) {
          throw new Error(validation.errors[0]);
        }
        state.content = normalized;
        markDirty(true);
        showToast('JSON importado correctamente.');
      } catch (err) {
        showToast('JSON inválido: ' + err.message, true);
      } finally {
        event.target.value = '';
      }
    });

    $('btn-publish-top')?.addEventListener('click', () => {
      const msgEl = $('gh-commit-msg');
      publishToGitHub(msgEl ? msgEl.value : undefined);
    });

    $('btn-discard-draft')?.addEventListener('click', async () => {
      clearLocalDraft();
      // "Recargar content.json" also discards the canvas draft, so the
      // two drafts cannot drift apart (the audit lost Ramses's galleries
      // here: the form was reloaded while the canvas draft survived).
      if (state.canvasController && typeof state.canvasController.discardDraft === 'function') {
        state.canvasController.discardDraft();
      } else if (root.AlchemistCanvas) {
        try { localStorage.removeItem(root.AlchemistCanvas.CANVAS_DRAFT_KEY); } catch (_) {}
      }
      await loadSiteContent();
      showToast('Se recargó el content.json publicado y se descartó el borrador del lienzo.');
    });

    $('btn-close-modal')?.addEventListener('click', () => {
      const modal = $('media-modal');
      if (modal) modal.hidden = true;
      if (typeof state.modalCancel === 'function') {
        const cancel = state.modalCancel;
        state.modalCancel = null;
        cancel();
      }
    });

    $('media-modal')?.addEventListener('click', event => {
      if (event.target === $('media-modal')) {
        $('media-modal').hidden = true;
        if (typeof state.modalCancel === 'function') {
          const cancel = state.modalCancel;
          state.modalCancel = null;
          cancel();
        }
      }
    });
  }

  async function loadSiteContent() {
    const response = await fetch('../content.json', { cache: 'no-cache' });
    if (!response.ok) throw new Error('HTTP ' + response.status + ' al leer ../content.json');
    const raw = await response.json();
    state.content = schema.normalizeContentV2(raw);
    state.dirty = false;
    state.activeSectionId = (state.content.sections[0] && state.content.sections[0].id) || '';
    resetFormUndoStack();
    updateStatusBadges();
    renderActiveTab();
    renderPreview();
  }

  // --- Acceso al panel: la contraseña se comprueba en el servidor (api/login.js),
  // igual que en el panel v1. Sin sesión válida solo se ve la pantalla de acceso.
  function getSessionToken() {
    try { return sessionStorage.getItem(SESSION_TOKEN_KEY) || ''; } catch (_) { return ''; }
  }

  async function callLoginApi(action, body) {
    const response = await fetch(LOGIN_API_URL + '?a=' + action, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body || {})
    });
    let payload = {};
    try { payload = await response.json(); } catch (_) {}
    return { status: response.status, ok: response.ok, error: payload.error || '', token: payload.token || '' };
  }

  async function checkSession(token) {
    try {
      const result = await callLoginApi('me', { token });
      return result.ok;
    } catch (_) {
      return false;
    }
  }

  function showLoginError(message) {
    const err = $('login-error');
    if (!err) return;
    err.textContent = message || '';
    err.hidden = !message;
  }

  function showLoginScreen() {
    const login = $('login');
    const app = $('app');
    if (login) login.hidden = false;
    if (app) app.hidden = true;
  }

  function showAppScreen() {
    const login = $('login');
    const app = $('app');
    if (login) login.hidden = true;
    if (app) app.hidden = false;
  }

  async function attemptLogin() {
    const pw = $('pw');
    const go = $('go');
    const password = pw ? pw.value : '';
    if (!password) {
      showLoginError('Escribe tu contraseña.');
      if (pw) pw.focus();
      return;
    }
    if (go) { go.disabled = true; go.textContent = 'Entrando…'; }
    showLoginError('');
    try {
      const result = await callLoginApi('login', { password });
      if (result.ok && result.token) {
        try { sessionStorage.setItem(SESSION_TOKEN_KEY, result.token); } catch (_) {}
        if (pw) pw.value = '';
        showAppScreen();
        await initAdminContent();
      } else {
        showLoginError(result.error || 'No se pudo entrar. Inténtalo de nuevo.');
      }
    } catch (_) {
      showLoginError('No se pudo conectar con el servidor. Inténtalo de nuevo.');
    } finally {
      if (go) { go.disabled = false; go.textContent = 'Entrar'; }
    }
  }

  function wireLoginEvents() {
    const go = $('go');
    if (go) go.addEventListener('click', attemptLogin);
    const pw = $('pw');
    if (pw) pw.addEventListener('keydown', event => {
      if (event.key === 'Enter') { event.preventDefault(); attemptLogin(); }
    });
    const toggle = $('togglePw');
    if (toggle) toggle.addEventListener('click', () => {
      if (!pw) return;
      const showing = pw.type === 'text';
      pw.type = showing ? 'password' : 'text';
      toggle.setAttribute('aria-pressed', String(!showing));
      toggle.setAttribute('aria-label', showing ? 'Mostrar contraseña' : 'Ocultar contraseña');
      toggle.title = showing ? 'Mostrar contraseña' : 'Ocultar contraseña';
    });
    const logout = $('btn-logout');
    if (logout) logout.addEventListener('click', () => {
      try { sessionStorage.removeItem(SESSION_TOKEN_KEY); } catch (_) {}
      location.reload();
    });
  }

  async function initAdmin() {
    wireLoginEvents();
    const token = getSessionToken();
    if (token && await checkSession(token)) {
      showAppScreen();
      await initAdminContent();
    } else {
      try { sessionStorage.removeItem(SESSION_TOKEN_KEY); } catch (_) {}
      showLoginScreen();
    }
  }

  async function initAdminContent() {
    wireGlobalEvents();
    let loadedDraft = false;
    try {
      const draftText = localStorage.getItem(DRAFT_KEY);
      if (draftText) {
        state.content = schema.normalizeContentV2(JSON.parse(draftText));
        state.dirty = true;
        state.activeSectionId = (state.content.sections[0] && state.content.sections[0].id) || '';
        const banner = $('draft-banner');
        if (banner) banner.hidden = false;
        loadedDraft = true;
      }
    } catch (_) {}

    if (!loadedDraft) {
      try {
        await loadSiteContent();
      } catch (err) {
        showToast(err.message, true);
        state.content = schema.createDefaultContentV2();
      }
    }

    resetFormUndoStack();
    updateStatusBadges();
    renderActiveTab();
    renderPreview();
  }

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', initAdmin);
    } else {
      initAdmin();
    }
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
