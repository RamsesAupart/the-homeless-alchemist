/* Editor flotante del panel. No modifica la página pública. */
(function () {
  const panel = document.getElementById('panel');
  if (!panel) return;

  const defaults = {
    title: { x: 2, y: 16, w: 46, h: 118, z: 1 },
    text: { x: 51, y: 16, w: 47, h: 210, z: 2 },
    image: { x: 2, y: 148, w: 46, h: 250, z: 3 },
    video: { x: 51, y: 242, w: 47, h: 160, z: 4 },
    email: { x: 2, y: 16, w: 46, h: 130, z: 1 },
    displayEmail: { x: 51, y: 16, w: 47, h: 130, z: 2 },
    phone: { x: 2, y: 160, w: 46, h: 130, z: 3 }
  };

  function geometry(section, key) {
    section.editorLayout = section.editorLayout || {};
    const saved = section.editorLayout[key] || {};
    return Object.assign({}, defaults[key] || { x: 2, y: 16, w: 46, h: 150 }, saved);
  }

  const FONT_OPTIONS = [
    ['Work Sans','Work Sans · limpia'],['Manrope','Manrope · contemporánea'],['Montserrat','Montserrat · geométrica'],
    ['Poppins','Poppins · redondeada'],['Raleway','Raleway · estilizada'],['Urbanist','Urbanist · minimalista'],
    ['Nunito Sans','Nunito Sans · amable'],['Lato','Lato · versátil'],['Source Sans 3','Source Sans 3 · lectura'],
    ['Archivo','Archivo · editorial'],['IBM Plex Sans','IBM Plex Sans · técnica'],['Fira Sans','Fira Sans · funcional'],
    ['Space Grotesk','Space Grotesk · moderna'],['Rubik','Rubik · contundente'],
    ['Playfair Display','Playfair Display · editorial'],['Cormorant Garamond','Cormorant Garamond · elegante'],
    ['DM Serif Display','DM Serif Display · display'],['Lora','Lora · literaria'],['Merriweather','Merriweather · lectura'],
    ['Libre Baskerville','Libre Baskerville · clásica'],['Crimson Text','Crimson Text · tradicional'],
    ['Bitter','Bitter · slab serif'],['Cinzel','Cinzel · monumental'],['Abril Fatface','Abril Fatface · titular'],
    ['Oswald','Oswald · condensada'],['Barlow Condensed','Barlow Condensed · compacta'],
    ['Bebas Neue','Bebas Neue · cartel'],['Anton','Anton · impacto'],['Special Elite','Special Elite · máquina'],
    ['Georgia','Georgia · clásica'],['Times New Roman','Times New Roman · tradicional'],
    ['Arial','Arial · universal'],['Verdana','Verdana · legible'],['Courier New','Courier New · monoespaciada']
  ];
  function typographyControls(path, style) {
    style = style || {};
    const options = FONT_OPTIONS.map(function (item) {
      return '<option value="' + item[0] + '" ' + ((style.fontFamily || 'Work Sans') === item[0] ? 'selected' : '') + '>' + item[1] + '</option>';
    }).join('');
    const select = function (suffix, label, choices, value) {
      return '<label>' + label + '<select data-path="' + path + '.' + suffix + '">' +
        choices.map(function (item) { return '<option value="' + item[0] + '" ' + ((value || item[0]) === item[0] ? 'selected' : '') + '>' + item[1] + '</option>'; }).join('') +
        '</select></label>';
    };
    return '<div class="type-tools"><strong>Tipografía</strong>' +
      '<label>Familia<select data-path="' + path + '.fontFamily">' + options + '</select></label>' +
      field(path + '.fontSize', 'Tamaño (px)', style.fontSize || 24, 'number') +
      select('fontWeight','Peso', [['400','Regular'],['500','Medio'],['600','Seminegrita'],['700','Negrita'],['800','Extra negrita']], String(style.fontWeight || '400')) +
      select('fontStyle','Estilo', [['normal','Normal'],['italic','Cursiva']], style.fontStyle || 'normal') +
      select('textDecoration','Decoración', [['none','Ninguna'],['underline','Subrayado'],['line-through','Tachado']], style.textDecoration || 'none') +
      field(path + '.color','Color de letra',style.color || '#f8f9ff','color') +
      select('textAlign','Alineación', [['left','Izquierda'],['center','Centro'],['right','Derecha'],['justify','Justificada']], style.textAlign || 'left') +
      select('textTransform','Mayúsculas', [['none','Original'],['uppercase','MAYÚSCULAS'],['lowercase','minúsculas'],['capitalize','Iniciales']], style.textTransform || 'none') +
      field(path + '.letterSpacing','Espaciado entre letras (px)',style.letterSpacing ?? 0,'number') +
      field(path + '.wordSpacing','Espaciado entre palabras (px)',style.wordSpacing ?? 0,'number') +
      field(path + '.lineHeight','Altura de línea',style.lineHeight || 1.35,'number') +
      select('textShadow','Sombra', [['none','Sin sombra'],['soft','Suave'],['deep','Profunda'],['gold','Resplandor dorado']], style.textShadow || 'none') +
      '</div>';
  }

  function windowMarkup(section, index, key, title, body, kind) {
    const g = geometry(section, key);
    return '<div class="float-window" data-float-window data-section-kind="' + (kind || 'custom') + '" data-section="' + index + '" data-key="' + key + '" style="left:' + g.x + '%;top:' + g.y + 'px;width:' + g.w + '%;height:' + g.h + 'px;z-index:' + (g.z || 1) + '">' +
      '<div class="float-head" data-drag-handle tabindex="0" role="button" aria-label="Mover ventana: ' + title + '. Usa las flechas para moverla y Mayúsculas más flecha para movimientos mayores."><strong>' + title + '</strong><span class="float-hint">Mover · Flechas del teclado</span></div>' +
      '<div class="float-content">' + body + '</div><button class="resize-handle" type="button" aria-label="Cambiar tamaño"></button></div>';
  }

  function canvasSection(index, kind) { return kind === 'contact' ? C.contactCanvas : C.customSections[index]; }
  const originalRender = render;
  render = function () {
    originalRender();
    requestAnimationFrame(function () {
      C.customSections.forEach(function (_, index) { syncPreview(index); });
      if (C.contactCanvas) syncPreview(0, 'contact');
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
      const sectionFont = s.font === 'type' ? 'Special Elite' : s.font === 'serif' ? 'Georgia' : 'Work Sans';
      const sectionSize = Math.max(10, Math.min(72, Number(s.fontSize) || 18));
      const sectionColor = /^#[0-9a-f]{6}$/i.test(s.color || '') ? s.color : '#f2f2f2';
      s.titleStyle = Object.assign({ fontFamily: sectionFont, fontSize: Math.max(16, sectionSize * 1.5), color: sectionColor, fontWeight: '400', textAlign: s.align || 'left', lineHeight: 1.15 }, s.titleStyle || {});
      s.textStyle = Object.assign({ fontFamily: sectionFont, fontSize: sectionSize, color: sectionColor, fontWeight: s.bold ? '700' : '400', fontStyle: s.italic ? 'italic' : 'normal', textDecoration: s.underline ? 'underline' : 'none', textAlign: s.align || 'left', lineHeight: 1.5 }, s.textStyle || {});
      const baseWindows = [
        windowMarkup(s, i, 'title', 'Título', field('customSections.' + i + '.title', 'Texto del título', s.title || '') + typographyControls('customSections.' + i + '.titleStyle', s.titleStyle)),
        windowMarkup(s, i, 'text', 'Cuadro de texto', field('customSections.' + i + '.text', 'Contenido', s.text || '', 'textarea') + typographyControls('customSections.' + i + '.textStyle', s.textStyle)),
        windowMarkup(s, i, 'image', 'Imagen', media('customSections.' + i + '.image', s.image, 'Subir imagen')),
        windowMarkup(s, i, 'video', 'Video', field('customSections.' + i + '.videoUrl', 'Enlace de YouTube', s.videoUrl || ''))
      ].join('');
      s.blocks = Array.isArray(s.blocks) ? s.blocks : [];
      const blockWindows = s.blocks.map((block, j) => {
        const path = 'customSections.' + i + '.blocks.' + j;
        block.style = Object.assign({ fontFamily: sectionFont, fontSize: sectionSize, color: sectionColor, textAlign: s.align || 'left', lineHeight: 1.5 }, block.style || {});
        const remove = '<button class="small danger" type="button" data-remove-block="' + i + '.' + j + '">Eliminar bloque</button>';
        const body = block.type === 'image' ? media(path + '.image', block.image, 'Subir imagen') :
          block.type === 'video' ? field(path + '.url', 'Enlace de YouTube', block.url || '') :
          field(path + '.text', 'Contenido', block.text || '', 'textarea') + typographyControls(path + '.style', block.style);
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
        '<div class="workspace-toolbar" data-window-toolbar="' + i + '"><span data-selection-label>Selecciona una ventana</span><button class="small" type="button" data-window-action="front">Traer al frente</button><button class="small" type="button" data-window-action="back">Enviar atrás</button><button class="small" type="button" data-window-action="lock">Bloquear</button><button class="small" type="button" data-window-action="left">Alinear izq.</button><button class="small" type="button" data-window-action="center">Centrar horiz.</button><button class="small" type="button" data-window-action="center-vertical">Centrar vert.</button><button class="small" type="button" data-window-action="right">Alinear der.</button><button class="small" type="button" data-window-action="duplicate">Duplicar</button><button class="small danger" type="button" data-window-action="delete">Eliminar</button></div><div class="workspace-actions"><button class="add-button" type="button" data-add-block="text" data-index="' + i + '">＋ Cuadro de texto</button><button class="add-button" type="button" data-add-block="image" data-index="' + i + '">＋ Imagen</button><button class="add-button" type="button" data-add-block="video" data-index="' + i + '">＋ Video</button></div>' +
        '<div class="live-preview-shell"><div class="live-preview-toolbar"><strong>Vista previa en vivo</strong><span>Se actualiza mientras editas</span><div class="preview-modes"><button type="button" class="small on" data-preview-mode="desktop">Escritorio</button><button type="button" class="small" data-preview-mode="mobile">Móvil</button></div></div><div class="live-preview-stage" data-live-preview="' + i + '"><div class="public-preview" data-preview-content="' + i + '"></div></div></div>' +
        '<div class="settings-grid"><label><input type="checkbox" data-path="customSections.' + i + '.bold" ' + (s.bold ? 'checked' : '') + '> Negrita</label><label><input type="checkbox" data-path="customSections.' + i + '.italic" ' + (s.italic ? 'checked' : '') + '> Cursiva</label><label><input type="checkbox" data-path="customSections.' + i + '.underline" ' + (s.underline ? 'checked' : '') + '> Subrayado</label></div></div></article>';
    }).join('');

    return '<div class="add-top"><button class="add-button" id="addSectionTop" type="button">＋ Agregar sección</button></div>' +
      fixed.join('') + card('Secciones personalizadas', custom + '<button class="add-button" id="addSection" type="button">＋ Agregar sección</button>', 'Cada bloque se edita en su propia ventana flotante.');
  };

  renderContact = function () {
    C.contactCanvas = C.contactCanvas && typeof C.contactCanvas === 'object' ? C.contactCanvas : {};
    C.contactCanvas.blocks = Array.isArray(C.contactCanvas.blocks) ? C.contactCanvas.blocks : [];
    const s = C.contactCanvas;
    s.editorLayout = s.editorLayout || {};
    s.blocks.forEach(function (_, j) { if (!s.editorLayout['block-' + j]) s.editorLayout['block-' + j] = { x: 2 + (j % 2) * 49, y: 310 + Math.floor(j / 2) * 150, w: 46, h: 130, z: 4 + j }; });
    const windows = [
      windowMarkup(s, 0, 'email', 'Correo de contacto', field('contact.email', 'Correo de contacto', get('contact.email') || ''), 'contact'),
      windowMarkup(s, 0, 'displayEmail', 'Correo visible', field('contact.displayEmail', 'Correo visible', get('contact.displayEmail') || ''), 'contact'),
      windowMarkup(s, 0, 'phone', 'Teléfono', field('contact.phone', 'Teléfono', get('contact.phone') || ''), 'contact')
    ].join('') + s.blocks.map(function (block, j) {
      const path = 'contactCanvas.blocks.' + j;
      const body = block.type === 'image' ? media(path + '.image', block.image, 'Subir imagen') : block.type === 'video' ? field(path + '.url', 'Enlace de YouTube', block.url || '') : field(path + '.text', 'Contenido', block.text || '', 'textarea') + typographyControls(path + '.style', block.style || {});
      return windowMarkup(s, 0, 'block-' + j, block.type === 'image' ? 'Imagen adicional' : block.type === 'video' ? 'Video adicional' : 'Texto adicional', body, 'contact');
    }).join('');
    return card('Datos de contacto', '<p style="color:var(--mut);margin:0">Conserva tus datos actuales y organiza su presentación desde este lienzo.</p><div class="editor-workspace" data-workspace="0" data-workspace-kind="contact">' + windows + '</div>' +
      '<div class="workspace-toolbar" data-window-toolbar="0" data-toolbar-kind="contact"><span data-selection-label>Selecciona una ventana</span><button class="small" type="button" data-window-action="front">Traer al frente</button><button class="small" type="button" data-window-action="back">Enviar atrás</button><button class="small" type="button" data-window-action="lock">Bloquear</button><button class="small" type="button" data-window-action="left">Alinear izq.</button><button class="small" type="button" data-window-action="center">Centrar horiz.</button><button class="small" type="button" data-window-action="center-vertical">Centrar vert.</button><button class="small" type="button" data-window-action="right">Alinear der.</button><button class="small" type="button" data-window-action="duplicate">Duplicar</button><button class="small danger" type="button" data-window-action="delete">Eliminar</button></div>' +
      '<div class="workspace-actions"><button class="add-button" type="button" data-add-block="text" data-index="0" data-kind="contact">＋ Cuadro de texto</button><button class="add-button" type="button" data-add-block="image" data-index="0" data-kind="contact">＋ Imagen</button><button class="add-button" type="button" data-add-block="video" data-index="0" data-kind="contact">＋ Video</button></div>' +
      '<div class="live-preview-shell"><div class="live-preview-toolbar"><strong>Vista previa en vivo</strong><span>Se actualiza mientras editas</span><div class="preview-modes"><button type="button" class="small on" data-preview-mode="desktop">Escritorio</button><button type="button" class="small" data-preview-mode="mobile">Móvil</button></div></div><div class="live-preview-stage" data-live-preview="0"><div class="public-preview" data-preview-content="0" data-preview-kind="contact"></div></div></div>' +
      '<div class="add-top"><button class="add-button" id="addSectionContact" type="button">＋ Agregar sección</button></div>', 'Los campos de correo y teléfono siguen conectados a sus datos originales.');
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
  function typographyStyle(style, fallbackSize, fallbackColor) {
    style = style || {};
    const fonts = FONT_OPTIONS.map(function (item) { return item[0]; });
    const font = fonts.includes(style.fontFamily) ? style.fontFamily : 'Work Sans';
    const size = Math.max(10, Math.min(100, Number(style.fontSize) || fallbackSize || 18));
    const color = /^#[0-9a-f]{6}$/i.test(style.color || '') ? style.color : (fallbackColor || '#f2f2f2');
    const weight = ['400','500','600','700','800'].includes(String(style.fontWeight)) ? style.fontWeight : '400';
    const italic = style.fontStyle === 'italic' ? 'italic' : 'normal';
    const decoration = ['none','underline','line-through'].includes(style.textDecoration) ? style.textDecoration : 'none';
    const align = ['left','center','right','justify'].includes(style.textAlign) ? style.textAlign : 'left';
    const transform = ['none','uppercase','lowercase','capitalize'].includes(style.textTransform) ? style.textTransform : 'none';
    const spacing = Math.max(-2, Math.min(20, Number(style.letterSpacing) || 0));
    const wordSpacing = Math.max(-4, Math.min(40, Number(style.wordSpacing) || 0));
    const lineHeight = Math.max(.8, Math.min(3, Number(style.lineHeight) || 1.35));
    const shadows = { none:'none', soft:'0 2px 8px rgba(0,0,0,.45)', deep:'0 5px 18px rgba(0,0,0,.7)', gold:'0 0 12px rgba(215,182,93,.65)' };
    const shadow = shadows[style.textShadow] || 'none';
    return 'font-family:' + '"' + font + '"' + ',sans-serif;font-size:' + size + 'px;color:' + color +
      ';font-weight:' + weight + ';font-style:' + italic + ';text-decoration:' + decoration + ';text-align:' + align +
      ';text-transform:' + transform + ';letter-spacing:' + spacing + 'px;word-spacing:' + wordSpacing + 'px;line-height:' + lineHeight + ';text-shadow:' + shadow;
  }
  function previewMarkup(section) {
    const font = section.font === 'type' ? 'Special Elite' : section.font === 'serif' ? 'Georgia' : 'Work Sans';
    const size = Math.max(10, Math.min(72, Number(section.fontSize) || 18));
    const color = /^#[0-9a-f]{6}$/i.test(section.color || '') ? section.color : '#f2f2f2';
    const background = /^#[0-9a-f]{6}$/i.test(section.background || '') ? section.background : '#262626';
    const align = ['left','center','right'].includes(section.align) ? section.align : 'left';
    const blocks = [];
    if (section.title) blocks.push(['title','<h2 style="' + typographyStyle(section.titleStyle, Math.max(16,size*1.5),color) + '">' + safeText(section.title) + '</h2>']);
    if (section.text) blocks.push(['text','<p style="' + typographyStyle(section.textStyle,size,color) + '">' + safeText(section.text) + '</p>']);
    if (section.image) blocks.push(['image','<img src="' + safeText(section.image) + '" alt="">']);
    if (videoId(section.videoUrl)) blocks.push(['video','<div class="preview-video-frame">▶<small>Vista previa del video</small></div>']);
    (section.blocks || []).forEach(function (block,index) {
      const key='block-'+index;
      if(block.type==='image'&&block.image) blocks.push([key,'<img src="' + safeText(block.image) + '" alt="">']);
      else if(block.type==='video'&&videoId(block.url)) blocks.push([key,'<div class="preview-video-frame">▶<small>Video adicional</small></div>']);
      else if(block.type==='text'&&block.text) blocks.push([key,'<p style="' + typographyStyle(block.style,size,color) + '">' + safeText(block.text) + '</p>']);
    });
    const body=blocks.map(function(entry){
      const key=entry[0],g=geometry(section,key);
      const cls=key==='title'?'preview-title':key==='text'?'preview-text':key==='image'?'preview-image':key==='video'?'preview-video':'preview-text';
      return '<div class="preview-block '+cls+'" data-preview-block="'+key+'" style="left:'+g.x+'%;top:'+Math.max(0,g.y/1.5)+'px;width:'+g.w+'%;height:'+Math.max(70,g.h/1.5)+'px">'+entry[1]+'</div>';
    }).join('');
    return '<div class="public-preview-inner" style="background:'+background+';color:'+color+';text-align:'+align+';font-family:'+font+'">'+body+'</div>';
  }
  function syncPreview(index, kind) {
    kind = kind || 'custom';
    const section = canvasSection(index, kind);
    const target = panel.querySelector('[data-preview-content="' + index + '"]' + (kind === 'contact' ? '[data-preview-kind="contact"]' : ':not([data-preview-kind])'));
    if (!section || !target) return;
    if (kind === 'contact') {
      const blocks = [];
      [['email','Correo de contacto',get('contact.email')],['displayEmail','Correo visible',get('contact.displayEmail')],['phone','Teléfono',get('contact.phone')]].forEach(function (item) { if (item[2]) { const g=geometry(section,item[0]); blocks.push('<div class="preview-block preview-text" data-preview-block="' + item[0] + '" style="left:'+g.x+'%;top:'+Math.max(0,g.y/1.5)+'px;width:'+g.w+'%;height:'+Math.max(70,g.h/1.5)+'px"><strong>' + item[1] + '</strong><p>' + safeText(item[2]) + '</p></div>'); } });
      (section.blocks || []).forEach(function (block, i) { const key='block-'+i,g=geometry(section,key),pos=' style="left:'+g.x+'%;top:'+Math.max(0,g.y/1.5)+'px;width:'+g.w+'%;height:'+Math.max(70,g.h/1.5)+'px"'; if (block.type === 'image' && block.image) blocks.push('<div class="preview-block preview-image" data-preview-block="'+key+'"'+pos+'><img src="' + safeText(block.image) + '" alt=""></div>'); else if (block.type === 'video' && videoId(block.url)) blocks.push('<div class="preview-block preview-video" data-preview-block="'+key+'"'+pos+'><div class="preview-video-frame">▶<small>Video adicional</small></div></div>'); else if (block.type === 'text' && block.text) blocks.push('<div class="preview-block preview-text" data-preview-block="'+key+'"'+pos+'><p style="' + typographyStyle(block.style,18,'#f2f2f2') + '">' + safeText(block.text) + '</p></div>'); });
      target.innerHTML = '<div class="public-preview-inner">' + blocks.join('') + '</div>';
    } else target.innerHTML = previewMarkup(section);
  }
  panel.addEventListener('input',function(event){
    const match=(event.target.dataset.path||'').match(/^customSections\.(\d+)\./);
    if(match) syncPreview(Number(match[1]));
    if((event.target.dataset.path||'').indexOf('contact.')===0 || (event.target.dataset.path||'').indexOf('contactCanvas.')===0) syncPreview(0,'contact');
  });
  panel.addEventListener('change',function(event){
    const match=(event.target.dataset.path||'').match(/^customSections\.(\d+)\./);
    if(match) syncPreview(Number(match[1]));
    if((event.target.dataset.path||'').indexOf('contact.')===0 || (event.target.dataset.path||'').indexOf('contactCanvas.')===0) syncPreview(0,'contact');
  });
  panel.addEventListener('click',function(event){
    const mode=event.target.closest('[data-preview-mode]'); if(!mode)return;
    const shell=mode.closest('.live-preview-shell'); if(!shell)return;
    shell.querySelectorAll('[data-preview-mode]').forEach(function(button){button.classList.toggle('on',button===mode)});
    shell.querySelector('.live-preview-stage').classList.toggle('is-mobile',mode.dataset.previewMode==='mobile');
  });

  let active = null;
  const selectedWindows = Object.create(null);
  function selectWindow(win) {
    const index = Number(win.dataset.section), kind = win.dataset.sectionKind || 'custom';
    selectedWindows[kind + ':' + index] = win.dataset.key;
    const workspace = win.closest('[data-workspace]');
    workspace.querySelectorAll('[data-float-window]').forEach(function (item) {
      item.classList.toggle('is-active', item === win);
    });
    const toolbar = panel.querySelector('[data-window-toolbar="' + index + '"]' + (kind === 'contact' ? '[data-toolbar-kind="contact"]' : ':not([data-toolbar-kind])'));
    if (toolbar) {
      const g = geometry(canvasSection(index, kind), win.dataset.key);
      const locked = !!g.locked;
      const label = toolbar.querySelector('[data-selection-label]');
      if (label) label.textContent = win.querySelector('.float-head strong').textContent + (locked ? ' · Bloqueada' : ' · Seleccionada');
      const lock = toolbar.querySelector('[data-window-action="lock"]');
      if (lock) lock.textContent = locked ? 'Desbloquear' : 'Bloquear';
    }
  }
  panel.addEventListener('keydown', function (event) {
    const handle = event.target.closest('[data-drag-handle]');
    if (!handle || !['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(event.key)) return;
    const win = handle.closest('[data-float-window]');
    if (!win) return;
    const index = Number(win.dataset.section), kind = win.dataset.sectionKind || 'custom';
    const section = canvasSection(index, kind);
    if (!section) return;
    const g = geometry(section, win.dataset.key);
    if (g.locked) return;
    const step = event.shiftKey ? 10 : 1;
    if (event.key === 'ArrowLeft') g.x = Math.max(0, g.x - step / Math.max(1, panel.querySelector('[data-workspace="' + index + '"]').clientWidth) * 100);
    if (event.key === 'ArrowRight') g.x = Math.min(98 - g.w, g.x + step / Math.max(1, panel.querySelector('[data-workspace="' + index + '"]').clientWidth) * 100);
    if (event.key === 'ArrowUp') g.y = Math.max(0, g.y - step);
    if (event.key === 'ArrowDown') g.y = Math.min(2400, g.y + step);
    section.editorLayout = section.editorLayout || {};
    section.editorLayout[win.dataset.key] = g;
    win.style.left = g.x + '%';
    win.style.top = g.y + 'px';
    selectWindow(win);
    syncPreview(index, kind);
    mark(true);
    event.preventDefault();
  });

  panel.addEventListener('pointerdown', function (event) {
    const win = event.target.closest('[data-float-window]');
    if (!win) return;
    const handle = event.target.closest('[data-drag-handle], .resize-handle');
    const canvas = win.closest('[data-workspace]');
    const sectionIndex = Number(win.dataset.section), kind = win.dataset.sectionKind || 'custom';
    const key = win.dataset.key;
    const section = canvasSection(sectionIndex, kind);
    if (!section || !canvas) return;
    selectWindow(win);
    if (!handle) return;
    const g = geometry(section, key);
    if (g.locked) { event.preventDefault(); event.stopPropagation(); return; }
    const rect = canvas.getBoundingClientRect();
    active = { win, canvas, section, key, rect, startX: event.clientX, startY: event.clientY, startW: win.offsetWidth, startH: win.offsetHeight, startG: g, resize: handle.classList.contains('resize-handle') };
    g.z = Math.max(10, Number(g.z) || 1);
    section.editorLayout = section.editorLayout || {};
    section.editorLayout[key] = g;
    win.style.zIndex = String(g.z);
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
    syncPreview(Number(active.win.dataset.section), active.win.dataset.sectionKind || 'custom');
  });

  function finish() {
    if (!active) return;
    const sectionIndex = Number(active.win.dataset.section), kind = active.win.dataset.sectionKind || 'custom';
    active = null;
    mark(true);
    syncPreview(sectionIndex, kind);
  }
  panel.addEventListener('pointerup', finish);
  panel.addEventListener('pointercancel', finish);

  panel.addEventListener('click', function (event) {
    const action = event.target.closest('[data-window-action]');
    if (action) {
      const toolbar = action.closest('[data-window-toolbar]');
      const index = Number(toolbar.dataset.windowToolbar), kind = toolbar.dataset.toolbarKind || 'custom';
      const section = canvasSection(index, kind);
      const key = selectedWindows[kind + ':' + index];
      if (!section || !key) return;
      const g = geometry(section, key);
      const windows = Array.from(panel.querySelectorAll('[data-float-window][data-section="' + index + '"][data-section-kind="' + kind + '"]'));
      const maxZ = windows.reduce(function (max, item) { return Math.max(max, Number(item.style.zIndex) || 1); }, 1);
      const minZ = windows.reduce(function (min, item) { return Math.min(min, Number(item.style.zIndex) || 1); }, 1);
      if (action.dataset.windowAction === 'front') g.z = maxZ + 1;
      else if (action.dataset.windowAction === 'back') g.z = minZ - 1;
      else if (action.dataset.windowAction === 'lock') g.locked = !g.locked;
      else if (action.dataset.windowAction === 'left') g.x = 2;
      else if (action.dataset.windowAction === 'center') g.x = Math.max(0, (100 - g.w) / 2);
      else if (action.dataset.windowAction === 'center-vertical') g.y = Math.max(0, (Math.max(690, Number(section.editorCanvasHeight) || 690) - g.h) / 2);
      else if (action.dataset.windowAction === 'right') g.x = Math.max(0, 98 - g.w);
      else if (action.dataset.windowAction === 'duplicate') {
        let copy;
        if (kind === 'contact' && (key === 'email' || key === 'displayEmail' || key === 'phone')) copy = { type: 'text', text: get('contact.' + key) || '' };
        else if (key === 'title') copy = { type: 'text', text: section.title || '' };
        else if (key === 'text') copy = { type: 'text', text: section.text || '' };
        else if (key === 'image') copy = { type: 'image', image: section.image || '' };
        else if (key === 'video') copy = { type: 'video', url: section.videoUrl || '' };
        else { const source = section.blocks[Number(key.slice(6))]; copy = source ? JSON.parse(JSON.stringify(source)) : null; }
        if (copy) {
          section.blocks = Array.isArray(section.blocks) ? section.blocks : [];
          const next = section.blocks.length;
          section.blocks.push(copy);
          section.editorLayout = section.editorLayout || {};
          section.editorLayout['block-' + next] = Object.assign({}, g, { x: Math.min(74, g.x + 3), y: g.y + 24, z: maxZ + 1, locked: false });
          mark(true); render(); return;
        }
      } else if (action.dataset.windowAction === 'delete') {
        if (key.indexOf('block-') === 0) {
          const removedIndex = Number(key.slice(6));
          section.blocks.splice(removedIndex, 1);
          const oldLayout = section.editorLayout || {};
          const nextLayout = {};
          Object.keys(oldLayout).forEach(function (layoutKey) {
            if (layoutKey.indexOf('block-') !== 0) nextLayout[layoutKey] = oldLayout[layoutKey];
            else {
              const layoutIndex = Number(layoutKey.slice(6));
              if (layoutIndex < removedIndex) nextLayout[layoutKey] = oldLayout[layoutKey];
              else if (layoutIndex > removedIndex) nextLayout['block-' + (layoutIndex - 1)] = oldLayout[layoutKey];
            }
          });
          section.editorLayout = nextLayout;
        }
        else if (key === 'title') section.title = '';
        else if (key === 'text') section.text = '';
        else if (key === 'email' || key === 'displayEmail' || key === 'phone') set('contact.' + key, '');
        else if (key === 'image') section.image = '';
        else if (key === 'video') section.videoUrl = '';
        delete section.editorLayout[key];
        mark(true); render(); return;
      }
      section.editorLayout = section.editorLayout || {};
      section.editorLayout[key] = g;
      const selected = panel.querySelector('[data-float-window][data-section="' + index + '"][data-section-kind="' + kind + '"][data-key="' + key + '"]');
      if (selected) {
        selected.style.left = g.x + '%'; selected.style.top = g.y + 'px'; selected.style.width = g.w + '%'; selected.style.height = g.h + 'px'; selected.style.zIndex = String(g.z || 1);
        selected.classList.toggle('is-active', true);
      }
      if (selected) selectWindow(selected);
      mark(true);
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
    const i = Number(add.dataset.index), kind = add.dataset.kind || 'custom';
    const section = canvasSection(i, kind);
    if (!section) return;
    section.blocks = Array.isArray(section.blocks) ? section.blocks : [];
    section.blocks.push(add.dataset.addBlock === 'image' ? { type: 'image', image: '' } :
      add.dataset.addBlock === 'video' ? { type: 'video', url: '' } : { type: 'text', text: 'Nuevo texto' });
    mark(true);
    render();
  });
})();