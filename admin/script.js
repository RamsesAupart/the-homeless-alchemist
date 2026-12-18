const SECTION_DEFS = [
  {id:'navigation',label:'Navegación',selector:'header',height:120},
  {id:'home',label:'Inicio',selector:'#hero',height:620},
  {id:'welcome',label:'Bienvenida',selector:'#welcome',height:540},
  {id:'video',label:'Vídeo',selector:'#video',height:540},
  {id:'marketing',label:'Marketing',selector:'#marketing',height:460},
  {id:'events',label:'Eventos',selector:'#events',height:620},
  {id:'collection',label:'Colección',selector:'#collection',height:620},
  {id:'identity',label:'Identidad',selector:'#identity',height:620},
  {id:'play',label:'Cómo jugar',selector:'#play',height:540},
  {id:'subscribe',label:'Suscripción',selector:'#subscribe',height:420},
  {id:'contact',label:'Contacto',selector:'#contact',height:420}
];
let C={}, token='', dirty=false, contentSha='', blobFiles=[];
const undoStack=[], redoStack=[];
let lastSnapshot=null, historyApplying=false, inspectorOpen=true, publicPreviewTimer=null;
const state={activeSectionId:'home',selectedElementId:null,zoom:1,siteSections:{}};
window.AlchemistEditorState=state;
window.AlchemistEditorData=()=>C;
const $=id=>document.getElementById(id);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const get=p=>p.split('.').reduce((o,k)=>o==null?o:o[k],C);
function set(p,v){const a=p.split('.');let o=C;for(const k of a.slice(0,-1)){if(!o[k]||typeof o[k]!=='object')o[k]={};o=o[k]}o[a.at(-1)]=v}
function normalizeSectionToCanvas(sectionId,raw={}){
 const elements=Array.isArray(raw.elements)?raw.elements:[];
 const legacyLayout=raw.layout&&typeof raw.layout==='object'?raw.layout:{};
 const fromLayout=Object.entries(legacyLayout).map(([key,box],idx)=>({...box,
  id:box.id||sectionId+'-'+key+'-'+idx,type:box.type||'text',name:box.name||key,
  x:Number(box.x??0),y:Number(box.y??idx*48),
  width:Number(box.width??box.w??320),height:Number(box.height??box.h??80),
  rotation:Number(box.rotation??0),zIndex:Number(box.zIndex??box.z??idx+1),
  opacity:Number(box.opacity??1),visible:box.visible!==false,
  backgroundColor:box.backgroundColor||'transparent',color:box.color||'#ffffff',
  fontFamily:box.fontFamily||'inherit',fontSize:Number(box.fontSize??16),
  fontWeight:box.fontWeight||'400',content:box.content??box.text??'',src:box.src??box.image??box.url??''
 }));
 const fromBlocks=Array.isArray(raw.blocks)?raw.blocks.map((block,idx)=>({...block,
  id:block.id||sectionId+'-block-'+idx,type:block.type||'text',name:block.name||block.type||'Bloque '+(idx+1),
  x:Number(block.x??24),y:Number(block.y??24+idx*100),width:Number(block.width??320),height:Number(block.height??(block.type==='image'||block.type==='video'?180:80)),
  rotation:Number(block.rotation??0),zIndex:Number(block.zIndex??idx+1),opacity:Number(block.opacity??1),visible:block.visible!==false,
  backgroundColor:block.backgroundColor||'transparent',color:block.color||'#ffffff',
  fontFamily:block.fontFamily||block.style?.fontFamily||'inherit',fontSize:Number(block.fontSize??block.style?.fontSize??16),
  fontWeight:block.fontWeight||'400',content:block.content??block.text??'',src:block.src??block.image??block.url??''
 })):[];
 return {...raw,id:sectionId,height:Number(raw.height||540),elements:elements.length?elements:(fromLayout.length?fromLayout:fromBlocks)};
}
function defaultElements(id){
 const map={
  navigation:[['text','Marca','UNMASK',30,24,260,70]],
  home:[['text','Título',C.hero?.title||'UNMASK THE GAME.',80,120,800,110],['text','Frase principal',C.hero?.l1||'',80,245,800,70],['text','Frase secundaria',C.hero?.l2||'',80,330,800,70]],
  welcome:[['text','Título',C.welcome?.title||'',50,45,860,80],['text','Texto',C.welcome?.t1||'',50,155,410,190],['text','Texto secundario',C.welcome?.t2||'',500,155,410,190]],
  video:[['text','Título',C.sectionTitles?.video||'',50,35,860,70],['video','Vídeo',C.videoUrl||C.videoId||'',180,135,600,340]],
  marketing:[['text','Promoción',C.promo||'',60,60,840,110]],
  events:[['text','Título',C.sectionTitles?.events||'',40,35,880,70],...(C.events||[]).slice(0,4).map((x,i)=>['image','Evento '+(i+1),x.title||'',30+i*225,150,205,280,x.img||''])],
  collection:[['text','Título',C.sectionTitles?.collection||'',40,35,880,70],...(C.gallery||[]).slice(0,5).map((x,i)=>['image','Imagen '+(i+1),'',30+i*180,160,160,220,x])],
  identity:[['text','Título',C.sectionTitles?.identity||'',40,35,880,70],...(C.identity||[]).map((x,i)=>['image','Identidad '+(i+1),x.title||'',120+i*360,150,300,280,x.img||''])],
  play:[['text','Título',C.sectionTitles?.play||'',50,35,860,70]],
  subscribe:[['text','Título',C.subscribe?.title||'',60,45,840,80],['text','Descripción',C.subscribe?.text||'',120,155,720,120]],
  contact:[['text','Título',C.sectionTitles?.contact||'',50,35,860,70],['text','Correo',C.contact?.displayEmail||C.contact?.email||'',80,150,800,60]]
 };
 const bindings={
  home:['hero.title','hero.l1','hero.l2'],
  welcome:['welcome.title','welcome.t1','welcome.t2'],
  video:['sectionTitles.video',C.videoUrl?'videoUrl':'videoId'],
  marketing:['promo'],
  events:['sectionTitles.events'],
  collection:['sectionTitles.collection'],
  identity:['sectionTitles.identity'],
  play:['sectionTitles.play'],
  subscribe:['subscribe.title','subscribe.text'],
  contact:['sectionTitles.contact','contact.displayEmail']
 };
 return (map[id]||[]).map((v,i)=>{
  const item={id:id+'-element-'+i,type:v[0],name:v[1],content:v[2],x:v[3],y:v[4],width:v[5],height:v[6],src:v[7]||'',rotation:0,zIndex:i+1,opacity:1,visible:true,backgroundColor:'transparent',color:'#ffffff',fontFamily:'inherit',fontSize:v[0]==='text'?28:16,fontWeight:'400'};
  if(id==='events'&&i>0){item.binding='events.'+(i-1)+'.img';item.bindingField='src';item.contentBinding='events.'+(i-1)+'.title';}
  else if(id==='collection'&&i>0){item.binding='gallery.'+(i-1);item.bindingField='src';}
  else if(id==='identity'&&i>0){item.binding='identity.'+(i-1)+'.img';item.bindingField='src';item.contentBinding='identity.'+(i-1)+'.title';}
  else if(bindings[id]?.[i])item.binding=bindings[id][i];
  return item;
 });
}
function buildSiteSections(){
 C.sectionEditors=C.sectionEditors&&typeof C.sectionEditors==='object'?C.sectionEditors:{};
 SECTION_DEFS.forEach(def=>{const raw=C.sectionEditors[def.id]||{};const normalized=normalizeSectionToCanvas(def.id,raw);if(!normalized.elements.length)normalized.elements=defaultElements(def.id);if(!raw.height)normalized.height=def.height;state.siteSections[def.id]=normalized;});
 (Array.isArray(C.customSections)?C.customSections:[]).forEach((item,i)=>{const id='custom-'+String(item.id||i);const raw=C.sectionEditors[id]||item.editor||{};const section=normalizeSectionToCanvas(id,raw);if(!section.elements.length)section.elements=[{id:id+'-title',type:'text',name:'Título',content:item.title||'',binding:'customSections.'+i+'.title',x:40,y:35,width:880,height:80,rotation:0,zIndex:1,opacity:1,visible:true,color:item.color||'#fff',backgroundColor:'transparent',fontFamily:'inherit',fontSize:30,fontWeight:'600'},{id:id+'-body',type:'text',name:'Texto',content:item.text||'',binding:'customSections.'+i+'.text',x:40,y:140,width:880,height:180,rotation:0,zIndex:2,opacity:1,visible:true,color:item.color||'#fff',backgroundColor:'transparent',fontFamily:'inherit',fontSize:18,fontWeight:'400'}];state.siteSections[id]=section;});
}
function syncSectionsToContent(){
 C.sectionEditors=C.sectionEditors&&typeof C.sectionEditors==='object'?C.sectionEditors:{};
 Object.entries(state.siteSections).forEach(([id,section])=>{
  section.elements.forEach(item=>{
   if(item.binding)set(item.binding,item.bindingField==='src'?item.src:item.content);
   if(item.contentBinding)set(item.contentBinding,item.content);
  });
  const old=C.sectionEditors[id]&&typeof C.sectionEditors[id]==='object'?C.sectionEditors[id]:{};
  C.sectionEditors[id]={...old,id,height:section.height,elements:section.elements};
 });
}
function snapshot(){syncSectionsToContent();return JSON.stringify({content:C,state:{activeSectionId:state.activeSectionId,selectedElementId:state.selectedElementId,zoom:state.zoom,siteSections:state.siteSections}});}
function commitSnapshot(){if(historyApplying)return;const current=snapshot();if(lastSnapshot!==null&&current!==lastSnapshot){undoStack.push(lastSnapshot);if(undoStack.length>100)undoStack.shift();redoStack.length=0;}lastSnapshot=current;dirty=true;syncHistoryButtons();$('save')?.classList.add('dirty');schedulePublicPreviewRefresh();}
function mark(){commitSnapshot();}
function syncHistoryButtons(){if($('undo'))$('undo').disabled=!undoStack.length;if($('redo'))$('redo').disabled=!redoStack.length;}
function applyHistory(from,to){if(!from.length)return;to.push(snapshot());const restored=JSON.parse(from.pop());C=restored.content;Object.assign(state,restored.state);historyApplying=true;lastSnapshot=snapshot();historyApplying=false;dirty=true;render();syncHistoryButtons();$('save')?.classList.add('dirty');}
function toast(message){const el=$('toast');if(!el)return;el.textContent=message;el.hidden=false;clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.hidden=true,3500);}
function activeSection(){return state.siteSections[state.activeSectionId];}
function selectedElement(){return activeSection()?.elements.find(item=>item.id===state.selectedElementId)||null;}
function schedulePublicPreviewRefresh(){
 if(!window.AlchemistPublicRenderer)return;
 clearTimeout(publicPreviewTimer);
 publicPreviewTimer=setTimeout(()=>{
  publicPreviewTimer=null;
  window.AlchemistPublicRenderer?.refresh();
 },180);
}
function unwrapAssetUrl(value){
 let raw=String(value??'').trim();
 const wrapped=raw.match(/^url\(\s*(?:"([^"]*)"|'([^']*)'|([^)]*))\s*\)$/i);
 if(wrapped)raw=String(wrapped[1]??wrapped[2]??wrapped[3]??'').trim();
 return raw;
}
function resolveAssetUrl(value){
 let raw=unwrapAssetUrl(value);if(!raw)return '';
 if(/^data:(?:image\/(?:png|jpe?g|gif|webp|avif|svg\+xml)|video\/(?:mp4|webm));/i.test(raw)||/^blob:/i.test(raw))return raw;
 // Las rutas relativas del contenido se resuelven desde la raíz pública, no desde /admin/.
 try{
  const url=new URL(raw,location.origin+'/');
  if(!['http:','https:'].includes(url.protocol)||url.username||url.password)return '';
  return url.href;
 }catch(_){return '';}
}
function youtubeEmbed(value){
 try{const url=new URL(value);const host=url.hostname.replace(/^www\./,'').toLowerCase();let id='';
  if(host==='youtu.be')id=url.pathname.split('/').filter(Boolean)[0]||'';
  else if(['youtube.com','m.youtube.com','youtube-nocookie.com'].includes(host))id=url.searchParams.get('v')||((url.pathname.match(/\/(?:embed|shorts|live)\/([^/?]+)/)||[])[1]||'');
  return /^[A-Za-z0-9_-]{6,20}$/.test(id)?'https://www.youtube-nocookie.com/embed/'+id+'?playsinline=1&rel=0':'';
 }catch(_){return '';}
}
function safeBackground(value){const candidate=String(value??'').trim();return candidate&&typeof CSS!=='undefined'&&CSS.supports?.('background',candidate)?candidate:'';}
function safeColor(value,fallback='transparent'){
 const candidate=String(value??'').trim();if(!candidate||/^url\s*\(/i.test(candidate))return fallback;
 if(typeof CSS!=='undefined'&&CSS.supports?.('background-color',candidate))return candidate;
 return fallback;
}
function backgroundAsset(item){
 const explicit=resolveAssetUrl(item.backgroundImage);
 if(explicit)return explicit;
 const legacy=String(item.background||'');
 // Acepta url(...) dentro de fondos compuestos (gradiente + imagen).
 const matches=legacy.matchAll(/url\(\s*(?:"([^"]*)"|'([^']*)'|([^)]*))\s*\)/gi);
 for(const match of matches){
  const resolved=resolveAssetUrl(match[1]??match[2]??match[3]??'');
  if(resolved)return resolved;
 }
 if(item.type==='shape'&&item.src)return resolveAssetUrl(item.src);
 return '';
}
function elementBodyMarkup(item){
 if(item.type==='image'){
  const src=resolveAssetUrl(item.src);
  let body=src?'<img data-canvas-asset src="'+esc(src)+'" alt="'+esc(item.name||'Imagen')+'" draggable="false" loading="eager" decoding="async"><span class="canvas-asset-error" hidden>No se pudo cargar la imagen</span>':'<span class="canvas-asset-empty">Selecciona una imagen o pega una URL válida</span>';
  if(item.content)body+='<span class="canvas-image-caption">'+esc(item.content)+'</span>';
  return body;
 }
 if(item.type==='video'){
  const src=resolveAssetUrl(item.src),embed=src?youtubeEmbed(src):'';
  return embed?'<iframe class="canvas-video-frame" src="'+esc(embed)+'" title="'+esc(item.name||'Vídeo')+'" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe>':src?'<video data-canvas-asset src="'+esc(src)+'" controls playsinline preload="metadata"></video><span class="canvas-asset-error" hidden>No se pudo cargar el vídeo. Comprueba el formato o los permisos del recurso.</span>':'<div class="canvas-video-placeholder">Vídeo<br><small>Añade una URL de YouTube, MP4 o WebM</small></div>';
 }
 if(item.type==='pdf'){
  const src=resolveAssetUrl(item.src);
  return src?'<iframe class="canvas-pdf-frame" src="'+esc(src)+'" title="'+esc(item.name||'Documento PDF')+'" loading="lazy"></iframe>':'<div class="canvas-video-placeholder">Documento PDF<br><small>Añade la URL del documento</small></div>';
 }
 return '<div class="canvas-element-content">'+esc(item.content||item.name||'Texto')+'</div>';
}
function elementMarkup(item){
 const bg=backgroundAsset(item),bgColor=safeColor(item.backgroundColor,'transparent'),legacyBackground=safeBackground(item.background);
 const common='data-el-id="'+esc(item.id)+'" data-background-asset="'+esc(bg)+'" data-background-state="'+(bg?'loading':'empty')+'" style="left:'+Number(item.x||0)+'px;top:'+Number(item.y||0)+'px;width:'+Math.max(1,Number(item.width||1))+'px;height:'+Math.max(1,Number(item.height||1))+'px;z-index:'+Number(item.zIndex||1)+';opacity:'+Math.max(0,Math.min(1,Number(item.opacity??1)))+';transform:rotate('+Number(item.rotation||0)+'deg);display:'+(item.visible===false?'none':'flex')+';color:'+esc(safeColor(item.color,'#ffffff'))+';background-color:'+esc(bgColor)+';'+(legacyBackground?'background:'+esc(legacyBackground)+';':'')+(bg?'background-image:url(&quot;'+esc(bg)+'&quot;);background-size:'+esc(item.backgroundSize||'cover')+';background-position:'+esc(item.backgroundPosition||'center')+';background-repeat:'+esc(item.backgroundRepeat||'no-repeat')+';':'')+'font-family:'+esc(item.fontFamily||'inherit')+';font-size:'+Math.max(1,Number(item.fontSize||16))+'px;font-weight:'+esc(item.fontWeight||'400')+';font-style:'+esc(item.fontStyle==='italic'?'italic':'normal')+';text-align:'+esc(['left','center','right','justify'].includes(item.textAlign)?item.textAlign:'left')+'"';
 return '<div class="canvas-element '+(state.selectedElementId===item.id?'is-selected':'')+'" '+common+'><div class="canvas-media-content">'+elementBodyMarkup(item)+'</div><span class="canvas-background-error" hidden>No se pudo cargar la imagen de fondo</span>'+(state.selectedElementId===item.id?'<button class="canvas-handle" data-handle="resize" type="button" aria-label="Redimensionar"></button><button class="canvas-rotate" data-handle="rotate" type="button" aria-label="Rotar">↻</button>':'')+'</div>';
}
function renderInspector(){
 const item=selectedElement(),host=$('inspector-content');if(!host)return;
 if(!item){host.innerHTML='<p class="inspector-empty">Selecciona un elemento del lienzo para editar sus propiedades.</p>';return;}
 const weights=[['400','Regular'],['500','Medio'],['600','Seminegrita'],['700','Negrita'],['800','Extra negrita']];
 const weightOptions=weights.map(([value,label])=>'<option value="'+value+'" '+(String(item.fontWeight||'400')===value?'selected':'')+'>'+label+'</option>').join('');
 const alignOptions=['left','center','right','justify'].map(value=>'<option value="'+value+'" '+((item.textAlign||'left')===value?'selected':'')+'>'+value+'</option>').join('');
 host.innerHTML='<label>Nombre<input data-prop="name" value="'+esc(item.name||'')+'"></label><label>Contenido<textarea data-prop="content">'+esc(item.content||'')+'</textarea></label>'+
 (['image','video','pdf'].includes(item.type)?'<label>Archivo o URL<input data-prop="src" value="'+esc(item.src||'')+'" placeholder="/assets/imagen.webp o URL pública"></label>':'')+
 '<div class="property-grid"><label>X<input type="number" data-prop="x" value="'+Number(item.x||0)+'"></label><label>Y<input type="number" data-prop="y" value="'+Number(item.y||0)+'"></label><label>Ancho<input type="number" min="1" data-prop="width" value="'+Number(item.width||1)+'"></label><label>Alto<input type="number" min="1" data-prop="height" value="'+Number(item.height||1)+'"></label><label>Rotación<input type="number" data-prop="rotation" value="'+Number(item.rotation||0)+'"></label><label>Opacidad<input type="number" min="0" max="1" step=".05" data-prop="opacity" value="'+Number(item.opacity??1)+'"></label><label>Tamaño texto<input type="number" min="8" max="120" data-prop="fontSize" value="'+Number(item.fontSize||16)+'"></label><label>Color<input type="color" data-prop="color" value="'+(/^#[0-9a-f]{6}$/i.test(item.color||'')?item.color:'#ffffff')+'"></label></div>'+
 '<label>Color de fondo<input data-prop="backgroundColor" value="'+esc(item.backgroundColor||'transparent')+'" placeholder="transparent o #hex"></label><label>Imagen de fondo (URL)<input data-prop="backgroundImage" value="'+esc(item.backgroundImage||'')+'" placeholder="/assets/fondo.webp"></label><label>Estilo de fondo (opcional)<input data-prop="background" value="'+esc(item.background||'')+'" placeholder="linear-gradient(...)"></label><label>Familia tipográfica<input data-prop="fontFamily" value="'+esc(item.fontFamily||'inherit')+'"></label><label>Peso tipográfico<select data-prop="fontWeight">'+weightOptions+'</select></label><label>Alineación del texto<select data-prop="textAlign">'+alignOptions+'</select></label><label>Estilo tipográfico<select data-prop="fontStyle"><option value="normal" '+((item.fontStyle||'normal')==='normal'?'selected':'')+'>Normal</option><option value="italic" '+(item.fontStyle==='italic'?'selected':'')+'>Cursiva</option></select></label>'+
 '<div class="inspector-actions"><button class="small" data-element-action="duplicate">Duplicar</button><button class="small" data-element-action="front">Traer al frente</button><button class="small" data-element-action="hide">'+(item.visible===false?'Mostrar':'Ocultar')+'</button><button class="small danger" data-element-action="delete">Eliminar</button></div>';
}
function render(){
 const section=activeSection();if(!section)return;
 $('tabs').innerHTML='';
 $('panel').innerHTML='<div class="canvas-editor-grid '+(inspectorOpen?'inspector-open':'inspector-collapsed')+'"><aside class="canvas-tools"><strong>Herramientas</strong><button type="button" data-inspector-toggle aria-expanded="'+(inspectorOpen?'true':'false')+'">'+(inspectorOpen?'☷ Ocultar inspector':'☷ Inspector')+'</button><button data-add="text">＋ Texto</button><button data-add="image">＋ Imagen</button><button data-add="video">＋ Vídeo</button><button data-add="pdf">＋ PDF</button><button data-add="shape">＋ Forma</button><button data-add-section>＋ Sección</button><button data-zoom="out">−</button><span>'+Math.round(state.zoom*100)+'%</span><button data-zoom="in">＋</button><button data-zoom="reset">Ajustar</button><input id="canvas-image-upload" type="file" accept="image/*,video/mp4,video/webm,application/pdf,.pdf" hidden></aside><section class="canvas-main"><div class="canvas-stage-scroll"><div id="canvas-stage" class="canvas-stage" style="width:960px;height:'+section.height+'px;transform:scale('+state.zoom+');transform-origin:top center">'+section.elements.slice().sort((a,b)=>(a.zIndex||0)-(b.zIndex||0)).map(elementMarkup).join('')+'</div></div><div class="canvas-status">Lienzo 960 px · '+esc(SECTION_DEFS.find(x=>x.id===state.activeSectionId)?.label||'Sección personalizada')+'</div></section><aside class="canvas-inspector" id="canvas-inspector" aria-label="Inspector de elementos"><div class="inspector-tabs"><strong>Inspector</strong><button type="button" class="inspector-close" data-inspector-toggle aria-label="Cerrar inspector" title="Cerrar inspector">×</button><span>Capas · Alineación · Propiedades</span></div><div id="inspector-content"></div><div class="layer-list"><strong>Capas</strong>'+section.elements.slice().sort((a,b)=>(b.zIndex||0)-(a.zIndex||0)).map(item=>'<button class="layer-item '+(state.selectedElementId===item.id?'is-selected':'')+'" data-layer="'+esc(item.id)+'"><span>'+esc(item.name||item.type)+'</span><span>'+ (item.visible===false?'○':'◉')+'</span></button>').join('')+'</div><div class="align-tools"><strong>Alineación</strong><button data-align="left">Izquierda</button><button data-align="center">Centrar</button><button data-align="right">Derecha</button><button data-align="top">Arriba</button><button data-align="middle">Centro vertical</button><button data-align="bottom">Abajo</button></div></aside><nav class="canvas-thumbnails" id="canvas-thumbnails" aria-label="Secciones del sitio"></nav></div>';
 renderInspector();bindCanvasInteractions($('canvas-stage'));if(window.AlchemistPublicRenderer)window.AlchemistPublicRenderer.renderThumbnails();
}
function addElement(type){const section=activeSection();const item={id:'el-'+Date.now()+'-'+Math.random().toString(36).slice(2,7),type,name:type==='text'?'Texto nuevo':type==='image'?'Imagen nueva':type==='video'?'Vídeo nuevo':'Forma nueva',content:type==='text'?'Escribe aquí': '',src:'',x:80,y:80,width:type==='text'?360:280,height:type==='text'?90:180,rotation:0,zIndex:Math.max(0,...section.elements.map(x=>x.zIndex||0))+1,opacity:1,visible:true,backgroundColor:type==='shape'?'#18345b':'transparent',color:'#ffffff',fontFamily:'inherit',fontSize:28,fontWeight:'400'};const customIndex=(C.customSections||[]).findIndex((entry,index)=>'custom-'+String(entry.id||index)===state.activeSectionId);if(customIndex>=0&&type==='image'){item.binding='customSections.'+customIndex+'.image';item.bindingField='src';}if(customIndex>=0&&type==='video'){item.binding='customSections.'+customIndex+'.videoUrl';item.bindingField='src';}section.elements.push(item);state.selectedElementId=item.id;commitSnapshot();render();}
async function api(action,payload={}){const response=await fetch('/api/admin?a='+action,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({...payload,token})});const data=await response.json();if(!response.ok)throw new Error(data.error||'Error');return data;}
async function upload(file,path){if(!file)return;const isImage=file.type.startsWith('image/'),isVideo=['video/mp4','video/webm'].includes(file.type),isPdf=file.type==='application/pdf';if(!isImage&&!isVideo&&!isPdf){toast('Formato no compatible. Usa imágenes, MP4, WebM o PDF.');return;}if(file.size>3*1024*1024){toast('El archivo supera el límite de 3 MB.');return;}const bytes=new Uint8Array(await file.arrayBuffer());let binary='';for(let i=0;i<bytes.length;i+=32768)binary+=String.fromCharCode(...bytes.subarray(i,i+32768));try{const result=await api('upload',{name:file.name.replace(/\.[^.]+$/,''),data:btoa(binary),mimeType:file.type});if(path==='gallery')C.gallery=[...(C.gallery||[]),result.url];else{const item=selectedElement();if(item){item.src=result.url;item.type=isImage?'image':isVideo?'video':'pdf';if(isVideo&&item.binding){item.binding='videoUrl';item.bindingField='src';}}}commitSnapshot();render();toast('Archivo almacenado en Vercel Blob. Guarda los cambios para conservarlos.');}catch(error){toast(error.message);}}
function probeBackgroundAsset(node,bg){
 if(!node)return;
 node.dataset.backgroundAsset=bg||'';
 node.dataset.backgroundState=bg?'loading':'empty';
 const fallback=node.querySelector('.canvas-background-error');
 if(fallback)fallback.hidden=true;
 if(!bg)return;
 // No se fuerza CORS: los recursos remotos públicos pueden mostrarse en img/CSS
 // sin permiso CORS; exigirlo aquí provocaría falsos errores en el preview.
 const probe=new Image();probe.decoding='async';
 probe.onload=()=>{if(node.isConnected&&node.dataset.backgroundAsset===bg){node.dataset.backgroundState='loaded';if(fallback)fallback.hidden=true;}};
 probe.onerror=()=>{if(node.isConnected&&node.dataset.backgroundAsset===bg){node.dataset.backgroundState='error';if(fallback)fallback.hidden=false;}};
 probe.src=bg;
}

function bindCanvasInteractions(stageEl){
 let drag=null;
 stageEl.querySelectorAll('[data-el-id]').forEach(node=>probeBackgroundAsset(node,node.dataset.backgroundAsset||''));
 const updateMediaState=(event,loaded)=>{
  const media=event.target;if(!media.matches?.('[data-canvas-asset]'))return;
  const node=media.closest('[data-el-id]');if(!node)return;
  const fallback=node.querySelector('.canvas-asset-error');
  if(fallback)fallback.hidden=loaded;
  node.setAttribute('data-asset-state',loaded?'loaded':'error');
 };
 stageEl.addEventListener('load',event=>updateMediaState(event,true),true);
 stageEl.addEventListener('loadedmetadata',event=>updateMediaState(event,true),true);
 stageEl.addEventListener('canplay',event=>updateMediaState(event,true),true);
 stageEl.addEventListener('error',event=>updateMediaState(event,false),true);
 // Los recursos en caché pueden terminar antes de registrar los listeners delegados.
 stageEl.querySelectorAll('[data-canvas-asset]').forEach(media=>{
  if(media.tagName==='IMG'&&media.complete)updateMediaState({target:media},media.naturalWidth>0);
  else if(media.tagName==='VIDEO'&&media.readyState>0)updateMediaState({target:media},true);
 });
 stageEl.addEventListener('pointerdown',event=>{
  const node=event.target.closest('[data-el-id]');if(!node){state.selectedElementId=null;renderInspector();stageEl.querySelectorAll('.is-selected').forEach(x=>x.classList.remove('is-selected'));return;}
  const item=activeSection().elements.find(x=>x.id===node.dataset.elId);if(!item)return;
  state.selectedElementId=item.id;stageEl.querySelectorAll('[data-el-id]').forEach(element=>element.classList.toggle('is-selected',element.dataset.elId===item.id));$('panel').querySelectorAll('[data-layer]').forEach(layer=>layer.classList.toggle('is-selected',layer.dataset.layer===item.id));renderInspector();
  const handle=event.target.closest('[data-handle]');node.setPointerCapture?.(event.pointerId);
  drag={mode:handle?.dataset.handle||'move',id:item.id,startX:event.clientX,startY:event.clientY,origin:{...item},pointerId:event.pointerId,changed:false};
  event.preventDefault();
 });
 stageEl.addEventListener('pointermove',event=>{if(!drag)return;const item=activeSection().elements.find(x=>x.id===drag.id);if(!item)return;const dx=(event.clientX-drag.startX)/state.zoom,dy=(event.clientY-drag.startY)/state.zoom;if(Math.abs(dx)>.5||Math.abs(dy)>.5)drag.changed=true;if(drag.mode==='move'){item.x=Math.round(drag.origin.x+dx);item.y=Math.round(drag.origin.y+dy);}else if(drag.mode==='resize'){item.width=Math.max(40,Math.round(drag.origin.width+dx));item.height=Math.max(24,Math.round(drag.origin.height+dy));}else if(drag.mode==='rotate'){item.rotation=Math.round(drag.origin.rotation+dx);}syncElementDom(stageEl,item);});
 const finish=()=>{if(!drag)return;const changed=drag.changed;drag=null;if(changed)mark();renderInspector();};
 stageEl.addEventListener('pointerup',finish);stageEl.addEventListener('pointercancel',finish);
}
function syncElementDom(stageEl,item){
 const node=stageEl?.querySelector('[data-el-id="'+CSS.escape(item.id)+'"]');if(!node)return;
 node.style.display=item.visible===false?'none':'flex';
 node.style.opacity=String(Math.max(0,Math.min(1,Number(item.opacity??1))));
 node.style.zIndex=String(Number(item.zIndex||1));
 node.style.transform='rotate('+Number(item.rotation||0)+'deg)';
 node.style.left=Number(item.x||0)+'px';node.style.top=Number(item.y||0)+'px';
 node.style.width=Math.max(1,Number(item.width||1))+'px';node.style.height=Math.max(1,Number(item.height||1))+'px';
 node.style.color=safeColor(item.color,'#ffffff');
 const cssBackground=safeBackground(item.background);
 node.style.background=cssBackground||'none';
 node.style.backgroundColor=safeColor(item.backgroundColor,'transparent');
 node.style.fontFamily=item.fontFamily||'inherit';
 node.style.fontSize=Math.max(1,Number(item.fontSize||16))+'px';
 node.style.fontWeight=String(item.fontWeight||'400');
 node.style.fontStyle=item.fontStyle==='italic'?'italic':'normal';
 node.style.textAlign=['left','center','right','justify'].includes(item.textAlign)?item.textAlign:'left';
 const bg=backgroundAsset(item);
 // No sobrescribir un background shorthand con gradientes/capas si no hay
 // backgroundImage independiente configurada en el inspector.
 const explicitBackground=resolveAssetUrl(item.backgroundImage);
 if(explicitBackground){
  node.style.backgroundImage='url("'+explicitBackground.replaceAll('"','%22')+'")';
 }else if(!cssBackground&&bg){
  node.style.backgroundImage='url("'+bg.replaceAll('"','%22')+'")';
 }
 node.style.backgroundSize=item.backgroundSize||'cover';
 node.style.backgroundPosition=item.backgroundPosition||'center';
 node.style.backgroundRepeat=item.backgroundRepeat||'no-repeat';
 if(node.dataset.backgroundAsset!==bg)probeBackgroundAsset(node,bg);
 else if(!bg){node.dataset.backgroundState='empty';const fallback=node.querySelector('.canvas-background-error');if(fallback)fallback.hidden=true;}
 const body=node.querySelector('.canvas-media-content');
 const mediaSignature=[item.type,item.src,item.content,item.name].map(value=>String(value??'')).join('\\u001f');
 if(body&&node.dataset.mediaSignature!==mediaSignature){
  node.dataset.mediaSignature=mediaSignature;
  body.innerHTML=elementBodyMarkup(item);
  node.dataset.assetState='loading';
 }
}
function renderContact(){render();}
async function enter(){$('app').hidden=true;try{const loaded=await api('load');if(!loaded?.content||!loaded.contentSha||!loaded.content.hero||!loaded.content.welcome||!loaded.content.menu)throw new Error('No se recibió contenido íntegro. El editor permanece bloqueado.');C=loaded.content;contentSha=loaded.contentSha;if(!Array.isArray(C.gallery))C.gallery=[];if(!Array.isArray(C.customSections))C.customSections=[];buildSiteSections();lastSnapshot=snapshot();dirty=false;render();$('login').hidden=true;$('app').hidden=false;}catch(error){lock();toast('No se pudo cargar el contenido: '+error.message);}}
function lock(){$('app').hidden=true;$('login').hidden=false;token='';contentSha='';C={};dirty=false;lastSnapshot=null;undoStack.length=0;redoStack.length=0;state.activeSectionId='home';state.selectedElementId=null;state.zoom=1;state.siteSections={};$('save')?.classList.remove('dirty');syncHistoryButtons();try{sessionStorage.removeItem('t');}catch(_){}}
async function login(){const password=$('pw').value;if(!password)return;try{const response=await fetch('/api/admin?a=login',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({password})});const data=await response.json();if(!response.ok)throw new Error(data.error||'Contraseña incorrecta');token=data.token;try{sessionStorage.setItem('t',token);}catch(_){}$('pw').value='';await enter();}catch(error){lock();toast(error.message);}}
$('go').onclick=login;$('pw').onkeydown=event=>{if(event.key==='Enter')login();};
$('panel').addEventListener('click',event=>{
 const inspectorToggle=event.target.closest('[data-inspector-toggle]');if(inspectorToggle){inspectorOpen=!inspectorOpen;const grid=$('panel').querySelector('.canvas-editor-grid');grid?.classList.toggle('inspector-open',inspectorOpen);grid?.classList.toggle('inspector-collapsed',!inspectorOpen);$('panel').querySelectorAll('[data-inspector-toggle]').forEach(button=>{button.setAttribute('aria-expanded',String(inspectorOpen));if(button.classList.contains('inspector-close'))button.hidden=!inspectorOpen;else button.textContent=inspectorOpen?'☷ Ocultar inspector':'☷ Inspector';});return;}
 const addSection=event.target.closest('[data-add-section]');if(addSection){syncSectionsToContent();const item={id:'section-'+Date.now(),title:'Nueva sección',text:'',image:'',videoUrl:'',font:'sans',color:'#f2f2f2',background:'#262626'};C.customSections=[...(C.customSections||[]),item];buildSiteSections();state.activeSectionId='custom-'+item.id;state.selectedElementId=null;commitSnapshot();render();return;}const add=event.target.closest('[data-add]');if(add){if(['image','video','pdf'].includes(add.dataset.add)){addElement(add.dataset.add);$('canvas-image-upload').click();return;}addElement(add.dataset.add);return;}
 const thumb=event.target.closest('[data-section-id]');if(thumb){state.activeSectionId=thumb.dataset.sectionId;state.selectedElementId=null;render();return;}
 const layer=event.target.closest('[data-layer]');if(layer){state.selectedElementId=layer.dataset.layer;render();return;}
 const zoom=event.target.closest('[data-zoom]');if(zoom){state.zoom=zoom.dataset.zoom==='in'?Math.min(2,state.zoom+.1):zoom.dataset.zoom==='out'?Math.max(.25,state.zoom-.1):1;render();return;}
 const action=event.target.closest('[data-element-action]');if(action){const item=selectedElement();if(!item)return;const op=action.dataset.elementAction;if(op==='delete')activeSection().elements=activeSection().elements.filter(x=>x.id!==item.id);if(op==='hide')item.visible=item.visible===false?true:false; if(op==='front')item.zIndex=Math.max(...activeSection().elements.map(x=>x.zIndex||0))+1;if(op==='duplicate'){const copy={...item,id:'el-'+Date.now(),name:(item.name||'Elemento')+' copia',x:item.x+24,y:item.y+24,zIndex:item.zIndex+1};activeSection().elements.push(copy);state.selectedElementId=copy.id;}commitSnapshot();render();return;}
 const align=event.target.closest('[data-align]');if(align){const item=selectedElement(),section=activeSection();if(!item)return;const a=align.dataset.align;if(a==='left')item.x=0;if(a==='center')item.x=Math.round((960-item.width)/2);if(a==='right')item.x=960-item.width;if(a==='top')item.y=0;if(a==='middle')item.y=Math.round((section.height-item.height)/2);if(a==='bottom')item.y=section.height-item.height;commitSnapshot();render();}
});
$('panel').addEventListener('input',event=>{
 const path=event.target.dataset.path;if(!path)return;
 const value=event.target.type==='checkbox'?event.target.checked:event.target.value;
 set(path,value);
 // Mantener en memoria los elementos que publican este mismo campo enlazado.
 Object.values(state.siteSections).forEach(section=>(section.elements||[]).forEach(item=>{
  let changed=false;
  if(item.binding===path){if(item.bindingField==='src')item.src=value;else item.content=value;changed=true;}
  if(item.contentBinding===path){item.content=value;changed=true;}
  if(changed)syncElementDom($('canvas-stage'),item);
 }));
 dirty=true;$('save')?.classList.add('dirty');schedulePublicPreviewRefresh();
});
$('panel').addEventListener('input',event=>{
 const prop=event.target.dataset.prop;if(!prop)return;
 const item=selectedElement();if(!item)return;
 const numeric=['x','y','width','height','rotation','opacity','fontSize'];
 const next=numeric.includes(prop)?(event.target.value===''?0:Number(event.target.value)):event.target.value;
 if(numeric.includes(prop)&&!Number.isFinite(next))return;
 item[prop]=next;
 syncElementDom($('canvas-stage'),item);
 // La serialización conserva los demás campos del elemento y del bloque.
 syncSectionsToContent();
 schedulePublicPreviewRefresh();
 dirty=true;$('save')?.classList.add('dirty');
});
$('panel').addEventListener('change',event=>{if(event.target.id==='canvas-image-upload'){upload(event.target.files[0],'selected');return;}if(event.target.dataset.prop||event.target.dataset.path){commitSnapshot();}});
$('save').onclick=async()=>{if(!dirty){toast('No hay cambios pendientes.');return;}if(!confirm('Guardar cambios del sitio de PRUEBA en cleanup/admin-api. ¿Continuar?'))return;const button=$('save');button.disabled=true;try{syncSectionsToContent();const saved=await api('save',{content:C,expectedSha:contentSha});if(!saved.contentSha)throw new Error('GitHub no confirmó la nueva versión.');contentSha=saved.contentSha;dirty=false;undoStack.length=0;redoStack.length=0;lastSnapshot=snapshot();$('save').classList.remove('dirty');syncHistoryButtons();toast('Guardado en content.json · '+(saved.branch||'cleanup/admin-api')+' · '+String(saved.commit||'confirmado').slice(0,7));}catch(error){toast(error.message);}finally{button.disabled=false;}};
$('undo').onclick=()=>{applyHistory(undoStack,redoStack);};$('redo').onclick=()=>{applyHistory(redoStack,undoStack);};
$('out').onclick=()=>{if(!dirty||confirm('Hay cambios sin guardar. ¿Salir?'))lock();};
addEventListener('keydown',event=>{if(!(event.ctrlKey||event.metaKey)||event.altKey)return;if(['INPUT','TEXTAREA','SELECT'].includes(event.target?.tagName)||event.target?.isContentEditable)return;if(event.key.toLowerCase()==='z'){event.preventDefault();if(event.shiftKey)applyHistory(redoStack,undoStack);else applyHistory(undoStack,redoStack);}});
addEventListener('beforeunload',event=>{if(dirty){event.preventDefault();event.returnValue='';}});
syncHistoryButtons();try{token=sessionStorage.getItem('t')||'';if(token)enter();}catch(_){}
