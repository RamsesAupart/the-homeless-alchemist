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
    if (g.editorHidden) return '';
    return '<div class="float-window" data-float-window data-section="' + index + '" data-key="' + key + '" style="left:' + g.x + '%;top:' + g.y + 'px;width:' + g.w + '%;height:' + g.h + 'px">' +
      '<div class="float-head"><button class="float-grip" type="button" data-drag-handle aria-label="Mover ventana"><i></i><i></i><i></i></button><strong>' + title + '</strong><button class="float-close" type="button" data-close-window aria-label="Cerrar ventana" title="Retirar del lienzo">×</button></div>' +
      '<div class="float-content">' + body + '</div><button class="resize-handle" type="button" aria-label="Cambiar tamaño"></button></div>';
  }

  const originalRender = render;
  render = function () {
    originalRender();
    requestAnimationFrame(function () {
      C.customSections.forEach(function (_, index) { syncPreview(index); });
    });
  };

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
      const hiddenItems = ['title','text','image','video'].filter(key => geometry(s,key).editorHidden).map(key => ({key,label:({title:'Título',text:'Texto',image:'Imagen',video:'Video'})[key]}));
      s.blocks.forEach((block,j) => { const key='block-'+j; if(geometry(s,key).editorHidden) hiddenItems.push({key,label:block.type==='image'?'Imagen adicional':block.type==='video'?'Video adicional':'Texto adicional'}); });
      const restoreBar = hiddenItems.length ? '<div class="hidden-windows"><span>Elementos retirados del lienzo:</span>' + hiddenItems.map(item => '<button type="button" class="small" data-restore-window="'+i+'.'+item.key+'">＋ '+item.label+'</button>').join('') + '</div>' : '';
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
        '<div class="live-preview-shell"><div class="live-preview-toolbar"><strong>Vista previa en vivo</strong><span>Se actualiza mientras editas</span><div class="preview-modes"><button type="button" class="small on" data-preview-mode="desktop">Escritorio</button><button type="button" class="small" data-preview-mode="mobile">Móvil</button></div></div><div class="live-preview-stage" data-live-preview="' + i + '"><div class="public-preview" data-preview-content="' + i + '"></div></div></div>' +
        '<div class="settings-grid"><label><input type="checkbox" data-path="customSections.' + i + '.bold" ' + (s.bold ? 'checked' : '') + '> Negrita</label><label><input type="checkbox" data-path="customSections.' + i + '.italic" ' + (s.italic ? 'checked' : '') + '> Cursiva</label><label><input type="checkbox" data-path="customSections.' + i + '.underline" ' + (s.underline ? 'checked' : '') + '> Subrayado</label></div></div></article>';
    }).join('');

    return '<div class="add-top"><button class="add-button" id="addSectionTop" type="button">＋ Agregar sección</button></div>' +
      fixed.join('') + card('Secciones personalizadas', custom + '<button class="add-button" id="addSection" type="button">＋ Agregar sección</button>', 'Cada bloque se edita en su propia ventana flotante.');
  };

  function safeText(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (c) {
      return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]);
    });
  }
  function videoId(url) {
    try { const u = new URL(url); if (u.hostname === 'youtu.be') return u.pathname.slice(1); if (u.hostname.endsWith('youtube.com')) return u.searchParams.get('v') || ((u.pathname.match(/\/embed\/([^/]+)/) || [])[1] || ''); } catch (_) {}
    return '';
  }
  function previewMarkup(section) {
    const font = section.font === 'type' ? '"Special Elite",monospace' : section.font === 'serif' ? 'Georgia,serif' : '"Work Sans",sans-serif';
    const size = Math.max(10, Math.min(72, Number(section.fontSize) || 18));
    const color = /^#[0-9a-f]{6}$/i.test(section.color || '') ? section.color : '#f2f2f2';
    const background = /^#[0-9a-f]{6}$/i.test(section.background || '') ? section.background : '#262626';
    const align = ['left','center','right'].includes(section.align) ? section.align : 'left';
    const blocks = [];
    if (section.title) blocks.push(['title','<h2 style="font-family:'+font+';font-size:'+Math.max(16,Math.min(72,size*1.5))+'px">'+safeText(section.title)+'</h2>']);
    if (section.text) blocks.push(['text','<p style="font-size:'+size+'px;font-weight:'+(section.bold?'700':'400')+';font-style:'+(section.italic?'italic':'normal')+';text-decoration:'+(section.underline?'underline':'none')+'">'+safeText(section.text)+'</p>']);
    if (section.image) blocks.push(['image','<img src="'+safeText(section.image)+'" alt="">']);
    if (videoId(section.videoUrl)) blocks.push(['video','<div class="preview-video-frame">▶<small>Vista previa del video</small></div>']);
    (section.blocks || []).forEach(function (block,index) {
      const key='block-'+index;
      if(block.type==='image'&&block.image) blocks.push([key,'<img src="'+safeText(block.image)+'" alt="">']);
      else if(block.type==='video'&&videoId(block.url)) blocks.push([key,'<div class="preview-video-frame">▶<small>Video adicional</small></div>']);
      else if(block.type==='text'&&block.text) blocks.push([key,'<p>'+safeText(block.text)+'</p>']);
    });
    const body=blocks.map(function(entry){
      const key=entry[0],g=geometry(section,key);
      const cls=key==='title'?'preview-title':key==='text'?'preview-text':key==='image'?'preview-image':key==='video'?'preview-video':'preview-text';
      return '<div class="preview-block '+cls+'" data-preview-block="'+key+'" style="left:'+g.x+'%;top:'+Math.max(0,g.y/1.5)+'px;width:'+g.w+'%;height:'+Math.max(70,g.h/1.5)+'px">'+entry[1]+'</div>';
    }).join('');
    return '<div class="public-preview-inner" style="background:'+background+';color:'+color+';text-align:'+align+';font-family:'+font+'">'+body+'</div>';
  }
  function syncPreview(index) {
    const section=C.customSections[index],target=panel.querySelector('[data-preview-content="'+index+'"]');
    if(section&&target) target.innerHTML=previewMarkup(section);
  }
  panel.addEventListener('input',function(event){
    const match=(event.target.dataset.path||'').match(/^customSections\.(\d+)\./);
    if(match) syncPreview(Number(match[1]));
  });
  panel.addEventListener('change',function(event){
    const match=(event.target.dataset.path||'').match(/^customSections\.(\d+)\./);
    if(match) syncPreview(Number(match[1]));
  });
  panel.addEventListener('click',function(event){
    const mode=event.target.closest('[data-preview-mode]'); if(!mode)return;
    const shell=mode.closest('.live-preview-shell'); if(!shell)return;
    shell.querySelectorAll('[data-preview-mode]').forEach(function(button){button.classList.toggle('on',button===mode)});
    shell.querySelector('.live-preview-stage').classList.toggle('is-mobile',mode.dataset.previewMode==='mobile');
  });

  let active = null;
  let topLayer = 10;
  panel.addEventListener('pointerdown', function (event) {
    const clickedWindow = event.target.closest('[data-float-window]');
    if (clickedWindow) {
      panel.querySelectorAll('[data-float-window]').forEach(function (item) { item.classList.remove('is-selected'); });
      clickedWindow.classList.add('is-selected');
      clickedWindow.style.zIndex = String(++topLayer);
    }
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
    syncPreview(Number(active.win.dataset.section));
  });

  function finish() {
    if (!active) return;
    const sectionIndex = Number(active.win.dataset.section);
    active.win.classList.remove('is-active');
    active = null;
    mark(true);
    syncPreview(sectionIndex);
  }
  panel.addEventListener('pointerup', finish);
  panel.addEventListener('pointercancel', finish);

  panel.addEventListener('click', function (event) {
    const restoreWindow = event.target.closest('[data-restore-window]');
    if (restoreWindow) {
      const parts = restoreWindow.dataset.restoreWindow.split('.');
      const section = C.customSections[Number(parts[0])];
      if (section) {
        section.editorLayout = section.editorLayout || {};
        section.editorLayout[parts[1]] = Object.assign({}, geometry(section, parts[1]), { editorHidden: false });
        mark(true);
        render();
      }
      return;
    }
    const closeWindow = event.target.closest('[data-close-window]');
    if (closeWindow) {
      const win = closeWindow.closest('[data-float-window]');
      const sectionIndex = Number(win.dataset.section);
      const key = win.dataset.key;
      const section = C.customSections[sectionIndex];
      if (section) {
        section.editorLayout = section.editorLayout || {};
        section.editorLayout[key] = Object.assign({}, geometry(section, key), { editorHidden: true });
        mark(true);
        render();
      }
      return;
    }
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