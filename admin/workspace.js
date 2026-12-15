/* Editor flotante del panel. No modifica la página pública. */
(function () {
  const panel = document.getElementById('panel');
  if (!panel) return;

  const defaults = {
    title: { x: 2, y: 16, w: 46, h: 118 },
    text: { x: 51, y: 16, w: 47, h: 210 },
    image: { x: 2, y: 148, w: 46, h: 250 },
    video: { x: 51, y: 242, w: 47, h: 160 }
  };

  function geometry(section, key) {
    section.editorLayout = section.editorLayout || {};
    const saved = section.editorLayout[key] || {};
    return Object.assign({}, defaults[key] || { x: 2, y: 16, w: 46, h: 150 }, saved);
  }

  function windowMarkup(section, index, key, title, body) {
    const g = geometry(section, key);
    return '<div class="float-window" data-float-window data-section="' + index + '" data-key="' + key + '" style="left:' + g.x + '%;top:' + g.y + 'px;width:' + g.w + '%;height:' + g.h + 'px">' +
      '<div class="float-head" data-drag-handle><strong>' + title + '</strong><span class="float-hint">Mover</span></div>' +
      '<div class="float-content">' + body + '</div><button class="resize-handle" type="button" aria-label="Cambiar tamaño"></button></div>';
  }

  renderSections = function () {
    C.customSections = Array.isArray(C.customSections) ? C.customSections : [];
    const fixed = [
      card('Video', field('sectionTitles.video', 'Título', get('sectionTitles.video') || "The Hero's Journey") + field('videoId', 'ID de YouTube', C.videoId || '') + field('videoUrl', 'Enlace de YouTube (opcional)', C.videoUrl || ''), 'Contenido principal'),
      card('Inicio', field('hero.title', 'Título principal', get('hero.title')) + field('hero.l1', 'Frase principal', get('hero.l1')) + field('hero.l2', 'Frase secundaria', get('hero.l2')) + field('promo', 'Banner superior', C.promo || '')),
      card('Bienvenida', field('welcome.title', 'Título', get('welcome.title')) + field('welcome.h1', 'Subtítulo', get('welcome.h1')) + field('welcome.t1', 'Contenido', get('welcome.t1'), 'textarea') + field('welcome.h2', 'Segundo subtítulo', get('welcome.h2')) + field('welcome.t2', 'Segundo contenido', get('welcome.t2'), 'textarea')),
      card('Eventos', arrayCards('events', 'Evento')),
      card('Colección', arrayCards('identity', 'Elemento de colección'))
    ];

    const custom = C.customSections.map((s, i) => {
      const baseWindows = [
        windowMarkup(s, i, 'title', 'Título', field('customSections.' + i + '.title', 'Texto del título', s.title || '')),
        windowMarkup(s, i, 'text', 'Cuadro de texto', field('customSections.' + i + '.text', 'Contenido', s.text || '', 'textarea')),
        windowMarkup(s, i, 'image', 'Imagen', media('customSections.' + i + '.image', s.image, 'Subir imagen')),
        windowMarkup(s, i, 'video', 'Video', field('customSections.' + i + '.videoUrl', 'Enlace de YouTube', s.videoUrl || ''))
      ].join('');
      s.blocks = Array.isArray(s.blocks) ? s.blocks : [];
      const blockWindows = s.blocks.map((block, j) => {
        const path = 'customSections.' + i + '.blocks.' + j;
        const remove = '<button class="small danger" type="button" data-remove-block="' + i + '.' + j + '">Eliminar bloque</button>';
        const body = block.type === 'image' ? media(path + '.image', block.image, 'Subir imagen') :
          block.type === 'video' ? field(path + '.url', 'Enlace de YouTube', block.url || '') :
          field(path + '.text', 'Contenido', block.text || '', 'textarea');
        return windowMarkup(s, i, 'block-' + j, (block.type === 'image' ? 'Imagen adicional' : block.type === 'video' ? 'Video adicional' : 'Texto adicional'), remove + body);
      }).join('');
      const windows = baseWindows + blockWindows;
      return '<article class="section-card floating-section"><div class="card-heading"><span class="stack-icon">▱</span><div><strong>Sección ' + (i + 1) + '</strong><small>Organiza los elementos arrastrando sus ventanas y ajustando las esquinas.</small></div>' +
        '<button class="small" data-move-section="' + i + '" data-direction="-1" type="button" ' + (i === 0 ? 'disabled' : '') + '>↑</button>' +
        '<button class="small" data-move-section="' + i + '" data-direction="1" type="button" ' + (i === C.customSections.length - 1 ? 'disabled' : '') + '>↓</button>' +
        '<button class="small danger" data-remove="' + i + '" type="button">Eliminar</button></div>' +
        '<div class="card-body"><div class="section-settings">' +
        field('customSections.' + i + '.spacing', 'Espaciado de contenido (px)', s.spacing ?? 20, 'number') +
        field('customSections.' + i + '.fontSize', 'Tamaño del texto (px)', s.fontSize ?? 18, 'number') +
        '<label>Distribución pública<select data-path="customSections.' + i + '.layout"><option value="image-left" ' + ((s.layout || 'image-left') === 'image-left' ? 'selected' : '') + '>Imagen izquierda</option><option value="image-top" ' + (s.layout === 'image-top' ? 'selected' : '') + '>Imagen arriba</option><option value="image-right" ' + (s.layout === 'image-right' ? 'selected' : '') + '>Imagen derecha</option><option value="stacked" ' + (s.layout === 'stacked' ? 'selected' : '') + '>Apilado</option><option value="text-overlay" ' + (s.layout === 'text-overlay' ? 'selected' : '') + '>Texto sobre imagen</option></select></label>' +
        '<label>Alineación<select data-path="customSections.' + i + '.align"><option value="left" ' + ((s.align || 'left') === 'left' ? 'selected' : '') + '>Izquierda</option><option value="center" ' + (s.align === 'center' ? 'selected' : '') + '>Centro</option><option value="right" ' + (s.align === 'right' ? 'selected' : '') + '>Derecha</option></select></label>' +
        field('customSections.' + i + '.color', 'Color del texto', s.color || '#f2f2f2', 'color') +
        field('customSections.' + i + '.background', 'Color de fondo', s.background || '#262626', 'color') +
        '</div><div class="editor-workspace" data-workspace="' + i + '">' + windows + '</div>' +
        '<div class="workspace-actions"><button class="add-button" type="button" data-add-block="text" data-index="' + i + '">＋ Cuadro de texto</button><button class="add-button" type="button" data-add-block="image" data-index="' + i + '">＋ Imagen</button><button class="add-button" type="button" data-add-block="video" data-index="' + i + '">＋ Video</button></div>' +
        '<div class="settings-grid"><label><input type="checkbox" data-path="customSections.' + i + '.bold" ' + (s.bold ? 'checked' : '') + '> Negrita</label><label><input type="checkbox" data-path="customSections.' + i + '.italic" ' + (s.italic ? 'checked' : '') + '> Cursiva</label><label><input type="checkbox" data-path="customSections.' + i + '.underline" ' + (s.underline ? 'checked' : '') + '> Subrayado</label></div></div></article>';
    }).join('');

    return '<div class="add-top"><button class="add-button" id="addSectionTop" type="button">＋ Agregar sección</button></div>' +
      fixed.join('') + card('Secciones personalizadas', custom + '<button class="add-button" id="addSection" type="button">＋ Agregar sección</button>', 'Cada bloque se edita en su propia ventana flotante.');
  };

  let active = null;
  panel.addEventListener('pointerdown', function (event) {
    const handle = event.target.closest('[data-drag-handle], .resize-handle');
    if (!handle) return;
    const win = handle.closest('[data-float-window]');
    if (!win) return;
    const canvas = win.closest('[data-workspace]');
    const sectionIndex = Number(win.dataset.section);
    const key = win.dataset.key;
    const section = C.customSections[sectionIndex];
    if (!section || !canvas) return;
    const rect = canvas.getBoundingClientRect();
    const g = geometry(section, key);
    active = { win, canvas, section, key, rect, startX: event.clientX, startY: event.clientY, startW: win.offsetWidth, startH: win.offsetHeight, startG: g, resize: handle.classList.contains('resize-handle') };
    win.classList.add('is-active');
    try { handle.setPointerCapture(event.pointerId); } catch (_) {}
    event.preventDefault();
    event.stopPropagation();
  });

  panel.addEventListener('pointermove', function (event) {
    if (!active) return;
    const dx = event.clientX - active.startX;
    const dy = event.clientY - active.startY;
    const g = Object.assign({}, active.startG);
    if (active.resize) {
      const maxWidth = Math.max(24, 98 - active.startG.x);
      g.w = Math.max(24, Math.min(maxWidth, active.startG.w + dx / active.rect.width * 100));
      g.h = Math.max(110, Math.min(900, active.startH + dy));
    } else {
      g.x = Math.max(0, Math.min(98 - g.w, active.startG.x + dx / active.rect.width * 100));
      g.y = Math.max(0, active.startG.y + dy);
    }
    active.section.editorLayout = active.section.editorLayout || {};
    active.section.editorLayout[active.key] = g;
    active.win.style.left = g.x + '%';
    active.win.style.top = g.y + 'px';
    active.win.style.width = g.w + '%';
    active.win.style.height = g.h + 'px';
  });

  function finish() {
    if (!active) return;
    active.win.classList.remove('is-active');
    active = null;
    mark(true);
  }
  panel.addEventListener('pointerup', finish);
  panel.addEventListener('pointercancel', finish);

  panel.addEventListener('click', function (event) {
    const remove = event.target.closest('[data-remove-block]');
    if (remove) {
      const parts = remove.dataset.removeBlock.split('.').map(Number);
      const section = C.customSections[parts[0]];
      if (section && Array.isArray(section.blocks)) section.blocks.splice(parts[1], 1);
      mark(true); render(); return;
    }
    const add = event.target.closest('[data-add-block]');
    if (!add) return;
    const i = Number(add.dataset.index);
    const section = C.customSections[i];
    if (!section) return;
    section.blocks = Array.isArray(section.blocks) ? section.blocks : [];
    section.blocks.push(add.dataset.addBlock === 'image' ? { type: 'image', image: '' } :
      add.dataset.addBlock === 'video' ? { type: 'video', url: '' } : { type: 'text', text: 'Nuevo texto' });
    mark(true);
    render();
  });
})();