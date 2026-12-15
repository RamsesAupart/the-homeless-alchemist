/* Editores independientes para todas las secciones del sitio.
   Conservan el contenido heredado y guardan su propio lienzo en C.sectionEditors. */
(function () {
  if (typeof C === 'undefined' || typeof renderSections !== 'function') return;
  const keys = [
    {id:'home',name:'Inicio',title:'hero.title',fields:[['hero.l1','Frase principal','text'],['hero.l2','Frase secundaria','text'],['promo','Banner superior','text']]},
    {id:'welcome',name:'Bienvenida',title:'welcome.title',fields:[['welcome.h1','Subtítulo','text'],['welcome.t1','Contenido','textarea'],['welcome.h2','Segundo subtítulo','text'],['welcome.t2','Segundo contenido','textarea']]},
    {id:'video',name:'Video',title:'sectionTitles.video',fields:[['videoId','ID de YouTube','text'],['videoUrl','Enlace de YouTube','text']]},
    {id:'events',name:'Eventos',title:'sectionTitles.events',fields:[]},
    {id:'collection',name:'Colección',title:'sectionTitles.collection',fields:[]},
    {id:'contact',name:'Contactos',title:'sectionTitles.contact',fields:[['contact.email','Correo de contacto','text'],['contact.displayEmail','Correo visible','text'],['contact.phone','Teléfono','text']]},
    {id:'gallery',name:'Galería',title:'sectionTitles.gallery',fields:[]}
  ];
  const esc = value => String(value == null ? '' : value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const read = path => path.split('.').reduce((obj,key)=>obj == null ? undefined : obj[key], C);
  const ensure = id => {
    C.sectionEditors = C.sectionEditors && typeof C.sectionEditors === 'object' ? C.sectionEditors : {};
    const state = C.sectionEditors[id] = C.sectionEditors[id] && typeof C.sectionEditors[id] === 'object' ? C.sectionEditors[id] : {};
    state.blocks = Array.isArray(state.blocks) ? state.blocks : [];
    state.layout = state.layout && typeof state.layout === 'object' ? state.layout : {};
    state.closed = state.closed && typeof state.closed === 'object' ? state.closed : {};
    const definition=keys.find(x=>x.id===id);
    if (state.title == null) state.title = definition ? (read(definition.title) || definition.name) : 'Nueva sección';
    return state;
  };
  const defaults = {content:{x:2,y:14,w:46,h:260,z:1},title:{x:51,y:14,w:46,h:120,z:2}};
  const geom = (state,key) => Object.assign({},defaults[key] || {x:2,y:300,w:46,h:160,z:3},state.layout[key] || {});
  const pathField = (path,label,type) => {
    const value = read(path);
    return '<label>'+esc(label)+(type==='textarea'?'<textarea data-path="'+path+'">'+esc(value)+'</textarea>':'<input data-path="'+path+'" type="text" value="'+esc(value)+'">')+'</label>';
  };
  const titleField = (id,state) => '<label>Nombre o título de esta sección<input data-editor-title="'+id+'" value="'+esc(state.title)+'"></label>';
  const windowHtml = (id,state,key,title,body) => {
    const g=geom(state,key);
    return '<div class="float-window advanced-float" data-advanced-window data-editor-id="'+id+'" data-editor-key="'+key+'" style="left:'+g.x+'%;top:'+g.y+'px;width:'+g.w+'%;height:'+g.h+'px;z-index:'+(g.z||1)+';display:'+(state.closed[key]?'none':'flex')+'"><div class="float-head" data-advanced-drag tabindex="0" role="button" aria-label="Mover '+esc(title)+'"><strong>'+esc(title)+'</strong><span class="float-hint">Arrastrar</span><button type="button" class="small" data-advanced-close aria-label="Cerrar ventana" title="Cerrar ventana">×</button></div><div class="float-content">'+body+'</div><button class="resize-handle" data-advanced-resize type="button" aria-label="Redimensionar ventana"></button></div>';
  };
  function youtubeId(value){
    try{const u=new URL(value);const host=u.hostname.replace(/^www\./,'').toLowerCase();let id='';if(host==='youtu.be')id=u.pathname.split('/').filter(Boolean)[0]||'';else if(host==='youtube.com'||host==='m.youtube.com'||host==='youtube-nocookie.com'){id=u.searchParams.get('v')||((u.pathname.match(/\/(?:embed|shorts|live)\/([^/?]+)/)||[])[1]||'');}return /^[A-Za-z0-9_-]{6,20}$/.test(id)?id:'';}catch(_){return '';}}
  function activateVideoPreviews(root){
    if(!root)return;
    root.querySelectorAll('iframe[data-youtube-preview]').forEach(frame=>{
      if(frame.dataset.ready==='1')return;
      const start=()=>{if(frame.dataset.ready==='1')return;frame.dataset.ready='1';const reduced=window.matchMedia&&window.matchMedia('(prefers-reduced-motion:reduce)').matches;frame.src=frame.dataset.src+(reduced?'':'&autoplay=1&mute=1');};
      if('IntersectionObserver' in window){const observer=new IntersectionObserver(entries=>{if(entries.some(entry=>entry.isIntersecting)){start();observer.unobserve(frame);}}, {threshold:.5});observer.observe(frame);}else{start();}
    });
  }
  const blockBody = (id,block,index) => {
    const base='sectionEditors.'+id+'.blocks.'+index;
    if(block.type==='image') return '<label class="upload-button">▧ Subir imagen<input type="file" accept="image/*" data-upload="'+base+'.image" hidden></label>'+(block.image?'<div class="preview" style="background-image:url(&quot;'+esc(block.image)+'&quot;)"></div>':'');
    if(block.type==='video') return '<label>Enlace de video<input data-path="'+base+'.url" value="'+esc(block.url||'')+'" placeholder="Enlace de YouTube"></label><label class="upload-button">▧ Subir MP4 / WebM (máx. 3 MB)<input type="file" accept="video/mp4,video/webm" data-upload="'+base+'.url" hidden></label>';
    if(block.type==='pdf') return '<label class="upload-button">▤ Agregar archivo PDF (máx. 3 MB)<input type="file" accept="application/pdf,.pdf" data-upload="'+base+'.url" hidden></label>'+(block.url?'<p class="muted">PDF cargado. <a href="'+esc(block.url)+'" target="_blank" rel="noopener">Abrir documento</a></p>':'<p class="muted">Selecciona un PDF para mostrarlo en la página pública.</p>');
    return '<label>Texto<textarea data-path="'+base+'.text">'+esc(block.text||'')+'</textarea></label>'+typography(base+'.style',block.style||{});
  };
  function typography(path,style){
    return '<div class="type-tools"><strong>Formato del texto</strong><label>Tipografía<select data-path="'+path+'.fontFamily">'+['Work Sans','Manrope','Montserrat','Poppins','Playfair Display','Cormorant Garamond','Lora','Cinzel','Oswald','Special Elite','Georgia','Arial'].map(f=>'<option '+((style.fontFamily||'Work Sans')===f?'selected':'')+'>'+f+'</option>').join('')+'</select></label><label>Tamaño<input type="number" min="8" max="100" data-path="'+path+'.fontSize" value="'+esc(style.fontSize||22)+'"></label><label>Color<input type="color" data-path="'+path+'.color" value="'+esc(style.color||'#f7f5ff')+'"></label><label>Alineación<select data-path="'+path+'.textAlign">'+['left','center','right','justify'].map(a=>'<option value="'+a+'" '+((style.textAlign||'left')===a?'selected':'')+'>'+a+'</option>').join('')+'</select></label></div>';
  }
  function preview(id,state,definition){
    const nodes=[];
    const title=esc(state.title||'');
    const titleGeom=geom(state,'title');
    nodes.push('<div class="advanced-preview-block" style="left:'+titleGeom.x+'%;top:'+titleGeom.y/2+'px;width:'+titleGeom.w+'%;height:'+Math.max(60,titleGeom.h/2)+'px"><h2>'+title+'</h2></div>');
    definition.fields.forEach(([path,label,type])=>{
      const value=read(path);
      if(value){const g=geom(state,'content');nodes.push('<div class="advanced-preview-block" style="left:'+g.x+'%;top:'+(g.y+nodes.length*34)+'px;width:'+g.w+'%;height:50px"><p>'+esc(value)+'</p></div>');}
    });
    if(Number.isInteger(definition.customIndex)){
      const item=C.customSections&&C.customSections[definition.customIndex];
      if(item&&item.image){const g=geom(state,'content');nodes.push('<div class="advanced-preview-block" style="left:'+g.x+'%;top:'+(g.y+nodes.length*18)+'px;width:'+g.w+'%;height:150px"><img src="'+esc(item.image)+'" alt=""></div>');}
      if(item&&item.videoUrl){const video=youtubeId(item.videoUrl);if(video){const g=geom(state,'content');nodes.push('<div class="advanced-preview-block" style="left:'+g.x+'%;top:'+(g.y+nodes.length*24)+'px;width:'+g.w+'%;height:180px"><div class="editor-video-player"><iframe data-youtube-preview data-src="https://www.youtube-nocookie.com/embed/'+video+'?playsinline=1&rel=0" title="Vista previa de '+esc(item.title||'video')+'" allow="autoplay; encrypted-media; picture-in-picture; web-share" allowfullscreen loading="lazy"></iframe></div></div>');}}
    }
    state.blocks.forEach((b,i)=>{
      const g=geom(state,'block-'+i);
      let content=b.type==='image'&&b.image?'<img src="'+esc(b.image)+'" alt="">':'<p>'+esc(b.text||'')+'</p>';
      if(b.type==='pdf'&&b.url)content='<div class="editor-video-player"><iframe src="'+esc(b.url)+'" title="Vista previa del PDF" loading="lazy"></iframe></div>';
      if(b.type==='video'&&b.url){
        const yt=youtubeId(b.url),isFile=/\.(mp4|webm)(?:[?#].*)?$/i.test(b.url);
        if(yt)content='<div class="editor-video-player"><iframe data-youtube-preview data-src="https://www.youtube-nocookie.com/embed/'+yt+'?playsinline=1&rel=0" title="Vista previa de video" allow="autoplay; encrypted-media; picture-in-picture; web-share" allowfullscreen loading="lazy"></iframe></div>';
        else if(isFile)content='<div class="editor-video-player"><video src="'+esc(b.url)+'" controls muted playsinline preload="metadata"></video></div>';
        else content='<div class="preview-video-frame"><span>Enlace no reconocido</span><small>Usa una URL de YouTube o un MP4/WebM</small></div>';
      }
      nodes.push('<div class="advanced-preview-block" style="left:'+g.x+'%;top:'+g.y/2+'px;width:'+g.w+'%;height:'+Math.max(60,g.h/2)+'px">'+content+'</div>');
    });
    return '<div class="advanced-preview-content">'+nodes.join('')+'</div>';
  }
  function editorCard(definition){
    const id=definition.id,state=ensure(id);
    const contentBody=titleField(id,state)+definition.fields.map(f=>pathField(f[0],f[1],f[2])).join('')+
      (id==='events'?'<strong>Eventos existentes</strong>'+(Array.isArray(C.events)?C.events.map((item,i)=>'<div class="custom-editor"><strong>Evento '+(i+1)+'</strong>'+pathField('events.'+i+'.title','Título','text')+pathField('events.'+i+'.sub','Descripción','text')+'<label class="upload-button">▧ Cambiar imagen<input type="file" accept="image/*" data-upload="events.'+i+'.img" hidden></label></div>').join(''):''):'')+
      (id==='collection'?'<strong>Elementos de colección</strong>'+(Array.isArray(C.identity)?C.identity.map((item,i)=>'<div class="custom-editor"><strong>Elemento '+(i+1)+'</strong>'+pathField('identity.'+i+'.title','Título','text')+pathField('identity.'+i+'.sub','Descripción','text')+'<label class="upload-button">▧ Cambiar imagen<input type="file" accept="image/*" data-upload="identity.'+i+'.img" hidden></label></div>').join(''):''):'')+
      (Number.isInteger(definition.customIndex)?'<label class="upload-button">▧ Imagen de la sección<input type="file" accept="image/*" data-upload="customSections.'+definition.customIndex+'.image" hidden></label>'+pathField('customSections.'+definition.customIndex+'.videoUrl','Enlace de YouTube de esta sección','text'):'')+
      (id==='gallery'?'<strong>Biblioteca actual</strong><div class="gallery-grid">'+(Array.isArray(C.gallery)?C.gallery.map((url,i)=>'<div class="gallery-item"><div class="gallery-photo" style="background-image:url(&quot;'+esc(url)+'&quot;)"></div><div class="gallery-meta"><span>Imagen '+(i+1)+'</span><button class="small danger" type="button" data-advanced-gallery-remove="'+i+'">Quitar</button></div></div>').join(''):'')+'</div><label class="upload-button">＋ Subir imágenes<input type="file" accept="image/*" multiple data-upload="gallery" hidden></label>':'');
    let windows=windowHtml(id,state,'content','Contenido y título',contentBody);
    windows+=state.blocks.map((block,i)=>windowHtml(id,state,'block-'+i,block.type==='image'?'Imagen '+(i+1):block.type==='video'?'Video '+(i+1):'Texto '+(i+1),blockBody(id,block,i))).join('');
    const currentTitle=esc(state.title||definition.name);
    const layerRows=[{key:'content',title:'Contenido principal'},...state.blocks.map((block,index)=>({key:'block-'+index,title:(block.type==='image'?'Imagen':block.type==='video'?'Video':block.type==='pdf'?'Documento PDF':'Texto')+' '+(index+1)}))];
    const layerMarkup='<div class="layer-panel"><strong>Capas</strong>'+layerRows.map(layer=>'<div class="layer-row" data-layer-select="'+layer.key+'"><span class="layer-eye" data-layer-toggle="'+layer.key+'" role="button" tabindex="0" aria-label="'+(state.closed[layer.key]?'Mostrar':'Ocultar')+' '+esc(layer.title)+'">'+(state.closed[layer.key]?'○':'◉')+'</span><span class="layer-name">'+esc(layer.title)+'</span><span class="layer-grip">⠿</span></div>').join('')+'</div>';
    return '<article class="section-editor-card" data-independent-editor="'+id+'"><div class="card-heading"><span class="stack-icon">▱</span><div><strong>'+definition.name+'</strong><small>Editor independiente · contenido y diseño persistentes</small></div></div><div class="card-body"><div class="editor-workspace" data-advanced-workspace="'+id+'" style="min-height:620px">'+windows+'</div><div class="advanced-toolbar"><span data-advanced-selection="'+id+'">Selecciona una ventana para editar su posición.</span><button class="small" data-advanced-action="front">Traer al frente</button><button class="small" data-advanced-action="lock">Bloquear / desbloquear</button><button class="small" data-advanced-action="duplicate">Duplicar</button><button class="small danger" data-advanced-action="delete">Eliminar elemento</button><button class="small" data-advanced-action="restore">Mostrar ventanas cerradas</button>'+layerMarkup+'</div>'+(Number.isInteger(definition.customIndex)?'<p class="custom-section-note">Esta sección conserva su estructura pública actual: título, texto, imagen y un enlace de YouTube.</p>':'<div class="advanced-section-tools"><button class="add-button" data-advanced-add="text" data-id="'+id+'">＋ Texto</button><button class="add-button" data-advanced-add="image" data-id="'+id+'">＋ Imagen</button><button class="add-button" data-advanced-add="video" data-id="'+id+'">＋ Video</button><button class="add-button" data-advanced-add="pdf" data-id="'+id+'">＋ PDF</button></div>')+'<div class="advanced-preview"><div class="live-preview-toolbar"><strong>Vista previa de '+definition.name+'</strong><div class="preview-modes"><button type="button" class="small on" data-advanced-mode="desktop">Escritorio</button><button type="button" class="small" data-advanced-mode="mobile">Móvil</button></div></div><div class="advanced-preview-stage" data-advanced-stage>'+preview(id,state,definition)+'</div></div></div></article>';
  }

  window.AlchemistSectionEditors = window.AlchemistSectionEditors || {};
  window.AlchemistSectionEditors.renderById = id => {
    const definition = keys.find(item => item.id === id);
    return definition ? editorCard(definition) : '';
  };
  const previous = renderSections;
  renderSections = function(){
    C.customSections=Array.isArray(C.customSections)?C.customSections:[];
    keys.splice(7);
    C.customSections.forEach((section,index)=>{
      if(!section.id){section.id='section-'+Date.now()+'-'+index;mark(true);}
      const id='custom-'+section.id;
      keys.push({id,name:'Sección personalizada '+(index+1),title:'customSections.'+index+'.title',fields:[['customSections.'+index+'.text','Contenido','textarea']],customIndex:index});
    });
    const base=previous();
    const container=document.createElement('div');
    container.innerHTML=base;
    container.querySelectorAll('.section-card').forEach(card=>{
      const heading=card.querySelector('.card-heading strong');
      if(heading && ['Video','Inicio','Bienvenida','Eventos','Colección','Secciones personalizadas'].includes(heading.textContent.trim())) card.hidden=true;
    });
    return container.innerHTML+keys.map(editorCard).join('');
  };
  const originalRender=render;
  render=function(){
    originalRender();
    requestAnimationFrame(()=>{
      panel.querySelectorAll('[data-independent-editor]').forEach(card=>{
        const id=card.dataset.independentEditor,def=keys.find(x=>x.id===id),state=ensure(id),stage=card.querySelector('[data-advanced-stage]');
        if(stage){stage.innerHTML=preview(id,state,def);activateVideoPreviews(stage);}
      });
    });
  };
  const oldInput=panel.oninput;
  panel.addEventListener('input',event=>{
    const title=event.target.dataset.editorTitle;
    if(title){
      const state=ensure(title);state.title=event.target.value;
      const def=keys.find(x=>x.id===title);
      if(!def)return;
      const path=def.title,parts=path.split('.');let target=C;for(const p of parts.slice(0,-1)){target[p]=target[p]||{};target=target[p]}target[parts[parts.length-1]]=event.target.value;
      mark(true);
    }
    const path=event.target.dataset.path||'';
    const match=path.match(/^sectionEditors\.([^.]+)\./);
    if(match) mark(true);
    const card=event.target.closest('[data-independent-editor]');
    if(card){const stage=card.querySelector('[data-advanced-stage]'),def=keys.find(x=>x.id===card.dataset.independentEditor);if(stage){stage.innerHTML=preview(def.id,ensure(def.id),def);activateVideoPreviews(stage);}}
  });
  let drag=null,selected={};
  panel.addEventListener('pointerdown',event=>{
    if(event.target.closest('[data-advanced-close]'))return;
    const win=event.target.closest('[data-advanced-window]');if(!win)return;
    const id=win.dataset.editorId,key=win.dataset.editorKey,state=ensure(id),g=geom(state,key);
    selected[id]=key;
    const card=win.closest('[data-independent-editor]');
    card.querySelectorAll('[data-advanced-window]').forEach(w=>w.classList.toggle('is-active',w===win));
    card.querySelectorAll('[data-layer-select]').forEach(row=>row.classList.toggle('is-selected',row.dataset.layerSelect===key));
    const label=card.querySelector('[data-advanced-selection]');if(label)label.textContent=win.querySelector('.float-head strong').textContent+(g.locked?' · Bloqueada':' · Seleccionada');
    const handle=event.target.closest('[data-advanced-drag],[data-advanced-resize]');
    if(!handle||g.locked)return;
    drag={win,id,key,state,g,resize:handle.hasAttribute('data-advanced-resize'),x:event.clientX,y:event.clientY,w:win.offsetWidth,h:win.offsetHeight,rect:win.parentElement.getBoundingClientRect()};
    try{handle.setPointerCapture(event.pointerId)}catch(_){}
    event.preventDefault();
  });
  panel.addEventListener('pointermove',event=>{
    if(!drag)return;
    const dx=event.clientX-drag.x,dy=event.clientY-drag.y,g=Object.assign({},drag.g);
    if(drag.resize){g.w=Math.max(22,Math.min(96-g.x,drag.g.w+dx/drag.rect.width*100));g.h=Math.max(110,Math.min(1000,drag.h+dy));}
    else{g.x=Math.max(0,Math.min(98-g.w,drag.g.x+dx/drag.rect.width*100));g.y=Math.max(0,drag.g.y+dy);}
    drag.state.layout[drag.key]=g;drag.win.style.left=g.x+'%';drag.win.style.top=g.y+'px';drag.win.style.width=g.w+'%';drag.win.style.height=g.h+'px';
  });
  const finish=()=>{if(drag){mark(true);drag=null}};
  panel.addEventListener('pointerup',finish);panel.addEventListener('pointercancel',finish);
  panel.addEventListener('click',event=>{
    const layerToggle=event.target.closest('[data-layer-toggle]');
    if(layerToggle){const card=layerToggle.closest('[data-independent-editor]'),id=card.dataset.independentEditor,state=ensure(id),key=layerToggle.dataset.layerToggle;state.closed[key]=!state.closed[key];mark(true);render();return;}
    const layerSelect=event.target.closest('[data-layer-select]');
    if(layerSelect){const card=layerSelect.closest('[data-independent-editor]'),id=card.dataset.independentEditor,key=layerSelect.dataset.layerSelect;selected[id]=key;card.querySelectorAll('[data-advanced-window]').forEach(win=>win.classList.toggle('is-active',win.dataset.editorKey===key));card.querySelectorAll('[data-layer-select]').forEach(row=>row.classList.toggle('is-selected',row.dataset.layerSelect===key));const win=card.querySelector('[data-advanced-window][data-editor-key="'+key+'"]'),label=card.querySelector('[data-advanced-selection]');if(label&&win)label.textContent=win.querySelector('.float-head strong').textContent+' · Seleccionada';return;}
    const close=event.target.closest('[data-advanced-close]');
    if(close){const win=close.closest('[data-advanced-window]'),state=ensure(win.dataset.editorId);state.closed[win.dataset.editorKey]=true;mark(true);render();return;}
    const galleryRemove=event.target.closest('[data-advanced-gallery-remove]');
    if(galleryRemove){if(Array.isArray(C.gallery)){C.gallery.splice(Number(galleryRemove.dataset.advancedGalleryRemove),1);mark(true);render();}return;}
    const add=event.target.closest('[data-advanced-add]');
    if(add){const state=ensure(add.dataset.id),type=add.dataset.advancedAdd;state.blocks.push(type==='image'?{type:'image',image:''}:type==='video'||type==='pdf'?{type:type,url:''}:{type:'text',text:'Nuevo texto'});mark(true);render();return;}
    const mode=event.target.closest('[data-advanced-mode]');
    if(mode){const stage=mode.closest('.advanced-preview').querySelector('.advanced-preview-stage');stage.classList.toggle('mobile',mode.dataset.advancedMode==='mobile');mode.parentElement.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b===mode));return;}
    const action=event.target.closest('[data-advanced-action]');if(!action)return;
    const card=action.closest('[data-independent-editor]'),id=card.dataset.independentEditor;
    const state=ensure(id);
    if(action.dataset.advancedAction==='restore'){state.closed={};mark(true);render();return;}
    const key=selected[id];if(!key)return;
    const g=geom(state,key),win=card.querySelector('[data-advanced-window][data-editor-key="'+key+'"]');
    if(action.dataset.advancedAction==='front')g.z=100+(Number(g.z)||1);
    if(action.dataset.advancedAction==='lock')g.locked=!g.locked;
    if(action.dataset.advancedAction==='duplicate'&&key.startsWith('block-')){const i=Number(key.slice(6)),copy=JSON.parse(JSON.stringify(state.blocks[i]));state.blocks.push(copy);state.layout['block-'+(state.blocks.length-1)]=Object.assign({},g,{x:Math.min(75,g.x+4),y:g.y+24,z:(g.z||1)+1,locked:false});mark(true);render();return;}
    if(action.dataset.advancedAction==='delete'&&key.startsWith('block-')){const i=Number(key.slice(6));state.blocks.splice(i,1);const next={};Object.keys(state.layout).forEach(k=>{if(!k.startsWith('block-'))next[k]=state.layout[k];else{const n=Number(k.slice(6));if(n<i)next[k]=state.layout[k];if(n>i)next['block-'+(n-1)]=state.layout[k]}});state.layout=next;delete selected[id];mark(true);render();return;}
    state.layout[key]=g;if(win){win.style.zIndex=String(g.z||1);win.classList.toggle('is-active',true);}
    mark(true);
  });
})();