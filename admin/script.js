
const SECTION_PRESETS={
 hero:{height:620,boxes:[
  {role:'background',type:'shape',x:0,y:0,width:960,height:620,zIndex:0,backgroundColor:'#071329',backgroundImage:''},
  {role:'image',type:'image',x:0,y:0,width:960,height:620,zIndex:1},
  {role:'title',type:'text',x:80,y:150,width:800,height:100,zIndex:3,fontSize:58,fontWeight:'700',textAlign:'center'},
  {role:'subtitle',type:'text',x:120,y:270,width:720,height:65,zIndex:4,fontSize:27,textAlign:'center'},
  {role:'body',type:'text',x:150,y:355,width:660,height:70,zIndex:5,fontSize:20,textAlign:'center'}
 ]},
 editorial:{height:540,boxes:[
  {role:'background',type:'shape',x:0,y:0,width:960,height:540,zIndex:0,backgroundColor:'#0b1b35',backgroundImage:''},
  {role:'title',type:'text',x:56,y:48,width:848,height:76,zIndex:3,fontSize:38,fontWeight:'600'},
  {role:'body',type:'text',x:56,y:158,width:410,height:300,zIndex:4,fontSize:19},
  {role:'body-secondary',type:'text',x:500,y:158,width:404,height:300,zIndex:5,fontSize:18}
 ]},
 split:{height:560,boxes:[
  {role:'background',type:'shape',x:0,y:0,width:960,height:560,zIndex:0,backgroundColor:'#0b1b35',backgroundImage:''},
  {role:'title',type:'text',x:58,y:70,width:390,height:92,zIndex:3,fontSize:40,fontWeight:'600'},
  {role:'body',type:'text',x:58,y:190,width:390,height:290,zIndex:4,fontSize:19},
  {role:'image',type:'image',x:500,y:70,width:402,height:420,zIndex:2}
 ]},
 fullBleed:{height:620,boxes:[
  {role:'background',type:'shape',x:0,y:0,width:960,height:620,zIndex:0,backgroundColor:'#071329',backgroundImage:''},
  {role:'image',type:'image',x:0,y:0,width:960,height:620,zIndex:1},
  {role:'title',type:'text',x:100,y:170,width:760,height:105,zIndex:3,fontSize:54,fontWeight:'700',textAlign:'center'},
  {role:'body',type:'text',x:170,y:300,width:620,height:130,zIndex:4,fontSize:22,textAlign:'center'}
 ]},
 gallery:{height:620,boxes:[
  {role:'background',type:'shape',x:0,y:0,width:960,height:620,zIndex:0,backgroundColor:'#0b1b35',backgroundImage:''},
  {role:'title',type:'text',x:40,y:35,width:880,height:70,zIndex:2,fontSize:36,fontWeight:'600'},
  {role:'card',type:'image',x:30,y:150,width:205,height:280,zIndex:3},
  {role:'card',type:'image',x:255,y:150,width:205,height:280,zIndex:4},
  {role:'card',type:'image',x:480,y:150,width:205,height:280,zIndex:5},
  {role:'card',type:'image',x:705,y:150,width:205,height:280,zIndex:6}
 ]},
 closing:{height:440,boxes:[
  {role:'background',type:'shape',x:0,y:0,width:960,height:440,zIndex:0,backgroundColor:'#0b1b35',backgroundImage:''},
  {role:'title',type:'text',x:60,y:45,width:840,height:80,zIndex:2,fontSize:38,fontWeight:'600'},
  {role:'body',type:'text',x:120,y:155,width:720,height:120,zIndex:3,fontSize:20},
  {role:'image',type:'image',x:650,y:280,width:220,height:130,zIndex:1}
 ]},
 pricing:{height:620,boxes:[
  {role:'background',type:'shape',x:0,y:0,width:960,height:620,zIndex:0,backgroundColor:'#161616',backgroundImage:''},
  {role:'title',type:'text',x:180,y:44,width:600,height:50,zIndex:3,fontSize:38,fontWeight:'700',textAlign:'center'},
  {role:'body',type:'text',x:200,y:104,width:560,height:56,zIndex:3,fontSize:18,textAlign:'center'},
  {role:'tag',type:'text',x:540,y:168,width:280,height:20,zIndex:4,fontSize:11,fontWeight:'700',textAlign:'center',color:'#c5a345'},
  {role:'card-a',type:'widget',x:110,y:196,width:340,height:374,zIndex:2,widgetKind:'card',widgetText:'3 pieces a month · Template library · Export without watermark',buttonLabel:'Start',buttonStyle:'ghost',link:'#contact',borderWidth:1,borderColor:'#344a70',backgroundColor:'#0d1d3a',fontSize:18},
  {role:'card-b',type:'widget',x:510,y:196,width:340,height:374,zIndex:2,widgetKind:'card',widgetText:'Everything in Apprentice · One-to-one sessions · Early access',buttonLabel:'I want this',buttonStyle:'gold',link:'#contact',borderWidth:1,borderColor:'#c5a345',backgroundColor:'#0d1d3a',fontSize:18}
 ]},
};
const PRESET_BY_SECTION={home:'hero',welcome:'editorial',events:'gallery',collection:'gallery',identity:'gallery',mosaic:'gallery',subscribe:'closing',contact:'closing'};
/* Plantillas reales de sección (Fase 1): texto e imágenes tomados del
 * contenido real del sitio (hero, galería, Identity Pursuit y contacto).
 * Se eligen en «Plantilla nueva» al crear una sección. */
const REAL_SECTION_TEMPLATES={
 hero:{label:'Hero · UNMASK THE GAME.',preset:'hero',title:'UNMASK THE GAME.',text:'YOU ARE MORE THAN YOU THINK YOU ARE',image:'gallery-1.jpg',height:620,contents:{title:'UNMASK THE GAME.',subtitle:'YOU ARE MORE THAN YOU THINK YOU ARE',body:'THE CARDS KNOW YOU BETTER THAN YOU KNOW YOURSELF.'},images:{image:'gallery-1.jpg'}},
 gallery:{label:'Galería · colección real',preset:'gallery',title:'Discover our collection of The Homeless Alchemist',text:'',image:'gallery-1.jpg',height:620,contents:{title:'Discover our collection of The Homeless Alchemist'},images:{card:['gallery-1.jpg','gallery-2.jpg','gallery-3.jpg','gallery-4.jpg']}},
 testimonial:{label:'Testimonio · Identity Pursuit',preset:'split',title:'Identity Pursuit.',text:'CAROLINE MYSS — Identity Pursuit.',image:'identity-1.jpg',height:560,contents:{title:'Identity Pursuit.',body:'CAROLINE MYSS — Identity Pursuit.\nKEN BECK — More of Identity Pursuit'},images:{image:'identity-1.jpg'}},
 contact:{label:'Contacto · correo y teléfono reales',preset:'closing',title:'Contact us',text:'davinolivier@proton.me',image:'',height:440,contents:{title:'Contact us',body:'davinolivier@proton.me\n+33 7 86 64 24 54'},images:{}},
 pricing:{label:'Precios · Choose your ritual',preset:'pricing',title:'Choose your ritual',text:'Two ways to begin. Choose the one that fits you — details via WhatsApp.',image:'',height:620,contents:{title:'Choose your ritual',body:'Two ways to begin. Choose the one that fits you — details via WhatsApp.','card-a':'Apprentice','card-b':'Alchemist',tag:'MOST CHOSEN'},images:{}},
};
function buildRealTemplateElements(templateKey,sectionId,customIndex){
 const tpl=REAL_SECTION_TEMPLATES[templateKey];if(!tpl)return null;
 const preset=SECTION_PRESETS[tpl.preset]||SECTION_PRESETS.editorial;
 const counts=Object.create(null);
 return preset.boxes.map(box=>{
  counts[box.role]=(counts[box.role]||0)+1;
  const ordinal=counts[box.role];
  const imageValue=Array.isArray(tpl.images[box.role])?tpl.images[box.role][ordinal-1]:tpl.images[box.role];
  const item=Object.assign({},box,{id:sectionId+'-tpl-'+box.role+'-'+ordinal,name:box.role==='background'?'Fondo de sección':box.role==='image'?'Imagen de sección':box.role==='card'?'Foto '+ordinal:box.role==='title'?'Título':box.role==='subtitle'?'Subtítulo':box.role==='card-a'?'Tarjeta A':box.role==='card-b'?'Tarjeta B':box.role==='tag'?'Etiqueta':'Texto',content:tpl.contents[box.role]||'',src:imageValue||'',backgroundImage:'',isBackground:box.role==='background',rotation:0,opacity:1,visible:true,color:box.color||'#ffffff',fontFamily:'inherit',fontWeight:box.fontWeight||'400'});
  if(box.role==='title')item.binding='customSections.'+customIndex+'.title';
  if(box.role==='body')item.binding='customSections.'+customIndex+'.text';
  if(box.role==='image'&&imageValue){item.binding='customSections.'+customIndex+'.image';item.bindingField='src';}
  return item;
 });
}
function presetForSection(sectionId,override){
 const key=override||PRESET_BY_SECTION[sectionId]||(String(sectionId).indexOf('custom-')===0?'editorial':'editorial');
 return SECTION_PRESETS[key]||SECTION_PRESETS.editorial;
}
function applyPresetFallback(sectionId,elements,override){
 if(sectionId==='navigation')return Array.isArray(elements)?elements:[];
 const preset=presetForSection(sectionId,override),used=Object.create(null),has=value=>value!==undefined&&value!==null&&value!==''&&Number.isFinite(Number(value));
 const normalized=(Array.isArray(elements)?elements:[]).map((element,index)=>{
  const item=element&&typeof element==='object'?element:{},role=item.role||'';
  let fallback=role?preset.boxes.find(box=>box.role===role):null;
  if(!fallback){
   const candidates=preset.boxes.filter(box=>box.type===item.type&&box.role!=='background');
   const count=used[item.type]||0;
   fallback=candidates[Math.min(count,Math.max(0,candidates.length-1))]||preset.boxes[index]||preset.boxes[0];
   used[item.type]=count+1;
  }
  return {...fallback,...item,
   x:has(item.x)?Number(item.x):fallback.x,y:has(item.y)?Number(item.y):fallback.y,
   width:has(item.width)?Number(item.width):has(item.w)?Number(item.w):fallback.width,
   height:has(item.height)?Number(item.height):has(item.h)?Number(item.h):fallback.height,
   zIndex:has(item.zIndex)?Number(item.zIndex):has(item.z)?Number(item.z):fallback.zIndex,
   rotation:has(item.rotation)?Number(item.rotation):0,opacity:has(item.opacity)?Number(item.opacity):1,
   visible:item.visible!==false,backgroundColor:item.backgroundColor??fallback.backgroundColor??'transparent',
   backgroundImage:item.backgroundImage??fallback.backgroundImage??'',isBackground:item.isBackground===true||role==='background'||fallback.role==='background'
  };
 });
 // Completa únicamente cajas ausentes por rol: una caja de la plantilla solo se
 // añade si su rol (y su ordinal entre cajas con ese mismo rol) no existe ya en
 // la sección. Contar solo por tipo duplicaba, por ejemplo, un segundo 'body'
 // cuando faltaba 'subtitle' aunque ya hubiera dos textos con rol 'body'.
 const existingRoleCounts=normalized.reduce((map,item)=>{if(item.role)map[item.role]=(map[item.role]||0)+1;return map;},Object.create(null));
 const existingTypeCounts=normalized.reduce((map,item)=>{map[item.type]=(map[item.type]||0)+1;return map;},Object.create(null));
 const roleCounts=Object.create(null);
 const existingIds=new Set(normalized.map(item=>item.id));
 preset.boxes.forEach((box,index)=>{
  roleCounts[box.role]=(roleCounts[box.role]||0)+1;
  if(box.role){
   const candidateId=sectionId+'-preset-'+box.role+'-'+roleCounts[box.role];
   if(existingIds.has(candidateId))return;
   if(roleCounts[box.role]<=(existingRoleCounts[box.role]||0)&&normalized.some(item=>item.role===box.role&&!String(item.id||'').startsWith(sectionId+'-preset-')))return;
  }
  else if((existingTypeCounts[box.type]||0)>0){existingTypeCounts[box.type]--;return;}
  const role=box.role||box.type,ordinal=roleCounts[role];
  normalized.push({...box,id:sectionId+'-preset-'+role+'-'+ordinal,name:box.role==='background'?'Fondo de sección':box.role==='image'?'Imagen de sección':box.role==='card'?'Tarjeta '+ordinal:box.role==='title'?'Título':'Bloque '+ordinal,content:'',src:'',backgroundImage:'',isBackground:box.role==='background',rotation:0,opacity:1,visible:true,color:'#ffffff',fontFamily:'inherit',fontWeight:box.fontWeight||'400'});
 });
 return normalized;
}

const SECTION_DEFS = [
  {id:'navigation',label:'Navegación',selector:'header',height:120},
  {id:'home',label:'Inicio',selector:'#hero',height:620},
  {id:'welcome',label:'Bienvenida',selector:'#welcome',height:540},
  {id:'video',label:'Vídeo',selector:'#video',height:540},
  {id:'marketing',label:'Marketing',selector:'#marketing',height:460},
  {id:'events',label:'Eventos',selector:'#events',height:620},
  {id:'collection',label:'Colección',selector:'#collection',height:800},
  {id:'identity',label:'Identidad',selector:'#identity',height:620},
  {id:'mosaic',label:'Mosaico',selector:'#mosaic',height:700},
  {id:'play',label:'Cómo jugar',selector:'#play',height:540},
  {id:'subscribe',label:'Suscripción',selector:'#subscribe',height:420},
  {id:'reservations',label:'Reservas',selector:'#reservations',height:460},
  {id:'contact',label:'Contacto',selector:'#contact',height:420}
];
let C={}, token='', dirty=false, contentSha='', blobFiles=[];
const undoStack=[], redoStack=[];
let lastSnapshot=null, historyApplying=false, inspectorOpen=false, thumbsAutoCollapsed=false;
let railTab='tools';
let selectedIds=[];
let clipboardItems=null;
const publicPreviewTimers=new Map();
/* Paso 2B (lienzo = página): en modo edición el lienzo usa como fondo el DOM
 * público clonado. editPublicMode se activa al montar ese fondo; los
 * elementos con enlace se muestran como marcadores sobre su nodo real y los
 * sin enlace en flujo al final de la sección, como los pinta
 * renderEditorElements() en la página pública. */
let editPublicMode=false;
let editPublicToastAt=0;
let editPublicCache={sectionId:null,contentKey:'',host:null,root:null,clone:null,height:0};
function editPublicActive(){return editPublicMode===true;}
const state={activeSectionId:'home',selectedElementId:null,zoom:1,device:'desktop',canvasMode:'edit',thumbsCollapsed:false,newSectionTemplate:'hero',sectionModel:{schemaVersion:1,sections:{},views:{}}};
try{state.thumbsCollapsed=localStorage.getItem('alchemist_thumbs_collapsed')==='1';}catch(_){}
window.AlchemistEditorState=state;
window.AlchemistEditorData=()=>C;
const $=id=>document.getElementById(id);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const get=p=>p.split('.').reduce((o,k)=>o==null?o:o[k],C);

function applyCanvasZoom(next){
 state.zoom=Math.min(2.5,Math.max(.25,Number(Number(next).toFixed(2))));
 const inner=$('canvasInner'),stage=$('canvas-stage'),scroll=inner?.parentElement,app=$('app');
 if(inner&&stage&&scroll){
  const styles=window.getComputedStyle(scroll),pl=parseFloat(styles.paddingLeft)||0,pr=parseFloat(styles.paddingRight)||0;
  const available=Math.max(1,scroll.clientWidth-pl-pr),isMobile=app?.classList.contains('is-mobile-view')===true;
  const targetWidth=isMobile?Math.min(available,390):available,fit=targetWidth/960,scale=fit*state.zoom;
  const logicalHeight=Number(stage.dataset.logicalHeight||String(stage.style.height||'').replace('px','')||540);
  stage.style.transform='scale('+scale+')';stage.dataset.renderScale=String(scale);
   const safeScale = Number.isFinite(scale) && scale > 0 ? scale : 1;
   const handleInvScale = Math.min(3.5, Math.max(0.35, 1 / safeScale));
   stage.style.setProperty('--stage-scale', String(safeScale));
   stage.style.setProperty('--handle-inv-scale', String(handleInvScale));
   stage.style.setProperty('--handle-rotate-offset', (-44 * handleInvScale) + 'px');
   scroll.style.setProperty('--rotate-clearance', Math.ceil(66 * safeScale * handleInvScale + 8) + 'px');
  const rulerOffset=showGuides?RULER_PX:0;
  stage.style.left=rulerOffset+'px';stage.style.top=rulerOffset+'px';
  inner.style.width=Math.round(960*scale+rulerOffset)+'px';inner.style.height=Math.round(logicalHeight*scale+rulerOffset)+'px';
  renderCanvasRulers(scale,logicalHeight);
 }
 const label=$('zoomLabel');if(label)label.textContent=Math.round(state.zoom*100)+'%';
 const topLabel=$('zoomTopLabel');if(topLabel)topLabel.textContent=Math.round(state.zoom*100)+'%';
 const zoomInput=$('zoomInputTop');if(zoomInput&&document.activeElement!==zoomInput)zoomInput.value=String(Math.round(state.zoom*100));
}
/* Diseño por dispositivo, portado de feature/unmask-visual-editor (admin/editor.js):
 * allí cada elemento guardaba layout.desktop / layout.mobile con align, width
 * y offsetX/offsetY por dispositivo, y el conmutador cambiaba la vista previa.
 * Aquí la geometría plana x/y/width/height es siempre la del dispositivo
 * activo; el diseño del otro dispositivo se guarda en layoutDesktop /
 * layoutMobile. Son claves planas (no layout.desktop anidado) para no superar
 * la profundidad máxima que admite la validación del servidor en api/admin.js.
 * El conmutador Escritorio/Móvil, los desplazadores X/Y y Bloquear/Duplicar ya
 * existían en este editor; lo que faltaba era que el diseño se guardara por
 * dispositivo en vez de compartirse entre los dos. */
function deviceLayoutKey(device){return device==='mobile'?'layoutMobile':'layoutDesktop';}
function deviceGeometry(item,device){
 if(!item||typeof item!=='object')return null;
 const key=deviceLayoutKey(device||state.device||'desktop');
 if(!item[key]||typeof item[key]!=='object')item[key]={x:Number(item.x||0),y:Number(item.y||0),width:Number(item.width||0),height:Number(item.height||0)};
 return item[key];
}
function saveDeviceGeometry(item,device){
 const geo=deviceGeometry(item,device);if(!geo)return null;
 geo.x=Number(item.x||0);geo.y=Number(item.y||0);geo.width=Number(item.width||0);geo.height=Number(item.height||0);
 return geo;
}
function applyDeviceGeometry(item,device){
 const geo=deviceGeometry(item,device);if(!geo)return;
 item.x=geo.x;item.y=geo.y;item.width=geo.width;item.height=geo.height;
}
function applyDeviceToAllViews(device){
 Object.values(state.sectionModel&&state.sectionModel.views||{}).forEach(section=>{
  (section&&section.elements||[]).forEach(item=>applyDeviceGeometry(item,device));
 });
}
function saveDeviceForAllViews(device){
 Object.values(state.sectionModel&&state.sectionModel.views||{}).forEach(section=>{
  (section&&section.elements||[]).forEach(item=>saveDeviceGeometry(item,device));
 });
}
function copyDeviceGeometry(item,from,to){
 const src=deviceGeometry(item,from);if(!src)return;
 const dst=deviceGeometry(item,to);dst.x=src.x;dst.y=src.y;dst.width=src.width;dst.height=src.height;
}
function applyViewMode(isMobile,persist=true){
 const nextDevice=isMobile?'mobile':'desktop',prevDevice=state.device||'desktop';
 if(nextDevice!==prevDevice){
  if(state.sectionModel&&state.sectionModel.views){saveDeviceForAllViews(prevDevice);state.device=nextDevice;applyDeviceToAllViews(nextDevice);}
  else state.device=nextDevice;
 }
 const app=$('app'),mobileButton=$('viewMobile'),desktopButton=$('viewDesktop');
 if(!app)return;
 app.classList.toggle('is-mobile-view',isMobile);
 const status = $('panel')?.querySelector('.canvas-status');
 if (status) status.textContent = 'Lienzo lógico 960 px · ' + (isMobile ? 'Vista móvil (390 px)' : 'Vista escritorio') + ' · ' + (status.dataset.sectionLabel || 'Sección personalizada');
 window.AlchemistPublicRenderer?.setThumbnailViewportWidth(isMobile?390:960);
 if(mobileButton){mobileButton.classList.toggle('is-active',isMobile);mobileButton.setAttribute('aria-pressed',String(isMobile));mobileButton.title='Vista móvil';mobileButton.setAttribute('aria-label','Vista móvil');}
 if(desktopButton){desktopButton.classList.toggle('is-active',!isMobile);desktopButton.setAttribute('aria-pressed',String(!isMobile));desktopButton.title='Vista escritorio';desktopButton.setAttribute('aria-label','Vista escritorio');}
 syncEditorPanelState();
 requestAnimationFrame(()=>{applyCanvasZoom(state.zoom);if(!state.thumbsCollapsed)fitThumbnailScales($('canvas-thumbnails'));});
 if(persist){try{localStorage.setItem('unmask_mob_view',isMobile?'1':'0');}catch(_){}}
 render();
}
function initViewAndZoom(){
 let saved=null,lastViewportWidth=window.innerWidth;
 try{saved=localStorage.getItem('unmask_mob_view');}catch(_){}
 applyViewMode(saved!==null?saved==='1':window.innerWidth<=900,false);
 $('viewMobile')?.addEventListener('click',()=>applyViewMode(true));
 $('viewDesktop')?.addEventListener('click',()=>applyViewMode(false));
 window.addEventListener('resize',()=>{
  const widthChanged=Math.abs(window.innerWidth-lastViewportWidth)>1;
  lastViewportWidth=window.innerWidth;
  if(!widthChanged)return;
  let preference=null;try{preference=localStorage.getItem('unmask_mob_view');}catch(_){}
  if(preference===null)applyViewMode(window.innerWidth<=900,false);
  else{
   syncEditorPanelState();
   requestAnimationFrame(()=>{applyCanvasZoom(state.zoom);if(!state.thumbsCollapsed)fitThumbnailScales($('canvas-thumbnails'));});
  }
 });
}

function set(p,v){const a=p.split('.');let o=C;for(const k of a.slice(0,-1)){if(!o[k]||typeof o[k]!=='object')o[k]={};o=o[k]}o[a.at(-1)]=v}
function normalizeSectionToCanvas(sectionId,raw={},presetOverride){
 const elements=Array.isArray(raw.elements)?raw.elements:[];
 const legacyLayout=raw.layout&&typeof raw.layout==='object'?raw.layout:{};
 const fromLayout=Object.entries(legacyLayout).map(([key,box],idx)=>({...box,id:box.id||sectionId+'-'+key+'-'+idx,type:box.type||'text',name:box.name||key,content:box.content??box.text??'',src:box.src??box.image??box.url??''}));
 const fromBlocks=Array.isArray(raw.blocks)?raw.blocks.map((block,idx)=>({...block,id:block.id||sectionId+'-block-'+idx,type:block.type||'text',name:block.name||block.type||'Bloque '+(idx+1),fontFamily:block.fontFamily||block.style?.fontFamily||'inherit',fontSize:block.fontSize??block.style?.fontSize??16,content:block.content??block.text??'',src:block.src??block.image??block.url??''})):[];
 const source=elements.length?elements:(fromLayout.length?fromLayout:fromBlocks);
 const preset=presetForSection(sectionId,presetOverride);
 return {...raw,id:sectionId,height:Number(raw.height||preset.height||540),elements:applyPresetFallback(sectionId,source,presetOverride)};
}
function defaultElements(id){
 const map={
  navigation:[['text','Marca','UNMASK',30,24,260,70]],
  home:[['text','Título',C.hero?.title||'UNMASK THE GAME.',80,120,800,110],['text','Frase principal',C.hero?.l1||'',80,245,800,70],['text','Frase secundaria',C.hero?.l2||'',80,330,800,70]],
  welcome:[['text','Título',C.welcome?.title||'',50,45,860,80],['text','Texto',C.welcome?.t1||'',50,155,410,190],['text','Texto secundario',C.welcome?.t2||'',500,155,410,190]],
  video:[['text','Título',C.sectionTitles?.video||'',50,35,860,70],['video','Vídeo',C.videoUrl||C.videoId||'',180,135,600,340]],
  marketing:[['text','Promoción',C.promo||'',60,60,840,110]],
  events:[['text','Título',C.sectionTitles?.events||'',40,35,880,70],...(C.events||[]).slice(0,4).map((x,i)=>[x.video?'video':'image','Evento '+(i+1),x.title||'',30+i*225,150,205,280,x.video||x.img||''])],
  collection:[['text','Título',C.sectionTitles?.collection||'',40,35,880,70],...(C.gallery||[]).slice(0,9).map((x,i)=>['image','Imagen '+(i+1),'',30+(i%3)*310,150+Math.floor(i/3)*160,290,140,x])],
  identity:[['text','Título',C.sectionTitles?.identity||'',40,35,880,70],...(C.identity||[]).map((x,i)=>[x.video?'video':'image','Identidad '+(i+1),x.title||'',120+i*360,150,300,280,x.video||x.img||''])],
  mosaic:[['text','Título',C.sectionTitles?.mosaic||'Discover our collection: a gallery of images showing the essence of The Homeless Alchemist and our unique products.',40,35,880,70],...(C.gallery||[]).slice(0,9).map((x,i)=>['image','Imagen '+(i+1),'',30+(i%3)*310,150+Math.floor(i/3)*160,290,140,x])],
  play:[['text','Título',C.sectionTitles?.play||'',50,35,860,70]],
  subscribe:[['text','Título',C.subscribe?.title||'',60,45,840,80],['text','Descripción',C.subscribe?.text||'',120,155,720,120]],
  reservations:[['text','Título',C.reservations?.title||'Online dating',50,35,860,70],['text','Texto',C.reservations?.text||'',50,120,860,60],['text','Servicio',C.reservations?.service||'Project demonstration',50,200,860,60],['text','Duración',C.reservations?.duration||'1 h | Only if get product',50,280,860,60],['text','Detalles',C.reservations?.details||'Details via WhatsApp',50,360,860,60],['button','Botón',C.reservations?.buttonLabel||'GET A RESERVATION',340,450,280,64]],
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
  mosaic:['sectionTitles.mosaic'],
  play:['sectionTitles.play'],
  subscribe:['subscribe.title','subscribe.text'],
  reservations:['reservations.title','reservations.text','reservations.service','reservations.duration','reservations.details','reservations.buttonLabel'],
  contact:['sectionTitles.contact','contact.displayEmail']
 };
 return (map[id]||[]).map((v,i)=>{
  const item={id:id+'-element-'+i,type:v[0],name:v[1],content:v[2],x:v[3],y:v[4],width:v[5],height:v[6],src:v[7]||'',rotation:0,zIndex:i+1,opacity:1,visible:true,backgroundColor:'transparent',color:'#ffffff',fontFamily:'inherit',fontSize:v[0]==='text'?28:16,fontWeight:'400'};
  if(id==='events'&&i>0){const ev=(C.events||[])[i-1]||{};if(ev.video){item.binding='events.'+(i-1)+'.video';item.bindingField='src';}else{item.binding='events.'+(i-1)+'.img';item.bindingField='src';}item.contentBinding='events.'+(i-1)+'.title';}
  else if(id==='collection'&&i>0){item.binding='gallery.'+(i-1);item.bindingField='src';}
  else if(id==='identity'&&i>0){const iv=(C.identity||[])[i-1]||{};if(iv.video){item.binding='identity.'+(i-1)+'.video';item.bindingField='src';}else{item.binding='identity.'+(i-1)+'.img';item.bindingField='src';}item.contentBinding='identity.'+(i-1)+'.title';}
  else if(id==='mosaic'&&i>0){item.binding='gallery.'+(i-1);item.bindingField='src';}
  else if(bindings[id]?.[i])item.binding=bindings[id][i];
  if(item.type==='button'){item.buttonStyle=item.buttonStyle||'gold';item.buttonSize=item.buttonSize||'medium';item.buttonShadow=item.buttonShadow||'soft';item.buttonShape=item.buttonShape||'square';item.linkType=item.linkType||'none';}
  return item;
 });
}
// Las tarjetas de eventos e Identity (y de la galería) guardadas antes no
// traían bindingField: sin él, el guardado escribía el título (content) en
// el campo de la foto y la foto se perdía. Se restaura aquí, al cargar cada
// vista, y el guardado lo conserva en sectionEditors.
function repairImageBindings(elements){
 (Array.isArray(elements)?elements:[]).forEach(item=>{
  if(!item||(item.type!=='image'&&item.type!=='video'))return;
  if(typeof item.binding!=='string')return;
  if(!(/\.(img|image)$/.test(item.binding)||/^gallery\.\d+$/.test(item.binding)))return;
  if(!item.bindingField)item.bindingField='src';
 });
 return elements;
}
function canvasViewFromCanonical(sectionId,canonical,presetOverride){
 const legacy=canonical?.legacy&&typeof canonical.legacy==='object'?canonical.legacy:{};
 const view={...legacy,id:sectionId,height:Number(canonical?.height||legacy.height||540),elements:repairImageBindings((canonical?.elements||[]).map(item=>AlchemistSectionModel.toCanvasElement(item)))};
 return normalizeSectionToCanvas(sectionId,view,presetOverride);
}
function storeCanonicalSection(sectionId,view,presetOverride){
 const previous=state.sectionModel.sections[sectionId];
 const legacy=previous?.legacy&&typeof previous.legacy==='object'?previous.legacy:{};
 state.sectionModel.sections[sectionId]=AlchemistSectionModel.fromLegacySection(sectionId,{
  ...legacy,id:sectionId,height:view.height,elements:view.elements
 },{height:view.height,preset:presetOverride});
 state.sectionModel.views[sectionId]=view;
}
function restoreSectionViewsFromModel(){
 state.sectionModel=state.sectionModel&&typeof state.sectionModel==='object'?state.sectionModel:{schemaVersion:1,sections:{}};
 state.sectionModel.views={};
 Object.entries(state.sectionModel.sections||{}).forEach(([id,canonical])=>{
  const custom=(C.customSections||[]).find((entry,index)=>'custom-'+String(entry.id||index)===id);
  const preset=custom?.preset||custom?.template;
  const view=canvasViewFromCanonical(id,canonical,preset);
  view.elements=applyPresetFallback(id,view.elements,preset);
  view.elements=hydrateEmptyImageSrc(id,view.elements);
  state.sectionModel.views[id]=view;
 });
 applyDeviceToAllViews(state.device||'desktop');
}
// Hidratación solo en vista: una imagen vacía de collection/events/identity
// muestra su fuente legacy sin escribirla en el modelo. buildSiteSections no
// llama a commitSnapshot/mark y enter() fija dirty=false tras snapshot(), así
// que no dispara guardados automáticos; el src del modelo sigue siendo '' y
// un guardado manual posterior no la convierte en dato nuevo. Solo se usa
// cuando resolveAssetUrl() acepta la fuente legacy (nunca un src ya definido).
const viewImageFallbacks=new WeakMap();
function legacyImageFor(sectionId,imageIndex){
 if(sectionId==='collection'){const value=(C.gallery||[])[imageIndex];return typeof value==='string'?value:'';}
 if(sectionId==='events'){const value=(C.events||[])[imageIndex];return value&&typeof value.img==='string'?value.img:'';}
 if(sectionId==='identity'){const value=(C.identity||[])[imageIndex];return value&&typeof value.img==='string'?value.img:'';}
 return '';
}
function hydrateEmptyImageSrc(sectionId,elements){
 let imageIndex=0;
 (Array.isArray(elements)?elements:[]).forEach(item=>{
  if(!item||item.type!=='image'||item.isBackground)return;
  const ordinal=imageIndex++;
  if(String(item.src??'').trim()!=='')return;
  const resolved=resolveAssetUrl(legacyImageFor(sectionId,ordinal));
  if(resolved)viewImageFallbacks.set(item,resolved);
 });
 return elements;
}
function viewImageSrc(item){
 if(!item)return '';
 const direct=resolveAssetUrl(item.src);
 if(direct)return direct;
 return viewImageFallbacks.get(item)||'';
}
function ensureReservations(){
 if(!C.reservations||typeof C.reservations!=='object'||Array.isArray(C.reservations))C.reservations={title:'Online dating',text:'',service:'Project demonstration',duration:'1 h | Only if get product',details:'Details via WhatsApp',buttonLabel:'GET A RESERVATION'};
 for(const key of ['title','text','service','duration','details','buttonLabel'])if(typeof C.reservations[key]!=='string')C.reservations[key]='';
}
/* Paso 8 — fragmentos nuevos para admin/script.js (comprobación de sintaxis).
   Los nombres que aquí faltan (state, C, esc, render, toast...) ya existen
   en admin/script.js; este archivo solo sirve para que Node compruebe que
   el código nuevo no tiene errores de escritura. */
function sectionMainParts(section){
 const els=(section?.elements||[]).filter(e=>e.visible!==false);
 const texts=els.filter(e=>e.type==='text');
 const images=els.filter(e=>e.type==='image'&&!e.isBackground);
 const buttons=els.filter(e=>e.type==='button'||e.type==='widget');
 const bg=els.find(e=>e.isBackground)||els.find(e=>e.type==='shape'&&/fondo/i.test(e.name||''));
 return {title:texts.find(e=>e.role==='title')||texts[0]||null,body:texts.find(e=>e.role==='subtitle')||texts[1]||null,image:images[0]||null,button:buttons[0]||null,background:bg||null};
}
function sectionGroups(section){
 const els=(section?.elements||[]).filter(e=>e.visible!==false&&!e.isBackground);
 const groups=[];
 els.forEach(e=>{if(!e.groupId)return;let g=groups.find(x=>x.id===e.groupId);if(!g){g={id:e.groupId,elements:[]};groups.push(g);}g.elements.push(e);});
 els.filter(e=>e.type==='widget'&&!e.groupId).forEach(e=>groups.push({id:'widget-'+e.id,elements:[e],widget:true}));
 return groups;
}
function groupParts(group){
 const els=group.elements||[];
 const texts=els.filter(e=>e.type==='text');
 const widget=els.find(e=>e.type==='widget');
 const button=els.find(e=>e.type==='button');
 return {title:widget||texts[0]||null,body:widget?null:(texts[1]||null),button:button||null,widget:widget||null};
}
function findPartElement(elId){
 const section=activeSection();
 return (section?.elements||[]).find(e=>e.id===elId)||null;
}
function reindexCustomSectionBindings(){
 (C.customSections||[]).forEach((entry,index)=>{
  const id='custom-'+String(entry.id||index);
  const view=state.sectionModel.views[id];
  (view?.elements||[]).forEach(item=>{
   if(typeof item.binding==='string')item.binding=item.binding.replace(/^customSections\.\d+\./,'customSections.'+index+'.');
   if(typeof item.contentBinding==='string')item.contentBinding=item.contentBinding.replace(/^customSections\.\d+\./,'customSections.'+index+'.');
  });
 });
}
function deleteCustomSection(sectionId){
 const index=(C.customSections||[]).findIndex((entry,i)=>'custom-'+String(entry.id||i)===sectionId);
 if(index<0)return;
 const entry=C.customSections[index];
 if(!confirm('¿Borrar la sección «'+(entry.title||'Nueva sección')+'»? No aparece en el sitio público hasta que decidas su contenido, y se borra también del panel.'))return;
 C.customSections.splice(index,1);
 if(C.sectionEditors)delete C.sectionEditors[sectionId];
 if(state.activeSectionId===sectionId)state.activeSectionId='home';
 state.selectedElementId=null;selectedIds=[];
 buildSiteSections();reindexCustomSectionBindings();commitSnapshot();render();
 toast('Sección borrada. Ctrl+Z para recuperarla.');
}
function duplicateCustomSection(sectionId){
 const index=(C.customSections||[]).findIndex((entry,i)=>'custom-'+String(entry.id||i)===sectionId);
 if(index<0)return;
 const entry=C.customSections[index];
 const stamp=Date.now();
 const newEntry=JSON.parse(JSON.stringify(entry));
 newEntry.id=String(stamp);
 newEntry.title=(entry.title||'Nueva sección')+' (copia)';
 C.customSections.splice(index+1,0,newEntry);
 const newId='custom-'+newEntry.id;
 if(C.sectionEditors&&C.sectionEditors[sectionId]){
  const clone=JSON.parse(JSON.stringify(C.sectionEditors[sectionId]));
  const groupMap={};
  (clone.elements||[]).forEach((item,n)=>{
   item.id=newId+'-copia-'+n;
   if(item.groupId){if(!groupMap[item.groupId])groupMap[item.groupId]='grupo-'+stamp+'-'+Object.keys(groupMap).length;item.groupId=groupMap[item.groupId];}
   if(typeof item.binding==='string')item.binding=item.binding.replace(/^customSections\.\d+\./,'customSections.'+(index+1)+'.');
   if(typeof item.contentBinding==='string')item.contentBinding=item.contentBinding.replace(/^customSections\.\d+\./,'customSections.'+(index+1)+'.');
  });
  C.sectionEditors[newId]=clone;
 }
 state.activeSectionId=newId;state.selectedElementId=null;selectedIds=[];
 buildSiteSections();reindexCustomSectionBindings();commitSnapshot();render();
 toast('Sección duplicada.');
}
function moveCustomSection(sectionId,dir){
 const list=C.customSections||[];
 const index=list.findIndex((entry,i)=>'custom-'+String(entry.id||i)===sectionId);
 const target=index+dir;
 if(index<0||target<0||target>=list.length)return;
 const tmp=list[index];list[index]=list[target];list[target]=tmp;
 buildSiteSections();reindexCustomSectionBindings();commitSnapshot();render();
}
function addGroupToSection(){
 const section=activeSection();if(!section)return;
 const gid='grupo-'+Date.now();
 const stamp=Date.now();
 const baseY=Math.max(40,...(section.elements||[]).map(e=>Number(e.y||0)+Number(e.height||0)));
 const baseZ=Math.max(0,...(section.elements||[]).map(e=>Number(e.zIndex||0)));
 const mk=(suffix,type,name,content,y,h,extra)=>Object.assign({id:'el-'+stamp+'-'+suffix,type,name,content:content||'',src:'',backgroundImage:'',backgroundSize:'cover',backgroundMode:undefined,x:80,y,width:800,height:h,rotation:0,zIndex:baseZ+1,opacity:1,filterBrightness:1,filterContrast:1,filterSaturation:1,visible:true,backgroundColor:'transparent',color:'#ffffff',fontFamily:'inherit',fontSize:type==='text'?28:20,fontWeight:'400',textDecoration:'none',lineHeight:1.2,groupId:gid,link:'',borderRadius:18,borderWidth:0,borderColor:'#ffffff'},extra||{});
 const title=mk('titulo','text','Título del grupo','Título del grupo',baseY+20,60,{fontWeight:'700',fontSize:28,zIndex:baseZ+1});
 const body=mk('texto','text','Descripción del grupo','Escribe aquí la descripción del grupo.',baseY+100,90,{fontSize:18,zIndex:baseZ+2});
 const btn=mk('boton','button','Botón del grupo','Saber más',baseY+210,64,{width:280,buttonStyle:'gold',buttonSize:'medium',buttonShadow:'soft',buttonShape:'square',linkType:'none',zIndex:baseZ+3});
 section.elements.push(title,body,btn);
 selectedIds=[title.id,body.id,btn.id];state.selectedElementId=title.id;
 commitSnapshot();render();
 toast('Grupo nuevo: edita su título, su texto y su botón abajo.');
}
function deleteGroup(groupId){
 const section=activeSection();if(!section)return;
 const group=sectionGroups(section).find(g=>g.id===groupId);if(!group)return;
 if(!confirm('¿Borrar este grupo entero (título, texto y botón)?'))return;
 group.elements.forEach(item=>{
  if(item.binding||item.contentBinding)item.visible=false;
  else{const i=section.elements.indexOf(item);if(i>=0)section.elements.splice(i,1);}
 });
 state.selectedElementId=null;selectedIds=[];
 commitSnapshot();render();
 toast('Grupo borrado. Ctrl+Z para recuperarlo.');
}
function partAlignRow(el){
 if(!el||!['text','widget'].includes(el.type))return '';
 const cur=['left','center','right'].includes(el.textAlign)?el.textAlign:'left';
 const label=v=>v==='left'?'Izquierda':v==='center'?'Centro':'Derecha';
 return '<div class="align-row" role="group" aria-label="Alineación del texto"><span class="rail-note">Alineación</span>'+['left','center','right'].map(v=>'<button type="button" class="small" data-part-align="'+v+'" data-part-el="'+esc(el.id)+'" aria-pressed="'+String(cur===v)+'">'+label(v)+'</button>').join('')+'</div>';
}
const HERO_CAROUSEL_DEFAULT_IMAGES=['hero-1.jpg','hero-2.jpg','hero-3.jpg','hero-4.jpg','event-2.jpg','hero-6.jpg'];
function heroCarouselSettings(){
 const raw=(C&&C.heroCarousel&&typeof C.heroCarousel==='object')?C.heroCarousel:{};
 const images=Array.isArray(raw.images)?raw.images.filter(function(s){return typeof s==='string'&&s.trim();}).slice(0,6):[];
 return {auto:raw.auto!==false,seconds:Math.max(3,Math.min(15,Math.round(Number(raw.seconds)||5))),images:images.length?images:HERO_CAROUSEL_DEFAULT_IMAGES.slice()};
}
function ensureHeroCarousel(){if(!C.heroCarousel||typeof C.heroCarousel!=='object')C.heroCarousel={};const s=heroCarouselSettings();C.heroCarousel={auto:s.auto,seconds:s.seconds,images:s.images.slice()};return C.heroCarousel;}
/* Paso 10 — Texto del héroe por foto. Cada texto va atado a su foto por
 * el nombre del archivo (src), no por su posición: si la foto se mueve
 * de sitio, su texto se mueve con ella; si se quita y luego vuelve, su
 * texto vuelve con ella. En modo 'same' (el de hoy) se usa hero.title /
 * hero.l1 / hero.l2 en las 6 fotos. Al pasar a 'per-slide', las 6 fotos
 * se siembran con ese mismo texto, así que nada cambia de aspecto
 * hasta que Ramses escriba algo distinto. */
const HERO_PROMO_DEFAULT='Get 20% off this month when you try our services!';
function heroSlideBase(){return {title:(C.hero&&typeof C.hero.title==='string')?C.hero.title:'UNMASK THE GAME.',l1:(C.hero&&typeof C.hero.l1==='string')?C.hero.l1:'',l2:(C.hero&&typeof C.hero.l2==='string')?C.hero.l2:''};}
function heroSlidesSettings(){
 const raw=(C&&C.heroSlides&&typeof C.heroSlides==='object')?C.heroSlides:{};
 const images=heroCarouselSettings().images;
 const base=heroSlideBase();
 const stored=Array.isArray(raw.slides)?raw.slides:[];
 const slides=images.map(function(src){
  const found=stored.find(function(s){return s&&typeof s==='object'&&s.src===src;});
  if(found)return {src:src,title:typeof found.title==='string'?found.title:base.title,l1:typeof found.l1==='string'?found.l1:base.l1,l2:typeof found.l2==='string'?found.l2:base.l2,style:heroSlideStyleOf(found)};
  return {src:src,title:base.title,l1:base.l1,l2:base.l2,style:{bold:false,italic:false,underline:false,lineHeight:1.2}};
 });
 return {mode:raw.mode==='per-slide'?'per-slide':'same',slides:slides};
}
/* Paso 12 — Estilo de una diapositiva del héroe: negrita, cursiva, subrayado e interlineado por foto. Solo se aplica lo que está encendido, para no borrar el estilo compartido del título. */
function heroSlideStyleOf(s){const st=(s&&typeof s==='object'&&s.style&&typeof s.style==='object')?s.style:{};const lh=Number(st.lineHeight);return {bold:st.bold===true,italic:st.italic===true,underline:st.underline===true,lineHeight:Number.isFinite(lh)?Math.max(1,Math.min(2,lh)):1.2};}
function ensureHeroSlides(){if(!C.heroSlides||typeof C.heroSlides!=='object')C.heroSlides={};const s=heroSlidesSettings();C.heroSlides={mode:s.mode,slides:s.slides.map(function(x){return {src:x.src,title:x.title,l1:x.l1,l2:x.l2,style:heroSlideStyleOf(x)};})};return C.heroSlides;}
function heroSlideTextFor(k){
 const s=heroSlidesSettings();
 if(s.mode!=='per-slide')return {title:(C.hero&&C.hero.title)||'UNMASK THE GAME.',l1:(C.hero&&C.hero.l1)||'',l2:(C.hero&&C.hero.l2)||''};
 if(!s.slides.length)return {title:'',l1:'',l2:''};
 const n=((k%s.slides.length)+s.slides.length)%s.slides.length;
 return s.slides[n];
}
/* Paso 9 — Kit de marca / Tema (Pizarra). Una sola clave en content.json,
 * "brand", con los colores, las fuentes y los botones de todo el sitio.
 * Los valores de partida son los que ya tiene hoy el sitio (ver README):
 * dorado #b8860b, dorado claro #d4a82a, encabezado #161616, fondo #1c1c1c,
 * títulos Special Elite, textos Work Sans, botón dorado con texto blanco
 * y esquinas de 4 px. Nada cambia de aspecto hasta que Ramses toque algo.
 * El dorado #c2a750 / #c5a345 del plan no es el dorado de los botones en
 * el código (solo aparece en las flechas del héroe y en las tarjetas
 * Precios); por eso arranca en #b8860b y esas dos van como muestras. */
const BRAND_DEFAULTS={gold:'#b8860b',goldHi:'#d4a82a',headerBg:'#161616',bg:'#1c1c1c',surface:'#262626',ink:'#f2f2f2',muted:'#b5b5b5',headingFont:'Special Elite',bodyFont:'Work Sans',buttonBg:'',buttonText:'#ffffff',buttonRadius:4};
const BRAND_HEX=/^#[0-9a-fA-F]{6}$/;
function brandSettings(){
 const raw=(C&&C.brand&&typeof C.brand==='object')?C.brand:{};
 const hex=function(v,d){return BRAND_HEX.test(String(v||''))?String(v).toLowerCase():d;};
 const font=function(v,d){return BRAND_FONTS.indexOf(v)>=0?v:d;};
 const r=Math.round(Number(raw.buttonRadius));
 return {gold:hex(raw.gold,BRAND_DEFAULTS.gold),goldHi:hex(raw.goldHi,BRAND_DEFAULTS.goldHi),headerBg:hex(raw.headerBg,BRAND_DEFAULTS.headerBg),bg:hex(raw.bg,BRAND_DEFAULTS.bg),surface:hex(raw.surface,BRAND_DEFAULTS.surface),ink:hex(raw.ink,BRAND_DEFAULTS.ink),muted:hex(raw.muted,BRAND_DEFAULTS.muted),headingFont:font(raw.headingFont,BRAND_DEFAULTS.headingFont),bodyFont:font(raw.bodyFont,BRAND_DEFAULTS.bodyFont),buttonBg:(raw.buttonBg===undefined||raw.buttonBg==='')?'':hex(raw.buttonBg,BRAND_DEFAULTS.gold),buttonText:hex(raw.buttonText,BRAND_DEFAULTS.buttonText),buttonRadius:Number.isFinite(r)?Math.max(0,Math.min(999,r)):BRAND_DEFAULTS.buttonRadius};
}
function ensureBrand(){if(!C.brand||typeof C.brand!=='object')C.brand={};const s=brandSettings();C.brand={gold:s.gold,goldHi:s.goldHi,headerBg:s.headerBg,bg:s.bg,surface:s.surface,ink:s.ink,muted:s.muted,headingFont:s.headingFont,bodyFont:s.bodyFont,buttonBg:s.buttonBg,buttonText:s.buttonText,buttonRadius:s.buttonRadius};return C.brand;}
/* Paso 11 — Botón de acción y navegación. El botón de acción vive en
 * content.json como "actionButton": se ve en el encabezado, sigue el kit
 * de marca (es un .btn dorado) y su destino se elige en una lista cuando
 * es una sección del sitio. Por defecto se ve y dice "Marketing creativo"
 * hacia Marketing, como el botón de acción de GoDaddy. */
const ACTION_BUTTON_DEFAULTS={show:true,label:'Marketing creativo',linkType:'section',link:'#marketing'};
const MENU_EXTRA_LINKS=[['video','Video'],['marketing','Marketing'],['welcome','Welcome'],['identity','Identity'],['reservations','Reservations'],['mosaic','Mosaic']];
const MENU_FIXED_KEYS=['home','collection','events','play','subscribe','contact'];
function actionButtonSettings(){
 const raw=(C&&C.actionButton&&typeof C.actionButton==='object')?C.actionButton:{};
 const type=['none','section','external'].indexOf(raw.linkType)>=0?raw.linkType:'section';
 return {show:raw.show!==false,label:typeof raw.label==='string'&&raw.label.trim()?raw.label:ACTION_BUTTON_DEFAULTS.label,linkType:type,link:typeof raw.link==='string'&&raw.link.trim()?raw.link:ACTION_BUTTON_DEFAULTS.link};
}
function ensureActionButton(){if(!C.actionButton||typeof C.actionButton!=='object')C.actionButton={};const s=actionButtonSettings();C.actionButton={show:s.show,label:s.label,linkType:s.linkType,link:s.link};return C.actionButton;}
function navMenuItems(){
 const nav=state.sectionModel.views.navigation;
 const items=(nav?.elements||[]).filter(function(e){return typeof e.binding==='string'&&e.binding.indexOf('menu.')===0;});
 return items.slice().sort(function(a,b){return (Number(a.y||0)-Number(b.y||0))||(Number(a.x||0)-Number(b.x||0));}).map(function(e){return {key:e.binding.replace(/^menu\./,''),el:e};});
}
function heroButtonElement(n){const home=state.sectionModel.views.home;return (home?.elements||[]).find(function(e){return e.id==='home-hero-btn-'+(n+1);})||null;}
function brandCssVars(){
 const s=brandSettings();
 return {'--gold':s.gold,'--gold-hi':s.goldHi,'--header-bg':s.headerBg,'--bg':s.bg,'--surface':s.surface,'--ink':s.ink,'--muted':s.muted,'--type':'"'+s.headingFont+'",Georgia,serif','--sans':'"'+s.bodyFont+'",system-ui,sans-serif','--btn-bg':s.buttonBg||s.gold,'--btn-text':s.buttonText,'--btn-radius':s.buttonRadius+'px','--btn-hover':s.goldHi};
}
function brandCssText(){const v=brandCssVars();return ':root{'+Object.keys(v).map(function(k){return k+':'+v[k];}).join(';')+'}';}
/* Pone las variables del kit en el lienzo. Las variables se heredan dentro
 * de la copia pública del lienzo (también a través de su Shadow DOM) y las
 * usan los botones del lienzo, así que el cambio se ve en el momento, sin
 * guardar y sin recargar. Se llama al final de render() y en cada cambio
 * de un campo del kit. */
function applyBrandToCanvas(){
 const stage=$('canvas-stage');if(!stage)return;
 const vars=brandCssVars();
 Object.keys(vars).forEach(function(k){stage.style.setProperty(k,vars[k]);});
}
/* Lo que lee el renderer para las miniaturas (parche 05). */
window.AlchemistBrand={vars:brandCssVars,cssText:brandCssText};
let heroCarouselTimer=null,heroCarouselIndex=0,heroCarouselPaused=false,heroCarouselTries=0;
function heroCarouselHosts(){return Array.from(document.querySelectorAll('#canvas-stage .canvas-public-shadow-host')).map(function(h){try{return h.shadowRoot||null;}catch(_){return null;}}).filter(Boolean);}
function heroCarouselBuildClone(root){
 const hero=root.querySelector('#hero');if(!hero)return;
 const settings=heroCarouselSettings();
 const imgs=Array.from(root.querySelectorAll('#hero .s'));
 imgs.forEach(function(img,i){const src=settings.images[i];if(src){img.src=src;img.style.display='';}else{img.classList.remove('on');img.style.display='none';}});
 const dots=root.querySelector('#dots');
 if(dots){dots.innerHTML='';settings.images.forEach(function(_,k){const b=document.createElement('button');b.type='button';b.setAttribute('aria-label','Foto '+(k+1));b.addEventListener('click',function(){heroCarouselShow(k);heroCarouselStartTimer();});dots.appendChild(b);});}
 if(!hero.querySelector('.hero-prev')){const prev=document.createElement('button');prev.type='button';prev.className='hero-arrow hero-prev';prev.setAttribute('aria-label','Foto anterior');prev.textContent='‹';prev.addEventListener('click',function(){heroCarouselShow(heroCarouselIndex-1);heroCarouselStartTimer();});hero.appendChild(prev);}
 if(!hero.querySelector('.hero-next')){const next=document.createElement('button');next.type='button';next.className='hero-arrow hero-next';next.setAttribute('aria-label','Foto siguiente');next.textContent='›';next.addEventListener('click',function(){heroCarouselShow(heroCarouselIndex+1);heroCarouselStartTimer();});hero.appendChild(next);}
 heroSlideTextApplyToCanvas();
}
function heroSlideTextApplyToCanvas(){
 const roots=heroCarouselHosts();if(!roots.length)return;
 const t=heroSlideTextFor(heroCarouselIndex);
 roots.forEach(function(root){
  const hero=root.querySelector('#hero');if(!hero)return;
  const h1=hero.querySelector('h1');if(h1&&t.title)h1.textContent=t.title;
  const ps=hero.querySelectorAll('.wrap > p');
  if(ps[0]&&t.l1!==undefined)ps[0].textContent=t.l1;
  if(ps[1]&&t.l2!==undefined)ps[1].textContent=t.l2;
  if(heroSlidesSettings().mode==='per-slide'){const st=heroSlideStyleOf(t);[h1,ps[0],ps[1]].forEach(function(n){if(!n)return;if(st.bold)n.style.fontWeight='700';if(st.italic)n.style.fontStyle='italic';if(st.underline)n.style.textDecoration='underline';if(st.lineHeight!==1.2)n.style.lineHeight=String(st.lineHeight);});}
 });
}
function heroCarouselShow(k){
 const roots=heroCarouselHosts();if(!roots.length)return false;
 let ok=false;
 roots.forEach(function(root){
  const imgs=Array.from(root.querySelectorAll('#hero .s')).filter(function(img){return img.style.display!=='none';});
  if(!imgs.length)return;ok=true;
  heroCarouselIndex=((k%imgs.length)+imgs.length)%imgs.length;
  imgs.forEach(function(img,j){img.classList.toggle('on',j===heroCarouselIndex);});
  const dots=root.querySelector('#dots');
  if(dots)Array.from(dots.children).forEach(function(d,j){d.classList.toggle('on',j===heroCarouselIndex);});
 });
 if(ok)heroSlideTextApplyToCanvas();
 return ok;
}
function heroCarouselStartTimer(){
 clearInterval(heroCarouselTimer);heroCarouselTimer=null;
 const s=heroCarouselSettings();
 if(!s.auto||heroCarouselPaused||window.matchMedia('(prefers-reduced-motion:reduce)').matches)return;
 heroCarouselTimer=setInterval(function(){if(!document.hidden)heroCarouselShow(heroCarouselIndex+1);},s.seconds*1000);
}
function heroCarouselStop(){clearInterval(heroCarouselTimer);heroCarouselTimer=null;}
function syncHeroCarouselPreview(){
 if(state.activeSectionId!=='home'){heroCarouselStop();return;}
 const stage=$('canvas-stage');
 if(stage&&!stage.dataset.carouselBound){
  stage.dataset.carouselBound='true';
  stage.addEventListener('mouseenter',function(){heroCarouselPaused=true;clearInterval(heroCarouselTimer);});
  stage.addEventListener('mouseleave',function(){heroCarouselPaused=false;heroCarouselStartTimer();});
 }
 heroCarouselTries=0;
 const tryStart=function(){
  const roots=heroCarouselHosts();
  if(!roots.length){if(heroCarouselTries<8){heroCarouselTries++;setTimeout(tryStart,400);}return;}
  roots.forEach(heroCarouselBuildClone);
  heroCarouselShow(heroCarouselIndex);
  heroCarouselStartTimer();
 };
 tryStart();
}
window.AlchemistHeroCarousel={start:syncHeroCarouselPreview,stop:heroCarouselStop,show:heroCarouselShow,next:function(){heroCarouselShow(heroCarouselIndex+1);},prev:function(){heroCarouselShow(heroCarouselIndex-1);}};
function brandEditorMarkup(){
 const s=brandSettings();
 const fontOptions=function(current){return FONT_OPTIONS.filter(function(o){return o[0]!=='inherit';}).map(function(o){return '<option value="'+o[0]+'"'+(s[current]===o[0]?' selected':'')+' style="font-family:'+o[0]+',sans-serif">'+o[1]+'</option>';}).join('');};
 const swatches=function(field,colors){return '<div class="background-palette" aria-label="Muestras rápidas">'+colors.map(function(c){return '<button type="button" class="background-swatch" data-brand-swatch="'+field+':'+c+'" style="background:'+c+'" aria-label="Usar color '+c+'"></button>';}).join('')+'</div>';};
 const radiusOptions=[[0,'Cuadrado (0)'],[4,'Actual (4)'],[8,'Suave (8)'],[18,'Redondeado (18)'],[999,'Píldora (999)']].map(function(o){return '<option value="'+o[0]+'"'+(s.buttonRadius===o[0]?' selected':'')+'>'+o[1]+'</option>';}).join('');
 return '<section class="section-editor brand-editor" aria-label="Kit de marca"><strong>Kit de marca · Tema Pizarra</strong><p class="rail-note">Los colores, las fuentes y los botones de todo el sitio, en un solo lugar. Nada cambia de aspecto hasta que toques algo: estos son los valores actuales.</p>'
 +'<div class="brand-preview" style="background:'+s.bg+';color:'+s.ink+';border:1px solid '+s.gold+';border-radius:8px;padding:.7rem;margin-bottom:.6rem"><div style="font-family:\''+esc(s.headingFont)+'\',Georgia,serif;font-size:1.25rem;color:'+s.goldHi+';margin-bottom:.25rem">UNMASK THE GAME.</div><div style="font-family:\''+esc(s.bodyFont)+'\',system-ui,sans-serif;font-size:.85rem">Texto del sitio con la fuente elegida.</div><span style="display:inline-block;margin-top:.55rem;padding:.55rem 1.1rem;background:'+(s.buttonBg||s.gold)+';color:'+s.buttonText+';border-radius:'+s.buttonRadius+'px;font-weight:700;font-size:.8rem;letter-spacing:.08em;text-transform:uppercase">Botón de ejemplo</span></div>'
 +'<strong>Colores</strong>'
 +'<label>Dorado (botones, títulos, detalles)<input type="color" data-path="brand.gold" value="'+s.gold+'"></label>'+swatches('gold',['#b8860b','#c2a750','#d4a82a','#c5a345'])
 +'<label>Dorado claro (al pasar el ratón)<input type="color" data-path="brand.goldHi" value="'+s.goldHi+'"></label>'
 +'<label>Encabezado (barra de arriba)<input type="color" data-path="brand.headerBg" value="'+s.headerBg+'"></label>'+swatches('headerBg',['#161616','#000000','#262626','#071329'])
 +'<label>Fondo de la página<input type="color" data-path="brand.bg" value="'+s.bg+'"></label>'
 +'<label>Texto<input type="color" data-path="brand.ink" value="'+s.ink+'"></label>'
 +'<strong>Fuentes</strong>'
 +'<label>Fuente de títulos<select data-path="brand.headingFont">'+fontOptions('headingFont')+'</select></label>'
 +'<label>Fuente de textos<select data-path="brand.bodyFont">'+fontOptions('bodyFont')+'</select></label>'
 +'<strong>Botones</strong>'
 +'<label>Color del botón (vacío = sigue el dorado)<input data-path="brand.buttonBg" value="'+esc(s.buttonBg)+'" placeholder="vacío = sigue el dorado"></label><button type="button" class="small" data-brand-follow-gold>Que el botón siga el dorado</button>'
 +'<label>Color del texto del botón<input type="color" data-path="brand.buttonText" value="'+s.buttonText+'"></label>'
 +'<label>Esquinas del botón<select data-brand-radius>'+radiusOptions+'</select></label>'
 +'<button type="button" class="small" data-brand-reset>Volver al tema original (Pizarra)</button></section>';
}
function heroCarouselEditorMarkup(){
 if(state.activeSectionId!=='home')return '';
 const s=heroCarouselSettings();
 const all=Array.from(new Set([].concat(HERO_CAROUSEL_DEFAULT_IMAGES,s.images)));
 const photos=all.map(function(src){return '<label class="carousel-photo'+(s.images.includes(src)?' is-on':'')+'"><input type="checkbox" data-carousel-photo="'+esc(src)+'"'+(s.images.includes(src)?' checked':'')+'><img src="'+esc(resolveAssetUrl(src))+'" alt=""><span>'+esc(src)+'</span></label>';}).join('');
 const seconds=[3,4,5,6,8,10].map(function(n){return '<option value="'+n+'"'+(s.seconds===n?' selected':'')+'>'+n+' segundos</option>';}).join('');
 return '<section class="section-editor hero-carousel-editor" aria-label="Carrusel de la portada"><strong>Carrusel de la portada</strong><p class="rail-note">Las fotos pasan solas en Inicio. El título y los botones no se mueven: solo cambia la foto de fondo.</p>'
 +'<label class="carousel-check"><input type="checkbox" data-carousel-auto'+(s.auto?' checked':'')+'> Pasar las fotos automáticamente</label>'
 +'<label>Tiempo entre fotos<select data-carousel-seconds>'+seconds+'</select></label>'
 +'<strong>Fotos del carrusel</strong><div class="carousel-photo-list">'+photos+'</div>'
 +'<div class="carousel-live-row"><button type="button" class="small" data-carousel-prev>‹ Anterior</button><button type="button" class="small" data-carousel-toggle>'+(heroCarouselPaused?'Reanudar':'Pausa')+'</button><button type="button" class="small" data-carousel-next>Siguiente ›</button></div>'
 +'<strong>Cambiar y ordenar las fotos</strong><p class="rail-note">Escribe el nombre del archivo (hero-3.jpg) o un enlace https para cambiar una foto, y usa ↑ ↓ para ordenarla. El texto de cada foto la sigue al moverla.</p><div class="hero-photo-order">'+s.images.map(function(src,i){return '<div class="hero-photo-order-row"><span>'+(i+1)+'</span><img src="'+esc(resolveAssetUrl(src))+'" alt=""><input data-carousel-photo-src data-hero-photo-index="'+i+'" value="'+esc(src)+'"><button type="button" class="small" data-hero-photo-move data-hero-photo-index="'+i+'" data-hero-photo-dir="-1"'+(i===0?' disabled':'')+'>↑</button><button type="button" class="small" data-hero-photo-move data-hero-photo-index="'+i+'" data-hero-photo-dir="1"'+(i===s.images.length-1?' disabled':'')+'>↓</button></div>';}).join('')+'</div>'
 +'<button type="button" class="small" data-carousel-reset>Restablecer las 6 fotos</button></section>';
}
function heroSlidesEditorMarkup(){
 if(state.activeSectionId!=='home')return '';
 const s=heroSlidesSettings();
 const idx=Math.max(0,Math.min(s.slides.length-1,heroCarouselIndex));
 const slide=s.slides[idx]||{src:'',title:'',l1:'',l2:''};
 const st=heroSlideStyleOf(slide);
 const modeBtn=function(mode,label){return '<button type="button" class="small" data-hero-slides-mode="'+mode+'" aria-pressed="'+String(s.mode===mode)+'">'+label+'</button>';};
 let html='<section class="section-editor hero-slides-editor" aria-label="Texto del héroe por foto"><strong>Texto del héroe · por foto</strong><p class="rail-note">El título y las frases pueden ser los mismos en las 6 fotos, o distintos en cada una, como en GoDaddy.</p><div class="hero-slides-mode-row">'+modeBtn('same','El texto es el mismo para todas las diapositivas')+modeBtn('per-slide','El texto cambia en cada diapositiva')+'</div>';
 if(s.mode==='per-slide'){
  html+='<div class="hero-slide-current"><img src="'+esc(resolveAssetUrl(slide.src))+'" alt=""><span>Foto '+(idx+1)+' de '+s.slides.length+' · '+esc(slide.src)+'</span></div>'
  +'<div class="carousel-live-row"><button type="button" class="small" data-hero-slide-prev>‹ Anterior</button><button type="button" class="small" data-hero-slide-next>Siguiente ›</button></div>'
  +'<label>Título de esta foto<input data-hero-slide-field="title" data-hero-slide-index="'+idx+'" value="'+esc(slide.title||'')+'"></label>'
  +'<label>Frase 1 de esta foto<input data-hero-slide-field="l1" data-hero-slide-index="'+idx+'" value="'+esc(slide.l1||'')+'"></label>'
  +'<label>Frase 2 de esta foto<input data-hero-slide-field="l2" data-hero-slide-index="'+idx+'" value="'+esc(slide.l2||'')+'"></label>'
  +'<div class="text-style-row" aria-label="Estilo del texto de esta foto"><span>Estilo de esta foto</span><button type="button" class="small text-toggle" data-hero-slide-style="bold" data-hero-slide-index="'+idx+'" aria-pressed="'+(st.bold?'true':'false')+'"><b>B</b></button><button type="button" class="small text-toggle" data-hero-slide-style="italic" data-hero-slide-index="'+idx+'" aria-pressed="'+(st.italic?'true':'false')+'"><i>I</i></button><button type="button" class="small text-toggle" data-hero-slide-style="underline" data-hero-slide-index="'+idx+'" aria-pressed="'+(st.underline?'true':'false')+'"><u>U</u></button></div>'
  +'<label>Interlineado de esta foto<input type="number" min="1" max="2" step="0.05" data-hero-slide-lineheight data-hero-slide-index="'+idx+'" value="'+st.lineHeight+'"></label>'
  +'<p class="rail-note">Al cambiar de foto con ‹ ›, los campos muestran el texto de esa foto. El título compartido no se toca: sigue en "Editar esta sección" cuando el modo es "el mismo".</p>';
 }else{
  html+='<p class="rail-note">El mismo título y las mismas frases en las 6 fotos. Se editan en "Editar esta sección", arriba.</p>';
 }
 return html+'</section>';
}
function heroHeaderEditorMarkup(){
 if(state.activeSectionId!=='home')return '';
 const promoShown=typeof C.promo==='string'?String(C.promo).trim()!=='':true;
 const logo=(typeof C.logo==='string')?C.logo:'';
 const phone=(C.contact&&typeof C.contact.phone==='string')?C.contact.phone:'';
 let html='<section class="section-editor hero-header-editor" aria-label="Encabezado"><strong>Encabezado</strong><p class="rail-note">El banner, el logo y el teléfono, junto al héroe.</p>'
 +'<label class="carousel-check"><input type="checkbox" data-hero-promo-show'+(promoShown?' checked':'')+'> Mostrar el banner de promoción</label>'
 +'<label>Texto del banner<input data-path="promo" value="'+esc(typeof C.promo==='string'?C.promo:'')+'" placeholder="Get 20% off this month when you try our services!"></label>'
 +'<label>Logo (enlace o archivo del sitio; vacío = logo UNMASK actual)<input data-path="logo" value="'+esc(logo)+'" placeholder="logo-nuevo.png o https://…"></label>';
 if(logo)html+='<div class="hero-logo-preview"><img src="'+esc(resolveAssetUrl(logo))+'" alt="Logo actual"><span>Vista previa del logo</span></div>';
 html+='<label>Teléfono<input data-path="contact.phone" value="'+esc(phone)+'" placeholder="+33 7 86 64 24 54"></label>'
 +'<p class="rail-note">El teléfono se ve en Contacto y en el pie de la página. En la barra de arriba no aparece ningún teléfono hoy.</p>';
 return html+'</section>';
}
function actionButtonEditorMarkup(){
 if(state.activeSectionId!=='navigation')return '';
 const ab=actionButtonSettings();
 const destOptions=[['section','Sección del sitio'],['external','Página web externa'],['none','Sin enlace']];
 const destSelect='<label>Destino<select data-action-link-type>'+destOptions.map(function(o){return '<option value="'+o[0]+'"'+(ab.linkType===o[0]?' selected':'')+'>'+o[1]+'</option>';}).join('')+'</select></label>';
 let destField='';
 if(ab.linkType==='section')destField='<label>Sección del sitio<select data-action-link-section>'+SITE_SECTION_LINKS.map(function(o){return '<option value="'+o[0]+'"'+(ab.link===o[0]?' selected':'')+'>'+o[1]+'</option>';}).join('')+'</select></label>';
 else if(ab.linkType==='external')destField='<label>Dirección web<input data-path="actionButton.link" value="'+esc(ab.link)+'" placeholder="https://… o https://wa.me/…"></label>';
 let html='<section class="section-editor action-button-editor" aria-label="Botón de acción y navegación"><strong>Botón de acción</strong><p class="rail-note">El botón dorado del encabezado, junto al carrito. Sigue el kit de marca (Tema).</p>'
 +'<label class="carousel-check"><input type="checkbox" data-path="actionButton.show"'+(ab.show?' checked':'')+'> Mostrar el botón de acción</label>'
 +'<label>Etiqueta<input data-path="actionButton.label" value="'+esc(ab.label)+'" placeholder="Marketing creativo"></label>'
 +destSelect+destField;
 const btns=[heroButtonElement(0),heroButtonElement(1)];
 html+='<strong>Botones del héroe</strong><p class="rail-note">Los dos botones de Inicio. Su texto y su destino se guardan en los botones del héroe; el título y las frases siguen mandados por "Texto del héroe · por foto" (Paso 10).</p>';
 btns.forEach(function(btn,n){
  if(!btn)return;
  const ltRaw=deriveLinkType(btn);
  const lt=ltRaw==='action'?'none':ltRaw; /* un botón del héroe con una "acción dentro del sitio" (Propiedades) se ve aquí como "Sin enlace": la página pública no pinta acciones en el héroe */
  html+='<div class="group-card"><div class="group-card-head"><strong>Botón '+(n+1)+'</strong></div>'
  +'<label>Texto<input data-hero-btn="'+n+'" data-hero-btn-field="content" value="'+esc(btn.content||'')+'"></label>'
  +'<label>Destino<select data-hero-btn-type="'+n+'">'+[['section','Sección del sitio'],['external','Página web externa'],['none','Sin enlace']].map(function(o){return '<option value="'+o[0]+'"'+(lt===o[0]?' selected':'')+'>'+o[1]+'</option>';}).join('')+'</select></label>';
  if(lt==='section')html+='<label>Sección del sitio<select data-hero-btn-link-section="'+n+'">'+SITE_SECTION_LINKS.map(function(o){return '<option value="'+o[0]+'"'+(btn.link===o[0]?' selected':'')+'>'+o[1]+'</option>';}).join('')+'</select></label>';
  else if(lt==='external')html+='<label>Dirección web<input data-hero-btn="'+n+'" data-hero-btn-field="link" value="'+esc(btn.link||'')+'" placeholder="https://… o https://wa.me/…"></label>';
  html+='</div>';
 });
 const items=navMenuItems();
 const avail=MENU_EXTRA_LINKS.filter(function(o){return !items.some(function(it){return it.key===o[0];});});
 html+='<strong>Navegación del sitio</strong><p class="rail-note">Los enlaces del menú. Cambia el texto, oculta uno, o muévelo con ↑ ↓. Los 6 de siempre no se pueden borrar, solo ocultar; los que añadas sí se pueden borrar.</p>';
 items.forEach(function(it){
  const fixed=MENU_FIXED_KEYS.indexOf(it.key)>=0;
  html+='<div class="menu-row"><input data-path="menu.'+esc(it.key)+'" value="'+esc(typeof C.menu[it.key]==='string'?C.menu[it.key]:it.el.content||'')+'" aria-label="Texto del enlace"><label class="menu-hide"><input type="checkbox" data-menu-hide="'+esc(it.key)+'"'+(it.el.visible===false?' checked':'')+'> Oculto</label><button type="button" class="small" data-menu-move="'+esc(it.key)+'" data-menu-dir="-1" title="Subir en el menú">↑</button><button type="button" class="small" data-menu-move="'+esc(it.key)+'" data-menu-dir="1" title="Bajar en el menú">↓</button>'+(fixed?'':'<button type="button" class="small danger" data-menu-remove="'+esc(it.key)+'" title="Quitar este enlace">🗑</button>')+'</div>';
 });
 if(avail.length)html+='<label>Añadir enlace<select data-menu-add-select>'+avail.map(function(o){return '<option value="'+o[0]+'">'+o[1]+'</option>';}).join('')+'</select></label><button type="button" class="small" data-menu-add>Añadir enlace al menú</button>';
 return html+'</section>';
}

function sectionEditorMarkup(){
 const section=activeSection();if(!section)return '';
 const customIndex=(C.customSections||[]).findIndex((entry,index)=>'custom-'+String(entry.id||index)===state.activeSectionId);
 const custom=customIndex>=0?C.customSections[customIndex]:null;
 const parts=sectionMainParts(section);
 const partInput=(label,el,field,opts)=>{
  if(!el)return '';
  const o=opts||{};
  if(o.type==='textarea')return '<label>'+label+'<textarea data-part-el="'+esc(el.id)+'" data-part-field="'+field+'" rows="3">'+esc(el[field]||'')+'</textarea></label>';
  if(o.type==='color')return '<label>'+label+'<input type="color" data-part-el="'+esc(el.id)+'" data-part-field="'+field+'" value="'+(/^#[0-9a-f]{6}$/i.test(el[field]||'')?el[field]:'#071329')+'"></label>';
  return '<label>'+label+'<input data-part-el="'+esc(el.id)+'" data-part-field="'+field+'" value="'+esc(el[field]||'')+'" placeholder="'+esc(o.placeholder||'')+'"></label>';
 };
 let html='<section class="section-editor" aria-label="Editar esta sección"><strong>Editar esta sección</strong><p class="rail-note">Lo que cambies aquí se ve en el lienzo y en la página pública al guardar.</p>';
 if(custom){
  html+='<label>Título<input data-path="customSections.'+customIndex+'.title" value="'+esc(custom.title||'')+'"></label>';
  html+=partAlignRow(parts.title);
  html+='<label>Texto<textarea data-path="customSections.'+customIndex+'.text" rows="3">'+esc(custom.text||'')+'</textarea></label>';
  html+=partAlignRow(parts.body);
  html+='<label>Imagen<input data-path="customSections.'+customIndex+'.image" value="'+esc(custom.image||'')+'" placeholder="https://… o /assets/foto.jpg"></label>';
  html+='<label>Vídeo<input data-path="customSections.'+customIndex+'.videoUrl" value="'+esc(custom.videoUrl||'')+'" placeholder="Enlace de YouTube o Vimeo"></label>';
  html+='<label>Fuente<input data-path="customSections.'+customIndex+'.font" value="'+esc(custom.font||'')+'" placeholder="Nombre de la fuente"></label>';
  html+='<label>Color del texto<input type="color" data-path="customSections.'+customIndex+'.color" value="'+(/^#[0-9a-f]{6}$/i.test(custom.color||'')?custom.color:'#ffffff')+'"></label>';
  html+='<label>Color de fondo<input type="color" data-path="customSections.'+customIndex+'.background" value="'+(/^#[0-9a-f]{6}$/i.test(custom.background||'')?custom.background:'#071329')+'"></label>';
  html+='<label class="carousel-check"><input type="checkbox" data-path="customSections.'+customIndex+'.visible"'+(custom.visible!==false?' checked':'')+'> Visible en el sitio público</label>';
  html+='<p class="rail-note">La disposición (dónde va cada cosa) se hace moviendo los elementos en el lienzo.</p>';
 }else{
  const heroPerSlide=state.activeSectionId==='home'&&heroSlidesSettings().mode==='per-slide';
  if(heroPerSlide){
   html+='<p class="rail-note">El texto cambia en cada foto: edita el título y las frases de la foto actual en “Texto del héroe · por foto”, más abajo.</p>';
  }else{
   html+=partInput('Título',parts.title,'content');
   html+=partAlignRow(parts.title);
   html+=partInput('Texto',parts.body,'content',{type:'textarea'});
   html+=partAlignRow(parts.body);
  }
  html+=partInput('Imagen (enlace)',parts.image,'src',{placeholder:'https://… o /assets/foto.jpg'});
  html+=partInput('Botón (texto)',parts.button,'content');
  if(parts.button&&parts.button.type==='button')html+=partInput('Botón (enlace)',parts.button,'link',{placeholder:'https://… o #seccion'});
  if(state.activeSectionId==='contact'){const wa=(C.contact&&typeof C.contact.whatsapp==='string')?C.contact.whatsapp:'';html+='<label>WhatsApp (número para los botones)<input data-path="contact.whatsapp" value="'+esc(wa)+'" placeholder="+33 7 86 64 24 54"></label><p class="rail-note">Con este número, los botones de WhatsApp abren el chat directo. Si lo dejas vacío, se usa el teléfono.</p>';}
  html+=partInput('Color de fondo',parts.background,'backgroundColor',{type:'color'});
 }
 html+=groupEditorMarkup(section);
 html+='<button type="button" class="small" data-group-add>Añadir grupo (título + texto + botón)</button>';
 html+='</section>';
 return html;
}
function groupEditorMarkup(section){
 const groups=sectionGroups(section);
 if(!groups.length)return '<p class="rail-note">Esta sección no tiene grupos todavía. Añade uno abajo.</p>';
 return '<div class="group-editor"><strong>Grupos de esta sección</strong>'+groups.map((group,n)=>{
  const p=groupParts(group);
  const descEl=p.body||p.widget;
  const btnEl=p.button||p.widget;
  let h='<div class="group-card"><div class="group-card-head"><strong>Grupo '+(n+1)+'</strong><span><button type="button" class="small" data-group-select="'+esc(group.id)+'">Seleccionar</button> <button type="button" class="small danger" data-group-delete="'+esc(group.id)+'">Eliminar grupo</button></span></div>';
  if(p.title)h+='<label>Titular<input data-part-el="'+esc(p.title.id)+'" data-part-field="content" value="'+esc(p.title.content||'')+'"></label>';
  if(p.title)h+=partAlignRow(p.title);
  if(descEl)h+='<label>Descripción<textarea data-part-el="'+esc(descEl.id)+'" data-part-field="'+(p.widget?'widgetText':'content')+'" rows="2">'+esc(p.widget?descEl.widgetText||'':descEl.content||'')+'</textarea></label>';
  if(descEl&&descEl!==p.title)h+=partAlignRow(descEl);
  if(descEl)h+='<div class="group-style-row"><button type="button" class="small" data-group-style="bold" data-group-el="'+esc(descEl.id)+'" aria-pressed="'+(String(descEl.fontWeight||'400')==='700'?'true':'false')+'"><b>N</b></button><button type="button" class="small" data-group-style="italic" data-group-el="'+esc(descEl.id)+'" aria-pressed="'+(descEl.fontStyle==='italic'?'true':'false')+'"><i>K</i></button><button type="button" class="small" data-group-style="underline" data-group-el="'+esc(descEl.id)+'" aria-pressed="'+(descEl.textDecoration==='underline'?'true':'false')+'"><u>U</u></button><span class="rail-note">Negrita, cursiva y subrayado de la descripción.</span></div>';
  if(descEl)h+='<label>Interlineado de la descripción<input type="number" min="1" max="2" step="0.05" data-part-el="'+esc(descEl.id)+'" data-part-field="lineHeight" value="'+(Number.isFinite(Number(descEl.lineHeight))?Number(descEl.lineHeight):1.2)+'"></label>';
  if(btnEl)h+='<label>Botón<input data-part-el="'+esc(btnEl.id)+'" data-part-field="'+(p.widget?'buttonLabel':'content')+'" value="'+esc(p.widget?btnEl.buttonLabel||'':btnEl.content||'')+'"></label>';
  if(p.button&&p.button.type==='button')h+='<label>Enlace del botón<input data-part-el="'+esc(p.button.id)+'" data-part-field="link" value="'+esc(p.button.link||'')+'" placeholder="https://… o #seccion"></label>';
  return h+'</div>';
 }).join('')+'</div>';
}
function buildSiteSections(){
 ensureReservations();
 C.sectionEditors=C.sectionEditors&&typeof C.sectionEditors==='object'?C.sectionEditors:{};
 const imported=AlchemistSectionModel.fromContent(C);
 state.sectionModel={schemaVersion:AlchemistSectionModel.version,sections:{},views:{}};
 SECTION_DEFS.forEach(def=>{
  const raw=C.sectionEditors[def.id]||{};
  const canonical=imported.sections[def.id]||AlchemistSectionModel.fromLegacySection(def.id,raw,{height:def.height});
  let view=canvasViewFromCanonical(def.id,canonical);
  if(!view.elements.length)view.elements=defaultElements(def.id);
  view.elements=applyPresetFallback(def.id,view.elements);
  view.elements=hydrateEmptyImageSrc(def.id,view.elements);
  if(!raw.height)view.height=def.height;
  state.sectionModel.sections[def.id]=AlchemistSectionModel.fromLegacySection(def.id,{
   ...canonical.legacy,id:def.id,height:view.height,elements:view.elements
  },{height:view.height});
  state.sectionModel.views[def.id]=view;
 });
 SECTION_DEFS.forEach(def=>{
  if(def.id!=='events'&&def.id!=='identity')return;
  const list=C[def.id]||[],view=state.sectionModel.views[def.id];if(!view)return;
  (view.elements||[]).forEach(item=>{
   if(!item||item.type!=='image'||typeof item.binding!=='string')return;
   const match=item.binding.match(new RegExp('^'+def.id+'\\.(\\d+)\\.img$'));if(!match)return;
   const entry=list[Number(match[1])]||{};if(!entry.video)return;
   item.type='video';item.src=entry.video;item.binding=def.id+'.'+match[1]+'.video';item.bindingField='src';
  });
 });
 (Array.isArray(C.customSections)?C.customSections:[]).forEach((item,i)=>{
  const id='custom-'+String(item.id||i),preset=item.preset||item.template;
  const raw=C.sectionEditors[id]||item.editor||item;
  const canonical=imported.sections[id]||AlchemistSectionModel.fromLegacySection(id,raw,{preset});
  const view=canvasViewFromCanonical(id,canonical,preset);
  if(!view.elements.length)view.elements=[
   {id:id+'-title',type:'text',name:'Título',content:item.title||'',binding:'customSections.'+i+'.title',x:40,y:35,width:880,height:80,rotation:0,zIndex:1,opacity:1,visible:true,color:item.color||'#fff',backgroundColor:'transparent',fontFamily:'inherit',fontSize:30,fontWeight:'600'},
   {id:id+'-body',type:'text',name:'Texto',content:item.text||'',binding:'customSections.'+i+'.text',x:40,y:140,width:880,height:180,rotation:0,zIndex:2,opacity:1,visible:true,color:item.color||'#fff',backgroundColor:'transparent',fontFamily:'inherit',fontSize:18,fontWeight:'400'}
  ];
  view.elements=applyPresetFallback(id,view.elements,preset);
  view.elements=hydrateEmptyImageSrc(id,view.elements);
  state.sectionModel.sections[id]=AlchemistSectionModel.fromLegacySection(id,{
   ...canonical.legacy,id,height:view.height,elements:view.elements
  },{height:view.height,preset});
  state.sectionModel.views[id]=view;
 });
 applyDeviceToAllViews(state.device||'desktop');
}
function syncSectionsToContent(){
 C.sectionEditors=C.sectionEditors&&typeof C.sectionEditors==='object'?C.sectionEditors:{};
 Object.entries(state.sectionModel.views||{}).forEach(([id,section])=>{
  section.elements.forEach(item=>{
   saveDeviceGeometry(item);
   // Persistir el diseño por dispositivo: si al otro dispositivo le falta su
   // clave, se siembra desde la geometría actual (deviceGeometry solo crea
   // la clave cuando falta, nunca sobrescribe un diseño ya guardado). Así
   // layoutDesktop y layoutMobile quedan siempre en sectionEditors como
   // claves planas de nivel superior, y el modelo las conserva al guardar
   // (los campos desconocidos viajan en props y toLegacyElement los vuelca).
   deviceGeometry(item,state.device==='mobile'?'desktop':'mobile');
   if(item.binding){var _isImgEl=item.type==='image'||item.type==='video';var _bv=(item.bindingField==='src'||_isImgEl)?item.src:item.content;var _isImg=typeof _bv==='string'&&_bv.trim()&&(/\.(jpe?g|png|webp|avif|gif|svg)(\?.*)?$/i.test(_bv.trim())||/^data:image\//i.test(_bv.trim()));var _imgTarget=/\.(img|image)$/.test(item.binding)||/^gallery\.\d+$/.test(item.binding);if(!(_imgTarget&&!_isImg))set(item.binding,_bv);}
   if(item.contentBinding)set(item.contentBinding,item.content);
   if(item.linkBinding)set(item.linkBinding,item.link||'');
   const _heroBtn=typeof item.id==='string'?item.id.match(/^home-hero-btn-(\d+)$/):null;
   if(_heroBtn&&Array.isArray(C.heroButtons)){const _hb=C.heroButtons[Number(_heroBtn[1])-1];if(_hb){if(item.buttonStyle)_hb.buttonStyle=item.buttonStyle;if(item.buttonSize)_hb.buttonSize=item.buttonSize;if(item.buttonShadow)_hb.buttonShadow=item.buttonShadow;if(item.buttonShape)_hb.buttonShape=item.buttonShape;}}
   // Marca solo en memoria (nunca se guarda): se lee y se borra aquí, en
   // cada elemento, tenga o no enlace, para que no se cuele en content.json.
   const _edited=item._textStyleEdited===true;
   if(item._textStyleEdited!==undefined)delete item._textStyleEdited;
   const _styleKey=item.contentBinding||item.binding;
   if(_styleKey&&typeof _styleKey==='string'&&['text','button','shape','widget'].includes(item.type)){
    if(!C.textStyles||typeof C.textStyles!=='object'||Array.isArray(C.textStyles))C.textStyles={};
    // textStyles quedaba vacío {} al cambiar solo el tamaño o la alineación:
    // _custom no tenía en cuenta fontSize ni textAlign, así que un cambio
    // solo de tamaño borraba (o nunca creaba) la entrada. Ahora un cambio de
    // estilo hecho en Propiedades marca item._textStyleEdited (solo en
    // memoria: se borra aquí mismo para que no se guarde en content.json),
    // y una entrada ya guardada se conserva entre cargas; si no, al recargar
    // el panel el primer sync la borraría antes del siguiente guardado.
    const _hadEntry=Object.prototype.hasOwnProperty.call(C.textStyles,_styleKey);
    const _custom=(item.fontFamily&&item.fontFamily!=='inherit')||(item.fontWeight&&String(item.fontWeight)!=='400')||item.fontStyle==='italic'||item.textDecoration==='underline'||(Number(item.lineHeight)&&Number(item.lineHeight)!==1.2)||Number(item.letterSpacing)||(item.color&&String(item.color).toLowerCase()!=='#ffffff')||_edited||_hadEntry;
    if(!_custom){delete C.textStyles[_styleKey];}
    else{const _st={fontFamily:item.fontFamily||'inherit',fontSize:Number(item.fontSize||16),fontWeight:String(item.fontWeight||'400'),fontStyle:item.fontStyle||'normal',textDecoration:item.textDecoration==='underline'?'underline':'none',lineHeight:Number(item.lineHeight||1.2),letterSpacing:Number(item.letterSpacing||0),textAlign:item.textAlign||'left'};if(item.color&&String(item.color).toLowerCase()!=='#ffffff')_st.color=item.color;C.textStyles[_styleKey]=_st;}
   }
  });
  const canonical=AlchemistSectionModel.fromLegacySection(id,{
   ...(state.sectionModel.sections[id]?.legacy||{}),
   id,height:section.height,elements:section.elements
  },{height:section.height});
  state.sectionModel.sections[id]=canonical;
  C.sectionEditors[id]=AlchemistSectionModel.toLegacySection(canonical,{removeLegacyCollections:true});
 });
 if(C.menu&&typeof C.menu==='object'){
  const hidden=[];
  const navItems=navMenuItems();
  navItems.forEach(function(it){if(it.el.visible===false&&it.key)hidden.push(it.key);});
  C.menu.hidden=hidden.join(',');
  const order=navItems.map(function(it){return it.key;}).filter(function(k){return k&&!hidden.includes(k);});
  if(order.length)C.menu.order=order.join(',');
 }
}
function snapshot(){syncSectionsToContent();return JSON.stringify({content:C,state:{activeSectionId:state.activeSectionId,selectedElementId:state.selectedElementId,zoom:state.zoom,sectionModel:{schemaVersion:state.sectionModel.schemaVersion,sections:state.sectionModel.sections}}});}
function commitSnapshot(){if(historyApplying)return;const current=snapshot();if(lastSnapshot!==null&&current!==lastSnapshot){undoStack.push(lastSnapshot);if(undoStack.length>100)undoStack.shift();redoStack.length=0;}lastSnapshot=current;dirty=true;lastEditAt=Date.now();setSaveStatus('dirty');syncHistoryButtons();$('save')?.classList.add('dirty');schedulePublicPreviewRefresh();}
function mark(){commitSnapshot();}
function syncHistoryButtons(){if($('undo'))$('undo').disabled=!undoStack.length;if($('redo'))$('redo').disabled=!redoStack.length;}
function applyHistory(from,to){if(!from.length)return;to.push(snapshot());const restored=JSON.parse(from.pop());C=restored.content;Object.assign(state,restored.state);restoreSectionViewsFromModel();selectedIds=(selectedIds||[]).filter(id=>(state.sectionModel.views[state.activeSectionId]?.elements||[]).some(el=>el.id===id));state.selectedElementId=selectedIds[0]||null;historyApplying=true;lastSnapshot=snapshot();historyApplying=false;dirty=true;render();syncHistoryButtons();$('save')?.classList.add('dirty');}
function toast(message){const el=$('toast');if(!el)return;el.textContent=message;el.hidden=false;clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.hidden=true,3500);}
/* Aviso grande de guardado: se ve aunque no se esté mirando la barra de
 * estado (en el móvil esa barra ni se muestra). Dura 5 segundos. */
function showSaveNotice(){const el=$('saveNotice');if(!el)return;const when=new Date().toLocaleTimeString('es-MX',{hour:'2-digit',minute:'2-digit'});el.textContent='Guardado ✓ · '+when;el.hidden=false;clearTimeout(showSaveNotice.timer);showSaveNotice.timer=setTimeout(()=>{el.hidden=true;},5000);}
/* ===== Fase 1: autoguardado, versiones, exportar, recorte, reglas ===== */
let saveInProgress=false, autosaveConflict=false, lastEditAt=0, lastSavedAt=0, cropState=null;
let autosaveTimerStarted=false;
const VERSIONS_KEY='alchemist_versions_v1';
const VERSIONS_MAX=8;
let showGuides=false;
try{showGuides=localStorage.getItem('alchemist_guides')==='1';}catch(_){}
let showSnap=true;
try{showSnap=localStorage.getItem('alchemist_snap')!=='0';}catch(_){}

/* ===== Paso 6: barra de herramientas redimensionable (solo escritorio) =====
   La columna izquierda (.canvas-tools) mide 200px por defecto; el tirador en
   su borde derecho la hace más ancha o más angosta. El ancho vive en la
   variable --tools-w del grid, así el lienzo, las miniaturas y la barra de
   arriba se adaptan solos (la columna del lienzo es minmax(0,1fr)). El grid
   sobrevive a cada render(), así que el ancho en línea también sobrevive;
   el tirador se recrea en cada render() y los gestos van delegados en
   document para no depender del elemento concreto. En móvil (<=900px) el
   grid no usa --tools-w y el tirador está oculto por CSS. */
const TOOLS_W_KEY='alchemist_tools_width';
const TOOLS_W_DEFAULT=200,TOOLS_W_MIN=160,TOOLS_W_MAX=520;
let toolsWidth=TOOLS_W_DEFAULT;
try{const saved=parseInt(localStorage.getItem(TOOLS_W_KEY)||'',10);if(Number.isFinite(saved))toolsWidth=Math.min(TOOLS_W_MAX,Math.max(TOOLS_W_MIN,saved));}catch(_){}
function clampToolsWidth(w){return Math.min(TOOLS_W_MAX,Math.max(TOOLS_W_MIN,Math.round(Number(w)||TOOLS_W_DEFAULT)));}
function applyToolsWidth(grid){
 grid=grid||$('panel')?.querySelector('.canvas-editor-grid');
 if(!grid)return;
 grid.style.setProperty('--tools-w',toolsWidth+'px');
 const handle=grid.querySelector('.tools-resize-handle');
 if(handle)handle.setAttribute('aria-valuenow',String(toolsWidth));
}
function persistToolsWidth(){try{localStorage.setItem(TOOLS_W_KEY,String(toolsWidth));}catch(_){}}
function toolsWidthIsDesktop(){return window.innerWidth>900;}
let toolsDrag=null;
function endToolsDrag(persist){
 if(!toolsDrag)return;
 toolsDrag.grid.classList.remove('is-resizing-tools');
 const handle=toolsDrag.grid.querySelector('.tools-resize-handle');
 if(handle)handle.classList.remove('is-dragging');
 toolsDrag=null;
 if(persist)persistToolsWidth();
}
document.addEventListener('pointerdown',event=>{
 const handle=event.target.closest?.('.tools-resize-handle');
 if(!handle||!toolsWidthIsDesktop())return;
 event.preventDefault();
 const grid=handle.closest('.canvas-editor-grid');
 if(!grid)return;
 toolsDrag={grid,startX:event.clientX,startWidth:toolsWidth};
 grid.classList.add('is-resizing-tools');
 handle.classList.add('is-dragging');
 try{handle.setPointerCapture(event.pointerId);}catch(_){}
});
document.addEventListener('pointermove',event=>{
 if(!toolsDrag)return;
 toolsWidth=clampToolsWidth(toolsDrag.startWidth+(event.clientX-toolsDrag.startX));
 applyToolsWidth(toolsDrag.grid);
});
document.addEventListener('pointerup',()=>endToolsDrag(true));
document.addEventListener('pointercancel',()=>endToolsDrag(false));
document.addEventListener('dblclick',event=>{
 const handle=event.target.closest?.('.tools-resize-handle');
 if(!handle||!toolsWidthIsDesktop())return;
 toolsWidth=TOOLS_W_DEFAULT;
 applyToolsWidth(handle.closest('.canvas-editor-grid'));
 persistToolsWidth();
});
document.addEventListener('keydown',event=>{
 const handle=event.target.closest?.('.tools-resize-handle');
 if(!handle||!toolsWidthIsDesktop())return;
 const step=event.shiftKey?50:10;
 let next=null;
 if(event.key==='ArrowLeft'||event.key==='ArrowDown')next=toolsWidth-step;
 else if(event.key==='ArrowRight'||event.key==='ArrowUp')next=toolsWidth+step;
 else if(event.key==='Home')next=TOOLS_W_MIN;
 else if(event.key==='End')next=TOOLS_W_MAX;
 if(next===null)return;
 event.preventDefault();
 toolsWidth=clampToolsWidth(next);
 applyToolsWidth(handle.closest('.canvas-editor-grid'));
 persistToolsWidth();
});

function savedAgoLabel(){
 if(!lastSavedAt)return 'Guardado ✓';
 const seconds=Math.floor((Date.now()-lastSavedAt)/1000);
 if(seconds<60)return 'Guardado ✓ · '+new Date(lastSavedAt).toLocaleTimeString('es-MX',{hour:'2-digit',minute:'2-digit'});
 const minutes=Math.floor(seconds/60);
 return 'Guardado ✓ hace '+minutes+' min';
}
function setSaveStatus(status){
 const el=$('saveStatus');if(!el)return;
 el.dataset.status=status;
 if(status==='saving')el.textContent='Guardando…';
 else if(status==='dirty')el.textContent='Cambios sin guardar…';
 else if(status==='saved')el.textContent=savedAgoLabel();
 else if(status==='conflict')el.textContent='Otro guardado cambió el contenido · recarga el panel';
 else if(status==='error')el.textContent='No se pudo guardar · se reintentará solo';
}
function refreshSavedLabel(){const el=$('saveStatus');if(el&&el.dataset.status==='saved')el.textContent=savedAgoLabel();}
/* Un solo camino de guardado para el botón manual y el autoguardado: misma
 * validación, mismo expectedSha y mismo manejo del conflicto 409. El
 * autoguardado nunca sobrescribe un conflicto. Ni el guardado manual ni el
 * autoguardado vacían el historial de deshacer, para que Ctrl+Z siga
 * funcionando después de guardar. */
async function saveNow(options){
 const manual=!!(options&&options.manual);
 if(saveInProgress)return false;
 if(!dirty){if(manual){if(lastSavedAt)showSaveNotice();else toast('No hay cambios pendientes.');}return false;}
 if(manual&&!confirm('Guardar los cambios de tu sitio. ¿Continuar?'))return false;
 const button=$('save');if(button)button.disabled=true;
 saveInProgress=true;setSaveStatus('saving');
 try{
  syncSectionsToContent();
  const validationErrors=validateSectionResourcesBeforeSave(C);
  if(validationErrors.length){throw new Error('Guardado bloqueado por validación de recursos: '+validationErrors.slice(0,4).join(' ')+(validationErrors.length>4?' (y '+(validationErrors.length-4)+' errores más).':''));}
  const saved=await api('save',{content:C,expectedSha:contentSha});
  if(!saved.contentSha)throw new Error('GitHub no confirmó la nueva versión.');
  contentSha=saved.contentSha;dirty=false;lastSavedAt=Date.now();autosaveConflict=false;
  lastSnapshot=snapshot();$('save').classList.remove('dirty');syncHistoryButtons();setSaveStatus('saved');
  recordVersion({sha:saved.contentSha,commit:saved.commit||null});
  if(manual)showSaveNotice();
  return true;
 }catch(error){
  if(Number(error&&error.status||0)===409){
   if(manual){
    toast('Otro guardado cambió el contenido. Recarga para verlo antes de guardar.');
    if(confirm('Otro guardado cambió el contenido desde que entraste. ¿Recargar la versión más reciente? Perderás los cambios sin guardar.')){await enter();}
   }else{
    autosaveConflict=true;setSaveStatus('conflict');
    toast('Otro guardado cambió el contenido. El autoguardado está en pausa: recarga el panel para ver la versión nueva antes de guardar.');
   }
  }else if(Number(error&&error.status||0)===401){lock();toast('Sesión expirada. Vuelve a entrar.');}
  else{
   setSaveStatus('error');
   toast(manual?error.message:('No se pudo autoguardar: '+error.message+' Se reintentará solo.'));
  }
  return false;
 }finally{saveInProgress=false;if(button)button.disabled=false;}
}
function startAutosaveWatcher(){
 if(autosaveTimerStarted)return;autosaveTimerStarted=true;
 setInterval(()=>{
  if(!$('app')||$('app').hidden||!token||!contentSha)return;
  if(dirty&&!saveInProgress&&!autosaveConflict&&Date.now()-lastEditAt>=2500)saveNow({manual:false});
  else if(!dirty&&lastSavedAt)refreshSavedLabel();
 },1000);
}
/* Versiones: copias del contenido en este navegador (máx. 8, las más viejas
 * se descartan si no cabe). Cada guardado en GitHub ya es además un commit
 * en GitHub, así que la historia del repo es el respaldo. */
function readVersions(){try{const list=JSON.parse(localStorage.getItem(VERSIONS_KEY)||'[]');return Array.isArray(list)?list:[];}catch(_){return[];}}
function writeVersions(list){try{localStorage.setItem(VERSIONS_KEY,JSON.stringify(list.slice(-VERSIONS_MAX)));return true;}catch(_){return false;}}
function recordVersion(info){
 try{
  const content=JSON.stringify(C);
  const list=readVersions(),last=list[list.length-1];
  if(last&&last.sha===(info.sha||contentSha||'')&&last.content===content)return;
  list.push({at:new Date().toISOString(),sha:info.sha||contentSha||'',commit:info.commit||null,content});
  let kept=list.slice(-VERSIONS_MAX);
  while(!writeVersions(kept)&&kept.length>1)kept=kept.slice(1);
 }catch(_){}
}
function renderVersionsList(){
 const host=$('versionsList');if(!host)return;
 const list=readVersions();
 if(!list.length){host.innerHTML='<p>No hay versiones guardadas en este navegador todavía. Cada guardado crea una versión nueva.</p>';return;}
 host.innerHTML=list.map((entry,idx)=>{
  const when=new Date(entry.at||Date.now());
  const label=when.toLocaleString('es-MX',{dateStyle:'medium',timeStyle:'short'});
  return '<div class="version-row"><div><strong>'+esc(label)+'</strong><small>'+(entry.commit?('commit '+esc(String(entry.commit).slice(0,7))+' · '):'')+'versión '+esc(String(entry.sha||'').slice(0,7))+'</small></div><button type="button" class="small" data-version-restore="'+idx+'">Volver a esta versión</button></div>';
 }).reverse().join('')+'<p class="versions-note">Las versiones viven en este navegador (máx. '+VERSIONS_MAX+'). Cada guardado también queda como commit en GitHub.</p>';
}
function openVersions(){renderVersionsList();const modal=$('versionsModal');if(modal)modal.hidden=false;}
function closeVersions(){const modal=$('versionsModal');if(modal)modal.hidden=true;}
function restoreVersion(index){
 const entry=readVersions()[Number(index)];
 if(!entry)return;
 if(!confirm('¿Volver a la versión del '+new Date(entry.at||Date.now()).toLocaleString('es-MX')+'? Los cambios sin guardar se perderán. Después podrás guardar o deshacer.'))return;
 try{
  C=JSON.parse(entry.content);
  if(!Array.isArray(C.customSections))C.customSections=[];
  buildSiteSections();
  state.activeSectionId='home';state.selectedElementId=null;selectedIds=[];
  lastSnapshot=snapshot();dirty=true;lastEditAt=Date.now();autosaveConflict=false;
  setSaveStatus('dirty');closeVersions();render();
  toast('Versión restaurada en el editor. Se guardará sola en unos segundos, o pulsa Guardar.');
 }catch(_){toast('No se pudo restaurar esa versión.');}
}
function downloadBlob(blob,filename){
 const url=URL.createObjectURL(blob);
 const a=document.createElement('a');a.href=url;a.download=filename;
 document.body.appendChild(a);a.click();a.remove();
 setTimeout(()=>URL.revokeObjectURL(url),5000);
}
function loadExportImage(src){
 return new Promise((resolve,reject)=>{
  const img=new Image();img.crossOrigin='anonymous';
  img.onload=()=>resolve(img);img.onerror=()=>reject(new Error('image'));
  img.src=src;
 });
}
/* Exportar de verdad (Paso 4B): se captura la sección pública real del Paso 2B
 * (el DOM público hidratado con el contenido actual del editor) con
 * html2canvas, y el PDF real se genera con jsPDF. Ya no hay dibujo
 * simplificado X/Y ni impresión del navegador. Las imágenes externas solo
 * pueden incluirse si su servidor permite leerlas (CORS); si alguna no
 * se puede leer, se avisa cuántas faltaron. */
let exportBusy=false;
function exportLibsReady(){
 return typeof window.html2canvas==='function'&&window.jspdf&&typeof window.jspdf.jsPDF==='function';
}
function exportFileName(value){
 return String(value||'seccion').toLowerCase().replace(/[^a-z0-9\-]+/g,'-').replace(/^-+|-+$/g,'')||'seccion';
}
/* Clon público hidratado de una sección, igual que el fondo real del lienzo
 * en el Paso 2B. Si el lienzo ya lo tiene en caché, se reutiliza; si no,
 * se pide al renderer en un lienzo temporal fuera de la pantalla. */
function publicSectionSourceForExport(sectionId){
 return new Promise((resolve,reject)=>{
  if(editPublicCache&&editPublicCache.sectionId===sectionId&&editPublicCache.clone){
   resolve({clone:editPublicCache.clone,root:editPublicCache.root||null});return;
  }
  const renderer=window.AlchemistPublicRenderer;
  if(!renderer||typeof renderer.renderEditCanvas!=='function'){
   reject(new Error('La vista pública real no está disponible en este momento.'));return;
  }
  const stage=document.createElement('div');
  stage.style.cssText='position:fixed;left:-10000px;top:0;width:960px;height:540px;overflow:hidden;pointer-events:none;';
  document.body.appendChild(stage);
  let done=false;
  const finish=(info)=>{
   if(done)return;done=true;stage.remove();
   if(!info||info.error)reject(info&&info.error?info.error:new Error('No se pudo cargar la sección pública.'));
   else resolve({clone:info.clone,root:info.root||null});
  };
  const timer=setTimeout(()=>finish({error:new Error('La sección pública tardó demasiado en cargar.')}),20000);
  try{renderer.renderEditCanvas(stage,sectionId,540,(info)=>{clearTimeout(timer);finish(info);});}
  catch(error){clearTimeout(timer);finish({error:error});}
 });
}
/* Cuenta las imágenes del clon que no se pueden leer con CORS. Se comprueba
 * antes de capturar, porque html2canvas las salta en silencio. */
function countExportImageProblems(wrap){
 const imgs=Array.from(wrap.querySelectorAll('img')).filter(img=>img.getAttribute('src'));
 if(!imgs.length)return Promise.resolve(0);
 const checks=imgs.map(img=>new Promise((resolve)=>{
  const test=new Image();let done=false;
  const finish=(ok)=>{if(done)return;done=true;resolve(ok?0:1);};
  test.onload=()=>finish(true);test.onerror=()=>finish(false);
  setTimeout(()=>finish(false),6000);
  try{test.crossOrigin='anonymous';test.src=img.currentSrc||img.src;}catch(_){finish(false);}
 }));
 return Promise.all(checks).then(list=>list.reduce((total,one)=>total+one,0));
}
/* Captura la sección pública real como lienzo (canvas) a 960 px de ancho.
 * El clon se coloca en un contenedor normal fuera de la pantalla con los
 * estilos públicos copiados, porque html2canvas no puede leer el Shadow DOM
 * del lienzo. Los vídeos se sustituyen por un aviso, como en el lienzo. */
async function capturePublicSection(sectionId){
 if(typeof window.html2canvas!=='function')throw new Error('html2canvas no cargó. Revisa tu conexión y recarga el panel.');
 const source=await publicSectionSourceForExport(sectionId);
 const wrap=document.createElement('div');
 wrap.style.cssText='position:fixed;left:-10000px;top:0;width:960px;overflow:hidden;background:#ffffff;pointer-events:none;';
 if(source.root){
  Array.from(source.root.querySelectorAll('link[rel="stylesheet"],style')).forEach(node=>{
   try{wrap.appendChild(node.cloneNode(true));}catch(_){}
  });
 }
 const clone=source.clone.cloneNode(true);
 clone.querySelectorAll('script').forEach(node=>node.remove());
 clone.querySelectorAll('iframe,video,object,embed').forEach(media=>{
  const placeholder=document.createElement('div');
  placeholder.textContent=media.tagName==='IFRAME'?'Vídeo':'Contenido multimedia';
  placeholder.style.cssText='display:grid;place-items:center;min-height:100px;background:#101827;color:#dce7f7;border:1px solid #52698e;font:14px Arial,sans-serif';
  media.replaceWith(placeholder);
 });
 [clone].concat(Array.from(clone.querySelectorAll('*'))).forEach(node=>{
  Array.from(node.attributes||[]).forEach(attribute=>{
   if(/^on/i.test(attribute.name)||attribute.name==='srcdoc')node.removeAttribute(attribute.name);
  });
 });
 clone.style.setProperty('display','block','important');
 clone.style.setProperty('width','960px','important');
 clone.style.setProperty('max-width','none','important');
 clone.style.setProperty('margin','0','important');
 wrap.appendChild(clone);
 try{Object.entries(brandCssVars()).forEach(function(entry){wrap.style.setProperty(entry[0],entry[1]);});}catch(_){}
 document.body.appendChild(wrap);
 try{
  await new Promise(resolve=>setTimeout(resolve,350));
  const skipped=await countExportImageProblems(wrap);
  const canvas=await window.html2canvas(clone,{useCORS:true,allowTaint:false,backgroundColor:'#ffffff',width:960,scale:2,logging:false,windowWidth:960});
  return {canvas:canvas,skippedImages:skipped};
 }finally{
  wrap.remove();
 }
}
function pdfFromCanvas(canvas){
 const width=Math.max(1,canvas.width),height=Math.max(1,canvas.height);
 const pdf=new window.jspdf.jsPDF({orientation:width>=height?'landscape':'portrait',unit:'px',format:[width,height],hotfix:['px']});
 pdf.addImage(canvas.toDataURL('image/jpeg',0.92),'JPEG',0,0,width,height);
 return pdf;
}
async function exportSectionPNG(){
 if(exportBusy)return;
 const section=activeSection();if(!section)return;
 if(typeof window.html2canvas!=='function'){toast('No se pudo cargar html2canvas. Revisa tu conexión y recarga el panel.');return;}
 exportBusy=true;toast('Preparando el PNG de la sección…');
 try{
  const shot=await capturePublicSection(state.activeSectionId);
  const blob=await new Promise(resolve=>shot.canvas.toBlob(resolve,'image/png'));
  if(!blob){toast('No se pudo crear el PNG.');return;}
  downloadBlob(blob,'seccion-'+exportFileName(state.activeSectionId)+'.png');
  toast(shot.skippedImages?('PNG exportado. '+shot.skippedImages+' imagen(es) no se pudieron incluir porque su servidor no permite leerlas en el navegador (CORS).'):'PNG de la sección exportado.');
 }catch(error){
  toast('No se pudo exportar el PNG: '+(error&&error.message?error.message:'inténtalo de nuevo.'));
 }finally{exportBusy=false;}
}
async function exportSectionJPG(){
 if(exportBusy)return;
 const section=activeSection();if(!section)return;
 if(typeof window.html2canvas!=='function'){toast('No se pudo cargar html2canvas. Revisa tu conexión y recarga el panel.');return;}
 exportBusy=true;toast('Preparando el JPG de la sección…');
 try{
  const shot=await capturePublicSection(state.activeSectionId);
  const blob=await new Promise(resolve=>shot.canvas.toBlob(resolve,'image/jpeg',0.92));
  if(!blob){toast('No se pudo crear el JPG.');return;}
  downloadBlob(blob,'seccion-'+exportFileName(state.activeSectionId)+'.jpg');
  toast(shot.skippedImages?('JPG exportado. '+shot.skippedImages+' imagen(es) no se pudieron incluir porque su servidor no permite leerlas en el navegador (CORS).'):'JPG de la sección exportado.');
 }catch(error){
  toast('No se pudo exportar el JPG: '+(error&&error.message?error.message:'inténtalo de nuevo.'));
 }finally{exportBusy=false;}
}
async function exportSectionPDF(){
 if(exportBusy)return;
 const section=activeSection();if(!section)return;
 if(!exportLibsReady()){toast('No se pudieron cargar las herramientas de exportación (html2canvas y jsPDF). Revisa tu conexión y recarga el panel.');return;}
 exportBusy=true;toast('Preparando el PDF de la sección…');
 try{
  const shot=await capturePublicSection(state.activeSectionId);
  const pdf=pdfFromCanvas(shot.canvas);
  pdf.save('seccion-'+exportFileName(state.activeSectionId)+'.pdf');
  toast(shot.skippedImages?('PDF exportado. '+shot.skippedImages+' imagen(es) no se pudieron incluir porque su servidor no permite leerlas en el navegador (CORS).'):'PDF de la sección exportado.');
 }catch(error){
  toast('No se pudo exportar el PDF: '+(error&&error.message?error.message:'inténtalo de nuevo.'));
 }finally{exportBusy=false;}
}
async function exportPagePDF(){
 if(exportBusy)return;
 if(!exportLibsReady()){toast('No se pudieron cargar las herramientas de exportación (html2canvas y jsPDF). Revisa tu conexión y recarga el panel.');return;}
 exportBusy=true;toast('Preparando el PDF de la página completa…');
 try{
  const options=sectionOptions();
  const pages=[],failed=[];
  for(const opt of options){
   try{
    const shot=await capturePublicSection(opt.id);
    pages.push({canvas:shot.canvas,skipped:shot.skippedImages});
   }catch(error){failed.push(opt.label);}
  }
  if(!pages.length){toast('No se pudo exportar el PDF: no se pudo capturar ninguna sección.');return;}
  let pdf=null;
  pages.forEach((page,index)=>{
   const width=Math.max(1,page.canvas.width),height=Math.max(1,page.canvas.height);
   if(index===0){
    pdf=new window.jspdf.jsPDF({orientation:width>=height?'landscape':'portrait',unit:'px',format:[width,height],hotfix:['px']});
   }else{
    pdf.addPage([width,height],width>=height?'landscape':'portrait');
   }
   pdf.addImage(page.canvas.toDataURL('image/jpeg',0.92),'JPEG',0,0,width,height);
  });
  pdf.save('pagina-completa-the-homeless-alchemist.pdf');
  const skippedTotal=pages.reduce((total,page)=>total+page.skipped,0);
  const note=failed.length?(' No se pudieron incluir: '+failed.join(', ')+'.'):'';
  toast(skippedTotal?('PDF de la página exportado. '+skippedTotal+' imagen(es) no se pudieron incluir porque su servidor no permite leerlas en el navegador (CORS).'+note):('PDF de la página completa exportado.'+note));
 }catch(error){
  toast('No se pudo exportar el PDF: '+(error&&error.message?error.message:'inténtalo de nuevo.'));
 }finally{exportBusy=false;}
}
/* Proyecto como JSON (Paso 7): exportar descarga todo el contenido (C, lo
 * mismo que content.json) como copia de seguridad. Importar lee un archivo,
 * lo comprueba ANTES de tocar nada y solo entonces sustituye el contenido.
 * Si el archivo no es válido, no se cambia nada. Importar no guarda en
 * GitHub por sí solo: después hay que pulsar Guardar, y el servidor vuelve
 * a comprobar todo. El formato de la versión pegada (un objeto con
 * "slides") se rechaza: es otro proyecto distinto. */
function exportProjectJSON(){
 try{
  const blob=new Blob([JSON.stringify(C,null,2)],{type:'application/json'});
  downloadBlob(blob,'the-homeless-alchemist-contenido.json');
  toast('Proyecto exportado como JSON.');
 }catch(_){toast('No se pudo exportar el proyecto.');}
}

function validateImportedContent(data){
 const errors=[];
 if(!data||typeof data!=='object'||Array.isArray(data))return ['El archivo no es un proyecto válido: debe ser un objeto JSON.'];
 const allowed=new Set(['promo','hero','welcome','videoId','events','identity','subscribe','contact','menu','sectionTitles','gallery','customSections','sectionEditors','heroButtons','reservations','mosaic','textStyles','heroCarousel','heroSlides','logo','brand','actionButton']);
 Object.keys(data).forEach(key=>{if(!allowed.has(key))errors.push('Clave desconocida: '+key+'.');});
 if(!data.hero||typeof data.hero!=='object')errors.push('Falta "hero".');
 if(!data.welcome||typeof data.welcome!=='object')errors.push('Falta "welcome".');
 if(!data.menu||typeof data.menu!=='object')errors.push('Falta "menu".');
 if(data.sectionEditors!==undefined&&(!data.sectionEditors||typeof data.sectionEditors!=='object'||Array.isArray(data.sectionEditors)))errors.push('"sectionEditors" debe ser un objeto.');
 if(data.customSections!==undefined&&!Array.isArray(data.customSections))errors.push('"customSections" debe ser una lista.');
 if(data.events!==undefined&&!Array.isArray(data.events))errors.push('"events" debe ser una lista.');
 if(data.identity!==undefined&&!Array.isArray(data.identity))errors.push('"identity" debe ser una lista.');
 if(data.gallery!==undefined&&!Array.isArray(data.gallery))errors.push('"gallery" debe ser una lista.');
 if(data.heroCarousel!==undefined){if(!data.heroCarousel||typeof data.heroCarousel!=='object'||Array.isArray(data.heroCarousel))errors.push('"heroCarousel" debe ser un objeto.');else{if(data.heroCarousel.auto!==undefined&&typeof data.heroCarousel.auto!=='boolean')errors.push('"heroCarousel.auto" debe ser sí o no.');if(data.heroCarousel.seconds!==undefined&&(!Number.isInteger(data.heroCarousel.seconds)||data.heroCarousel.seconds<3||data.heroCarousel.seconds>15))errors.push('"heroCarousel.seconds" debe ser un número entre 3 y 15.');if(data.heroCarousel.images!==undefined&&(!Array.isArray(data.heroCarousel.images)||data.heroCarousel.images.length>6||data.heroCarousel.images.some(function(s){return typeof s!=='string'||!s.trim();})))errors.push('"heroCarousel.images" debe ser una lista de hasta 6 fotos.');}}
 if(data.heroSlides!==undefined){if(!data.heroSlides||typeof data.heroSlides!=='object'||Array.isArray(data.heroSlides))errors.push('"heroSlides" debe ser un objeto.');else{if(data.heroSlides.mode!==undefined&&data.heroSlides.mode!=='same'&&data.heroSlides.mode!=='per-slide')errors.push('"heroSlides.mode" debe ser "same" o "per-slide".');if(data.heroSlides.slides!==undefined&&(!Array.isArray(data.heroSlides.slides)||data.heroSlides.slides.length>6||data.heroSlides.slides.some(function(s){return !s||typeof s!=='object'||Array.isArray(s)||(s.src!==undefined&&(typeof s.src!=='string'||!s.src.trim()))||['title','l1','l2'].some(function(f){return s[f]!==undefined&&typeof s[f]!=='string';})||(s.style!==undefined&&(!s.style||typeof s.style!=='object'||Array.isArray(s.style)||Object.keys(s.style).some(function(k){return ['bold','italic','underline','lineHeight'].indexOf(k)<0;})||['bold','italic','underline'].some(function(f){return s.style[f]!==undefined&&typeof s.style[f]!=='boolean';})||(s.style.lineHeight!==undefined&&(typeof s.style.lineHeight!=='number'||s.style.lineHeight<1||s.style.lineHeight>2))));})))errors.push('"heroSlides.slides" debe ser una lista de hasta 6 diapositivas con foto y textos.');}}
 if(data.logo!==undefined&&(typeof data.logo!=='string'||data.logo.length>200))errors.push('"logo" debe ser un texto de máximo 200 caracteres.');
 if(data.sectionEditors&&typeof data.sectionEditors==='object'){
  Object.entries(data.sectionEditors).forEach(([sectionId,section])=>{
   if(!section||typeof section!=='object'||Array.isArray(section)){errors.push('Sección "'+sectionId+'" inválida.');return;}
   if(section.elements!==undefined&&!Array.isArray(section.elements)){errors.push('Sección "'+sectionId+'": "elements" debe ser una lista.');return;}
   if(Array.isArray(section.elements)&&section.elements.length>1000)errors.push('Sección "'+sectionId+'": supera el máximo de 1000 elementos.');
   (Array.isArray(section.elements)?section.elements:[]).forEach((item,index)=>{
    if(!item||typeof item!=='object'||Array.isArray(item)){errors.push('Sección "'+sectionId+'", elemento '+index+': inválido.');return;}
    if(typeof item.type!=='string'||!['text','image','video','pdf','button','shape','icon','emoji','widget'].includes(item.type))errors.push('Sección "'+sectionId+'", elemento '+index+': tipo desconocido.');
    ['x','y','width','height'].forEach(prop=>{if(item[prop]!==undefined&&!Number.isFinite(Number(item[prop])))errors.push('Sección "'+sectionId+'", elemento '+index+': "'+prop+'" no es un número.');});
   });
  });
 }
 if(Array.isArray(data.customSections)){
  if(data.customSections.length>1000)errors.push('"customSections" supera el máximo de 1000 secciones.');
  data.customSections.forEach((item,index)=>{
   if(!item||typeof item!=='object'||Array.isArray(item)){errors.push('Sección propia '+index+': inválida.');return;}
   if(typeof item.id!=='string'||!item.id)errors.push('Sección propia '+index+': falta "id".');
   if(item.title!==undefined&&typeof item.title!=='string')errors.push('Sección propia '+index+': "title" debe ser texto.');
   if(item.visible!==undefined&&typeof item.visible!=='boolean')errors.push('Sección propia '+index+': "visible" debe ser sí o no.');
  });
 }
 if(data.contact!==undefined){if(!data.contact||typeof data.contact!=='object'||Array.isArray(data.contact))errors.push('"contact" debe ser un objeto.');else if(data.contact.whatsapp!==undefined&&typeof data.contact.whatsapp!=='string')errors.push('"contact.whatsapp" debe ser texto.');else if(typeof data.contact.whatsapp==='string'&&data.contact.whatsapp.trim()){var waDigits=data.contact.whatsapp.replace(/[^0-9]/g,'');if(waDigits.length<7||waDigits.length>15)errors.push('"contact.whatsapp" debe ser un número de teléfono válido.');}}
 try{if(JSON.stringify(data).length>200000)errors.push('El archivo es demasiado grande (máximo 200 KB).');}catch(_){errors.push('El archivo no se pudo medir.');}
 return errors;
}

function applyImportedContent(data){
 C=data;
 if(!Array.isArray(C.gallery))C.gallery=[];
 if(!Array.isArray(C.customSections))C.customSections=[];
 state.activeSectionId='home';state.selectedElementId=null;selectedIds=[];
 buildSiteSections();
 lastSnapshot=null;undoStack.length=0;redoStack.length=0;
 commitSnapshot();
 dirty=true;lastEditAt=Date.now();setSaveStatus('dirty');
 render();
}

function importProjectFile(file){
 if(!file)return;
 if(file.size>200000){toast('Ese archivo es demasiado grande para importar (máximo 200 KB).');return;}
 const reader=new FileReader();
 reader.onload=()=>{
  let data;
  try{data=JSON.parse(String(reader.result||''));}
  catch(_){toast('Ese archivo no es un JSON válido. No se cambió nada.');return;}
  const errors=validateImportedContent(data);
  if(errors.length){toast('No se pudo importar: '+errors.slice(0,3).join(' ')+' No se cambió nada.');return;}
  if(!confirm('Se va a sustituir todo el contenido del editor por el del archivo "'+file.name+'". Los cambios sin guardar se perderán. ¿Continuar?'))return;
  applyImportedContent(data);
  toast('Proyecto importado. Pulsa Guardar para subirlo a GitHub.');
 };
 reader.onerror=()=>toast('No se pudo leer el archivo. No se cambió nada.');
 reader.readAsText(file);
}
/* Recorte de imagen en el panel: se elige el área arrastrando sobre la
 * imagen y se sube como imagen nueva (reutiliza upload(), Vercel Blob). */
function closeCrop(){const modal=$('cropOverlay');if(modal)modal.hidden=true;cropState=null;}
function drawCropOverlay(){
 if(!cropState)return;
 const canvas=$('cropCanvas'),ctx=canvas.getContext('2d');
 if(!canvas||!ctx)return;
 ctx.clearRect(0,0,canvas.width,canvas.height);
 ctx.drawImage(cropState.img,0,0,canvas.width,canvas.height);
 const rect=cropState.rect;
 if(rect){
  ctx.fillStyle='rgba(3,6,20,.55)';
  ctx.fillRect(0,0,canvas.width,rect.y);
  ctx.fillRect(0,rect.y+rect.height,canvas.width,canvas.height-rect.y-rect.height);
  ctx.fillRect(0,rect.y,rect.x,rect.height);
  ctx.fillRect(rect.x+rect.width,rect.y,canvas.width-rect.x-rect.width,rect.height);
  ctx.strokeStyle='#edbd4c';ctx.lineWidth=2;ctx.strokeRect(rect.x,rect.y,rect.width,rect.height);
 }
}
function openCrop(){
 const item=selectedElement();
 if(!item||item.type!=='image'){toast('Selecciona una imagen para recortarla.');return;}
 const src=viewImageSrc(item);
 if(!src){toast('Esta imagen aún no tiene archivo. Sube una imagen primero.');return;}
 const start=(img)=>{
  const canvas=$('cropCanvas');if(!canvas){toast('No se pudo abrir el recorte.');return;}
  const scale=Math.min(1,760/img.naturalWidth,520/img.naturalHeight);
  canvas.width=Math.max(1,Math.round(img.naturalWidth*scale));
  canvas.height=Math.max(1,Math.round(img.naturalHeight*scale));
  cropState={img,scale,rect:null,dragging:false,start:null};
  drawCropOverlay();
  const modal=$('cropOverlay');if(modal)modal.hidden=false;
  const toCanvasPoint=(event)=>{
   const box=canvas.getBoundingClientRect();
   return {x:event.clientX-box.left,y:event.clientY-box.top};
  };
  canvas.onpointerdown=(event)=>{event.preventDefault();canvas.setPointerCapture(event.pointerId);const p=toCanvasPoint(event);cropState.dragging=true;cropState.start=p;cropState.rect={x:p.x,y:p.y,width:0,height:0};};
  canvas.onpointermove=(event)=>{if(!cropState||!cropState.dragging)return;const p=toCanvasPoint(event);const s=cropState.start;cropState.rect={x:Math.min(s.x,p.x),y:Math.min(s.y,p.y),width:Math.abs(p.x-s.x),height:Math.abs(p.y-s.y)};drawCropOverlay();};
  canvas.onpointerup=()=>{if(cropState)cropState.dragging=false;};
 };
 const img=new Image();img.crossOrigin='anonymous';
 img.onload=()=>start(img);
 img.onerror=()=>{
  const plain=new Image();
  plain.onload=()=>{toast('La imagen se cargó sin permiso de lectura: si al aplicar el recorte falla, descarga la imagen y súbela de nuevo.');start(plain);};
  plain.onerror=()=>toast('No se pudo leer la imagen para recortarla.');
  plain.src=src;
 };
 img.src=src;
}
function applyCrop(){
 if(!cropState||!cropState.rect||cropState.rect.width<4||cropState.rect.height<4){toast('Arrastra sobre la imagen para elegir el recorte.');return;}
 const kept=cropState;
 const sx=kept.rect.x/kept.scale,sy=kept.rect.y/kept.scale;
 const sw=kept.rect.width/kept.scale,sh=kept.rect.height/kept.scale;
 const out=document.createElement('canvas');
 out.width=Math.max(1,Math.round(sw));out.height=Math.max(1,Math.round(sh));
 const ctx=out.getContext('2d');
 if(!ctx){toast('No se pudo recortar la imagen.');return;}
 ctx.drawImage(kept.img,sx,sy,sw,sh,0,0,out.width,out.height);
 out.toBlob(blob=>{
  if(!blob){toast('No se pudo recortar: el servidor de la imagen no permite leerla en el navegador. Descárgala y súbela de nuevo.');return;}
  closeCrop();
  upload(new File([blob],'recorte.png',{type:'image/png'}),'selected');
 },'image/png');
}
/* Quitar fondo simple, solo en el navegador y sin IA externa: vuelve
 * transparentes los píxeles parecidos al color de las esquinas. Funciona
 * bien solo con fondos de un color parecido; con fotos complejas el
 * resultado es aproximado. Quitar fondos de fotos complejas sin IA externa
 * queda pendiente y documentado como tal. */
async function removeBackgroundSimple(){
 const item=selectedElement();
 if(!item||item.type!=='image'){toast('Selecciona una imagen para quitarle el fondo.');return;}
 const src=viewImageSrc(item);
 if(!src){toast('Esta imagen aún no tiene archivo. Sube una imagen primero.');return;}
 toast('Quitando fondo…');
 try{
  const img=await loadExportImage(src);
  const scale=Math.min(1,1200/Math.max(img.naturalWidth,img.naturalHeight));
  const w=Math.max(1,Math.round(img.naturalWidth*scale)),h=Math.max(1,Math.round(img.naturalHeight*scale));
  const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
  const ctx=canvas.getContext('2d');if(!ctx)throw new Error('canvas');
  ctx.drawImage(img,0,0,w,h);
  const imageData=ctx.getImageData(0,0,w,h),px=imageData.data;
  const corner=(x,y)=>{const i=(y*w+x)*4;return [px[i],px[i+1],px[i+2]];};
  const corners=[corner(0,0),corner(w-1,0),corner(0,h-1),corner(w-1,h-1)];
  const bg=[0,1,2].map(ch=>Math.round((corners[0][ch]+corners[1][ch]+corners[2][ch]+corners[3][ch])/4));
  const tolerance=42;
  for(let i=0;i<px.length;i+=4){
   const dr=px[i]-bg[0],dg=px[i+1]-bg[1],db=px[i+2]-bg[2];
   if(Math.sqrt(dr*dr+dg*dg+db*db)<tolerance)px[i+3]=0;
  }
  ctx.putImageData(imageData,0,0);
  canvas.toBlob(blob=>{
   if(!blob){toast('No se pudo quitar el fondo de esta imagen.');return;}
   upload(new File([blob],'sin-fondo.png',{type:'image/png'}),'selected');
   toast('Fondo simple quitado. Funciona bien solo con fondos de un color parecido; si no te gusta el resultado, deshaz con Ctrl+Z.');
  },'image/png');
 }catch(_){
  toast('No se pudo quitar el fondo: el servidor de la imagen no permite leerla en el navegador. Quitar fondos de fotos complejas necesita IA externa y queda pendiente.');
 }
}
/* Quitar fondo con IA (Paso 5A): @imgly/background-removal 1.7.0 por CDN
 * (jsDelivr, versión fija, formato ESM: no hay <script> clásico con
 * integrity para este archivo generado, por eso se carga con import()
 * dinámico). El modelo pequeño isnet_quint8 (~40 MB) se descarga solo al
 * pulsar el botón, nunca al abrir el panel; la foto nunca sale del
 * navegador, solo se descarga el modelo (desde staticimgly.com) una vez
 * y queda en la caché. Sin COOP/COEP el modelo funciona, algo más lento.
 * El resultado se reduce a 1200 px como máximo antes de subirlo, para no
 * chocar con el límite de 3 MB de upload(). Si la IA falla, se avisa y
 * queda "Quitar fondo (simple)" como alternativa. */
const BG_AI_URL='https://cdn.jsdelivr.net/npm/@imgly/background-removal@1.7.0/+esm';
let bgRemovalBusy=false;
let bgAiWarned=false;
try{bgAiWarned=localStorage.getItem('alchemist_bgai_warned')==='1';}catch(_){}
function showBgProgress(pct,text){
 const box=$('bgProgress');if(!box)return;box.hidden=false;
 const fill=$('bgProgressFill');if(fill)fill.style.width=Math.max(0,Math.min(100,Math.round(pct||0)))+'%';
 const label=$('bgProgressText');if(label)label.textContent=text||'Quitando fondo…';
}
function hideBgProgress(){const box=$('bgProgress');if(box)box.hidden=true;}
/* Lee la imagen como Blob: primero con fetch (CORS); si el servidor no lo
 * permite, con una <img> con permiso de lectura, como la versión simple. */
async function loadImageBlobForAI(src){
 try{
  const response=await fetch(src,{mode:'cors'});
  if(response.ok)return await response.blob();
 }catch(_){}
 const img=await loadExportImage(src);
 const canvas=document.createElement('canvas');canvas.width=img.naturalWidth;canvas.height=img.naturalHeight;
 const ctx=canvas.getContext('2d');if(!ctx)throw new Error('canvas');
 ctx.drawImage(img,0,0);
 const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
 if(!blob)throw new Error('blob');
 return blob;
}
/* Reduce un PNG a 1200 px como máximo (y, si aún pesa más de 3 MB, lo
 * sigue reduciendo) para que upload() no lo rechace. */
async function shrinkPngBlob(blob,maxDim){
 let current=blob,scale=1;
 for(let attempt=0;attempt<4;attempt++){
  const img=await new Promise((resolve,reject)=>{
   const url=URL.createObjectURL(current),image=new Image();
   image.onload=()=>{URL.revokeObjectURL(url);resolve(image);};
   image.onerror=()=>{URL.revokeObjectURL(url);reject(new Error('image'));};
   image.src=url;
  });
  const biggest=Math.max(img.naturalWidth,img.naturalHeight);
  const target=Math.min(1,maxDim/Math.max(1,biggest));
  if(target>=1&&current.size<=3*1024*1024)return current;
  scale*=target>=1?0.75:target;
  const w=Math.max(1,Math.round(img.naturalWidth*scale)),h=Math.max(1,Math.round(img.naturalHeight*scale));
  const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
  const ctx=canvas.getContext('2d');if(!ctx)return current;
  ctx.drawImage(img,0,0,w,h);
  const next=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
  if(!next)return current;
  current=next;
  if(current.size<=3*1024*1024)return current;
 }
 return current;
}
async function removeBackgroundAI(){
 if(bgRemovalBusy)return;
 const item=selectedElement();
 if(!item||item.type!=='image'){toast('Selecciona una imagen para quitarle el fondo.');return;}
 const src=viewImageSrc(item);
 if(!src){toast('Esta imagen aún no tiene archivo. Sube una imagen primero.');return;}
 if(!bgAiWarned){
  const ok=confirm('Quitar fondo con IA descarga el modelo la primera vez (~40 MB más el motor, unos 12 MB). La foto no sale de tu dispositivo y después queda guardado en el navegador. ¿Continuar?');
  if(!ok)return;
  bgAiWarned=true;
  try{localStorage.setItem('alchemist_bgai_warned','1');}catch(_){}
 }
 bgRemovalBusy=true;
 showBgProgress(2,'Cargando la imagen…');
 try{
  const inputBlob=await loadImageBlobForAI(src);
  showBgProgress(5,'Descargando el modelo de IA (la primera vez tarda)…');
  let removeBackground;
  try{
   const mod=await import(BG_AI_URL);
   removeBackground=mod.default||mod.removeBackground;
  }catch(_){
   throw new Error('ai-load');
  }
  if(typeof removeBackground!=='function')throw new Error('ai-load');
  let lastPct=5;
  const resultBlob=await removeBackground(inputBlob,{
   model:'isnet_quint8',
   output:{format:'image/png',quality:0.9},
   progress:(key,current,total)=>{
    if(!total||total<=0)return;
    const pct=Math.round((current/total)*100);
    /* La librería informa por recurso (modelo, motor…); se muestra el
     * avance del recurso actual, sin retroceder el indicador. */
    if(pct>=lastPct){lastPct=pct;showBgProgress(Math.min(95,pct),'Descargando el modelo de IA… '+Math.min(95,pct)+'%');}
   }
  });
  if(!resultBlob||!(resultBlob instanceof Blob))throw new Error('ai-result');
  showBgProgress(96,'Analizando la imagen con IA…');
  const smallBlob=await shrinkPngBlob(resultBlob,1200);
  if(smallBlob.size>3*1024*1024){toast('El resultado sin fondo pesa más de 3 MB y no se pudo subir. Prueba con una imagen más pequeña.');return;}
  showBgProgress(100,'Subiendo la imagen sin fondo…');
  await upload(new File([smallBlob],'sin-fondo-ia.png',{type:'image/png'}),'selected');
  toast('Fondo quitado con IA. Si no te gusta el resultado, deshaz con Ctrl+Z.');
 }catch(error){
  const message=String(error&&error.message?error.message:'');
  if(message==='ai-load'||/Failed to fetch|NetworkError|network|load failed|dynamically imported/i.test(message)){
   toast('No se pudo cargar la IA de quitar fondo: revisa tu conexión y vuelve a intentarlo. Mientras, puedes usar "Quitar fondo (simple)" para fondos de un color.');
  }else if(message==='image'||/image|CORS|cross-origin/i.test(message)){
   toast('No se pudo leer la imagen: el servidor no permite leerla en el navegador. Descárgala y súbela de nuevo, o prueba "Quitar fondo (simple)".');
  }else{
   toast('No se pudo quitar el fondo con IA. Puedes probar "Quitar fondo (simple)" para fondos de un color.');
  }
 }finally{
  bgRemovalBusy=false;
  hideBgProgress();
 }
}
/* ===== Paso 2B: lienzo con fondo de la página pública real ===== */
// Nodo público real al que está ligado un elemento (mismo mapa que
// applyTextStyles() en index.html, pero dentro de la sección clonada).
function boundPublicNode(clone,item){
 if(!clone||!item)return null;
 const key=item.contentBinding||item.binding||'';
 let m;
 if((m=/^events\.(\d+)\.title$/.exec(key))){const ev=clone.querySelectorAll('.ev')[Number(m[1])];return ev?ev.querySelector('h3'):null;}
 if((m=/^identity\.(\d+)\.title$/.exec(key))){const ev=clone.querySelectorAll('.ev')[Number(m[1])];return ev?ev.querySelector('h3'):null;}
 if((m=/^events\.(\d+)\.(img|video)$/.exec(key))){const ev=clone.querySelectorAll('.ev')[Number(m[1])];return ev?ev.querySelector('img,iframe,video')||ev:null;}
 if((m=/^identity\.(\d+)\.(img|video)$/.exec(key))){const ev=clone.querySelectorAll('.ev')[Number(m[1])];return ev?ev.querySelector('img,iframe,video')||ev:null;}
 if((m=/^gallery\.(\d+)$/.exec(key))){const imgs=clone.querySelectorAll('img');return imgs[Number(m[1])]||null;}
 if(key==='hero.title')return clone.querySelector('h1');
 if(key==='hero.l1')return clone.querySelectorAll('.wrap > p')[0]||clone.querySelector('p');
 if(key==='hero.l2')return clone.querySelectorAll('.wrap > p')[1]||null;
 if(key==='welcome.title')return clone.querySelector('h2');
 if(key==='welcome.t1')return clone.querySelectorAll('.two p')[0]||clone.querySelectorAll('p')[0]||null;
 if(key==='welcome.t2')return clone.querySelectorAll('.two p')[1]||clone.querySelectorAll('p')[1]||null;
 if(key==='welcome.h1')return clone.querySelectorAll('.two h3')[0]||null;
 if(key==='welcome.h2')return clone.querySelectorAll('.two h3')[1]||null;
 if(key.indexOf('sectionTitles.')===0)return clone.querySelector('h2');
 if(key==='reservations.title')return clone.querySelector('#res-title');
 if(key==='reservations.text')return clone.querySelector('#res-text');
 if(key==='reservations.service')return clone.querySelector('#res-service');
 if(key==='reservations.duration')return clone.querySelector('#res-duration');
 if(key==='reservations.details')return clone.querySelector('#res-details');
 if(key==='reservations.buttonLabel')return clone.querySelector('#res-btn');
 if(key==='subscribe.title')return clone.querySelector('h2');
 if(key==='subscribe.text')return clone.querySelector('.lead');
 if(key==='contact.displayEmail')return clone.querySelector('a[href^="mailto:"]');
 if(key==='promo')return clone.querySelector('p,h2')||null;
 if(key==='videoUrl'||key==='videoId')return clone.querySelector('iframe,video')||null;
 if(/^customSections\.\d+\.title$/.test(key))return clone.querySelector('h2');
 if(/^customSections\.\d+\.text$/.test(key))return clone.querySelector('p');
 if(/^customSections\.\d+\.(image|videoUrl)$/.test(key))return clone.querySelector('img,iframe,video');
 if(key.indexOf('menu.')===0)return clone.querySelector('a');
 return null;
}
/* Lienzo = sitio: en el flujo de elementos sin enlace solo va lo que la
 * página pública muestra (renderEditorElements en index.html). Los fondos,
 * las formas "Fondo" y las formas de ancho completo las salta la página
 * pública; en el lienzo solo ocupaban hueco oscuro. Y un medio vacío
 * (imagen/vídeo/PDF sin dirección) o un texto vacío no ocupan su alto
 * completo: se ven como una tira pequeña con su nombre, para poder tocarlo
 * y rellenarlo, sin ese hueco enorme. */
function flowVisibleItem(item){
 if(!item||item.visible===false||item.isBackground===true)return 'skip';
 if(item.role==='background')return 'skip';
 if(item.type==='shape'){
  if(typeof item.name==='string'&&/^fondo\b/i.test(item.name.trim()))return 'skip';
  if(Number(item.x)<=0&&Number(item.y)<=0&&Number(item.width)>=960&&Number(item.height)>=440)return 'skip';
  if(Number(item.width)>=960)return 'skip';
 }
 if(item.type==='text'&&!String(item.content??'').trim()&&!String(item.text??'').trim())return 'empty';
 if(item.type==='image'&&!viewImageSrc(item))return 'empty';
 if((item.type==='video'||item.type==='pdf')&&!resolveAssetUrl(item.src))return 'empty';
 return 'show';
}
function placeEditMarkers(stage,section){
 if(!stage||!section)return;
 stage.querySelectorAll('.canvas-edit-overlay,.canvas-unbound-flow').forEach(el=>el.remove());
 const info=editPublicCache.host&&editPublicCache.sectionId===state.activeSectionId?editPublicCache:null;
 const clone=info?info.clone:null,host=info?info.host:null;
 if(!clone||!host||!host.isConnected)return;
 const scale=Math.max(.01,Number(stage.dataset.renderScale)||state.zoom||1);
 const cloneRect=clone.getBoundingClientRect();
 const overlay=document.createElement('div');
 overlay.className='canvas-edit-overlay';
 overlay.style.cssText='position:absolute;left:0;top:0;width:960px;height:'+Math.max(1,Math.round(cloneRect.height/scale))+'px;pointer-events:none;z-index:20';
 const flow=document.createElement('div');
 flow.className='canvas-unbound-flow';
 flow.style.cssText='position:relative;width:960px;display:grid;gap:1rem;padding:1rem 0;background:transparent;z-index:10';
 let flowCount=0;
 (section.elements||[]).slice().sort((a,b)=>(a.zIndex||0)-(b.zIndex||0)).forEach(item=>{
  if(!item||item.visible===false||item.isBackground)return;
  if(item.binding||item.contentBinding){
   const node=boundPublicNode(clone,item);
   let left=Number(item.x||0),top=Number(item.y||0),width=Math.max(1,Number(item.width||1)),height=Math.max(1,Number(item.height||1));
   if(node){
    const r=node.getBoundingClientRect();
    left=Math.max(0,Math.round((r.left-cloneRect.left)/scale));
    top=Math.max(0,Math.round((r.top-cloneRect.top)/scale));
    width=Math.max(1,Math.round(r.width/scale));
    height=Math.max(1,Math.round(r.height/scale));
   }
   const marker=document.createElement('div');
   marker.className='canvas-element canvas-bound-marker'+(selectedIds.includes(item.id)?' is-selected':'');
   marker.dataset.elId=item.id;
   marker.dataset.mediaSignature=mediaSignatureFor(item);
   /* Marcador vacío (Paso 5D): solo el contorno dorado, sin copiar el
    * contenido del elemento. La página pública del fondo ya muestra ese
    * contenido; copiarlo aquí lo duplicaba y, con otra tipografía y otro
    * centrado, se veía desplazado respecto al original. Por el contorno se
    * ve el contenido real de la página, sin copias. */
   marker.style.cssText='position:absolute;left:'+left+'px;top:'+top+'px;width:'+width+'px;height:'+height+'px;z-index:'+(Number(item.zIndex||1)+10)+';pointer-events:auto;cursor:pointer;outline:2px dashed #edbd4c;outline-offset:2px;background:rgba(237,189,76,.08);';
   marker.title=(item.name||item.type)+' · ligado a la página pública';
   overlay.append(marker);
  }else{
   const flowKind=flowVisibleItem(item);
   if(flowKind==='skip')return;
   const temp=document.createElement('div');
   temp.innerHTML=elementMarkup(item);
   const node=temp.firstElementChild;
   if(!node)return;
   /* relative (no static): en el flujo se ve igual (sin desplazamientos),
    * pero permite que la X de borrado en vista normal viva dentro del nodo,
    * anclada a su esquina, en vez de depender de leer su posición en
    * pantalla. */
   node.style.position='relative';node.style.left='auto';node.style.top='auto';node.style.transform=Number(item.rotation||0)?'rotate('+Number(item.rotation)+'deg)':'';
   node.style.width=Math.max(1,Number(item.width||1))+'px';node.style.maxWidth='100%';
   if(flowKind==='empty'){
    /* Tira pequeña con su nombre: se puede tocar para rellenarlo, pero no
     * ocupa el alto completo del hueco vacío. */
    node.classList.add('is-flow-empty');
    node.style.height='auto';node.style.minHeight='56px';
    const mediaBox=node.querySelector('.canvas-media-content');
    if(mediaBox){const chip=document.createElement('span');chip.className='canvas-flow-empty-label';chip.textContent=(item.name||'Elemento')+' · sin contenido — toca para rellenarlo';mediaBox.replaceChildren(chip);}
   }else{
    node.style.height='auto';node.style.minHeight=Math.max(1,Number(item.height||1))+'px';
   }
   flow.append(node);flowCount++;
  }
 });
 stage.append(overlay);
 if(flowCount)stage.append(flow);
 /* Al recolocar los marcadores la X del elemento seleccionado se vuelve a
  * anclar dentro de su nodo (syncPublicDeleteButton), para que siga a su
  * elemento si el fondo se asentó en otro sitio. */
 syncPublicDeleteButton();
 requestAnimationFrame(()=>{
  if(!stage.isConnected||!host.isConnected)return;
  const hostHeight=host.getBoundingClientRect().height/scale;
  const flowHeight=flowCount?flow.getBoundingClientRect().height/scale:0;
  const total=Math.max(1,Math.round(hostHeight+flowHeight));
  stage.dataset.logicalHeight=String(total);
  stage.style.height=total+'px';
  applyCanvasZoom(state.zoom);
 });
}
/* Paso 5D — volver a colocar los marcadores cuando el fondo público termina
 * de asentarse. placeEditMarkers mide el clon una sola vez, justo al montar,
 * cuando sus imágenes, sus fuentes y sus estilos aún pueden estar cargando:
 * en ese momento las medidas salen cortas y los marcadores quedan
 * desplazados respecto al contenido real (y el clic sobre el título visible
 * no cae sobre su marcador, así que no selecciona nada). Por eso se vuelve a
 * colocar al asentarse el fondo, por varias vías a la vez: si cambia el
 * tamaño del fondo o del clon (ResizeObserver), si termina de cargar una
 * imagen del clon (el host la escucha en captura, porque el clon vive en su
 * Shadow DOM), cuando las fuentes están listas, y una vez más a los 400 ms.
 * Cada recolocación es barata y solo actúa si la sección y el modo siguen
 * siendo los actuales; no hay bucle porque recolocar no cambia el tamaño
 * del fondo. */
let editPublicRelayoutTimer=null;
let editPublicLayoutObserver=null;
function scheduleEditPublicRelayout(){
 if(!editPublicActive()||state.canvasMode!=='edit')return;
 if(editPublicRelayoutTimer!==null)return;
 /* Se marca pendiente ANTES de pedir el frame y no se guarda su
  * identificador: si el frame corriera en el mismo turno (o el callback
  * llegara antes que la asignación), guardar el identificador pisaría el
  * null que pone el callback y el temporizador quedaría bloqueado para
  * siempre. Así funciona igual con rAF síncrono y asíncrono. */
 editPublicRelayoutTimer=0;
 requestAnimationFrame(()=>{
  editPublicRelayoutTimer=null;
  if(!editPublicActive()||state.canvasMode!=='edit')return;
  const stage=$('canvas-stage');
  if(!stage||!stage.isConnected)return;
  if(!editPublicCache.host||editPublicCache.sectionId!==state.activeSectionId)return;
  placeEditMarkers(stage,activeSection());
 });
}
function observeEditPublicLayout(){
 const host=editPublicCache.host,clone=editPublicCache.clone;
 if(!host||!clone||!host.isConnected)return;
 if(host.dataset.editLayoutObserved==='true')return;
 host.dataset.editLayoutObserved='true';
 if(window.ResizeObserver){
  try{
   if(editPublicLayoutObserver)editPublicLayoutObserver.disconnect();
   editPublicLayoutObserver=new ResizeObserver(()=>scheduleEditPublicRelayout());
   editPublicLayoutObserver.observe(host);
   editPublicLayoutObserver.observe(clone);
  }catch(e){/* sin observador: quedan las demás vías */}
 }
 host.addEventListener('load',()=>scheduleEditPublicRelayout(),true);
 if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>scheduleEditPublicRelayout()).catch(()=>{});
 setTimeout(()=>scheduleEditPublicRelayout(),400);
}
function mountEditPublicBackground(stage,section){
 if(!stage||!section||state.canvasMode!=='edit')return;
 const renderer=window.AlchemistPublicRenderer;
 if(!renderer||typeof renderer.renderEditCanvas!=='function'){editPublicMode=false;return;}
 editPublicMode=true;
 const contentKey=JSON.stringify(C);
 if(editPublicCache.sectionId===state.activeSectionId&&editPublicCache.contentKey===contentKey&&editPublicCache.host){
  stage.dataset.editPublic='true';
  stage.querySelectorAll('[data-el-id],.canvas-selection-controls,.canvas-grid-layer').forEach(el=>el.remove());
  stage.append(editPublicCache.host);
  placeEditMarkers(stage,section);
  observeEditPublicLayout();
  syncPublicDeleteButton();
  return;
 }
 stage.dataset.editPublic='pending';
 renderer.renderEditCanvas(stage,state.activeSectionId,section.height,(info)=>{
  if(!info||info.error){editPublicMode=false;if(stage.isConnected)stage.dataset.editPublic='false';return;}
  if(!stage.isConnected||state.activeSectionId!==info.sectionId||state.canvasMode!=='edit')return;
  editPublicCache={sectionId:info.sectionId,contentKey:JSON.stringify(C),host:info.host,root:info.root,clone:info.clone,height:info.height};
  stage.dataset.editPublic='true';
  stage.querySelectorAll('[data-el-id],.canvas-selection-controls,.canvas-grid-layer').forEach(el=>el.remove());
  stage.append(info.host);
  placeEditMarkers(stage,activeSection());
  observeEditPublicLayout();
  syncPublicDeleteButton();
 });
}
/* Reglas y rejilla visible en el lienzo (opcional). Capa propia, distinta de
 * las guías de arrastre, para que el arrastre no la borre al soltar. */
function renderPersistentGuides(){
 const stage=$('canvas-stage');if(!stage)return;
 stage.querySelectorAll('.canvas-grid-layer').forEach(el=>el.remove());
 if(!showGuides)return;
 const layer=document.createElement('div');
 layer.className='canvas-grid-layer';layer.setAttribute('aria-hidden','true');
 const height=Math.max(1,Number(activeSection()&&activeSection().height)||540);
 const frag=document.createDocumentFragment();
 for(let x=120;x<960;x+=120){
  const line=document.createElement('div');
  line.className='canvas-grid-line is-v'+(x===480?' is-center':'');
  line.style.left=x+'px';frag.append(line);
 }
 for(let y=120;y<height;y+=120){
  const line=document.createElement('div');
  line.className='canvas-grid-line is-h';
  line.style.top=y+'px';frag.append(line);
 }
 const centerH=document.createElement('div');
 centerH.className='canvas-grid-line is-h is-center';
 centerH.style.top=Math.round(height/2)+'px';frag.append(centerH);
 layer.append(frag);
 stage.append(layer);
}
const RULER_PX=26;
/* Reglas con números en los bordes del lienzo (Paso 3). Viven en
 * #canvasInner, fuera de #canvas-stage, para que el zoom no las escale:
 * los números son píxeles lógicos del lienzo (960 de ancho). Se
 * reconstruyen en cada cambio de zoom desde applyCanvasZoom. */
function renderCanvasRulers(scale,logicalHeight){
 const inner=$('canvasInner');if(!inner)return;
 inner.querySelectorAll('.canvas-rulers').forEach(el=>el.remove());
 if(!showGuides)return;
 const s=Math.max(.01,Number(scale)||1),h=Math.max(1,Number(logicalHeight)||540);
 const zoom=state.zoom||1,minorStep=zoom>=1?20:zoom>=.5?50:100;
 const wrap=document.createElement('div');
 wrap.className='canvas-rulers';wrap.setAttribute('aria-hidden','true');
 const corner=document.createElement('div');corner.className='canvas-ruler-corner';wrap.append(corner);
 const rulerH=document.createElement('div');rulerH.className='canvas-ruler-h';rulerH.style.width=Math.round(960*s)+'px';wrap.append(rulerH);
 const rulerV=document.createElement('div');rulerV.className='canvas-ruler-v';rulerV.style.height=Math.round(h*s)+'px';wrap.append(rulerV);
 const fragH=document.createDocumentFragment(),fragV=document.createDocumentFragment();
 for(let x=0;x<=960;x+=minorStep){
  const major=x%100===0,center=x===480;
  const tick=document.createElement('div');
  tick.className='canvas-ruler-tick is-v'+(major?' is-major':'')+(center?' is-center':'');
  tick.style.left=Math.round(x*s)+'px';tick.style.height=(major?12:6)+'px';
  fragH.append(tick);
  if(major){const label=document.createElement('span');label.className='canvas-ruler-label'+(center?' is-center':' is-major');label.style.left=Math.round(x*s+3)+'px';label.textContent=String(x);fragH.append(label);}
 }
 if(480%minorStep!==0){const tick=document.createElement('div');tick.className='canvas-ruler-tick is-v is-center';tick.style.left=Math.round(480*s)+'px';tick.style.height='12px';fragH.append(tick);}
 for(let y=0;y<=h;y+=minorStep){
  const major=y%100===0,center=y===Math.round(h/2);
  const tick=document.createElement('div');
  tick.className='canvas-ruler-tick is-h'+(major?' is-major':'')+(center?' is-center':'');
  tick.style.top=Math.round(y*s)+'px';tick.style.width=(major?12:6)+'px';
  fragV.append(tick);
  if(major){const label=document.createElement('span');label.className='canvas-ruler-label'+(center?' is-center':' is-major');label.style.top=Math.round(y*s+3)+'px';label.textContent=String(y);fragV.append(label);}
 }
 if(Math.round(h/2)%minorStep!==0){const tick=document.createElement('div');tick.className='canvas-ruler-tick is-h is-center';tick.style.top=Math.round(h/2*s)+'px';tick.style.width='12px';fragV.append(tick);}
 rulerH.append(fragH);rulerV.append(fragV);
 inner.append(wrap);
}
function hydrateSectionFromThumbnail(sectionId){let section=state.sectionModel.views[sectionId];if(!section){buildSiteSections();section=state.sectionModel.views[sectionId];}if(!section)return;const customIndex=(C.customSections||[]).findIndex((entry,index)=>'custom-'+String(entry.id||index)===sectionId);const custom=customIndex>=0?C.customSections[customIndex]:null;const preset=custom?.preset||custom?.template;section.elements=applyPresetFallback(sectionId,section.elements,preset);section.elements=hydrateEmptyImageSrc(sectionId,section.elements);if(!Number.isFinite(Number(section.height))||Number(section.height)<=0)section.height=presetForSection(sectionId,preset).height||540;storeCanonicalSection(sectionId,section,preset);}
function activeSection(){return state.sectionModel.views[state.activeSectionId];}
function selectedElement(){return activeSection()?.elements.find(item=>item.id===state.selectedElementId)||null;}
function sectionOptions(){
 const list=SECTION_DEFS.map(def=>({id:def.id,label:def.label}));
 (C.customSections||[]).forEach((entry,index)=>list.push({id:'custom-'+String(entry.id||index),label:entry.title||'Sección personalizada '+(index+1),visible:entry.visible!==false}));
 return list;
}
function syncSlideSelect(){
 const select=$('slideSelect');if(!select)return;
 const options=sectionOptions();
 select.innerHTML=options.map((opt,i)=>'<option value="'+esc(opt.id)+'"'+(opt.id===state.activeSectionId?' selected':'')+'>Diapositiva '+(i+1)+': '+esc(opt.label)+' ('+(i+1)+'/'+options.length+')</option>').join('');
}
/* Grupo A-5: al renombrar una sección propia, su nombre se actualiza en
 * las listas sin recargar y sin reconstruir el panel (reconstruirlo
 * mientras se escribe haría perder el cursor). La miniatura se actualiza
 * con una pequeña espera para no recargarla con cada letra. */
let customSectionNameThumbTimer=null;
function refreshCustomSectionName(customIndex){
 const entry=(C.customSections||[])[customIndex];if(!entry)return;
 const id='custom-'+String(entry.id||customIndex);
 const label=entry.title||'Sección personalizada '+(customIndex+1);
 syncSlideSelect();
 const sectionBtn=document.querySelector('[data-section-id="'+CSS.escape(id)+'"]');
 const labelNode=sectionBtn?sectionBtn.querySelector('span:not(.rail-section-num)'):null;
 if(labelNode)labelNode.textContent=label;
 clearTimeout(customSectionNameThumbTimer);
 customSectionNameThumbTimer=setTimeout(()=>{window.AlchemistPublicRenderer?.refreshThumbnail?.(id);},400);
}
function selectedItems(){const section=activeSection();if(!section)return [];return (section.elements||[]).filter(item=>selectedIds.includes(item.id));}
function setSelection(ids){
 const section=activeSection(),valid=(section?.elements||[]).map(item=>item.id);
 selectedIds=(ids||[]).filter(id=>valid.includes(id));
 state.selectedElementId=selectedIds[0]||null;
 const stage=$('canvas-stage');
 if(stage){stage.querySelectorAll('[data-el-id]').forEach(el=>{const on=selectedIds.includes(el.dataset.elId);el.classList.toggle('is-selected',on);el.classList.toggle('is-multi-selected',on&&selectedIds.length>1&&el.dataset.elId!==state.selectedElementId);});}
 $('panel').querySelectorAll('[data-layer]').forEach(layer=>layer.classList.toggle('is-selected',selectedIds.includes(layer.dataset.layer)));
 if(state.selectedElementId){const item=selectedElement(),node=stage?.querySelector('[data-el-id="'+CSS.escape(state.selectedElementId)+'"]');if(item&&node)addCanvasSelectionControls(stage,node,item);}else{stage?.querySelectorAll('.canvas-selection-controls').forEach(el=>el.remove());}syncPublicDeleteButton();
 renderInspector();
}
function layerListMarkup(){
 const section=activeSection();if(!section)return '';
 return '<div class="layer-list"><strong>Capas</strong>'+section.elements.slice().sort((a,b)=>(b.zIndex||0)-(a.zIndex||0)).map(item=>'<div class="layer-item '+(selectedIds.includes(item.id)?'is-selected':'')+(item.locked===true?' is-locked':'')+'"><button type="button" class="layer-select" data-layer="'+esc(item.id)+'" title="Seleccionar capa">'+uiIcon(item.visible===false?'hide':'eye')+'<span>'+esc(item.name||item.type)+(item.groupId?' ▣':'')+'</span><span>'+(item.visible===false?'○':'◉')+'</span></button><span class="layer-actions"><button type="button" data-layer-action="up" data-layer-id="'+esc(item.id)+'" title="Subir capa" aria-label="Subir capa">↑</button><button type="button" data-layer-action="down" data-layer-id="'+esc(item.id)+'" title="Bajar capa" aria-label="Bajar capa">↓</button><button type="button" data-layer-action="hide" data-layer-id="'+esc(item.id)+'" title="'+(item.visible===false?'Mostrar capa':'Ocultar capa')+'" aria-label="'+(item.visible===false?'Mostrar capa':'Ocultar capa')+'">'+(item.visible===false?'○':'◉')+'</button><button type="button" data-layer-action="lock" data-layer-id="'+esc(item.id)+'" title="'+(item.locked===true?'Desbloquear capa':'Bloquear capa')+'" aria-label="'+(item.locked===true?'Desbloquear capa':'Bloquear capa')+'">'+(item.locked===true?'🔒':'🔓')+'</button><button type="button" class="danger" data-layer-action="delete" data-layer-id="'+esc(item.id)+'" title="Eliminar capa" aria-label="Eliminar capa">'+uiIcon('delete')+'</button></span></div>').join('')+'</div>';
}
/* Paso 8 — nueva sectionListMarkup para admin/script.js (comprobación de sintaxis).
   Reemplaza la función entera que hoy devuelve solo los botones de sección. */
function sectionListMarkup(){
 const options=sectionOptions();
 const customIds=new Set((C.customSections||[]).map((entry,index)=>'custom-'+String(entry.id||index)));
 const rows=options.map((opt,i)=>{
  const isCustom=customIds.has(opt.id);
  const btn='<button type="button" class="rail-section-btn'+(opt.id===state.activeSectionId?' is-active':'')+'" data-section-id="'+esc(opt.id)+'"><span class="rail-section-num">'+(i+1)+'</span><span>'+esc(opt.label)+(isCustom&&opt.visible===false?' · oculta':'')+'</span></button>';
  if(!isCustom)return '<div class="rail-section-row">'+btn+'</div>';
  return '<div class="rail-section-row">'+btn+'<span class="rail-section-actions"><button type="button" class="small" data-section-up="'+esc(opt.id)+'" title="Subir sección" aria-label="Subir sección">↑</button><button type="button" class="small" data-section-down="'+esc(opt.id)+'" title="Bajar sección" aria-label="Bajar sección">↓</button><button type="button" class="small" data-section-duplicate="'+esc(opt.id)+'" title="Duplicar sección" aria-label="Duplicar sección">⧉</button><button type="button" class="small danger" data-section-delete="'+esc(opt.id)+'" title="Borrar sección" aria-label="Borrar sección">🗑</button></span></div>';
 }).join('');
 return '<div class="rail-sections">'+rows+sectionEditorMarkup()+heroCarouselEditorMarkup()+heroSlidesEditorMarkup()+heroHeaderEditorMarkup()+actionButtonEditorMarkup()+reservationsEditorMarkup()+eventVideoEditorMarkup()+'</div>';
}
function reservationsEditorMarkup(){
 if(state.activeSectionId==='reservations'){
  const res=C.reservations||{};
  return '<div class="rail-section-editor"><strong>Reservas · Online dating</strong><p class="rail-note">Sin registro ni pago: el botón abre WhatsApp.</p><label>Título<input data-path="reservations.title" value="'+esc(res.title||'')+'"></label><label>Texto<input data-path="reservations.text" value="'+esc(res.text||'')+'"></label><label>Servicio<input data-path="reservations.service" value="'+esc(res.service||'')+'"></label><label>Duración<input data-path="reservations.duration" value="'+esc(res.duration||'')+'"></label><label>Detalles<input data-path="reservations.details" value="'+esc(res.details||'')+'"></label><label>Texto del botón<input data-path="reservations.buttonLabel" value="'+esc(res.buttonLabel||'')+'"></label></div>';
 }
 return '';
}
function eventVideoEditorMarkup(){
 if(state.activeSectionId!=='events'&&state.activeSectionId!=='identity')return '';
 const list=state.activeSectionId==='events'?C.events:C.identity;
 return '<div class="rail-section-editor"><strong>Vídeos · '+(state.activeSectionId==='events'?'Eventos':'Identidad')+'</strong><p class="rail-note">Pega el enlace de Vimeo o YouTube de cada uno. Si está vacío, se sigue viendo la foto.</p>'+(Array.isArray(list)?list.map((item,i)=>'<label>'+esc(item.title||('Elemento '+(i+1)))+'<input data-path="'+state.activeSectionId+'.'+i+'.video" value="'+esc(item.video||'')+'" placeholder="https://vimeo.com/… o YouTube"></label>').join(''):'')+'</div>';
}
function copySelected(){
 const items=selectedItems();if(!items.length)return false;
 clipboardItems=items.map(item=>{const copy=JSON.parse(JSON.stringify(item));delete copy.binding;delete copy.contentBinding;delete copy.linkBinding;return copy;});
 toast(items.length>1?items.length+' elementos copiados.':'Elemento copiado.');
 return true;
}
function pasteClipboard(){
 if(!clipboardItems?.length)return false;
 const section=activeSection();if(!section)return false;
 const pasted=clipboardItems.map(copy=>{const item={...JSON.parse(JSON.stringify(copy)),id:'el-'+Date.now()+'-'+Math.random().toString(36).slice(2,7),name:(copy.name||'Elemento')+' copia',x:Number(copy.x||0)+24,y:Number(copy.y||0)+24,zIndex:Math.max(0,...section.elements.map(x=>x.zIndex||0))+1};section.elements.push(item);return item;});
 setSelection(pasted.map(item=>item.id));
 commitSnapshot();render();return true;
}
function initHeaderControls(){
 const select=$('slideSelect');
 if(select&&!select.dataset.bound){select.dataset.bound='true';select.addEventListener('change',()=>{const id=select.value;if(!id||id===state.activeSectionId)return;hydrateSectionFromThumbnail(id);state.activeSectionId=id;selectedIds=[];state.selectedElementId=null;render();});}
 const zoomOut=$('zoomOutTop'),zoomIn=$('zoomInTop');
 if(zoomOut&&!zoomOut.dataset.bound){zoomOut.dataset.bound='true';zoomOut.addEventListener('click',()=>applyCanvasZoom(state.zoom-.1));}
 if(zoomIn&&!zoomIn.dataset.bound){zoomIn.dataset.bound='true';zoomIn.addEventListener('click',()=>applyCanvasZoom(state.zoom+.1));}
 const zoomInputTop=$('zoomInputTop');if(zoomInputTop&&!zoomInputTop.dataset.bound){zoomInputTop.dataset.bound='true';zoomInputTop.addEventListener('change',()=>{const v=Number(zoomInputTop.value);if(Number.isFinite(v))applyCanvasZoom(Math.min(2.5,Math.max(.25,v/100)));});}
}
function moveLayer(id,dir){const section=activeSection();if(!section)return;const sorted=section.elements.slice().sort((a,b)=>(a.zIndex||0)-(b.zIndex||0));const i=sorted.findIndex(x=>x.id===id);const j=i+dir;if(i<0||j<0||j>=sorted.length)return;const tmp=sorted[i].zIndex;sorted[i].zIndex=sorted[j].zIndex;sorted[j].zIndex=tmp;}
function duplicateElement(item){if(!item)return null;const section=activeSection();const copy={...item,id:'el-'+Date.now()+'-'+Math.random().toString(36).slice(2,7),name:(item.name||'Elemento')+' copia',x:Number(item.x||0)+24,y:Number(item.y||0)+24,zIndex:Math.max(0,...(section?.elements||[]).map(x=>x.zIndex||0))+1};delete copy.binding;delete copy.contentBinding;delete copy.linkBinding;if(item.layoutDesktop)copy.layoutDesktop={...item.layoutDesktop};if(item.layoutMobile)copy.layoutMobile={...item.layoutMobile};saveDeviceGeometry(copy);section?.elements.push(copy);state.selectedElementId=copy.id;return copy;}
/* Paso 4A — Borrar bien: una sola vía para borrar (botón de Propiedades,
 * botón de Capas y teclado Supr/Backspace). Elementos con enlace: se ocultan
 * (visible=false), no se eliminan ni se vacía su contenido, para no perder
 * datos reales de content.json y para que la plantilla no los resucite como
 * caja vacía al recargar (el elemento oculto sigue en la sección, con su
 * rol, así que applyPresetFallback no lo vuelve a añadir). Se recupera con
 * Mostrar (Propiedades o Capas) o con Ctrl+Z. Elementos sin enlace: se
 * eliminan del array de la sección. No borra: en modo Público, marcadores
 * ligados con fondo público (Paso 2B), ni elementos bloqueados. */
function deleteSelected(){
 const section=activeSection();if(!section)return false;
 const items=selectedItems();if(!items.length)return false;
 if(state.canvasMode==='public'){toast('En la vista pública no se puede borrar. Vuelve a Editar.');return false;}
 let targets=items.filter(it=>it.locked!==true);
 const lockedCount=items.length-targets.length;
 if(!targets.length){if(lockedCount)toast('El elemento está bloqueado. Desbloquéalo para borrarlo.');return false;}
 const bound=targets.filter(it=>it.binding||it.contentBinding);
 if(bound.length||targets.length>1){
  const msg=bound.length?('Se ocultará '+(bound.length===1?'este elemento ligado a la página':'estos '+bound.length+' elementos ligados a la página')+'. Su contenido se guarda y se puede volver a mostrar con Mostrar o con Ctrl+Z.'):'Se eliminarán '+targets.length+' elementos. Se pueden recuperar con Ctrl+Z.';
  if(!confirm(msg))return false;
 }
 const idsToDelete=new Set(targets.filter(it=>!(it.binding||it.contentBinding)).map(x=>x.id));
 targets.forEach(it=>{if(it.binding||it.contentBinding)it.visible=false;});
 if(idsToDelete.size)section.elements=section.elements.filter(x=>!idsToDelete.has(x.id));
 selectedIds=selectedIds.filter(id=>!targets.some(t=>t.id===id));
 state.selectedElementId=selectedIds[0]||null;
 syncSectionsToContent();
 commitSnapshot();
 render();
 toast((bound.length?'Elemento oculto. Ctrl+Z para recuperarlo.':'Elemento eliminado. Ctrl+Z para recuperarlo.')+(lockedCount?' ('+lockedCount+' bloqueado(s) no se tocaron.)':''));
 return true;
}
function distributeLayers(axis){const section=activeSection();if(!section)return;const selected=selectedItems().filter(x=>x.visible!==false&&!x.isBackground);const items=selected.length>=3?selected:section.elements.filter(x=>x.visible!==false&&!x.isBackground);if(items.length<3)return;const horizontal=axis==='h';const sorted=items.slice().sort((a,b)=>(horizontal?Number(a.x||0)+Number(a.width||0)/2:Number(a.y||0)+Number(a.height||0)/2)-(horizontal?Number(b.x||0)+Number(b.width||0)/2:Number(b.y||0)+Number(b.height||0)/2));const first=sorted[0],last=sorted[sorted.length-1];const firstC=horizontal?Number(first.x||0)+Number(first.width||0)/2:Number(first.y||0)+Number(first.height||0)/2;const lastC=horizontal?Number(last.x||0)+Number(last.width||0)/2:Number(last.y||0)+Number(last.height||0)/2;const step=(lastC-firstC)/(sorted.length-1);sorted.forEach((item,i)=>{const c=firstC+step*i;if(horizontal)item.x=Math.round(c-Number(item.width||0)/2);else item.y=Math.round(c-Number(item.height||0)/2);});}
function schedulePublicPreviewRefresh(sectionId=state.activeSectionId){
 if(!window.AlchemistPublicRenderer||!sectionId)return;
 clearTimeout(publicPreviewTimers.get(sectionId));
 const timer=setTimeout(()=>{
  publicPreviewTimers.delete(sectionId);
  if(window.AlchemistPublicRenderer?.refreshThumbnail)window.AlchemistPublicRenderer.refreshThumbnail(sectionId);
  else window.AlchemistPublicRenderer?.refresh();
 },180);
 publicPreviewTimers.set(sectionId,timer);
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
function vimeoEmbed(value){
 const bare=String(value||'').trim();
 if(/^\d{5,12}$/.test(bare))return 'https://player.vimeo.com/video/'+bare+'?playsinline=1';
 try{const url=new URL(value);const host=url.hostname.replace(/^www\./,'').toLowerCase();
  if(host==='vimeo.com'||host==='player.vimeo.com'){
   const id=(url.pathname.match(/\/(?:video\/)?(\d+)/)||[])[1]||'';
   return /^\d{5,12}$/.test(id)?'https://player.vimeo.com/video/'+id+'?playsinline=1':'';
  }
 }catch(_){return '';}
 return '';
}
function videoEmbed(value){
 const yt=youtubeEmbed(value);if(yt)return yt;
 return vimeoEmbed(value);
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
 if(item.isBackground)return '<div class="canvas-element-content" aria-hidden="true"></div>';
 if(item.type==='image'){
  const src=viewImageSrc(item);
  let body=src?'<img data-canvas-asset src="'+esc(src)+'" alt="'+esc(item.name||'Imagen')+'" draggable="false" loading="eager" decoding="async"><span class="canvas-asset-error" hidden>No se pudo cargar la imagen</span>':'<span class="canvas-asset-empty">Selecciona una imagen o pega una URL válida</span>';
  if(item.content)body+='<span class="canvas-image-caption">'+esc(item.content)+'</span>';
  return body;
 }
 if(item.type==='video'){
  const src=resolveAssetUrl(item.src),embed=src?videoEmbed(src):'';
  return embed?'<iframe class="canvas-video-frame" src="'+esc(embed)+'" title="'+esc(item.name||'Vídeo')+'" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe>':src?'<video data-canvas-asset src="'+esc(src)+'" controls playsinline preload="metadata"></video><span class="canvas-asset-error" hidden>No se pudo cargar el vídeo. Comprueba el formato o los permisos del recurso.</span>':'<div class="canvas-video-placeholder">Vídeo<br><small>Añade una URL de YouTube, Vimeo, MP4 o WebM</small></div>';
 }
 if(item.type==='pdf'){
  const src=resolveAssetUrl(item.src);
  return src?'<iframe class="canvas-pdf-frame" src="'+esc(src)+'" title="'+esc(item.name||'Documento PDF')+'" loading="lazy"></iframe>':'<div class="canvas-video-placeholder">Documento PDF<br><small>Añade la URL del documento</small></div>';
 }
 if(item.type==='shape'){const t=String(item.shapeText||'');return '<div class="canvas-element-content canvas-shape-text">'+esc(t)+'</div>';}
 if(item.type==='button'){const _br=Number.isFinite(Number(item.borderRadius))?Math.max(0,Math.min(60,Number(item.borderRadius))):null;return '<span class="'+esc(buttonClasses(item))+'"'+(_br!==null?' style="border-radius:'+_br+'px"':'')+'>'+esc(item.content||'Botón')+'</span>';}
 if(item.type==='icon'){const path=ICON_PATHS[item.icon]||ICON_PATHS.star;return '<span class="canvas-icon"><svg viewBox="0 0 24 24" style="width:100%;height:100%;fill:currentColor" aria-hidden="true">'+path+'</svg></span>';}
 if(item.type==='emoji')return '<span class="canvas-emoji">'+esc(item.content||'✨')+'</span>';
 if(item.type==='widget'){
  const kind=['card','quote','cta','counter'].includes(item.widgetKind)?item.widgetKind:'card';
  const title=esc(item.content||'Título'),text=esc(item.widgetText||''),label=esc(item.buttonLabel||'Saber más'),btn='<span class="'+esc(buttonClasses(item))+'">'+label+'</span>';
  if(kind==='quote')return '<div class="canvas-widget canvas-widget-quote"><div class="canvas-widget-text">“'+text+'”</div><div class="canvas-widget-title">— '+title+'</div></div>';
  if(kind==='cta')return '<div class="canvas-widget canvas-widget-cta"><div class="canvas-widget-title">'+title+'</div>'+(text?'<div class="canvas-widget-text">'+text+'</div>':'')+btn+'</div>';
  if(kind==='counter')return '<div class="canvas-widget canvas-widget-counter"><div class="canvas-widget-number">'+title+'</div><div class="canvas-widget-text">'+text+'</div></div>';
  return '<div class="canvas-widget canvas-widget-card"><div class="canvas-widget-title">'+title+'</div>'+(text?'<div class="canvas-widget-text">'+text+'</div>':'')+btn+'</div>';
 }
 const isPlaceholder=!String(item.content??'').trim();
 return '<div class="canvas-element-content'+(isPlaceholder?' is-placeholder':'')+'"'+(isPlaceholder?' data-placeholder="true"':'')+'>'+esc(item.content||item.name||'Texto')+'</div>';
}
function mediaSignatureFor(item){return JSON.stringify([item.type,item.src??'',item.content??'',item.name??'',item.shapeKind??'',item.shapeText??'',item.backgroundImage??'',item.icon??'',item.buttonStyle??'',item.widgetKind??'',item.widgetText??'',item.buttonLabel??'',item.borderRadius??'',item.borderWidth??'',item.borderColor??'',item.link??'',item.buttonSize??'',item.buttonShadow??'',item.buttonShape??'',item.linkBinding??'',item.filter??'',item.groupId??'',item.filterBrightness??1,item.filterContrast??1,item.filterSaturation??1,item.filterBlur??0,item.boxShadow??'',item.letterSpacing??0,item.borderRadius??'',item.borderWidth??0]);}
function elementMarkup(item){
 const bg=item.backgroundMode==='color'?'':backgroundAsset(item),bgColor=safeColor(item.backgroundColor,'transparent'),legacyBackground=safeBackground(item.background);
 const common='data-el-id="'+esc(item.id)+'" data-media-signature="'+esc(mediaSignatureFor(item))+'" data-background-asset="'+esc(bg)+'" data-background-state="'+(bg?'loading':'empty')+'" style="left:'+Number(item.x||0)+'px;top:'+Number(item.y||0)+'px;width:'+Math.max(1,Number(item.width||1))+'px;height:'+Math.max(1,Number(item.height||1))+'px;z-index:'+Number(item.zIndex||1)+';opacity:'+Math.max(0,Math.min(1,Number(item.opacity??1)))+';transform:rotate('+Number(item.rotation||0)+'deg);display:'+(item.visible===false?'none':'flex')+';color:'+esc(safeColor(item.color,'#ffffff'))+';background-color:'+esc(bgColor)+';'+(legacyBackground?'background:'+esc(legacyBackground)+';':'')+(bg?'background-image:url(&quot;'+esc(bg)+'&quot;);background-size:'+esc(item.backgroundSize||'cover')+';background-position:'+esc(item.backgroundPosition||'center')+';background-repeat:'+esc(item.backgroundRepeat||'no-repeat')+';':'')+'filter:'+esc(filterCssFor(item))+';font-family:'+esc(item.fontFamily||'inherit')+';font-size:'+Math.max(1,Number(item.fontSize||16))+'px;font-weight:'+esc(item.fontWeight||'400')+';font-style:'+esc(item.fontStyle==='italic'?'italic':'normal')+';text-decoration:'+esc(item.textDecoration==='underline'?'underline':'none')+';line-height:'+(Number.isFinite(Number(item.lineHeight))?Math.max(1,Math.min(2,Number(item.lineHeight))):1.2)+';text-align:'+esc(['left','center','right','justify'].includes(item.textAlign)?item.textAlign:'left')+';'+(letterSpacingCssFor(item)?'letter-spacing:'+letterSpacingCssFor(item)+';':'')+(boxShadowCssFor(item)?'box-shadow:'+boxShadowCssFor(item)+';':'')+(item.textShadow&&item.textShadow!=='none'?'text-shadow:'+textShadowCssFor(item)+';':'')+shapeStyleFor(item)+elementBorderCssFor(item)+'"';
 return '<div class="canvas-element '+(selectedIds.includes(item.id)?'is-selected':'')+(selectedIds.length>1&&selectedIds.includes(item.id)&&item.id!==state.selectedElementId?' is-multi-selected':'')+(item.locked===true?' is-locked':'')+'" data-locked="'+(item.locked===true?'true':'false')+'" '+common+'><div class="canvas-media-content">'+elementBodyMarkup(item)+'</div><span class="canvas-background-error" hidden>No se pudo cargar la imagen de fondo</span>'+''+'</div>';
}

const ICON_PATHS={
 select:'<path d="m5 3 14 10-6 1-3 6L5 3Z"/><path d="m12 14 4 6"/>',text:'<path d="M4 6V4h16v2M12 4v16M8 20h8"/>',
 image:'<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8.5" cy="9" r="1.5"/><path d="m21 15-5-5L5 20"/>',
 background:'<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 15h18M8 3v12"/>',video:'<rect x="3" y="5" width="14" height="14" rx="2"/><path d="m17 10 4-3v10l-4-3z"/>',
 pdf:'<path d="M6 2h9l5 5v15H6z"/><path d="M14 2v6h6M8 14h8M8 18h6"/>',shape:'<rect x="4" y="4" width="16" height="16" rx="2"/>',
 eye:'<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',edit:'<path d="m4 16.5-.8 4.3 4.3-.8L19.6 7.9a2.1 2.1 0 0 0-3-3L4 16.5Z"/><path d="m14.8 6.7 2.5 2.5"/>',
 section:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M8 4v16M3 10h5"/>',inspector:'<path d="M4 5h16M4 12h10M4 19h16"/><path d="M18 9v6"/>',
 undo:'<path d="M9 14 4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-2"/>',redo:'<path d="m15 14 5-5-5-5"/><path d="M20 9H10a6 6 0 0 0 0 12h2"/>',
 logout:'<path d="M10 17l5-5-5-5M15 12H3"/><path d="M12 3h7a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-7"/>',
 save:'<path d="M4 3h14l3 3v15H3V3z"/><path d="M7 3v6h10V3M7 21v-8h10v8"/>',
 duplicate:'<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/>',
 front:'<path d="m12 3 4 4h-3v8h-2V7H8z"/><path d="M5 13v7h14v-7"/>',back:'<path d="m12 21-4-4h3V9h2v8h3z"/><path d="M5 11V4h14v7"/>',
 hide:'<path d="M3 3l18 18"/><path d="M10.6 10.6a2 2 0 0 0 2.8 2.8"/><path d="M9.9 5.2A10.7 10.7 0 0 1 12 5c6.4 0 10 7 10 7a15 15 0 0 1-3.1 3.8M6.2 6.2C3.5 8 2 12 2 12s3.6 7 10 7c1.2 0 2.3-.2 3.3-.6"/>',
 eye:'<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
 delete:'<path d="M3 6h18M8 6V4h8v2m3 0-1 15H6L5 6"/><path d="M10 11v6m4-6v6"/>',close:'<path d="m6 6 12 12M18 6 6 18"/>',
 zoomIn:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="M10.5 7v7m-3.5-3.5h7M16 16l5 5"/>',zoomOut:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="M7 10.5h7m2 5.5 5 5"/>',
 fit:'<path d="M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5"/>',left:'<path d="M5 4v16M9 7h10v10H9z"/>',center:'<path d="M12 3v18M5 7h14v10H5z"/>',
 right:'<path d="M19 4v16M5 7h10v10H5z"/>',top:'<path d="M4 5h16M7 9h10v10H7z"/>',middle:'<path d="M3 12h18M7 5h10v14H7z"/>', bottom:'<path d="M4 19h16M7 5h10v10H7z"/>',
 star:'<path d="m12 2 3 6.6 7 .8-5.2 4.8 1.4 7L12 17.7 5.8 21.2l1.4-7L2 9.4l7-.8z"/>',
 heart:'<path d="M12 21C7 16.5 3 13 3 8.9 3 6 5.2 4 7.8 4c1.7 0 3.2.9 4.2 2.4C13 4.9 14.5 4 16.2 4 18.8 4 21 6 21 8.9c0 4.1-4 7.6-9 12.1Z"/>',
 bolt:'<path d="M13 2 4 14h6l-1 8 9-12h-6z"/>',
 check:'<path d="m4 12.5 5 5L20 6.5"/>',
 phone:'<path d="M5 3h4l2 5-2.5 1.5a12 12 0 0 0 5 5L15 12l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2Z"/>',
 mail:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
 pin:'<path d="M12 21s-7-5.5-7-11a7 7 0 0 1 14 0c0 5.5-7 11-7 11Z"/><circle cx="12" cy="10" r="2.5"/>',
 calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4m8-4v4"/>',
 music:'<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
 camera:'<path d="M3 7h3l2-2h8l2 2h3v13H3z"/><circle cx="12" cy="13" r="3.5"/>',
 gift:'<rect x="3" y="8" width="18" height="4"/><path d="M5 12v9h14v-9M12 8v13M12 8s-4 0-5.5-1.5C5 5 7 3 9 4s3 4 3 4Zm0 0s4 0 5.5-1.5C17 5 15 3 13 4s-3 4-3 4Z"/>',
 sparkles:'<path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="m19 15 .9 2.6 2.6.9-2.6.9-.9 2.6-.9-2.6-2.6-.9 2.6-.9z"/>',
 home:'<path d="m3 11 9-8 9 8"/><path d="M5 10v10h14V10"/>',
 user:'<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4.5-6 8-6s7 2 8 6"/>',
 cart:'<path d="M3 3h2l2.5 12h11L21 7H6"/><circle cx="9" cy="20" r="1.6"/><circle cx="17" cy="20" r="1.6"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
 instagram:'<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r="1.2"/>',
 facebook:'<path d="M14 8h2.5V4.5H14A4.5 4.5 0 0 0 9.5 9v2.5H7V15h2.5v6H13v-6h2.6l.4-3.5h-3V9c0-.6.4-1 1-1Z"/>',
 xSocial:'<path d="M4 4l7.2 9.3L4.4 20h2.6l5.4-5.4L17 20h4l-7.5-9.7L20.4 4h-2.6l-4.9 4.9L9 4Z"/>',
 youtube:'<rect x="2.5" y="6" width="19" height="12" rx="3.5"/><path d="M10.5 9.8v4.4l4-2.2Z" fill="#071329"/>',
 tiktok:'<path d="M15 3.5v9.2a3.3 3.3 0 1 1-2-3V6.2c.6.2 1.3.6 2 1.3Z"/><path d="M15 3.5c.8 2.6 2.3 4 4.8 4.4l-.3 2.4c-1.9-.3-3.4-1.2-4.5-2.6Z"/>',
 whatsapp:'<path d="M12 3a9 9 0 0 0-7.8 13.5L3 21l4.6-1.2A9 9 0 1 0 12 3Z"/><path d="M9 9.5c.5 2.5 2 4 4.5 4.5l1-1.5-2-.5-.5-1.5-1.5-.5Z" fill="#071329"/>',
 linkedin:'<rect x="3" y="3" width="18" height="18" rx="2"/><rect x="7" y="10" width="2.6" height="7" fill="#071329"/><circle cx="8.3" cy="7.4" r="1.4" fill="#071329"/><path d="M12 17v-4a2 2 0 0 1 4 0v4h-2.6v-3.6a.8.8 0 0 0-1.4-.6V17Z" fill="#071329"/>',
 arrowUp:'<path d="M12 3l7 7h-4v11H9V10H5Z"/>',
 arrowDown:'<path d="M12 21l-7-7h4V3h6v11h4Z"/>',
 arrowLeft:'<path d="M3 12l7-7v4h11v6H10v4Z"/>',
 arrowRight:'<path d="M21 12l-7 7v-4H3v-6h11V5Z"/>',
 refresh:'<path d="M20.5 12a8.5 8.5 0 1 1-2.6-6.1L20 8V3.5h-4.5l2 2.3A6.5 6.5 0 1 0 20.5 12Z"/>',
 circleIcon:'<circle cx="12" cy="12" r="9"/>',
 squareIcon:'<rect x="4" y="4" width="16" height="16" rx="2"/>',
 triangleIcon:'<path d="M12 4l9 16H3Z"/>',
 diamondIcon:'<path d="M12 3l7 9-7 9-7-9Z"/>',
 plus:'<path d="M10 3h4v7h7v4h-7v7h-4v-7H3v-4h7Z"/>',
 sun:'<circle cx="12" cy="12" r="4.5"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M19.1 4.9L17 7M7 17l-2.1 2.1Z"/>',
 moon:'<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5Z"/>',
 cloud:'<path d="M7 19a4 4 0 0 1-.6-7.9A5.5 5.5 0 0 1 17 10a3.5 3.5 0 0 1-.5 7Z"/>',
 rain:'<path d="M7 13a4 4 0 0 1-.6-7.9A5.5 5.5 0 0 1 17 4.5 3.5 3.5 0 0 1 16.5 12H7Z"/><path d="M8 16l-1 3M12 16l-1 3M16 16l-1 3"/>',
 leaf:'<path d="M5 19C5 9 11 4 20 4c0 9-5 15-15 15Zm0 0c3-5 7-8 11-9"/>',
 tree:'<path d="M12 2l5 7h-3l4 6H6l4-6H7Z"/><rect x="11" y="15" width="2" height="6"/>',
 coffee:'<path d="M5 8h12v6a5 5 0 0 1-5 5h-2a5 5 0 0 1-5-5Z"/><path d="M17 9h2a2.5 2.5 0 0 1 0 5h-2M7 5c0-1 1-1 1-2M12 5c0-1 1-1 1-2"/>',
 wine:'<path d="M7 3h10v5a5 5 0 0 1-4 4.9V19h3v2H8v-2h3v-6.1A5 5 0 0 1 7 8Z"/>',
 cake:'<path d="M4 13h16v6H4Z"/><path d="M6 13v-3h12v3M12 4v3M10 7h4"/>',
 apple:'<path d="M12 8c-4-2-8 1-8 6 0 4 3 7 5 7 1 0 1.5-.5 3-.5s2 .5 3 .5c2 0 5-3 5-7 0-5-4-8-8-6Z"/><path d="M12 8c0-2 1-3.5 3-4"/>',
 pizza:'<path d="M12 21L4 6a8 8 0 0 1 16 0Z"/><circle cx="10" cy="11" r="1.3"/><circle cx="14.5" cy="13" r="1.3"/><circle cx="12" cy="16.5" r="1.3"/>',
 guitar:'<path d="M14 4l6 6-2 2-6-6Z"/><rect x="9" y="9" width="3" height="10" transform="rotate(-45 10.5 14)"/><circle cx="7" cy="17" r="3.5"/>',
 brush:'<path d="M18 3l3 3-8 8-3-3Z"/><path d="M9 14L3 20l2 1 6-6"/>',
 palette:'<path d="M12 3a9 9 0 1 0 0 18c1.5 0 2.5-1 2.5-2.5 0-1.5-1-2-1-3.5S15 12 16.5 12H18a3 3 0 0 0 3-3c0-3.3-4-6-9-6Z"/><circle cx="7.5" cy="11" r="1.3" fill="#071329"/><circle cx="12" cy="7.5" r="1.3" fill="#071329"/><circle cx="16.5" cy="11" r="1.3" fill="#071329"/>',
 mic:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0h-2.5A4.5 4.5 0 0 1 12 15.5 4.5 4.5 0 0 1 7.5 11Z"/><rect x="11" y="18" width="2" height="3"/>',
 film:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M8 5v14M16 5v14M3 10h5M3 14h5M16 10h5M16 14h5"/>',
 bed:'<path d="M3 18v-8M3 14h18v4M6 14v-2a3 3 0 0 1 3-3h6a3 3 0 0 1 3 3v2"/><circle cx="7" cy="11" r="1.5"/>',
 lamp:'<path d="M9 3h6l3 8H6Z"/><path d="M12 11v8M8 21h8"/>',
 key:'<circle cx="8" cy="12" r="4.5"/><path d="M12 12h9M18 12v3M15 12v2"/>',
 book:'<path d="M4 4h7v16H4a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1Z"/><path d="M13 4h7a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-7Z"/>',
 box:'<path d="M12 3l9 5v9l-9 4-9-4V8Z"/><path d="M12 12l9-4M12 12L3 8M12 12v9"/>',
 users:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.5 3.5-5 6.5-5s5.7 1.5 6.5 5Z"/><circle cx="17" cy="9" r="2.8"/><path d="M16 14.5c2.8.3 4.7 1.7 5.5 4.5"/>',
 smile:'<circle cx="12" cy="12" r="9"/><circle cx="9" cy="10" r="1.4"/><circle cx="15" cy="10" r="1.4"/><path d="M8 14.5c1 1.6 2.4 2.3 4 2.3s3-.7 4-2.3Z"/>',
 hand:'<path d="M8 11V5.5a1.5 1.5 0 0 1 3 0V10m0-4.5v-1a1.5 1.5 0 0 1 3 0V10m0-3.5a1.5 1.5 0 0 1 3 0V12m0-2a1.5 1.5 0 0 1 3 0v4a7 7 0 0 1-7 7h-1a7 7 0 0 1-6-3.5L4 14a1.5 1.5 0 0 1 2.5-1.5L8 14Z"/>',
 brain:'<path d="M12 4a4 4 0 0 0-4 4 3 3 0 0 0-2 5.5A3.5 3.5 0 0 0 9 20c1 0 2-.5 3-1.5C13 19.5 14 20 15 20a3.5 3.5 0 0 0 3-6.5A3 3 0 0 0 16 8a4 4 0 0 0-4-4Z"/>',
 glasses:'<circle cx="7" cy="13" r="3.5"/><circle cx="17" cy="13" r="3.5"/><path d="M10.5 13h3M3.5 12L2 10M20.5 12L22 10"/>',
 cat:'<path d="M5 9l1.5-5L11 7h2l4.5-3L19 9c1 1.5 2 3 2 5a8 8 0 0 1-16 0c0-2 1-3.5 2-5Z"/><circle cx="9" cy="13" r="1.2"/><circle cx="15" cy="13" r="1.2"/><path d="M11 16h2"/>',
 dog:'<path d="M7 10c-2 0-3 2-3 4s1.5 3 3 3c.5 2 2 4 5 4s4.5-2 5-4c1.5 0 3-1 3-3s-1-4-3-4c-1-2-3-3-5-3s-4 1-5 3Z"/><circle cx="10" cy="13" r="1.2"/><circle cx="14" cy="13" r="1.2"/>',
 bird:'<path d="M4 16c4-1 6-4 6-8 3 0 6 2 6 5l4-1-3 3c-1 2-3 3-6 3Z"/><circle cx="14" cy="8" r="1"/>',
 fish:'<path d="M3 12c3-4 7-6 10-6 3 0 5 2 6 6-1 4-3 6-6 6-3 0-7-2-10-6Z"/><path d="M19 12l3-3v6Z"/><circle cx="9" cy="11" r="1"/>',
 paw:'<circle cx="12" cy="16" r="3.5"/><circle cx="7" cy="10" r="1.8"/><circle cx="12" cy="8.5" r="1.8"/><circle cx="17" cy="10" r="1.8"/>',
 car:'<path d="M4 13l1.5-5A2 2 0 0 1 7.4 6.5h9.2a2 2 0 0 1 1.9 1.5L20 13v5h-2.5v-2h-11V18H4Z"/><circle cx="8.5" cy="16" r="1.6"/><circle cx="15.5" cy="16" r="1.6"/>',
 bike:'<circle cx="6" cy="17" r="3.5"/><circle cx="18" cy="17" r="3.5"/><path d="M6 17l4-8h4l4 8M10 9l3 8M14 9l-2 3"/>',
 plane:'<path d="M21 15.5v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0v5l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L16 19v-5.5Z"/>',
 train:'<rect x="6" y="3" width="12" height="14" rx="3"/><circle cx="9.5" cy="17" r="1.6"/><circle cx="14.5" cy="17" r="1.6"/><path d="M6 12h12"/>',
 rocket:'<path d="M12 2c3 2 5 6 5 10l2.5 3-3 .5c-.8 2-2 3.5-4.5 4.5C9.5 19 8.3 17.5 7.5 15.5l-3-.5L7 12c0-4 2-8 5-10Z"/><circle cx="12" cy="9" r="2.2"/>',
 dollar:'<path d="M12 2v20M16.5 6.5C15.5 5 14 4.5 12 4.5c-2.5 0-4.5 1.5-4.5 3.5 0 5 9.5 2.5 9.5 7.5 0 2-2 3.5-5 3.5-2.5 0-4.5-1-5.5-2.5"/>',
 creditCard:'<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M3 10h18M6 15h4"/>',
 tag:'<path d="M3 3h8l10 10-8 8L3 11Z"/><circle cx="8" cy="8" r="1.8"/>',
 shoppingBag:'<path d="M6 8h12l-1 12H7Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
 percent:'<path d="M19 5L5 19"/><circle cx="7" cy="7" r="2.5"/><circle cx="17" cy="17" r="2.5"/>',
 alarm:'<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M5 3l2 2M19 3l-2 2"/>',
 hourglass:'<path d="M6 3h12l-6 8 6 8H6l6-8Z"/>',
 timer:'<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M10 3h4"/>',
 medicalCross:'<path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6Z"/>',
 pill:'<rect x="4" y="9" width="16" height="7" rx="3.5" transform="rotate(-45 12 12.5)"/><path d="M12 9l3 3"/>',
 shield:'<path d="M12 2l8 3v6c0 5-3.5 9-8 11-4.5-2-8-6-8-11V5Z"/>',
 activity:'<path d="M3 12h4l3-7 4 14 3-7h4"/>',
 wifi:'<path d="M3 9a13 13 0 0 1 18 0M6.5 12.5a8.5 8.5 0 0 1 11 0M10 16a4 4 0 0 1 4 0"/><circle cx="12" cy="19" r="1.6"/>',
 laptop:'<rect x="4" y="4" width="16" height="11" rx="1.5"/><path d="M2 18h20l-2-3H4Z"/>',
 smartphone:'<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><rect x="10.5" y="18.5" width="3" height="1.5" rx=".75"/>',
 globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
 bookOpen:'<path d="M12 6c-2-1.5-5-2-8-2v14c3 0 6 .5 8 2 2-1.5 5-2 8-2V4c-3 0-6 .5-8 2Z"/><path d="M12 6v14"/>',
 graduationCap:'<path d="M12 4L2 9l10 5 10-5Z"/><path d="M6 11.5V16c0 1.5 2.7 3 6 3s6-1.5 6-3v-4.5M21 9v5"/>',
 pencil:'<path d="M4 20l1-4L16.5 4.5a2.1 2.1 0 0 1 3 3L8 19Z"/><path d="M14 6l3 3"/>',
 ruler:'<rect x="2" y="9" width="20" height="6" rx="1"/><path d="M7 9v3M11 9v3M15 9v3M19 9v3"/>',
 trophy:'<path d="M8 4h8v5a4 4 0 0 1-8 0Z"/><path d="M8 5H4a4 4 0 0 0 4 5M16 5h4a4 4 0 0 1-4 5M12 13v4M8 20h8M10 17h4"/>',
 soccer:'<circle cx="12" cy="12" r="9"/><path d="M12 8l3 2-1 3.5h-4L9 10Z"/><path d="M12 3v5M20 10l-5 2M18 19l-4-3M6 19l4-3M4 10l5 2"/>',
 basketball:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18M6 6c4 3 8 9 9 14"/>',
 target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.8"/>',
 party:'<path d="M4 20h16M6 20l-1-8 8 3 8-3-1 8"/><path d="M12 12V4M12 4l3 1M12 4L9 5"/>',
 balloon:'<path d="M12 3a6 6 0 0 1 6 6c0 4-3 6-6 6s-6-2-6-6a6 6 0 0 1 6-6Z"/><path d="M12 15l-1 4 2 2"/>',
 crown:'<path d="M3 8l4 4 5-6 5 6 4-4-1.5 10h-15Z"/>',
 wand:'<rect x="4" y="17" width="14" height="2.5" rx="1.2" transform="rotate(-45 11 18.2)"/><path d="M18 3l1 2.5L21.5 6 19 7l-1 2.5L17 7l-2.5-.5L17 4Z"/>',
 potion:'<path d="M10 3h4v4l3 3v7a3 3 0 0 1-3 3h-4a3 3 0 0 1-3-3v-7l3-3Z"/><path d="M7 13h10"/>',
 crystal:'<path d="M12 2l5 6-5 14L7 8Z"/><path d="M7 8h10M12 2v20"/>',
 flame:'<path d="M12 2c1 4-4 6-4 11a5 5 0 0 0 10 0c0-2-1-3.5-2-5-.5 1.5-1.5 2-2.5 2C14 7 13 4 12 2Z"/>',
 button:'<rect x="3" y="7" width="18" height="10" rx="5"/><path d="M8 12h8"/>',
 emoji:'<circle cx="12" cy="12" r="9"/><circle cx="9" cy="10" r="1"/><circle cx="15" cy="10" r="1"/><path d="M8 15c1 1.5 2.5 2 4 2s3-.5 4-2"/>',
 widget:'<rect x="3" y="4" width="18" height="7" rx="2"/><rect x="3" y="13" width="8" height="7" rx="2"/><rect x="13" y="13" width="8" height="7" rx="2"/>'
};
function uiIcon(name){return '<svg class="ui-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">'+(ICON_PATHS[name]||ICON_PATHS.select)+'</svg>';}
/* ===== Fase 2: iconos ampliados, biblioteca, filtros con deslizadores, grupos, copiar estilo ===== */
let iconFilter={q:'',cat:'Todas'};
let copiedStyle=null;
const MEDIA_KEY='alchemist_media_library_v1';
function iconPreview(name){return '<svg viewBox="0 0 24 24" style="width:100%;height:100%;fill:currentColor" aria-hidden="true">'+(ICON_PATHS[name]||ICON_PATHS.star)+'</svg>';}
function iconMatches(entry){const v=entry[0],label=entry[1],cat=entry[2];if(iconFilter.cat!=='Todas'&&cat!==iconFilter.cat)return false;const q=iconFilter.q.trim().toLowerCase();if(!q)return true;return (label+' '+cat+' '+v).toLowerCase().includes(q);}
function iconGridItems(){return ICON_PICKER.filter(iconMatches).map(entry=>'<button type="button" class="icon-pick-btn" data-add-icon="'+esc(entry[0])+'" title="'+esc(entry[1])+' · '+esc(entry[2])+'">'+iconPreview(entry[0])+'<span>'+esc(entry[1])+'</span></button>').join('')||'<p class="rail-note">Sin resultados para esa búsqueda.</p>';}
function iconBrowserMarkup(){return '<div class="icon-browser"><input type="search" data-icon-search placeholder="Buscar icono… (ej. luna, flecha, corazón)" value="'+esc(iconFilter.q)+'" aria-label="Buscar icono"><select data-icon-category aria-label="Categoría de iconos"><option'+(iconFilter.cat==='Todas'?' selected':'')+'>Todas</option>'+ICON_CATEGORIES.map(pair=>'<option'+(iconFilter.cat===pair[0]?' selected':'')+'>'+esc(pair[0])+'</option>').join('')+'</select><div class="icon-grid" data-icon-grid>'+iconGridItems()+'</div><small class="rail-note">'+ICON_PICKER.length+' iconos · toca uno para añadirlo al lienzo.</small></div>';}
function iconPickerItems(){const item=selectedElement();return ICON_PICKER.filter(iconMatches).map(entry=>'<button type="button" class="icon-pick-btn'+((item?.icon||'star')===entry[0]?' is-active':'')+'" data-icon-pick="'+esc(entry[0])+'" title="'+esc(entry[1])+' · '+esc(entry[2])+'">'+iconPreview(entry[0])+'<span>'+esc(entry[1])+'</span></button>').join('')||'<p class="rail-note">Sin resultados para esa búsqueda.</p>';}
function iconPickerMarkup(item){return '<div class="icon-browser"><input type="search" data-icon-search placeholder="Buscar icono…" value="'+esc(iconFilter.q)+'" aria-label="Buscar icono"><select data-icon-category aria-label="Categoría de iconos"><option'+(iconFilter.cat==='Todas'?' selected':'')+'>Todas</option>'+ICON_CATEGORIES.map(pair=>'<option'+(iconFilter.cat===pair[0]?' selected':'')+'>'+esc(pair[0])+'</option>').join('')+'</select><div class="icon-grid" data-icon-picker-grid>'+iconPickerItems()+'</div></div>';}
function filterCssFor(item){if(!item)return 'none';const parts=[];if(item.filter&&item.filter!=='none')parts.push(item.filter);const b=Number(item.filterBrightness??1),c=Number(item.filterContrast??1),sv=Number(item.filterSaturation??1);if(Number.isFinite(b)&&b!==1)parts.push('brightness('+b+')');if(Number.isFinite(c)&&c!==1)parts.push('contrast('+c+')');if(Number.isFinite(sv)&&sv!==1)parts.push('saturate('+sv+')');const bl=Number(item.filterBlur??0);if(Number.isFinite(bl)&&bl>0)parts.push('blur('+bl+'px)');return parts.length?parts.join(' '):'none';}
function filterSlidersMarkup(item){const row=(prop,label,min,max,step,val)=>'<label>'+label+'<input type="range" min="'+min+'" max="'+max+'" step="'+step+'" data-prop="'+prop+'" value="'+val+'"><span>'+Math.round(val*100)+'%</span></label>';const blurVal=Number(item.filterBlur??0);return '<div class="filter-sliders">'+row('filterBrightness','Brillo',0.5,1.5,0.05,Number(item.filterBrightness??1))+row('filterContrast','Contraste',0.5,1.5,0.05,Number(item.filterContrast??1))+row('filterSaturation','Saturación',0,2,0.05,Number(item.filterSaturation??1))+'<label>Desenfoque<input type="range" min="0" max="10" step="0.5" data-prop="filterBlur" value="'+blurVal+'"><span>'+blurVal+' px</span></label></div>';}
function readMediaLibrary(){try{const l=JSON.parse(localStorage.getItem(MEDIA_KEY)||'[]');return Array.isArray(l)?l:[]}catch(_){return[];}}
function writeMediaLibrary(list){try{localStorage.setItem(MEDIA_KEY,JSON.stringify(list.slice(0,60)));return true;}catch(_){return false;}}
function recordMedia(url,name){if(!url||typeof url!=='string')return;const list=readMediaLibrary();if(list.some(x=>x.url===url))return;list.unshift({url:url,name:name||url.split('/').pop()||'Imagen',at:Date.now()});writeMediaLibrary(list);}
function collectMediaFromContent(){const found=new Map();const add=(url,name)=>{if(typeof url==='string'&&url.trim()&&!/^blob:/i.test(url))found.set(url.trim(),{url:url.trim(),name:name||url.trim().split('/').pop()||'Imagen',at:0});};(C.gallery||[]).forEach(u=>add(u,'Galería'));Object.values(state.sectionModel?.views||{}).forEach(sec=>(sec.elements||[]).forEach(el=>{if(el.src)add(el.src,el.name);if(el.backgroundImage)add(el.backgroundImage,el.name);}));return [...found.values()];}
function mediaLibraryItems(){const map=new Map();readMediaLibrary().forEach(x=>map.set(x.url,x));collectMediaFromContent().forEach(x=>{if(!map.has(x.url))map.set(x.url,x);});return [...map.values()].slice(0,60);}
function mediaFileName(url){const u=String(url||'');if(/^data:/i.test(u))return 'Imagen subida';const base=u.split('/').pop().split('?')[0];return base||'Imagen';}
function mediaLibraryMarkup(){const items=mediaLibraryItems();if(!items.length)return '<div class="media-library-empty">Aún no hay imágenes guardadas. Sube una imagen y quedará aquí para reutilizarla.</div>';return '<div class="media-library">'+items.map(x=>{const file=mediaFileName(x.url);const name=String(x.name||file||'Imagen');return '<div class="media-item"><img src="'+esc(x.url)+'" alt="'+esc(name)+'" loading="lazy"><span class="media-item-name" title="'+esc(name)+'">'+esc(name)+'</span><span class="media-item-desc" title="'+esc(file)+'">'+esc(file)+'</span><span class="media-item-actions"><button type="button" data-library-insert="'+esc(x.url)+'" data-library-name="'+esc(name)+'" title="Usar esta imagen">Usar</button><button type="button" data-library-remove="'+esc(x.url)+'" title="Quitar de la biblioteca">×</button></span></div>';}).join('')+'</div><button type="button" class="small" data-library-upload>Subir imagen a la biblioteca</button>';}
function styleSnapshot(item){return {fontFamily:item.fontFamily,fontSize:item.fontSize,fontWeight:item.fontWeight,fontStyle:item.fontStyle,textDecoration:item.textDecoration,lineHeight:item.lineHeight,letterSpacing:item.letterSpacing,color:item.color,backgroundColor:item.backgroundColor,borderRadius:item.borderRadius,borderWidth:item.borderWidth,borderColor:item.borderColor,buttonStyle:item.buttonStyle,buttonSize:item.buttonSize,buttonShadow:item.buttonShadow,buttonShape:item.buttonShape,boxShadow:item.boxShadow,filter:item.filter,filterBrightness:item.filterBrightness,filterContrast:item.filterContrast,filterSaturation:item.filterSaturation,filterBlur:item.filterBlur,opacity:item.opacity};}
function applyStyleSnapshot(item,snap){if(!item||!snap)return;Object.keys(snap).forEach(k=>{if(snap[k]!==undefined)item[k]=snap[k];});}
async function drawIconSvg(ctx,item,w,h){try{const path=ICON_PATHS[item.icon]||ICON_PATHS.star;const color=safeColor(item.color,'#ffffff');const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="'+color+'">'+path+'</svg>';const img=new Image();await new Promise((res,rej)=>{img.onload=res;img.onerror=rej;img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);});ctx.drawImage(img,0,0,w,h);return true;}catch(_){return false;}}

const FONT_OPTIONS=[['inherit','Heredada'],['Playfair Display','Playfair Display · serif elegante'],['Cormorant Garamond','Cormorant Garamond · serif elegante'],['Cinzel','Cinzel · serif clásica'],['Libre Baskerville','Libre Baskerville · serif'],['Lora','Lora · serif'],['Merriweather','Merriweather · serif'],['Crimson Text','Crimson Text · serif'],['Bitter','Bitter · serif'],['DM Serif Display','DM Serif Display · serif'],['Abril Fatface','Abril Fatface · display'],['Montserrat','Montserrat · moderna'],['Poppins','Poppins · moderna'],['Manrope','Manrope · moderna'],['Rubik','Rubik · moderna'],['Work Sans','Work Sans · moderna'],['Archivo','Archivo · moderna'],['Nunito Sans','Nunito Sans · moderna'],['Raleway','Raleway · moderna'],['Fira Sans','Fira Sans · moderna'],['IBM Plex Sans','IBM Plex Sans · moderna'],['Source Sans 3','Source Sans 3 · moderna'],['Space Grotesk','Space Grotesk · moderna'],['Urbanist','Urbanist · moderna'],['Lato','Lato · moderna'],['Great Vibes','Great Vibes · manuscrita'],['Special Elite','Special Elite · máquina de escribir'],['Brush Script MT','Manuscrita · sistema'],['Bebas Neue','Bebas Neue · display'],['Anton','Anton · display'],['Oswald','Oswald · display'],['Barlow Condensed','Barlow Condensed · display'],['IBM Plex Mono','IBM Plex Mono · monoespaciada'],['Courier New','Courier New · monoespaciada']];
const BRAND_FONTS=FONT_OPTIONS.map(function(o){return o[0];}).filter(function(v){return v!=='inherit';});
const SHAPE_KINDS=[['rect','Rectángulo'],['rounded','Redondeado'],['circle','Círculo'],['triangle','Triángulo'],['diamond','Rombo'],['star','Estrella'],['arrow','Flecha'],['line','Línea']];
const SHAPE_CLIPS={triangle:'polygon(50% 0,100% 100%,0 100%)',diamond:'polygon(50% 0,100% 50%,50% 100%,0 50%)',star:'polygon(50% 0,61% 35%,98% 35%,68% 57%,79% 91%,50% 70%,21% 91%,32% 57%,2% 35%,39% 35%)',arrow:'polygon(0 35%,55% 35%,55% 15%,100% 50%,55% 85%,55% 65%,0 65%)'};
const NEW_SHAPE_CLIPS={pentagon:'polygon(50% 0,100% 38%,81% 100%,19% 100%,0 38%)',hexagon:'polygon(25% 0,75% 0,100% 50%,75% 100%,25% 100%,0 50%)',octagon:'polygon(30% 0,70% 0,100% 30%,100% 70%,70% 100%,30% 100%,0 70%,0 30%)',trapezoid:'polygon(20% 0,80% 0,100% 100%,0 100%)',parallelogram:'polygon(25% 0,100% 0,75% 100%,0 100%)',cross:'polygon(35% 0,65% 0,65% 35%,100% 35%,100% 65%,65% 65%,65% 100%,35% 100%,35% 65%,0 65%,0 35%,35% 35%)',heart:'polygon(50% 30%,66% 10%,84% 4%,100% 18%,100% 40%,50% 96%,0 40%,0 18%,16% 4%,34% 10%)',bolt:'polygon(58% 0,28% 55%,48% 55%,38% 100%,74% 42%,52% 42%)',shield:'polygon(50% 0,100% 12%,100% 55%,50% 100%,0 55%,0 12%)',badge:'polygon(50% 0,61% 28%,88% 12%,76% 40%,100% 50%,76% 60%,88% 88%,61% 72%,50% 100%,39% 72%,12% 88%,24% 60%,0 50%,24% 40%,12% 12%,39% 28%)',droplet:'polygon(50% 0,82% 32%,100% 58%,100% 76%,76% 100%,24% 100%,0 76%,0 58%,18% 32%)',cloud:'polygon(28% 2%,46% 0,58% 8%,72% 0,86% 10%,100% 28%,100% 62%,88% 86%,72% 100%,58% 92%,42% 100%,26% 92%,10% 100%,0 78%,0 42%,10% 22%,14% 10%)',sun:'polygon(50% 0,57% 30%,78% 8%,70% 34%,96% 22%,74% 46%,100% 50%,74% 54%,96% 78%,70% 66%,78% 92%,57% 70%,50% 100%,43% 70%,22% 92%,30% 66%,4% 78%,26% 54%,0 50%,26% 46%,4% 22%,30% 34%,22% 8%,43% 30%)',flower:'polygon(50% 0,62% 22%,84% 8%,78% 34%,100% 50%,78% 66%,84% 92%,62% 78%,50% 100%,38% 78%,16% 92%,22% 66%,0 50%,22% 34%,16% 8%,38% 22%)',arrowLeft:'polygon(100% 35%,45% 35%,45% 15%,0 50%,45% 85%,45% 65%,100% 65%)',arrowUp:'polygon(35% 100%,35% 45%,15% 45%,50% 0,85% 45%,65% 45%,65% 100%)',arrowDown:'polygon(35% 0,35% 55%,15% 55%,50% 100%,85% 55%,65% 55%,65% 0)',doubleArrow:'polygon(15% 35%,35% 35%,35% 15%,65% 15%,65% 35%,85% 35%,100% 50%,85% 65%,65% 65%,65% 85%,35% 85%,35% 65%,15% 65%,0 50%)',chevron:'polygon(0 0,55% 0,100% 50%,55% 100%,0 100%,45% 50%)',chevronLeft:'polygon(100% 0,45% 0,0 50%,45% 100%,100% 100%,55% 50%)',ribbon:'polygon(0 0,85% 0,100% 50%,85% 100%,0 100%,12% 50%)',ribbonLeft:'polygon(100% 0,15% 0,0 50%,15% 100%,100% 100%,88% 50%)',tag:'polygon(15% 0,100% 0,100% 100%,15% 100%,0 50%)',pennant:'polygon(0 0,100% 50%,0 100%)',banner:'polygon(0 0,100% 0,100% 100%,50% 72%,0 100%)',speech:'polygon(0 0,100% 0,100% 78%,62% 78%,50% 100%,42% 78%,0 78%)',speechRound:'polygon(8% 0,92% 0,100% 8%,100% 70%,64% 70%,52% 100%,44% 70%,0 70%,0 8%)',semicircle:'polygon(0 100%,0 55%,8% 30%,25% 10%,50% 0,75% 10%,92% 30%,100% 55%,100% 100%)'};
/* Formas nuevas (28) estilo GoDaddy Studio: se guardan en item.shapeVariant
   (campo libre) con shapeKind='rounded' de base, porque la validación del
   servidor (api/admin.js, que no se toca) solo admite 8 shapeKind. */
const FIGURE_GROUPS=[["Básicas", [["rect", "Rectángulo"], ["rounded", "Redondeado"], ["circle", "Círculo"], ["triangle", "Triángulo"], ["diamond", "Rombo"], ["star", "Estrella"], ["line", "Línea"], ["variant:pentagon", "Pentágono"], ["variant:hexagon", "Hexágono"], ["variant:octagon", "Octágono"], ["variant:trapezoid", "Trapecio"], ["variant:parallelogram", "Paralelogramo"], ["variant:cross", "Cruz"]]], ["Flechas", [["arrow", "Flecha →"], ["variant:arrowLeft", "Flecha ←"], ["variant:arrowUp", "Flecha ↑"], ["variant:arrowDown", "Flecha ↓"], ["variant:doubleArrow", "Flecha doble ↔"], ["variant:chevron", "Chevrón →"], ["variant:chevronLeft", "Chevrón ←"]]], ["Cintas y etiquetas", [["variant:ribbon", "Cinta →"], ["variant:ribbonLeft", "Cinta ←"], ["variant:tag", "Etiqueta"], ["variant:pennant", "Banderín"], ["variant:banner", "Pancarta"]]], ["Símbolos", [["variant:heart", "Corazón"], ["variant:bolt", "Rayo"], ["variant:shield", "Escudo"], ["variant:badge", "Sello"], ["variant:droplet", "Gota"], ["variant:cloud", "Nube"], ["variant:sun", "Sol"], ["variant:flower", "Flor"]]], ["Diálogo", [["variant:speech", "Bocadillo"], ["variant:speechRound", "Bocadillo redondo"], ["variant:semicircle", "Semicírculo"]]]];
function shapeClipFor(item){if(!item)return '';if(item.shapeVariant&&NEW_SHAPE_CLIPS[item.shapeVariant])return NEW_SHAPE_CLIPS[item.shapeVariant];return SHAPE_CLIPS[item.shapeKind]||'';}
function figureValueFor(item){if(!item)return 'rounded';if(item.shapeVariant&&NEW_SHAPE_CLIPS[item.shapeVariant])return 'variant:'+item.shapeVariant;const k=item.shapeKind||'rounded';return k==='square'?'rect':k;}
function textShadowCssFor(item){if(!item)return '';if(item.textShadow==='soft')return '0 2px 6px rgba(0,0,0,.55)';if(item.textShadow==='strong')return '0 3px 10px rgba(0,0,0,.8)';return '';}
/* Acabado Adobe: sombra de caja y espaciado de letras por elemento. */
function boxShadowCssFor(item){if(!item)return '';if(item.boxShadow==='soft')return '0 4px 14px rgba(0,0,0,.25)';if(item.boxShadow==='medium')return '0 10px 24px rgba(0,0,0,.45)';if(item.boxShadow==='strong')return '0 18px 40px rgba(0,0,0,.6)';return '';}
function letterSpacingCssFor(item){const v=Number(item&&item.letterSpacing);return Number.isFinite(v)&&v!==0?v+'em':'';}
function textDecorationCssFor(item){return item&&item.textDecoration==='underline'?'underline':'';}
function lineHeightCssFor(item){const v=Number(item&&item.lineHeight);return Number.isFinite(v)?String(Math.max(1,Math.min(2,v))):'';}
function elementBorderCssFor(item){if(!item||item.type==='shape'||item.type==='button')return '';let out='';const br=Number(item.borderRadius);if(Number.isFinite(br)&&br>0)out+='border-radius:'+Math.max(0,Math.min(200,br))+'px;';const bw=Number(item.borderWidth);if(Number.isFinite(bw)&&bw>0)out+='border:'+Math.max(0,Math.min(20,bw))+'px solid '+safeColor(item.borderColor,'#ffffff')+';';return out;}
const SITE_SECTION_LINKS=[['#hero','Inicio (hero)'],['#welcome','Bienvenida'],['#video','Vídeo'],['#marketing','Marketing'],['#events','Eventos'],['#collection','Colección'],['#identity','Identidad'],['#play','Cómo jugar'],['#subscribe','Suscripción'],['#reservations','Reservas'],['#contact','Contacto']];
function deriveLinkType(item){if(!item)return 'none';if(item.linkType&&['none','external','section','action','whatsapp'].includes(item.linkType))return item.linkType;const l=String(item.link||'').trim();if(!l)return item.linkAction?'action':'none';if(l.charAt(0)==='#')return 'section';return 'external';}
const TEXT_STYLE_PRESETS=[['title','Título grande'],['subtitle','Subtítulo'],['body','Texto normal'],['caption','Nota pequeña'],['quote','Cita']];
function applyTextStylePreset(item,preset){if(preset==='title'){item.fontSize=48;item.fontWeight='800';item.fontStyle='normal';}else if(preset==='subtitle'){item.fontSize=28;item.fontWeight='600';item.fontStyle='normal';}else if(preset==='body'){item.fontSize=18;item.fontWeight='400';item.fontStyle='normal';}else if(preset==='caption'){item.fontSize=14;item.fontWeight='400';item.fontStyle='normal';}else if(preset==='quote'){item.fontSize=24;item.fontWeight='400';item.fontStyle='italic';}}
const BUTTON_STYLE_VARIANTS=[['','Color del estilo'],['rose','Rosa'],['green','Verde'],['purple','Morado'],['blue','Azul'],['red','Rojo'],['outline','Borde dorado']];
const BUTTON_STYLES=[['gold','Dorado'],['dark','Oscuro'],['light','Claro con borde'],['ghost','Fantasma']];
const ICON_CATEGORIES=[
['Formas y símbolos',['star','heart','sparkles','circleIcon','squareIcon','triangleIcon','diamondIcon','plus']],
['Redes sociales',['instagram','facebook','xSocial','youtube','tiktok','whatsapp','linkedin']],
['Flechas y dirección',['arrowUp','arrowDown','arrowLeft','arrowRight','refresh','bolt','check']],
['Naturaleza y clima',['sun','moon','cloud','rain','leaf','tree']],
['Comida y bebida',['coffee','wine','cake','apple','pizza']],
['Música y arte',['music','guitar','brush','palette','mic','film']],
['Hogar y objetos',['home','bed','lamp','key','book','box']],
['Personas y cuerpo',['user','users','smile','hand','brain','glasses']],
['Animales',['cat','dog','bird','fish','paw']],
['Transporte',['car','bike','plane','train','rocket']],
['Dinero y compras',['cart','dollar','creditCard','tag','shoppingBag','percent']],
['Tiempo y calendario',['calendar','clock','alarm','hourglass','timer']],
['Salud',['medicalCross','pill','shield','activity']],
['Tecnología',['camera','wifi','laptop','smartphone','globe']],
['Educación',['bookOpen','graduationCap','pencil','ruler']],
['Deportes',['trophy','soccer','basketball','target']],
['Fiesta y celebración',['gift','party','balloon','crown']],
['Magia y alquimia',['wand','potion','crystal','flame']],
['Contacto',['phone','mail','pin']],
];
const ICON_PICKER=[
['star','Estrella','Formas y símbolos'],
['heart','Corazón','Formas y símbolos'],
['sparkles','Brillos','Formas y símbolos'],
['circleIcon','Círculo','Formas y símbolos'],
['squareIcon','Cuadrado','Formas y símbolos'],
['triangleIcon','Triángulo','Formas y símbolos'],
['diamondIcon','Rombo','Formas y símbolos'],
['plus','Más','Formas y símbolos'],
['instagram','Instagram','Redes sociales'],
['facebook','Facebook','Redes sociales'],
['xSocial','X (red social)','Redes sociales'],
['youtube','YouTube','Redes sociales'],
['tiktok','TikTok','Redes sociales'],
['whatsapp','WhatsApp','Redes sociales'],
['linkedin','LinkedIn','Redes sociales'],
['arrowUp','Flecha arriba','Flechas y dirección'],
['arrowDown','Flecha abajo','Flechas y dirección'],
['arrowLeft','Flecha izquierda','Flechas y dirección'],
['arrowRight','Flecha derecha','Flechas y dirección'],
['refresh','Actualizar','Flechas y dirección'],
['bolt','Rayo','Flechas y dirección'],
['check','Palomita','Flechas y dirección'],
['sun','Sol','Naturaleza y clima'],
['moon','Luna','Naturaleza y clima'],
['cloud','Nube','Naturaleza y clima'],
['rain','Lluvia','Naturaleza y clima'],
['leaf','Hoja','Naturaleza y clima'],
['tree','Árbol','Naturaleza y clima'],
['coffee','Café','Comida y bebida'],
['wine','Copa de vino','Comida y bebida'],
['cake','Pastel','Comida y bebida'],
['apple','Manzana','Comida y bebida'],
['pizza','Pizza','Comida y bebida'],
['music','Música','Música y arte'],
['guitar','Guitarra','Música y arte'],
['brush','Pincel','Música y arte'],
['palette','Paleta de arte','Música y arte'],
['mic','Micrófono','Música y arte'],
['film','Cine','Música y arte'],
['home','Casa','Hogar y objetos'],
['bed','Cama','Hogar y objetos'],
['lamp','Lámpara','Hogar y objetos'],
['key','Llave','Hogar y objetos'],
['book','Libro','Hogar y objetos'],
['box','Caja','Hogar y objetos'],
['user','Persona','Personas y cuerpo'],
['users','Personas','Personas y cuerpo'],
['smile','Cara feliz','Personas y cuerpo'],
['hand','Mano','Personas y cuerpo'],
['brain','Cerebro','Personas y cuerpo'],
['glasses','Lentes','Personas y cuerpo'],
['cat','Gato','Animales'],
['dog','Perro','Animales'],
['bird','Pájaro','Animales'],
['fish','Pez','Animales'],
['paw','Huella','Animales'],
['car','Auto','Transporte'],
['bike','Bicicleta','Transporte'],
['plane','Avión','Transporte'],
['train','Tren','Transporte'],
['rocket','Cohete','Transporte'],
['cart','Carrito','Dinero y compras'],
['dollar','Dólar','Dinero y compras'],
['creditCard','Tarjeta','Dinero y compras'],
['tag','Etiqueta','Dinero y compras'],
['shoppingBag','Bolsa de compras','Dinero y compras'],
['percent','Porcentaje','Dinero y compras'],
['calendar','Calendario','Tiempo y calendario'],
['clock','Reloj','Tiempo y calendario'],
['alarm','Alarma','Tiempo y calendario'],
['hourglass','Reloj de arena','Tiempo y calendario'],
['timer','Temporizador','Tiempo y calendario'],
['medicalCross','Cruz médica','Salud'],
['pill','Pastilla','Salud'],
['shield','Escudo','Salud'],
['activity','Pulso','Salud'],
['camera','Cámara','Tecnología'],
['wifi','Wi-Fi','Tecnología'],
['laptop','Laptop','Tecnología'],
['smartphone','Celular','Tecnología'],
['globe','Mundo','Tecnología'],
['bookOpen','Libro abierto','Educación'],
['graduationCap','Birrete','Educación'],
['pencil','Lápiz','Educación'],
['ruler','Regla','Educación'],
['trophy','Trofeo','Deportes'],
['soccer','Fútbol','Deportes'],
['basketball','Básquetbol','Deportes'],
['target','Diana','Deportes'],
['gift','Regalo','Fiesta y celebración'],
['party','Fiesta','Fiesta y celebración'],
['balloon','Globo','Fiesta y celebración'],
['crown','Corona','Fiesta y celebración'],
['wand','Varita mágica','Magia y alquimia'],
['potion','Poción','Magia y alquimia'],
['crystal','Cristal','Magia y alquimia'],
['flame','Llama','Magia y alquimia'],
['phone','Teléfono','Contacto'],
['mail','Correo','Contacto'],
['pin','Ubicación','Contacto'],
];
const EMOJI_PICKER=['✨','⭐','❤️','🔥','🎉','🎵','📸','🎁','🌟','💡','🚀','🌙','☀️','🌸','🍀','💎','🎯','🏠','📞','✉️','📅','⏰','😊','👍'];
const WIDGET_KINDS=[['card','Tarjeta'],['quote','Cita / testimonio'],['cta','Llamada a la acción'],['counter','Contador']];
function buttonClassFor(style){return ['gold','dark','light','ghost'].includes(style)?style:'gold';}
function buttonVariantClassFor(item){const v=item&&item.buttonStyleVariant;return ['rose','green','purple','blue','red','outline'].includes(v)?'canvas-button-'+v:'';}
const BUTTON_SIZES=[['small','Chico'],['medium','Mediano'],['large','Grande']];
const BUTTON_SHADOWS=[['none','Sin sombra'],['soft','Sombra suave'],['strong','Sombra fuerte']];
const BUTTON_SHAPES=[['pill','Redondo'],['soft','Esquinas suaves'],['square','Cuadrado']];
function buttonClasses(item){const style=buttonClassFor(item?.buttonStyle);const size=['small','medium','large'].includes(item?.buttonSize)?item.buttonSize:'medium';const shadow=['none','soft','strong'].includes(item?.buttonShadow)?item.buttonShadow:'soft';const shape=['pill','soft','square'].includes(item?.buttonShape)?item.buttonShape:'square';const variantClass=buttonVariantClassFor(item);return 'canvas-button canvas-button-'+style+' canvas-button-size-'+size+' canvas-button-shadow-'+shadow+' canvas-button-shape-'+shape+(variantClass?' '+variantClass:'');}
function shapeStyleFor(item){
 if(!item||item.type!=='shape')return '';
 const kind=item.shapeKind||'rounded';let out='';
 if(kind==='circle')out+='border-radius:50%;';
 else if(kind==='rounded')out+='border-radius:'+Math.max(0,Math.min(200,Number(item.borderRadius??18)))+'px;';
 else out+='border-radius:'+Math.max(0,Math.min(200,Number(item.borderRadius||0)))+'px;';
 const clip=shapeClipFor(item);if(clip)out+='clip-path:'+clip+';';
 const bw=Math.max(0,Math.min(20,Number(item.borderWidth||0)));
 if(bw>0)out+='border:'+bw+'px solid '+safeColor(item.borderColor,'#ffffff')+';';
 return out;
}

function renderInspector(){
 const item=selectedElement(),host=$('inspector-content');if(!host)return;
 if(!item){host.innerHTML='<p class="inspector-empty">Selecciona un elemento del lienzo para editar sus propiedades.</p>';return;}
 const weights=[['400','Regular'],['500','Medio'],['600','Seminegrita'],['700','Negrita'],['800','Extra negrita']];
 const weightOptions=weights.map(([value,label])=>'<option value="'+value+'" '+(String(item.fontWeight||'400')===value?'selected':'')+'>'+label+'</option>').join('');
 const alignOptions=['left','center','right','justify'].map(value=>'<option value="'+value+'" '+((item.textAlign||'left')===value?'selected':'')+'>'+value+'</option>').join('');
 host.innerHTML=(editPublicActive()?((item.binding||item.contentBinding)?'<p class="rail-note">Este elemento está ligado a la página pública: su posición la decide la página. Edita su contenido, letra, tamaño, color, espaciado y sombra.</p>':'<p class="rail-note">Este elemento va al final de la sección, en el orden de las capas, como en la página pública. Su posición X/Y no se usa.</p>'):'')+'<label>Nombre interno (no se ve)<input data-prop="name" value="'+esc(item.name||'')+'"></label><label>'+(['text','button','emoji','widget'].includes(item.type)?'Texto que se ve en la página':'Contenido')+'<textarea data-prop="content">'+esc(item.content||'')+'</textarea></label>'+
 (['image','video','pdf'].includes(item.type)?'<label>Archivo o URL<input data-prop="src" value="'+esc(item.src||'')+'" placeholder="/assets/imagen.webp o URL pública"></label>':'')+
 (item.type==='image'?'<div class="image-tools"><button type="button" class="small" data-image-tool="crop">✂ Recortar imagen</button><button type="button" class="small" data-image-tool="remove-bg-ai">✨ Quitar fondo (IA)</button><button type="button" class="small" data-image-tool="remove-bg">Quitar fondo (simple)</button><small>La IA quita fondos de fotos complejas en el navegador; la primera vez descarga el modelo (~40 MB). La opción simple solo quita fondos de un color parecido.</small></div>':'')+'<div class="property-grid"><label>X<input type="number" data-prop="x" value="'+Number(item.x||0)+'"><input type="range" min="0" max="960" step="1" data-prop="x" value="'+Number(item.x||0)+'" aria-label="Posición X"></label><label>Y<input type="number" data-prop="y" value="'+Number(item.y||0)+'"><input type="range" min="0" max="1080" step="1" data-prop="y" value="'+Number(item.y||0)+'" aria-label="Posición Y"></label><label>Ancho<input type="number" min="1" data-prop="width" value="'+Number(item.width||1)+'"><input type="range" min="1" max="960" step="1" data-prop="width" value="'+Number(item.width||1)+'" aria-label="Ancho"></label><label>Alto<input type="number" min="1" data-prop="height" value="'+Number(item.height||1)+'"><input type="range" min="1" max="1080" step="1" data-prop="height" value="'+Number(item.height||1)+'" aria-label="Alto"></label><label>Rotación<input type="number" data-prop="rotation" value="'+Number(item.rotation||0)+'"><input type="range" min="-180" max="180" step="1" data-prop="rotation" value="'+Number(item.rotation||0)+'" aria-label="Rotación en grados"></label><label>Opacidad<input type="number" min="0" max="1" step=".05" data-prop="opacity" value="'+Number(item.opacity??1)+'"><input type="range" min="0" max="1" step=".05" data-prop="opacity" value="'+Number(item.opacity??1)+'" aria-label="Opacidad"></label><label>Filtro<select data-prop="filter">'+[['none','Ninguno'],['grayscale(1)','Blanco y negro'],['sepia(1)','Sepia'],['blur(2px)','Desenfoque suave'],['brightness(1.25)','Más brillo'],['contrast(1.25)','Más contraste']].map(([v,l])=>'<option value="'+v+'" '+((item.filter||'none')===v?'selected':'')+'>'+l+'</option>').join('')+'</select></label>'+filterSlidersMarkup(item)+'<label>Tamaño texto<input type="number" min="8" max="120" data-prop="fontSize" value="'+Number(item.fontSize||16)+'"><input type="range" min="8" max="120" step="1" data-prop="fontSize" value="'+Number(item.fontSize||16)+'" aria-label="Tamaño de texto"></label><label>Color<input type="color" data-prop="color" value="'+(/^#[0-9a-f]{6}$/i.test(item.color||'')?item.color:'#ffffff')+'"></label></div>'+
 '<section class="device-layout" aria-label="Diseño por dispositivo"><strong>Diseño por dispositivo</strong><p class="rail-note">Estás en '+(state.device==='mobile'?'Móvil':'Escritorio')+'. La posición y el tamaño que cambies aquí solo se guardan para este dispositivo; en el otro dispositivo el elemento queda como estaba.</p><button type="button" class="small" data-device-copy>Copiar este diseño al otro dispositivo</button></section>'+'<section class="background-editor" aria-label="Configuración de fondo"><div class="background-editor-head"><strong>Fondo del elemento</strong><span class="background-editor-note">Color e imagen independientes</span></div><div class="background-mode-tabs" role="tablist" aria-label="Modo de fondo"><button type="button" data-background-mode="color" aria-pressed="'+((item.backgroundMode||'color')==='color'?'true':'false')+'">Color sólido</button><button type="button" data-background-mode="image" aria-pressed="'+(item.backgroundMode==='image'?'true':'false')+'">Imagen</button></div><div data-background-panel="color" '+(item.backgroundMode==='image'?'hidden':'')+'><div class="background-palette" aria-label="Paleta rápida">'+['#071329','#0B1F3A','#18345B','#294B78','#526D99','#D4A900','#EDBD4C','#F4E9D0','#FFFFFF','#8C3452','#426B5A','#6B4CA5'].map(color=>'<button type="button" class="background-swatch" data-background-color="'+color+'" style="background:'+color+'" aria-label="Usar color '+color+'" aria-pressed="'+(String(item.backgroundColor||'').toLowerCase()===color.toLowerCase()?'true':'false')+'"></button>').join('')+'</div><div class="background-color-row"><input type="color" data-background-color-picker value="'+(/^#[0-9a-f]{6}$/i.test(item.backgroundColor||'')?item.backgroundColor:'#071329')+'" aria-label="Selector de color"><input data-prop="backgroundColor" value="'+esc(item.backgroundColor||'transparent')+'" placeholder="#071329 o rgb(7,19,41)" aria-label="Color HEX o RGB"></div><small class="background-editor-note">El color se aplica inmediatamente y se conserva al cambiar de modo.</small></div><div class="background-image-fields" data-background-panel="image" '+(item.backgroundMode==='image'?'':'hidden')+'><label>URL de imagen<input data-prop="backgroundImage" value="'+esc(item.backgroundImage||'')+'" placeholder="https://… o /assets/fondo.webp"></label><div class="background-image-actions"><label class="upload-button" for="background-image-upload">'+(item.backgroundImage?'Cambiar':'Subir imagen')+'</label><input id="background-image-upload" data-background-upload type="file" accept=".jpg,.jpeg,.png,.webp,.gif,image/jpeg,image/png,image/webp,image/gif" hidden><button type="button" class="small" data-background-clear-image>Eliminar</button></div><label>Tamaño de imagen<select data-prop="backgroundSize"><option value="cover" '+((item.backgroundSize||'cover')==='cover'?'selected':'')+'>Cubrir</option><option value="contain" '+(item.backgroundSize==='contain'?'selected':'')+'>Contener</option><option value="auto" '+(item.backgroundSize==='auto'?'selected':'')+'>Original</option></select></label><label>Posición de imagen<select data-prop="backgroundPosition"><option value="center" '+((item.backgroundPosition||'center')==='center'?'selected':'')+'>Centro</option><option value="top" '+(item.backgroundPosition==='top'?'selected':'')+'>Arriba</option><option value="bottom" '+(item.backgroundPosition==='bottom'?'selected':'')+'>Abajo</option><option value="left" '+(item.backgroundPosition==='left'?'selected':'')+'>Izquierda</option><option value="right" '+(item.backgroundPosition==='right'?'selected':'')+'>Derecha</option></select></label></div><label>Estilo de fondo CSS (opcional)<input data-prop="background" value="'+esc(item.background||'')+'" placeholder="linear-gradient(...)"></label></section>'+'<label>Familia tipográfica<select data-prop="fontFamily">'+FONT_OPTIONS.map(([value,label])=>'<option value="'+value+'" '+(String(item.fontFamily||'inherit')===value?'selected':'')+' style="font-family:'+(value==='inherit'?'inherit':value)+',sans-serif">'+label+'</option>').join('')+(FONT_OPTIONS.some(([value])=>String(item.fontFamily||'inherit')===value)?'':'<option value="'+esc(item.fontFamily||'')+'" selected>'+esc(item.fontFamily||'')+'</option>')+'</select></label>'+'<label>Peso tipográfico<select data-prop="fontWeight">'+weightOptions+'</select></label><label>Alineación del texto<select data-prop="textAlign">'+alignOptions+'</select></label><label>Estilo tipográfico<select data-prop="fontStyle"><option value="normal" '+((item.fontStyle||'normal')==='normal'?'selected':'')+'>Normal</option><option value="italic" '+(item.fontStyle==='italic'?'selected':'')+'>Cursiva</option></select></label>'+'<div class="text-style-row" aria-label="Estilo de texto directo"><span>Estilo directo</span><button type="button" class="small text-toggle" data-text-toggle="bold" aria-pressed="'+(String(item.fontWeight||'400')==='700'?'true':'false')+'"><b>B</b></button><button type="button" class="small text-toggle" data-text-toggle="italic" aria-pressed="'+(item.fontStyle==='italic'?'true':'false')+'"><i>I</i></button><button type="button" class="small text-toggle" data-text-toggle="underline" aria-pressed="'+(item.textDecoration==='underline'?'true':'false')+'"><u>U</u></button></div>'+'<label>Interlineado (espacio entre líneas)<input type="number" min="1" max="2" step="0.05" data-prop="lineHeight" value="'+(Number.isFinite(Number(item.lineHeight))?Number(item.lineHeight):1.2)+'"><input type="range" min="1" max="2" step="0.05" data-prop="lineHeight" value="'+(Number.isFinite(Number(item.lineHeight))?Number(item.lineHeight):1.2)+'" aria-label="Interlineado"></label>'+'<label>Estilo de texto<select data-text-style-preset><option value="">Elegir estilo…</option>'+TEXT_STYLE_PRESETS.map(([v,l])=>'<option value="'+v+'">'+l+'</option>').join('')+'</select></label><label>Sombra de texto<select data-prop="textShadow">'+[['none','Sin sombra'],['soft','Sombra suave'],['strong','Sombra fuerte']].map(([v,l])=>'<option value="'+v+'" '+((item.textShadow||'none')===v?'selected':'')+'>'+l+'</option>').join('')+'</select></label>'+'<label>Espaciado de letras (em)<input type="number" min="-0.05" max="0.3" step="0.01" data-prop="letterSpacing" value="'+Number(item.letterSpacing||0)+'"><input type="range" min="-0.05" max="0.3" step="0.01" data-prop="letterSpacing" value="'+Number(item.letterSpacing||0)+'" aria-label="Espaciado de letras"></label>'+'<section class="adobe-finish" aria-label="Acabado Adobe"><strong>Acabado Adobe</strong><label>Sombra del elemento<select data-prop="boxShadow">'+[['none','Sin sombra'],['soft','Suave'],['medium','Media'],['strong','Fuerte']].map(([v,l])=>'<option value="'+v+'" '+((item.boxShadow||'none')===v?'selected':'')+'>'+l+'</option>').join('')+'</select></label><label>Degradado de fondo<select data-prop="background">'+[['','Sin degradado'],['linear-gradient(135deg,#b8860b,#edbd4c)','Dorado'],['linear-gradient(135deg,#0b1f3a,#294b78)','Azul oscuro'],['linear-gradient(135deg,#000000,rgba(0,0,0,0))','Negro a transparente'],['linear-gradient(90deg,#b8860b,#1b315e)','Dorado a azul']].map(([v,l])=>'<option value="'+v+'" '+((item.background||'')===v?'selected':'')+'>'+l+'</option>').join('')+'</select></label>'+(item.type!=='shape'&&item.type!=='button'?'<label>Trazo (grosor px)<input type="number" min="0" max="20" data-prop="borderWidth" value="'+Number(item.borderWidth||0)+'"><input type="range" min="0" max="20" step="1" data-prop="borderWidth" value="'+Number(item.borderWidth||0)+'" aria-label="Grosor del trazo"></label><label>Color del trazo<input type="color" data-prop="borderColor" value="'+(/^#[0-9a-f]{6}$/i.test(item.borderColor||'')?item.borderColor:'#ffffff')+'"></label><label>Esquinas redondeadas (px)<input type="number" min="0" max="200" data-prop="borderRadius" value="'+Number(item.borderRadius||0)+'"><input type="range" min="0" max="200" step="1" data-prop="borderRadius" value="'+Number(item.borderRadius||0)+'" aria-label="Esquinas redondeadas"></label>':'')+'</section>'+''+
 (item.type==='shape'?'<label>Figura<select data-shape-figure>'+FIGURE_GROUPS.map(([g,opts])=>'<optgroup label="'+g+'">'+opts.map(([v,l])=>'<option value="'+v+'" '+(figureValueFor(item)===v?'selected':'')+'>'+l+'</option>').join('')+'</optgroup>').join('')+'</select></label><label>Radio de borde<input type="number" min="0" max="200" data-prop="borderRadius" value="'+Number(item.borderRadius??18)+'"><input type="range" min="0" max="200" step="1" data-prop="borderRadius" value="'+Number(item.borderRadius??18)+'" aria-label="Radio de borde"></label><label>Grosor de borde<input type="number" min="0" max="20" data-prop="borderWidth" value="'+Number(item.borderWidth||0)+'"><input type="range" min="0" max="20" step="1" data-prop="borderWidth" value="'+Number(item.borderWidth||0)+'" aria-label="Grosor de borde"></label><label>Color de borde<input type="color" data-prop="borderColor" value="'+(/^#[0-9a-f]{6}$/i.test(item.borderColor||'')?item.borderColor:'#ffffff')+'"></label><label>Texto dentro de la forma<textarea data-prop="shapeText" placeholder="Escribe dentro de la forma…">'+esc(item.shapeText||'')+'</textarea></label><small class="rail-note">Doble clic en la forma para escribir dentro, como en PowerPoint. La letra, el tamaño y el color se cambian arriba.</small><div class="shape-image-tools"><strong>Imagen dentro de la forma</strong><span class="rail-note">La imagen se recorta con la forma.'+(item.backgroundImage?' Imagen puesta.':' Sin imagen.')+'</span><label class="upload-button" for="shape-image-upload">'+(item.backgroundImage?'Cambiar imagen':'Poner imagen dentro')+'</label><input id="shape-image-upload" data-shape-image-upload type="file" accept=".jpg,.jpeg,.png,.webp,.gif,image/jpeg,image/png,image/webp,image/gif" hidden>'+(item.backgroundImage?'<button type="button" class="small" data-shape-image-clear>Quitar imagen</button>':'')+'</div>':'')
 +(item.type==='button'?'<label>Estilo de botón<select data-prop="buttonStyle">'+BUTTON_STYLES.map(([v,l])=>'<option value="'+v+'" '+((item.buttonStyle||'gold')===v?'selected':'')+'>'+l+'</option>').join('')+'</select></label><label>Color del botón<select data-prop="buttonStyleVariant">'+BUTTON_STYLE_VARIANTS.map(([v,l])=>'<option value="'+v+'" '+((item.buttonStyleVariant||'')===v?'selected':'')+'>'+l+'</option>').join('')+'</select></label><label>Forma del botón<select data-prop="buttonShape">'+BUTTON_SHAPES.map(([v,l])=>'<option value="'+v+'" '+((item.buttonShape||'square')===v?'selected':'')+'>'+l+'</option>').join('')+'</select></label><label>Tamaño del botón<select data-prop="buttonSize">'+BUTTON_SIZES.map(([v,l])=>'<option value="'+v+'" '+((item.buttonSize||'medium')===v?'selected':'')+'>'+l+'</option>').join('')+'</select></label><label>Sombra del botón<select data-prop="buttonShadow">'+BUTTON_SHADOWS.map(([v,l])=>'<option value="'+v+'" '+((item.buttonShadow||'soft')===v?'selected':'')+'>'+l+'</option>').join('')+'</select></label><label>Destino del botón<select data-prop="linkType">'+[['none','Sin enlace'],['external','Página web externa'],['section','Sección del sitio'],['whatsapp','WhatsApp (número de Contacto)'],['action','Acción dentro del sitio']].map(([v,l])=>'<option value="'+v+'" '+((item.linkType||deriveLinkType(item))===v?'selected':'')+'>'+l+'</option>').join('')+'</select></label>'+((item.linkType||deriveLinkType(item))==='external'?'<label>Dirección web<input data-prop="link" value="'+esc(item.link||'')+'" placeholder="https://…"></label>':'')+((item.linkType||deriveLinkType(item))==='section'?'<label>Sección del sitio<select data-prop="link">'+SITE_SECTION_LINKS.map(([v,l])=>'<option value="'+v+'" '+((item.link||'#welcome')===v?'selected':'')+'>'+l+'</option>').join('')+'</select></label>':'')+((item.linkType||deriveLinkType(item))==='action'?'<label>Acción<select data-prop="linkAction">'+[['top','Ir arriba'],['video','Ver el vídeo'],['back','Volver atrás']].map(([v,l])=>'<option value="'+v+'" '+((item.linkAction||'top')===v?'selected':'')+'>'+l+'</option>').join('')+'</select></label>':'')+'<label>Radio de borde<input type="number" min="0" max="60" data-prop="borderRadius" value="'+Number(item.borderRadius??18)+'"><input type="range" min="0" max="60" step="1" data-prop="borderRadius" value="'+Number(item.borderRadius??18)+'" aria-label="Radio de borde"></label>':'')
 +(item.type==='icon'?'<label>Icono</label>'+iconPickerMarkup(item):'')
 +(item.type==='emoji'?'<div class="emoji-picker" aria-label="Elegir emoji">'+EMOJI_PICKER.map(e=>'<button type="button" data-emoji-pick="'+e+'" aria-label="Elegir emoji '+e+'">'+e+'</button>').join('')+'</div>':'')
 +(item.type==='widget'?'<label>Tipo de widget<select data-prop="widgetKind">'+WIDGET_KINDS.map(([v,l])=>'<option value="'+v+'" '+((item.widgetKind||'card')===v?'selected':'')+'>'+l+'</option>').join('')+'</select></label><label>Texto del widget<textarea data-prop="widgetText">'+esc(item.widgetText||'')+'</textarea></label><label>Texto del botón<input data-prop="buttonLabel" value="'+esc(item.buttonLabel||'Saber más')+'"></label><label>Forma del botón<select data-prop="buttonShape">'+BUTTON_SHAPES.map(([v,l])=>'<option value="'+v+'" '+((item.buttonShape||'square')===v?'selected':'')+'>'+l+'</option>').join('')+'</select></label><label>Tamaño del botón<select data-prop="buttonSize">'+BUTTON_SIZES.map(([v,l])=>'<option value="'+v+'" '+((item.buttonSize||'medium')===v?'selected':'')+'>'+l+'</option>').join('')+'</select></label><label>Sombra del botón<select data-prop="buttonShadow">'+BUTTON_SHADOWS.map(([v,l])=>'<option value="'+v+'" '+((item.buttonShadow||'soft')===v?'selected':'')+'>'+l+'</option>').join('')+'</select></label><label>Estilo del botón<select data-prop="buttonStyle">'+BUTTON_STYLES.map(([v,l])=>'<option value="'+v+'" '+((item.buttonStyle||'gold')===v?'selected':'')+'>'+l+'</option>').join('')+'</select></label>':'')
 '<div class="inspector-actions"><button class="small danger" data-element-action="delete">'+uiIcon('delete')+'Eliminar</button><button class="small" data-element-action="lock">'+(item.locked===true?'🔓 Desbloquear':'🔒 Bloquear')+'</button><button class="small" data-element-action="duplicate">'+uiIcon('duplicate')+'Duplicar</button><button class="small" data-element-action="front">'+uiIcon('front')+'Subir capa</button><button class="small" data-element-action="back">'+uiIcon('back')+'Bajar capa</button><button class="small" data-element-action="hide">'+uiIcon(item.visible===false?'eye':'hide')+(item.visible===false?'Mostrar':'Ocultar')+'</button><button class="small" data-element-action="group">Agrupar</button><button class="small" data-element-action="ungroup">Desagrupar</button><button class="small" data-element-action="to-front">Al frente</button><button class="small" data-element-action="to-back">Al fondo</button><button class="small" data-element-action="copy-style">Copiar estilo</button><button class="small" data-element-action="paste-style">Pegar estilo</button></div>';
}

let thumbnailAssetObserver=null, thumbnailScaleObserver=null, publicCanvasObserver=null;
function resolveThumbnailAsset(value){
 const raw=String(value||'').trim();if(!raw||/^(?:data:|blob:|https?:|\/\/|#)/i.test(raw))return raw;
 try{return new URL(raw,location.origin+'/').href;}catch(_){return raw;}
}
function resolveThumbnailSrcset(value){
 const input=String(value||''),items=[];let index=0;
 while(index<input.length){
  while(index<input.length&&(input[index]===','||/\s/.test(input[index])))index++;
  if(index>=input.length)break;
  const isData=input.slice(index,index+5).toLowerCase()==='data:',start=index;
  while(index<input.length&&!/\s/.test(input[index])&&(isData||input[index]!==','))index++;
  let candidate=input.slice(start,index);if(isData&&candidate.endsWith(','))candidate=candidate.slice(0,-1);
  while(index<input.length&&/\s/.test(input[index]))index++;
  const descriptorStart=index;while(index<input.length&&input[index]!==',')index++;
  const descriptor=input.slice(descriptorStart,index).trim(),resolved=resolveThumbnailAsset(candidate);
  if(resolved)items.push(resolved+(descriptor?' '+descriptor:''));
  if(index<input.length)index++;
 }
 return items.join(', ');
}
function hydrateThumbnailAssets(rail){
 if(!rail)return;
 rail.querySelectorAll('iframe[data-thumbnail-frame]').forEach(frame=>{
  const doc=frame.contentDocument;if(!doc)return;
  doc.querySelectorAll('[src],[srcset],[poster],[style]').forEach(node=>{
   ['src','poster'].forEach(attribute=>{const value=node.getAttribute(attribute);if(value){const resolved=resolveThumbnailAsset(value);if(resolved!==value)node.setAttribute(attribute,resolved);}});
   const value=node.getAttribute('srcset');if(value){const resolved=resolveThumbnailSrcset(value);if(resolved!==value)node.setAttribute('srcset',resolved);}
   const style=node.getAttribute('style');
   if(style&&/url\(/i.test(style)){const resolved=style.replace(/url\(\s*(["']?)(?!data:|blob:|https?:|\/\/)([^)"']+)\1\s*\)/gi,(match,quote,url)=>'url("'+resolveThumbnailAsset(url.trim())+'")');if(resolved!==style)node.setAttribute('style',resolved);}
   if(node.tagName==='IMG'){
    node.loading='eager';node.decoding='async';
    if(node.dataset.thumbnailAssetTracking!=='true'){
     node.dataset.thumbnailAssetTracking='true';
     if(node.complete)node.dataset.thumbnailAssetState=node.naturalWidth===0?'error':'loaded';
     else{node.addEventListener('load',()=>node.dataset.thumbnailAssetState='loaded',{once:true});node.addEventListener('error',()=>node.dataset.thumbnailAssetState='error',{once:true});}
    }
   }
  });
 });
}
function fitThumbnailScales(rail){
 if(!rail)return;
 rail.querySelectorAll('.canvas-thumbnail-viewport').forEach(viewport=>{
  const node=viewport.querySelector('.thumbnail-scale');if(!node)return;
  const frame=node.querySelector('iframe[data-thumbnail-frame]');
  const w=viewport.clientWidth,h=viewport.clientHeight;
  if(!w||!h){
   // El viewport mide 0 cuando el riel esta oculto (hidden) al crear o refrescar la miniatura.
   // Antes esto retornaba en silencio y la escala se quedaba en .1 para siempre.
   // Ahora se observa el viewport y se reintenta en cuanto se hace visible.
   if(window.ResizeObserver&&!viewport.dataset.thumbnailFitPending){
    viewport.dataset.thumbnailFitPending='true';
    const retryObserver=new ResizeObserver(()=>{
     if(viewport.clientWidth&&viewport.clientHeight){
      retryObserver.disconnect();delete viewport.dataset.thumbnailFitPending;viewport._thumbnailFitObserver=null;
      fitThumbnailScales(rail);
     }
    });
    viewport._thumbnailFitObserver=retryObserver;retryObserver.observe(viewport);
   }
   requestAnimationFrame(()=>{if(viewport.isConnected&&viewport.clientWidth&&viewport.clientHeight)fitThumbnailScales(rail);});
   return;
  }
  if(viewport._thumbnailFitObserver){viewport._thumbnailFitObserver.disconnect();viewport._thumbnailFitObserver=null;}
  delete viewport.dataset.thumbnailFitPending;
  const logicalWidth=Number(frame?.dataset.logicalWidth||node.dataset.logicalWidth||window.AlchemistPublicRenderer?.thumbnailViewportWidth?.()||960);
  const rawHeight=frame?.dataset.logicalHeight||node.dataset.logicalHeight||String(frame?.style.height||'').replace('px','');
  const parsedHeight=Number(rawHeight),logicalHeight=Number.isFinite(parsedHeight)&&parsedHeight>0?parsedHeight:620;
  node.style.width=logicalWidth+'px';node.style.height=logicalHeight+'px';
  node.style.transform='scale('+(w/logicalWidth).toFixed(4)+')';
 });
}
function observeThumbnailHydration(){
 const rail=$('canvas-thumbnails');if(!rail)return;
 if(thumbnailAssetObserver)thumbnailAssetObserver.disconnect();if(thumbnailScaleObserver)thumbnailScaleObserver.disconnect();
 thumbnailAssetObserver=new MutationObserver(()=>{
  hydrateThumbnailAssets(rail);
  // renderThumbnails() es asincrono: cuando se crea este observador los viewports aun no
  // existen. Al anadirlos, observarlos y ajustar su escala (antes solo se hidrataban assets).
  if(window.ResizeObserver&&thumbnailScaleObserver){
   rail.querySelectorAll('.canvas-thumbnail-viewport').forEach(viewport=>{
    if(!viewport.dataset.thumbnailScaleObserved){viewport.dataset.thumbnailScaleObserved='true';thumbnailScaleObserver.observe(viewport);}
   });
  }
  fitThumbnailScales(rail);
 });
 thumbnailAssetObserver.observe(rail,{childList:true,subtree:true});
 if(window.ResizeObserver){thumbnailScaleObserver=new ResizeObserver(()=>fitThumbnailScales(rail));thumbnailScaleObserver.observe(rail);rail.querySelectorAll('.canvas-thumbnail-viewport').forEach(viewport=>{viewport.dataset.thumbnailScaleObserved='true';thumbnailScaleObserver.observe(viewport);});}
 if(!rail.dataset.logicalHeightListenerBound){rail.addEventListener('alchemist:thumbnail-height-change',()=>fitThumbnailScales(rail));rail.addEventListener('alchemist:thumbnail-frame-load',()=>{hydrateThumbnailAssets(rail);fitThumbnailScales(rail);});rail.dataset.logicalHeightListenerBound='true';}
 document.fonts?.ready.then(()=>fitThumbnailScales(rail));
 hydrateThumbnailAssets(rail);
}
function hydratePublicCanvasImages(stage){
 if(!stage)return;
 stage.querySelectorAll('.canvas-public-shadow-host').forEach(host=>{
  const root=host.shadowRoot;if(!root)return;
  if(!root.querySelector('style[data-admin-image-fit]')){
   const style=document.createElement('style');
   style.dataset.adminImageFit='true';
   style.textContent='img{object-fit:contain!important;}';
   root.appendChild(style);
  }
 });
}
function observePublicCanvasImages(stage){
 if(!stage)return;
 if(publicCanvasObserver)publicCanvasObserver.disconnect();
 publicCanvasObserver=new MutationObserver(()=>hydratePublicCanvasImages(stage));
 publicCanvasObserver.observe(stage,{childList:true,subtree:true});
 hydratePublicCanvasImages(stage);
}


function syncEditorPanelState(grid=$('panel').querySelector('.canvas-editor-grid')){
 if(!grid)return;
 const panelsCompete = Boolean(window.matchMedia?.('(max-width:900px)').matches);
 if(panelsCompete&&inspectorOpen&&!state.thumbsCollapsed){
  state.thumbsCollapsed=true;
  thumbsAutoCollapsed=true;
 }else if(!panelsCompete&&thumbsAutoCollapsed){
  let saved='0';try{saved=localStorage.getItem('alchemist_thumbs_collapsed')||'0';}catch(_){}
  state.thumbsCollapsed=saved==='1';
  thumbsAutoCollapsed=false;
 }
 grid.classList.toggle('inspector-open',inspectorOpen);
 grid.classList.toggle('inspector-collapsed',!inspectorOpen);
 grid.classList.toggle('thumbs-collapsed',state.thumbsCollapsed);
 grid.classList.toggle('rail-tab-shapes',railTab==='shapes');
 grid.classList.toggle('rail-tab-layers',railTab==='layers');
 grid.classList.toggle('rail-tab-sections',railTab==='sections');
 grid.querySelectorAll('[data-mobile-tab]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.mobileTab===railTab)));
 const inspector=grid.querySelector('#canvas-inspector'),thumbnails=grid.querySelector('#canvas-thumbnails');
 if(inspector){inspector.hidden=!inspectorOpen;inspector.setAttribute('aria-hidden',String(!inspectorOpen));}
 if(thumbnails){thumbnails.hidden=state.thumbsCollapsed;thumbnails.setAttribute('aria-hidden',String(state.thumbsCollapsed));}
 // Tras cada cambio de visibilidad del riel, reajustar con rAF: si estaba oculto su
 // viewport media 0 y fitThumbnailScales lo habria saltado (ver punto 4).
 if(!state.thumbsCollapsed&&thumbnails){requestAnimationFrame(()=>fitThumbnailScales(thumbnails));}
 grid.querySelectorAll('[data-inspector-toggle]').forEach(button=>{
  button.setAttribute('aria-expanded',String(inspectorOpen));
  button.setAttribute('aria-controls','canvas-inspector');
  if(button.classList.contains('inspector-close'))button.hidden=!inspectorOpen;
 });
 const thumbsToggle=grid.querySelector('[data-thumbs-toggle]');
 if(thumbsToggle){
  const thumbnailsOpen=!state.thumbsCollapsed;
  const label=thumbnailsOpen?'Ocultar miniaturas':'Mostrar miniaturas';
  thumbsToggle.setAttribute('aria-expanded',String(thumbnailsOpen));
  thumbsToggle.setAttribute('aria-label',label);thumbsToggle.setAttribute('title',label);
  const shortLabel=window.innerWidth<=560?'Miniaturas':label;
  const labelNode=thumbsToggle.querySelector('[data-thumbs-label]');if(labelNode)labelNode.textContent=shortLabel;else thumbsToggle.textContent=shortLabel;
 }
}

/* Grupo A-3: opciones de «Plantilla nueva» con la elegida marcada. El
 * selector se reconstruye en cada render(), así que sin esto siempre
 * volvía a «Hero». */
const SECTION_TEMPLATE_OPTIONS=[['hero','Hero · UNMASK THE GAME.'],['gallery','Galería · colección real'],['testimonial','Testimonio · Identity Pursuit'],['contact','Contacto · correo y teléfono reales'],['pricing','Precios · Choose your ritual'],['split','Texto + imagen (50/50)'],['fullBleed','Fondo visual completo'],['editorial','Editorial de texto'],['closing','Cierre / suscripción']];
function sectionTemplateOptionsMarkup(){
 const current=SECTION_TEMPLATE_OPTIONS.some(([value])=>value===state.newSectionTemplate)?state.newSectionTemplate:'hero';
 return SECTION_TEMPLATE_OPTIONS.map(([value,label])=>'<option value="'+value+'"'+(value===current?' selected':'')+'>'+label+'</option>').join('');
}
function render(){
 const section=activeSection();if(!section)return;
 const validIds=new Set((section.elements||[]).map(item=>item.id));
 selectedIds=selectedIds.filter(id=>validIds.has(id));
 if(state.selectedElementId&&!validIds.has(state.selectedElementId))state.selectedElementId=selectedIds[0]||null;
 if(!state.selectedElementId&&selectedIds.length)state.selectedElementId=selectedIds[0];
 $('tabs').innerHTML='';
 const sectionLabel = SECTION_DEFS.find(x => x.id === state.activeSectionId)?.label || (C.customSections||[]).find((entry,index)=>'custom-'+String(entry.id||index)===state.activeSectionId)?.title || 'Sección personalizada';
 const viewModeLabel = $('app')?.classList.contains('is-mobile-view') ? 'Vista móvil (390 px)' : 'Vista escritorio';
 const gridMarkup='<div class="canvas-editor-grid '+(inspectorOpen?'inspector-open':'inspector-collapsed')+(state.thumbsCollapsed?' thumbs-collapsed':'')+(railTab==='shapes'?' rail-tab-shapes':'')+'"><aside class="canvas-tools"><nav class="rail-nav" aria-label="Paneles del editor"><button type="button" class="rail-tab-btn" data-rail-tab="tools" aria-pressed="'+(railTab==='tools')+'">🛠<span>Herramientas</span></button><button type="button" class="rail-tab-btn" data-rail-tab="layers" aria-pressed="'+(railTab==='layers')+'">▤<span>Capas</span></button><button type="button" class="rail-tab-btn" data-rail-tab="properties" aria-pressed="'+(railTab==='properties')+'">⚙<span>Propiedades</span></button><button type="button" class="rail-tab-btn" data-rail-tab="sections" aria-pressed="'+(railTab==='sections')+'">▦<span>Secciones</span></button><button type="button" class="rail-tab-btn" data-rail-tab="shapes" aria-pressed="'+(railTab==='shapes')+'">◆<span>Formas</span></button><button type=\"button\" class=\"rail-tab-btn\" data-rail-tab=\"brand\" aria-pressed=\"'+(railTab==='brand')+'\">🎨<span>Tema</span></button></nav><div class="rail-panel'+(railTab==='tools'?' is-open':'')+'" data-rail-panel="tools"><strong>HERRAMIENTAS</strong><button type="button" data-canvas-mode-toggle title="Alternar entre edición y vista pública" aria-label="Alternar entre edición y vista pública">'+uiIcon(state.canvasMode==='public'?'edit':'eye')+'<span class="tool-label">'+(state.canvasMode==='public'?'Editar':'Público')+'</span></button><button type="button" data-tool="select" aria-pressed="true" title="Seleccionar y mover elementos" aria-label="Seleccionar y mover elementos">'+uiIcon('select')+'<span class="tool-label">Mover</span></button><button type="button" data-add="text" title="Añadir texto" aria-label="Añadir texto">'+uiIcon('text')+'<span class="tool-label">Texto</span></button><button type="button" data-add="image" title="Añadir imagen" aria-label="Añadir imagen">'+uiIcon('image')+'<span class="tool-label">Imagen</span></button><button type="button" data-add="background" title="Editar fondo" aria-label="Editar fondo">'+uiIcon('background')+'<span class="tool-label">Fondo</span></button><button type="button" data-add="video" title="Añadir vídeo" aria-label="Añadir vídeo">'+uiIcon('video')+'<span class="tool-label">Vídeo</span></button><button type="button" data-add="pdf" title="Añadir PDF" aria-label="Añadir PDF">'+uiIcon('pdf')+'<span class="tool-label">PDF</span></button><button type="button" data-add="shape" title="Añadir forma" aria-label="Añadir forma">'+uiIcon('shape')+'<span class="tool-label">Forma</span></button><button type="button" data-add="button" title="Añadir botón" aria-label="Añadir botón">'+uiIcon('button')+'<span class="tool-label">Botón</span></button><button type="button" data-add="emoji" title="Añadir emoji" aria-label="Añadir emoji">'+uiIcon('emoji')+'<span class="tool-label">Emoji</span></button><span class="tool-group">Biblioteca</span><div class="rail-media-library">'+mediaLibraryMarkup()+'</div><span class="tool-group">Widgets</span><button type="button" data-widget="card" title="Añadir tarjeta" aria-label="Añadir tarjeta">'+uiIcon('widget')+'<span class="tool-label">Tarjeta</span></button><button type="button" data-widget="quote" title="Añadir cita o testimonio" aria-label="Añadir cita o testimonio">'+uiIcon('text')+'<span class="tool-label">Cita</span></button><button type="button" data-widget="cta" title="Añadir llamada a la acción" aria-label="Añadir llamada a la acción">'+uiIcon('button')+'<span class="tool-label">CTA</span></button><button type="button" data-widget="counter" title="Añadir contador" aria-label="Añadir contador">'+uiIcon('clock')+'<span class="tool-label">Contador</span></button><button type="button" data-add-section title="Añadir una sección" aria-label="Añadir una sección"><span class="add-section-plus" aria-hidden="true">+</span><span class="tool-label">Sección</span></button><input id="canvas-image-upload" type="file" accept="image/*,video/mp4,video/webm,application/pdf,.pdf" hidden><input id="project-json-upload" type="file" accept=".json,application/json" hidden></div><div class="rail-panel'+(railTab==='layers'?' is-open':'')+'" data-rail-panel="layers">'+layerListMarkup()+'</div><div class="rail-panel'+(railTab==='sections'?' is-open':'')+'" data-rail-panel="sections"><strong>SECCIONES</strong>'+sectionListMarkup()+'</div><div class=\"rail-panel'+(railTab==='brand'?' is-open':'')+'\" data-rail-panel=\"brand\"><strong>TEMA · KIT DE MARCA</strong>'+brandEditorMarkup()+'</div><div class="rail-panel'+(railTab==='shapes'?' is-open':'')+'" data-rail-panel="shapes"><strong>FORMAS</strong><p class="rail-note">Formas e iconos en un solo lugar. Toca una figura para añadirla al lienzo.</p><span class="tool-group">Figuras · 36</span><div class="rail-shapes-grid"><span class="rail-shapes-group">Básicas</span><button type="button" data-shape="rect" title="Rectángulo" aria-label="Añadir rectángulo"><span class="tool-glyph">▭</span><span class="tool-label">Rectángulo</span></button><button type="button" data-shape="rect" title="Cuadrado" aria-label="Añadir cuadrado"><span class="tool-glyph">■</span><span class="tool-label">Cuadrado</span></button><button type="button" data-shape="rounded" title="Redondeado" aria-label="Añadir redondeado"><span class="tool-glyph">▬</span><span class="tool-label">Redondeado</span></button><button type="button" data-shape="circle" title="Círculo" aria-label="Añadir círculo"><span class="tool-glyph">●</span><span class="tool-label">Círculo</span></button><button type="button" data-shape="triangle" title="Triángulo" aria-label="Añadir triángulo"><span class="tool-glyph">▲</span><span class="tool-label">Triángulo</span></button><button type="button" data-shape="diamond" title="Rombo" aria-label="Añadir rombo"><span class="tool-glyph">◆</span><span class="tool-label">Rombo</span></button><button type="button" data-shape="star" title="Estrella" aria-label="Añadir estrella"><span class="tool-glyph">★</span><span class="tool-label">Estrella</span></button><button type="button" data-shape="line" title="Línea" aria-label="Añadir línea"><span class="tool-glyph">─</span><span class="tool-label">Línea</span></button><button type="button" data-shape="rounded" data-shape-variant="pentagon" title="Pentágono" aria-label="Añadir pentágono"><span class="tool-glyph">⬠</span><span class="tool-label">Pentágono</span></button><button type="button" data-shape="rounded" data-shape-variant="hexagon" title="Hexágono" aria-label="Añadir hexágono"><span class="tool-glyph">⬡</span><span class="tool-label">Hexágono</span></button><button type="button" data-shape="rounded" data-shape-variant="octagon" title="Octágono" aria-label="Añadir octágono"><span class="tool-glyph">⬢</span><span class="tool-label">Octágono</span></button><button type="button" data-shape="rounded" data-shape-variant="trapezoid" title="Trapecio" aria-label="Añadir trapecio"><span class="tool-glyph">⏢</span><span class="tool-label">Trapecio</span></button><button type="button" data-shape="rounded" data-shape-variant="parallelogram" title="Paralelogramo" aria-label="Añadir paralelogramo"><span class="tool-glyph">▱</span><span class="tool-label">Paralelogramo</span></button><button type="button" data-shape="rounded" data-shape-variant="cross" title="Cruz" aria-label="Añadir cruz"><span class="tool-glyph">✚</span><span class="tool-label">Cruz</span></button><span class="rail-shapes-group">Flechas</span><button type="button" data-shape="arrow" title="Flecha →" aria-label="Añadir flecha →"><span class="tool-glyph">➜</span><span class="tool-label">Flecha →</span></button><button type="button" data-shape="rounded" data-shape-variant="arrowLeft" title="Flecha ←" aria-label="Añadir flecha ←"><span class="tool-glyph">⬅</span><span class="tool-label">Flecha ←</span></button><button type="button" data-shape="rounded" data-shape-variant="arrowUp" title="Flecha ↑" aria-label="Añadir flecha ↑"><span class="tool-glyph">⬆</span><span class="tool-label">Flecha ↑</span></button><button type="button" data-shape="rounded" data-shape-variant="arrowDown" title="Flecha ↓" aria-label="Añadir flecha ↓"><span class="tool-glyph">⬇</span><span class="tool-label">Flecha ↓</span></button><button type="button" data-shape="rounded" data-shape-variant="doubleArrow" title="Flecha doble ↔" aria-label="Añadir flecha doble ↔"><span class="tool-glyph">↔</span><span class="tool-label">Flecha doble ↔</span></button><button type="button" data-shape="rounded" data-shape-variant="chevron" title="Chevrón →" aria-label="Añadir chevrón →"><span class="tool-glyph">❯</span><span class="tool-label">Chevrón →</span></button><button type="button" data-shape="rounded" data-shape-variant="chevronLeft" title="Chevrón ←" aria-label="Añadir chevrón ←"><span class="tool-glyph">❮</span><span class="tool-label">Chevrón ←</span></button><span class="rail-shapes-group">Cintas y etiquetas</span><button type="button" data-shape="rounded" data-shape-variant="ribbon" title="Cinta →" aria-label="Añadir cinta →"><span class="tool-glyph">▸</span><span class="tool-label">Cinta →</span></button><button type="button" data-shape="rounded" data-shape-variant="ribbonLeft" title="Cinta ←" aria-label="Añadir cinta ←"><span class="tool-glyph">◂</span><span class="tool-label">Cinta ←</span></button><button type="button" data-shape="rounded" data-shape-variant="tag" title="Etiqueta" aria-label="Añadir etiqueta"><span class="tool-glyph">✦</span><span class="tool-label">Etiqueta</span></button><button type="button" data-shape="rounded" data-shape-variant="pennant" title="Banderín" aria-label="Añadir banderín"><span class="tool-glyph">⚑</span><span class="tool-label">Banderín</span></button><button type="button" data-shape="rounded" data-shape-variant="banner" title="Pancarta" aria-label="Añadir pancarta"><span class="tool-glyph">▤</span><span class="tool-label">Pancarta</span></button><span class="rail-shapes-group">Símbolos</span><button type="button" data-shape="rounded" data-shape-variant="heart" title="Corazón" aria-label="Añadir corazón"><span class="tool-glyph">♥</span><span class="tool-label">Corazón</span></button><button type="button" data-shape="rounded" data-shape-variant="bolt" title="Rayo" aria-label="Añadir rayo"><span class="tool-glyph">⚡</span><span class="tool-label">Rayo</span></button><button type="button" data-shape="rounded" data-shape-variant="shield" title="Escudo" aria-label="Añadir escudo"><span class="tool-glyph">▣</span><span class="tool-label">Escudo</span></button><button type="button" data-shape="rounded" data-shape-variant="badge" title="Sello" aria-label="Añadir sello"><span class="tool-glyph">✿</span><span class="tool-label">Sello</span></button><button type="button" data-shape="rounded" data-shape-variant="droplet" title="Gota" aria-label="Añadir gota"><span class="tool-glyph">◉</span><span class="tool-label">Gota</span></button><button type="button" data-shape="rounded" data-shape-variant="cloud" title="Nube" aria-label="Añadir nube"><span class="tool-glyph">☁</span><span class="tool-label">Nube</span></button><button type="button" data-shape="rounded" data-shape-variant="sun" title="Sol" aria-label="Añadir sol"><span class="tool-glyph">☀</span><span class="tool-label">Sol</span></button><button type="button" data-shape="rounded" data-shape-variant="flower" title="Flor" aria-label="Añadir flor"><span class="tool-glyph">❀</span><span class="tool-label">Flor</span></button><span class="rail-shapes-group">Diálogo</span><button type="button" data-shape="rounded" data-shape-variant="speech" title="Bocadillo" aria-label="Añadir bocadillo"><span class="tool-glyph">❝</span><span class="tool-label">Bocadillo</span></button><button type="button" data-shape="rounded" data-shape-variant="speechRound" title="Bocadillo redondo" aria-label="Añadir bocadillo redondo"><span class="tool-glyph">❞</span><span class="tool-label">Bocadillo redondo</span></button><button type="button" data-shape="rounded" data-shape-variant="semicircle" title="Semicírculo" aria-label="Añadir semicírculo"><span class="tool-glyph">◗</span><span class="tool-label">Semicírculo</span></button></div><span class="tool-group">Iconos · 100</span><div class="rail-icon-browser">'+iconBrowserMarkup()+'</div></div></aside><section class="canvas-main"><div class="canvas-toolbar" role="toolbar" aria-label="Zoom del lienzo"><button type="button" data-zoom="out" aria-label="Alejar">−</button><span id="zoomLabel">100%</span><button type="button" data-zoom="in" aria-label="Acercar">+</button><button type="button" class="zoom-fit-btn" data-zoom="reset" aria-label="Ver la sección completa" title="Ver la sección completa (ajustar a la ventana)">Ajustar</button><label class="canvas-template-control">Plantilla nueva<select data-section-template aria-label="Plantilla para nueva sección">'+sectionTemplateOptionsMarkup()+'</select></label><button type="button" data-guides-toggle aria-pressed="'+(showGuides?'true':'false')+'" title="Mostrar u ocultar reglas y rejilla">Reglas</button><button type=\"button\" data-snap-toggle aria-pressed=\"\'+(showSnap?\'true\':\'false\')+\'\" title=\"Imán: que los elementos se peguen a las guías al moverlos (Alt lo apaga un momento)\">Imán</button><button type="button" data-export="png" title="Exportar la sección actual como imagen PNG: se descarga el archivo">PNG</button><button type="button" data-export="jpg" title="Exportar la sección actual como imagen JPG: se descarga el archivo">JPG</button><button type="button" data-export="pdf" title="Exportar la sección actual como archivo PDF real: se descarga el archivo">PDF</button><button type="button" data-export="page-pdf" title="Exportar toda la página como archivo PDF real: se descarga el archivo">PDF página</button><button type="button" data-project="export-json" title="Descargar todo el contenido como archivo JSON (copia de seguridad)">JSON</button><button type="button" data-project="import-json" title="Importar un archivo JSON del proyecto (se comprueba antes de aceptar)">Importar</button><button type="button" class="thumbs-toggle-bottom toolbar-thumbs-toggle" data-thumbs-toggle aria-expanded="true" aria-controls="canvas-thumbnails" aria-label="Ocultar miniaturas" title="Ocultar miniaturas"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="8" height="7" rx="1"/><rect x="13" y="4" width="8" height="7" rx="1"/><rect x="3" y="13" width="8" height="7" rx="1"/><rect x="13" y="13" width="8" height="7" rx="1"/></svg><span data-thumbs-label>Miniaturas</span></button></div><div class="canvas-stage-scroll"><div id="canvasInner" class="canvas-zoom-inner" style="width:960px;height:'+section.height+'px"><div id="canvas-stage" class="canvas-stage" data-logical-height="'+section.height+'" style="position:absolute;left:0;top:0;width:960px;height:'+section.height+'px;transform-origin:top left">'+(state.canvasMode==='public'?'<div class="canvas-public-mount" data-public-canvas></div>':section.elements.slice().sort((a,b)=>(a.zIndex||0)-(b.zIndex||0)).map(elementMarkup).join(''))+'</div></div></div><div class="canvas-status" data-section-label="'+esc(sectionLabel)+'">Lienzo lógico 960 px · '+viewModeLabel+' · '+esc(sectionLabel)+'</div></section><aside class="canvas-inspector" id="canvas-inspector" aria-label="Panel de Propiedades"'+(inspectorOpen?'':' hidden')+'><div class="inspector-tabs"><strong>Propiedades</strong><button type="button" class="inspector-close" data-inspector-toggle aria-label="Cerrar Propiedades" title="Cerrar Propiedades">'+uiIcon('close')+'</button><span>Capas · Alineación · Propiedades</span></div><div id="inspector-content"></div>'+layerListMarkup()+'<div class="align-tools"><strong>Alineación</strong><span class="align-note">Con varios elementos seleccionados, alinear usa el grupo seleccionado, no el lienzo.</span><button type="button" data-align="left">'+uiIcon('left')+'Izquierda</button><button type="button" data-align="center">'+uiIcon('center')+'Centrar</button><button type="button" data-align="right">'+uiIcon('right')+'Derecha</button><button type="button" data-align="top">'+uiIcon('top')+'Arriba</button><button type="button" data-align="middle">'+uiIcon('middle')+'Centro vertical</button><button type="button" data-align="bottom">'+uiIcon('bottom')+'Abajo</button><button type="button" data-align="distribute-h" title="Distribuir horizontalmente">Distribuir H</button><button type="button" data-align="distribute-v" title="Distribuir verticalmente">Distribuir V</button></div></aside><nav class="canvas-thumbnails" id="canvas-thumbnails" aria-label="Secciones del sitio"'+(state.thumbsCollapsed?' hidden':'')+'></nav><div class="tools-resize-handle" role="slider" tabindex="0" aria-label="Cambiar el ancho de la barra de herramientas" aria-orientation="vertical" aria-valuemin="160" aria-valuemax="520" aria-valuenow="200" title="Arrastra para cambiar el ancho · Doble clic para restablecer"></div></div><nav class="mobile-panel-tabs" aria-label="Paneles del editor"><button type="button" data-mobile-tab="tools" aria-pressed="'+(railTab==='tools')+'">Herramientas</button><button type="button" data-mobile-tab="shapes" aria-pressed="'+(railTab==='shapes')+'">Formas</button><button type="button" data-mobile-tab="layers" aria-pressed="'+(railTab==='layers')+'">Capas</button><button type="button" data-mobile-tab="properties" aria-pressed="'+(railTab==='properties')+'">Propiedades</button><button type="button" data-mobile-tab="sections" aria-pressed="'+(railTab==='sections')+'">Secciones</button><button type=\"button\" data-mobile-tab=\"brand\" aria-pressed=\"'+(railTab==='brand')+'\">Tema</button></nav>';
 const panelRoot=$('panel');
 const currentGrid=panelRoot.querySelector('.canvas-editor-grid');
 let renderFocusState=null;
 let renderScrollState=null;
 if(currentGrid){
  const activeElement=document.activeElement;
  if(activeElement&&currentGrid.contains(activeElement)){
   const focusAttributes=['id','name','data-prop','data-field','data-layer','data-el-id','data-add','data-tool','data-zoom','data-inspector-toggle','contenteditable'];
   renderFocusState={tagName:activeElement.tagName,type:activeElement.getAttribute('type')||''};
   focusAttributes.forEach(attribute=>{
    const value=attribute==='id'?activeElement.id:activeElement.getAttribute(attribute);
    if(value)renderFocusState[attribute]=value;
   });
   try{
    renderFocusState.selectionStart=activeElement.selectionStart;
    renderFocusState.selectionEnd=activeElement.selectionEnd;
   }catch(_){}
  }
  const readScroll=element=>element?{left:element.scrollLeft,top:element.scrollTop}:null;
  renderScrollState={
   tools:readScroll(currentGrid.querySelector('.canvas-tools')),
   stage:readScroll(currentGrid.querySelector('.canvas-stage-scroll')),
   inspector:readScroll(currentGrid.querySelector('.canvas-inspector')),
   inspectorContent:readScroll(currentGrid.querySelector('#inspector-content')),
   thumbnails:readScroll(currentGrid.querySelector('#canvas-thumbnails'))
  };
  const template=document.createElement('template');
  template.innerHTML=gridMarkup;
  const nextGrid=template.content.firstElementChild;
  if(!nextGrid){
   panelRoot.innerHTML=gridMarkup;
  }else{
   const currentTools=currentGrid.querySelector('.canvas-tools');
   const nextTools=nextGrid.querySelector('.canvas-tools');
   if(currentTools&&nextTools){
    currentTools.className=nextTools.className;
    currentTools.replaceChildren(...Array.from(nextTools.childNodes));
   }
  const currentMain=currentGrid.querySelector('.canvas-main');
  const nextMain=nextGrid.querySelector('.canvas-main');
  if(currentMain&&nextMain){
   const currentToolbar=currentMain.querySelector('.canvas-toolbar');
   const nextToolbar=nextMain.querySelector('.canvas-toolbar');
   if(currentToolbar&&nextToolbar)currentToolbar.replaceWith(nextToolbar);
   const currentStatus=currentMain.querySelector('.canvas-status');
   const nextStatus=nextMain.querySelector('.canvas-status');
   if(currentStatus&&nextStatus)currentStatus.replaceWith(nextStatus);
   const currentInner=currentMain.querySelector('#canvasInner');
   const nextInner=nextMain.querySelector('#canvasInner');
   if(currentInner&&nextInner){
    currentInner.style.cssText=nextInner.style.cssText;
    const currentStage=currentInner.querySelector('#canvas-stage');
    const nextStage=nextInner.querySelector('#canvas-stage');
    if(currentStage&&nextStage){
     const guidesLayer=currentStage.querySelector('.canvas-guides-layer');
     if(guidesLayer&&!nextStage.querySelector('.canvas-guides-layer'))nextStage.appendChild(guidesLayer);
     currentStage.replaceWith(nextStage);
    }
   }
  }
   const currentInspector=currentGrid.querySelector('.canvas-inspector');
   const nextInspector=nextGrid.querySelector('.canvas-inspector');
   if(currentInspector&&nextInspector){
    currentInspector.className=nextInspector.className;
    const currentLayers=currentInspector.querySelector('.layer-list');
    const nextLayers=nextInspector.querySelector('.layer-list');
    if(currentLayers&&nextLayers)currentLayers.replaceChildren(...Array.from(nextLayers.childNodes));
    else if(nextLayers){const alignTools=currentInspector.querySelector('.align-tools');if(alignTools)currentInspector.insertBefore(nextLayers,alignTools);else currentInspector.append(nextLayers);}
    else if(currentLayers)currentLayers.remove();
   }else if(nextInspector)currentGrid.append(nextInspector);
   const currentThumbnails=currentGrid.querySelector('#canvas-thumbnails');
   const nextThumbnails=nextGrid.querySelector('#canvas-thumbnails');
   if(currentThumbnails&&nextThumbnails){
    currentThumbnails.className=nextThumbnails.className;
    currentThumbnails.setAttribute('aria-label',nextThumbnails.getAttribute('aria-label')||'Secciones del sitio');
   }
  }
 }else panelRoot.innerHTML=gridMarkup;
 const editorGrid=panelRoot.querySelector('.canvas-editor-grid');
 const canvasModeButton=$('panel').querySelector('[data-canvas-mode-toggle]');
 if(canvasModeButton){const modeLabel=state.canvasMode==='public'?'Volver al modo de edición':'Cambiar a vista pública';canvasModeButton.title=modeLabel;canvasModeButton.setAttribute('aria-label',modeLabel);}
 syncEditorPanelState(editorGrid);applyToolsWidth(editorGrid);applyCanvasZoom(state.zoom);const canvasScroll=$('canvasInner')?.parentElement;if(canvasScroll&&window.ResizeObserver){if(window.canvasFitObserver)window.canvasFitObserver.disconnect();window.canvasFitObserver=new ResizeObserver(()=>applyCanvasZoom(state.zoom));window.canvasFitObserver.observe(canvasScroll);}renderInspector();syncSlideSelect();if(state.canvasMode==='public'){editPublicMode=false;observePublicCanvasImages($('canvas-stage'));window.AlchemistPublicRenderer?.renderCanvas($('canvas-stage'),state.activeSectionId,section.height);}else{if(publicCanvasObserver)publicCanvasObserver.disconnect();bindCanvasInteractions($('canvas-stage'));mountEditPublicBackground($('canvas-stage'),section);
 const selectedItem = state.selectedElementId ? activeSection()?.elements.find(el => el.id === state.selectedElementId) : null;
 const selectedNode = selectedItem ? $('canvas-stage')?.querySelector('[data-el-id="' + CSS.escape(selectedItem.id) + '"]') : null;
 if (selectedItem && selectedNode) addCanvasSelectionControls($('canvas-stage'), selectedNode, selectedItem);
 }
syncHeroCarouselPreview();
if(window.AlchemistPublicRenderer){const rail=$('canvas-thumbnails');
  const renderedIds=Array.from(rail?.querySelectorAll('.canvas-thumbnail')||[]).map(button=>button.dataset.sectionId);
  const modelIds=window.AlchemistPublicRenderer.sectionIds?.()||SECTION_DEFS.map(entry=>entry.id).concat((C.customSections||[]).map((entry,index)=>'custom-'+String(entry.id||index)));
  const structureChanged=renderedIds.length!==modelIds.length||renderedIds.some((id,index)=>id!==modelIds[index]);
  if(!renderedIds.length||structureChanged)window.AlchemistPublicRenderer.renderThumbnails();
  else rail.querySelectorAll('.canvas-thumbnail').forEach(button=>button.classList.toggle('is-active',button.dataset.sectionId===state.activeSectionId));}observeThumbnailHydration();renderPersistentGuides();
 applyBrandToCanvas();
 if(renderScrollState){
  const restoreScroll=(element,position)=>{
   if(!element||!position)return;
   element.scrollLeft=position.left;element.scrollTop=position.top;
  };
  restoreScroll(editorGrid?.querySelector('.canvas-tools'),renderScrollState.tools);
  restoreScroll(editorGrid?.querySelector('.canvas-stage-scroll'),renderScrollState.stage);
  restoreScroll(editorGrid?.querySelector('.canvas-inspector'),renderScrollState.inspector);
  restoreScroll(editorGrid?.querySelector('#inspector-content'),renderScrollState.inspectorContent);
  restoreScroll(editorGrid?.querySelector('#canvas-thumbnails'),renderScrollState.thumbnails);
 }
 if(renderFocusState){
  const attributes=['id','name','data-prop','data-field','data-layer','data-el-id','data-add','data-tool','data-zoom','data-inspector-toggle','contenteditable'];
  const hasStableKey=attributes.some(attribute=>renderFocusState[attribute]);
  if(hasStableKey){
   const candidates=Array.from(editorGrid?.querySelectorAll('input,textarea,select,button,[tabindex],[contenteditable="true"]')||[]);
   const focusTarget=candidates.find(element=>
    element.tagName===renderFocusState.tagName&&
    attributes.every(attribute=>!renderFocusState[attribute]||
     (attribute==='id'?element.id:element.getAttribute(attribute))===renderFocusState[attribute])
   );
   if(focusTarget){
    focusTarget.focus({preventScroll:true});
    if(Number.isInteger(renderFocusState.selectionStart)&&Number.isInteger(renderFocusState.selectionEnd)&&typeof focusTarget.setSelectionRange==='function'){
     try{focusTarget.setSelectionRange(renderFocusState.selectionStart,renderFocusState.selectionEnd);}catch(_){}
    }
   }
  }
 }
}
/* Grupo B: hueco libre para un elemento nuevo.
 * Antes, addElement buscaba sitio en diagonal desde (80,80) y, si no lo
 * encontraba, caía en (40,40), encima del título. Peor aún: el fondo de la
 * sección (0,0,960×alto) contaba como obstáculo, así que NUNCA había hueco
 * libre y todo elemento nuevo caía en (40,40). Aquí el fondo no estorba y
 * el primer sitio que se prueba es centrado debajo del último elemento. */
function findFreeSpot(section,width,height){
 const els=(section&&section.elements||[]).filter(el=>el&&el.visible!==false&&!el.isBackground&&el.role!=='background');
 const secH=Math.max(1,Number(section&&section.height||540));
 const gap=20,pad=8;
 const freeAt=(px,py)=>px>=0&&py>=0&&px+width<=960&&py+height<=secH-pad&&!els.some(el=>px<Number(el.x||0)+Number(el.width||0)&&px+width>Number(el.x||0)&&py<Number(el.y||0)+Number(el.height||0)&&py+height>Number(el.y||0));
 const cx=Math.max(0,Math.round((960-width)/2));
 // 1) Centrado, debajo del elemento más bajo de la sección.
 const lowest=els.reduce((m,el)=>Math.max(m,Number(el.y||0)+Number(el.height||0)),0);
 if(freeAt(cx,lowest+gap))return {x:cx,y:lowest+gap};
 // 2) Centrado, en el primer hueco entre elementos (de arriba abajo).
 const rows=[16].concat(els.map(el=>Number(el.y||0)+Number(el.height||0)+gap)).filter((v,i,a)=>a.indexOf(v)===i).sort((a,b)=>a-b);
 for(const y of rows){if(freeAt(cx,y))return {x:cx,y:y};}
 // 3) Barrido grueso por la sección, por si el centro está ocupado.
 for(let y=16;y+height<=secH-pad;y+=40){for(const x of [40,cx,Math.max(0,960-width-40)]){if(freeAt(x,y))return {x:x,y:y};}}
 // 4) Último recurso: centrado abajo del todo, dentro de la sección.
 // Nunca (40,40): ahí vive el título.
 return {x:cx,y:Math.max(16,secH-height-16)};
}
function addElement(type,opts){opts=opts||{};const section=activeSection(),isBackground=type==='background',elementType=isBackground?'shape':type;const newWidth=isBackground?960:type==='text'?360:type==='button'?280:type==='icon'||type==='emoji'?96:type==='widget'?420:280,newHeight=isBackground?section.height:type==='text'?90:type==='button'?64:type==='icon'||type==='emoji'?96:type==='widget'?220:type==='shape'&&opts.shapeKind==='line'?8:180;let newX=isBackground?0:80,newY=isBackground?0:80;if(!isBackground){const spot=findFreeSpot(section,newWidth,newHeight);newX=spot.x;newY=spot.y;}const item={id:'el-'+Date.now()+'-'+Math.random().toString(36).slice(2,7),type:elementType,name:isBackground?'Fondo':type==='text'?'Texto nuevo':type==='image'?'Imagen nueva':type==='video'?'Vídeo nuevo':type==='pdf'?'Documento PDF':type==='button'?'Botón':type==='icon'?'Icono':type==='emoji'?'Emoji':type==='widget'?'Widget':'Forma nueva',isBackground,content:type==='text'?'Escribe aquí':type==='button'?'Explorar':type==='emoji'?'✨':type==='widget'?'Título del widget':'',src:'',backgroundImage:'',backgroundSize:isBackground?'contain':'cover',backgroundMode:isBackground?'color':undefined,x:newX,y:newY,width:newWidth,height:newHeight,rotation:0,zIndex:isBackground?0:Math.max(0,...section.elements.map(x=>x.zIndex||0))+1,opacity:1,filterBrightness:1,filterContrast:1,filterSaturation:1,visible:true,backgroundColor:isBackground?'#071329':type==='shape'?'#18345b':'transparent',color:type==='icon'?'#edbd4c':'#ffffff',fontFamily:'inherit',fontSize:type==='icon'||type==='emoji'?64:type==='button'?20:type==='widget'?24:28,fontWeight:'400',textDecoration:'none',lineHeight:1.2,shapeKind:type==='shape'?(opts.shapeKind||'rounded'):undefined,shapeVariant:type==='shape'?(opts.shapeVariant||undefined):undefined,icon:type==='icon'?(opts.icon||'star'):undefined,buttonStyle:type==='button'||type==='widget'?(opts.buttonStyle||'gold'):undefined,buttonSize:type==='button'||type==='widget'?(opts.buttonSize||'medium'):undefined,buttonShadow:type==='button'||type==='widget'?(opts.buttonShadow||'soft'):undefined,buttonShape:type==='button'||type==='widget'?(opts.buttonShape||'square'):undefined,widgetKind:type==='widget'?(opts.widgetKind||'card'):undefined,shapeText:type==='shape'?'':undefined,linkType:type==='button'?'none':undefined,linkAction:undefined,widgetText:type==='widget'?'Texto del widget':undefined,buttonLabel:type==='widget'?'Saber más':undefined,link:'',borderRadius:18,borderWidth:0,borderColor:'#ffffff'};const customIndex=(C.customSections||[]).findIndex((entry,index)=>'custom-'+String(entry.id||index)===state.activeSectionId);if(customIndex>=0&&type==='image'){item.binding='customSections.'+customIndex+'.image';item.bindingField='src';}if(customIndex>=0&&type==='video'){item.binding='customSections.'+customIndex+'.videoUrl';item.bindingField='src';}section.elements.push(item);state.selectedElementId=item.id;commitSnapshot();render();}
async function api(action,payload={}){const response=await fetch('/api/admin?a='+action,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({...payload,token})});const data=await response.json().catch(()=>({}));if(!response.ok){const error=new Error(data.error||'Error');error.status=response.status;throw error;}return data;}
async function upload(file,path){
 if(!file)return;
 const allowed={'image/jpeg':['jpg','jpeg'],'image/png':['png'],'image/webp':['webp'],'image/gif':['gif'],'video/mp4':['mp4'],'video/webm':['webm'],'application/pdf':['pdf']};
 const extension=(String(file.name||'').split('.').pop()||'').toLowerCase();
 let mimeType=String(file.type||'').toLowerCase();
 if(!mimeType){const match=Object.entries(allowed).find(([,extensions])=>extensions.includes(extension));mimeType=match?.[0]||'';}
 if(!allowed[mimeType]){toast('Archivo rechazado: formato no permitido ('+(extension?'.'+extension:'tipo desconocido')+'). Formatos admitidos: JPG, PNG, WebP, GIF, MP4, WebM y PDF.');return;}
 if(!allowed[mimeType].includes(extension)){toast('Archivo rechazado: la extensión .'+(extension||'desconocida')+' no coincide con el formato '+mimeType+'.');return;}
 if(!Number.isFinite(file.size)||file.size<=0){toast('Archivo rechazado: el archivo está vacío o no se pudo leer.');return;}
 if(file.size>3*1024*1024){toast('Archivo rechazado: tamaño excedido. El límite es 3 MB; el archivo pesa '+(file.size/1024/1024).toFixed(2)+' MB.');return;}
 try{
  const bytes=new Uint8Array(await file.arrayBuffer());let binary='';
  for(let i=0;i<bytes.length;i+=32768)binary+=String.fromCharCode(...bytes.subarray(i,i+32768));
  const result=await api('upload',{name:file.name.replace(/\.[^.]+$/,''),data:btoa(binary),mimeType});
  recordMedia(result.url,file.name);
  if(path==='gallery')C.gallery=[...(C.gallery||[]),result.url];
  else{
   const item=selectedElement();if(item){
    if(path==='background'||item.isBackground){item.backgroundImage=result.url;item.backgroundMode='image';item.backgroundSize=item.backgroundSize||'contain';}
    else{item.src=result.url;item.type=mimeType.startsWith('image/')?'image':mimeType.startsWith('video/')?'video':'pdf';if(item.type==='video'&&item.binding){item.binding='videoUrl';item.bindingField='src';}}
   }
  }
  commitSnapshot();render();toast('Archivo almacenado en Vercel Blob. Guarda los cambios para conservarlo.');
 }catch(error){
  const message=String(error?.message||'Error desconocido');
  if(/415|formato|mime|tipo no permitido/i.test(message))toast('Error de validación: el servidor rechazó el formato del archivo. '+message);
  else if(/413|3 MB|tamaño|supera/i.test(message))toast('Error de validación: el archivo excede el límite permitido de 3 MB. '+message);
  else if(/blob|almacenamiento|token/i.test(message))toast('Error de almacenamiento: Vercel Blob no pudo aceptar el archivo. '+message);
  else toast('Error al cargar el archivo: '+message);
 }
}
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

function syncSelectionOverlay(stageEl, item) {
 if (!stageEl) return;
 const overlay = stageEl.querySelector('.canvas-selection-controls');
 if (state.canvasMode === 'public' || !item || item.visible === false) { if (overlay) overlay.hidden = true; return; }
 const node = stageEl.querySelector('[data-el-id="' + CSS.escape(item.id) + '"]');
 if (!node) { if (overlay) overlay.hidden = true; return; }
 if (!overlay || overlay.dataset.forElId !== item.id) { addCanvasSelectionControls(stageEl, node, item); return; }
 const maxZ = (activeSection()?.elements || []).reduce((m, el) => Math.max(m, Number(el.zIndex) || 1), 1);
 const stageScale=parseFloat(stageEl.style.getPropertyValue('--stage-scale'))||parseFloat(getComputedStyle(stageEl).getPropertyValue('--stage-scale'))||Number(state.zoom||1)||1;
 /* Nodo del flujo: su x/y no son su sitio real (lo decide el flujo), así que
  * el marco se coloca con el rectángulo real del nodo en el lienzo. En el
  * lienzo libre de antes, la x/y sí era el sitio, y se sigue usando. */
 const inFlow = node.closest && node.closest('.canvas-unbound-flow');
 if(inFlow){
  const stageRect=stageEl.getBoundingClientRect(), r=node.getBoundingClientRect();
  overlay.style.left = ((r.left-stageRect.left)/stageScale)+'px';
  overlay.style.top = ((r.top-stageRect.top)/stageScale)+'px';
  overlay.style.width = Math.max(1, r.width/stageScale)+'px';
  overlay.style.height = Math.max(1, r.height/stageScale)+'px';
 } else {
  overlay.style.left = Number(item.x || 0) + 'px';
  overlay.style.top = Number(item.y || 0) + 'px';
  overlay.style.width = Math.max(1, Number(item.width || 1)) + 'px';
  overlay.style.height = Math.max(1, Number(item.height || 1)) + 'px';
 }
 overlay.style.transform = Number(item.rotation||0)?'rotate('+Number(item.rotation)+'deg)':'';
 overlay.style.transformOrigin = node.style.transformOrigin || 'center center';
 overlay.style.zIndex = String(maxZ + 10);
 overlay.dataset.compactHandles=String(Number(item.width||0)*stageScale<72||Number(item.height||0)*stageScale<72);
 overlay.hidden = false;
 const locked = item.locked === true;
 overlay.querySelectorAll('button').forEach(btn => { btn.disabled = locked; });
}

function addCanvasSelectionControls(stageEl,node,item){
 if (!stageEl || !node || !item || state.canvasMode === 'public') return;
 /* Guías en el lienzo con fondo público: los elementos ligados (con enlace)
  * son marcadores sobre el nodo real de la página — su tamaño y su giro los
  * decide la página, así que ahí no hay tiradores (solo la X, que vive en
  * syncPublicDeleteButton). Los elementos sin enlace viven en el flujo y su
  * tamaño y su giro sí son suyos: ahí vuelven los tiradores y el de rotar.
  * Mover sigue sin existir en el flujo (la posición la decide el orden del
  * flujo), así que el tirador de mover no se pinta para no prometer algo falso. */
 const isFlowItem = !!(node.closest && node.closest('.canvas-unbound-flow'));
 if (editPublicMode && !isFlowItem) return;
 stageEl.querySelectorAll('.canvas-selection-controls').forEach(el => el.remove());
 const controls=document.createElement('div');controls.className='canvas-selection-controls';controls.dataset.forElId=item.id;controls.setAttribute('aria-label','Controles de selección');
 const locked=item.locked===true;
 if(!isFlowItem){const move=document.createElement('button');move.type='button';move.className='canvas-move-handle';move.dataset.handle='move';move.disabled=locked;move.setAttribute('aria-label',locked?'Elemento bloqueado':'Mover elemento');move.title=locked?'Desbloquea el elemento para moverlo':'Arrastrar para mover';move.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2v20M2 12h20M12 2l-3 3m3-3 3 3M22 12l-3-3m3 3-3 3M12 22l-3-3m3 3 3-3M2 12l3-3m-3 3 3 3"/></svg>';controls.appendChild(move);}
 const rotate=document.createElement('button');rotate.type='button';rotate.className='canvas-rotate';rotate.dataset.handle='rotate';rotate.disabled=locked;rotate.setAttribute('aria-label',locked?'Elemento bloqueado':'Rotar elemento');rotate.title=locked?'Desbloquea el elemento para rotarlo':'Arrastrar para rotar';rotate.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 7v5h-5M20 12a8 8 0 1 1-2.34-5.66L20 9" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';controls.appendChild(rotate);
 ['nw','n','ne','e','se','s','sw','w'].forEach(direction=>{const handle=document.createElement('button');handle.type='button';handle.className='canvas-handle handle-'+direction;handle.dataset.handle='resize-'+direction;handle.disabled=locked;handle.setAttribute('aria-label',(locked?'Elemento bloqueado · ':'Redimensionar ')+direction);controls.appendChild(handle);});
 /* X para borrar el elemento (Paso 5B): un botón por elemento seleccionado,
  * arriba a la derecha, que usa el mismo borrado de Propiedades y Capas
  * (data-element-action="delete" -> deleteSelected(), con su confirmación
  * para ligados y varios, y su bloqueo para bloqueados y vista pública).
  * No es un tirador: el pointerdown se frena aquí para que el lienzo no
  * empiece un arrastre al tocarla; el clic sigue subiendo hasta el panel. */
 const del=document.createElement('button');del.type='button';del.className='canvas-delete';del.dataset.elementAction='delete';del.disabled=locked;del.setAttribute('aria-label','Eliminar elemento');del.title='Eliminar elemento';del.textContent='×';
 del.addEventListener('pointerdown',event=>{event.stopPropagation();event.preventDefault();});
 controls.appendChild(del);
 stageEl.appendChild(controls);
 syncSelectionOverlay(stageEl, item);
}
/* X para borrar en el lienzo con fondo público (Paso 5C, anclaje rehecho en
 * 5D): en la vista normal no hay controles de selección
 * (addCanvasSelectionControls vuelve antes cuando editPublicMode es true),
 * así que la X vive sola, anclada a la esquina superior derecha del
 * marcador o del nodo del flujo del elemento seleccionado. Usa el mismo
 * borrado que Propiedades y Capas (data-element-action="delete" ->
 * deleteSelected(), con su confirmación para ligados y varios, y su bloqueo
 * para bloqueados y vista pública). No es un tirador: el pointerdown se
 * frena aquí para que el lienzo no empiece un arrastre al tocarla; el clic
 * sigue subiendo hasta el panel.
 * Paso 5D: la X vive DENTRO del nodo seleccionado (no suelta en el lienzo).
 * El Paso 5C la colocaba en el lienzo a partir de leer la posición del nodo
 * en pantalla (offsetLeft/offsetWidth): esa lectura puede salir
 * desactualizada mientras el fondo se asienta, y la X quedaba en el DOM
 * pero en otro sitio del lienzo, no en la esquina del marcador. Dentro del
 * nodo, su esquina es la del nodo por construcción, y si el marcador se
 * recoloca la X se mueve con él (placeEditMarkers la vuelve a anclar). */
function syncPublicDeleteButton(){
 const stage=$('canvas-stage');
 if(stage)stage.querySelectorAll('.canvas-public-delete').forEach(el=>el.remove());
 if(!stage||state.canvasMode!=='edit'||!editPublicMode||!state.selectedElementId)return;
 const item=selectedElement();if(!item)return;
 const node=stage.querySelector('[data-el-id="'+CSS.escape(state.selectedElementId)+'"]');if(!node)return;
 /* Elemento del flujo: la X ya viene en el marco de selección
  * (addCanvasSelectionControls); poner otra dentro del nodo duplicaría la X. */
 if(node.closest&&node.closest('.canvas-unbound-flow'))return;
 const mobile=window.innerWidth<=900;
 const del=document.createElement('button');del.type='button';del.className='canvas-public-delete';del.dataset.elementAction='delete';del.disabled=item.locked===true;del.setAttribute('aria-label','Eliminar elemento');del.title='Eliminar elemento';
 del.textContent='×';
 /* Misma geometría del Paso 5C, ahora relativa al nodo: el centro de la X
  * queda 4 px dentro del borde derecho y 31 px por encima del borde
  * superior (6/34 px en móvil). El CSS la centra con translate(-50%,-50%). */
 del.style.left='calc(100% - '+(mobile?6:4)+'px)';
 del.style.top=(mobile?'-34px':'-31px');
 del.style.zIndex='100';
 del.addEventListener('pointerdown',event=>{event.stopPropagation();event.preventDefault();});
 node.appendChild(del);
}
const GUIDE_SNAP_PX=6;
function ensureGuideLayer(stageEl){
 let layer=stageEl.querySelector('.canvas-guides-layer');
 if(!layer){layer=document.createElement('div');layer.className='canvas-guides-layer';layer.setAttribute('aria-hidden','true');stageEl.append(layer);}
 return layer;
}
function clearCompositionGuides(stageEl){
 const layer=stageEl?.querySelector('.canvas-guides-layer');
 if(layer)layer.replaceChildren();
}
function computeSnapAndRenderGuides(stageEl,item,rawX,rawY,scale,sectionHeight){
 const logicalW=960,logicalH=Math.max(1,Number(sectionHeight)||600),w=Number(item.width||0),h=Number(item.height||0),tolerance=GUIDE_SNAP_PX/Math.max(.01,scale);
 const vTargets=[{pos:logicalW/2,kind:'center'},{pos:logicalW/3,kind:'third'},{pos:logicalW*2/3,kind:'third'}];
 const hTargets=[{pos:logicalH/2,kind:'center'},{pos:logicalH/3,kind:'third'},{pos:logicalH*2/3,kind:'third'}];
 (activeSection()?.elements||[]).filter(element=>element.id!==item.id&&element.visible!==false).forEach(element=>{
  const x=Number(element.x||0),y=Number(element.y||0),width=Number(element.width||0),height=Number(element.height||0);
  vTargets.push({pos:x,kind:'edge'},{pos:x+width/2,kind:'edge'},{pos:x+width,kind:'edge'});
  hTargets.push({pos:y,kind:'edge'},{pos:y+height/2,kind:'edge'},{pos:y+height,kind:'edge'});
 });
 const findBest=(raw,anchors,targets)=>{
  let best={diff:Infinity,snap:raw,line:null};
  anchors.forEach(anchor=>targets.forEach(target=>{
   const diff=target.pos-(raw+anchor);
   if(Math.abs(diff)<=tolerance&&Math.abs(diff)<Math.abs(best.diff))best={diff,snap:raw+diff,line:target};
  }));
  return best;
 };
 const bestX=findBest(rawX,[0,w/2,w],vTargets),bestY=findBest(rawY,[0,h/2,h],hTargets),layer=ensureGuideLayer(stageEl),fragment=document.createDocumentFragment();
 if(bestX.line){const line=document.createElement('div');line.className='canvas-guide-line is-v'+(bestX.line.kind==='third'?' is-third':'');line.style.left=bestX.line.pos+'px';fragment.append(line);}
 if(bestY.line){const line=document.createElement('div');line.className='canvas-guide-line is-h'+(bestY.line.kind==='third'?' is-third':'');line.style.top=bestY.line.pos+'px';fragment.append(line);}
 layer.replaceChildren(fragment);
 return {x:bestX.snap,y:bestY.snap};
}

function bindCanvasInteractions(stageEl){
 if(!stageEl||stageEl.dataset.bound==='true')return;
 stageEl.dataset.bound='true';
 let drag=null,pendingPointer=null,moveFrame=0;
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
 stageEl.querySelectorAll('[data-canvas-asset]').forEach(media=>{
  if(media.tagName==='IMG'&&media.complete)updateMediaState({target:media},media.naturalWidth>0);
  else if(media.tagName==='VIDEO'&&media.readyState>0)updateMediaState({target:media},true);
 });
 const selectNode=(node,opts)=>{
  if(!node){setSelection([]);return;}
  const item=activeSection()?.elements.find(element=>element.id===node.dataset.elId);if(!item)return;
  if(opts?.toggle){const next=selectedIds.includes(item.id)?selectedIds.filter(id=>id!==item.id):[...selectedIds,item.id];setSelection(next.length?next:[item.id]);}
  else if(item.groupId){const group=(activeSection()?.elements||[]).filter(el=>el.groupId===item.groupId).map(el=>el.id);setSelection(group.length?group:[item.id]);}
  else setSelection([item.id]);
 };
 const applyPointerMove=()=>{
  moveFrame=0;const point=pendingPointer;pendingPointer=null;
  if(!drag||!point||point.pointerId!==drag.pointerId)return;
  const section=activeSection(),item=section?.elements.find(element=>element.id===drag.id);if(!item)return;
  const sx=point.clientX-drag.startX,sy=point.clientY-drag.startY;
  if(!drag.changed&&Math.hypot(sx,sy)<5)return;
  drag.changed=true;
  const scale=Math.max(.01,Number(stageEl.dataset.renderScale)||state.zoom||1),dx=sx/scale,dy=sy/scale;
  const sectionHeight=Math.max(1,Number(section.height)||540),clamp=(value,min,max)=>Math.min(max,Math.max(min,value));
  if(drag.mode==='move'){
   const maxX=Number(item.width)>960?960:Math.max(0,960-Number(item.width||1));
   const maxY=Number(item.height)>sectionHeight?sectionHeight:Math.max(0,sectionHeight-Number(item.height||1));
   const rawX=clamp(drag.origin.x+dx,0,maxX),rawY=clamp(drag.origin.y+dy,0,maxY);
   const snapOn=showSnap===true&&drag.altKey!==true;
   const snapped=snapOn?computeSnapAndRenderGuides(stageEl,item,rawX,rawY,scale,sectionHeight):{x:rawX,y:rawY};
   if(!snapOn)clearCompositionGuides(stageEl);
   const newX=Math.round(clamp(snapped.x,0,maxX)),newY=Math.round(clamp(snapped.y,0,maxY));
   const dxMove=newX-Number(drag.origin.x),dyMove=newY-Number(drag.origin.y);
   item.x=newX;item.y=newY;
   (drag.items||[]).forEach(entry=>{if(entry.id===item.id)return;const other=section.elements.find(element=>element.id===entry.id);if(!other||other.locked===true)return;other.x=Math.round(Math.min(Math.max(0,960-Number(other.width||1)),Math.max(0,Number(entry.origin.x)+dxMove)));other.y=Math.round(Math.min(Math.max(0,sectionHeight-Number(other.height||1)),Math.max(0,Number(entry.origin.y)+dyMove)));});
  }else if(drag.mode.startsWith('resize-')){
   clearCompositionGuides(stageEl);
   const d=drag.mode.slice(7),o=drag.origin;let x=o.x,y=o.y,w=o.width,h=o.height;
   // El delta del puntero llega en ejes de pantalla; si el elemento está
   // rotado, se convierte a su eje local (rotación -θ) antes de aplicarlo:
   // sin esto, redimensionar un elemento rotado ~90° colapsa una dimensión.
   const rot=Number(item.rotation||0)*Math.PI/180,cos=Math.cos(rot),sin=Math.sin(rot);
   const ldx=dx*cos+dy*sin,ldy=-dx*sin+dy*cos;
   // Mínimos lógicos escalados con el zoom para que en móvil sigan siendo
   // manipulables en pantalla (objetivo 44×32 px físicos, tope 120×90).
   const minWFor=max=>Math.min(max,Math.max(40,Math.min(120,44/scale)));
   const minHFor=max=>Math.min(max,Math.max(24,Math.min(90,32/scale)));
   if(drag.isFlow){
    /* En el flujo la x/y no mueven nada (la posición la decide el flujo), así
     * que las esquinas oeste y norte solo cambian el tamaño, como las este y
     * sur. El ancho máximo es el del lienzo (960) y el alto el de la sección. */
    if(d.includes('e'))w=clamp(o.width+ldx,minWFor(960),960);
    if(d.includes('w'))w=clamp(o.width-ldx,minWFor(960),960);
    if(d.includes('s'))h=clamp(o.height+ldy,minHFor(sectionHeight),sectionHeight);
    if(d.includes('n'))h=clamp(o.height-ldy,minHFor(sectionHeight),sectionHeight);
    item.width=Math.round(w);item.height=Math.round(h);
   } else {
    if(d.includes('e')){x=clamp(o.x,0,960);const maxW=960-x;w=clamp(o.width+ldx,minWFor(maxW),maxW);}
    if(d.includes('s')){y=clamp(o.y,0,sectionHeight);const maxH=sectionHeight-y;h=clamp(o.height+ldy,minHFor(maxH),maxH);}
    if(d.includes('w')){const right=clamp(o.x+o.width,0,960);w=clamp(right-(o.x+ldx),minWFor(right),right);x=right-w;}
    if(d.includes('n')){const bottom=clamp(o.y+o.height,0,sectionHeight);h=clamp(bottom-(o.y+ldy),minHFor(bottom),bottom);y=bottom-h;}
    item.x=Math.round(x);item.y=Math.round(y);item.width=Math.round(w);item.height=Math.round(h);
   }
  }else if(drag.mode==='rotate'){
   clearCompositionGuides(stageEl);
   const angle=Math.atan2(point.clientY-drag.centerClientY,point.clientX-drag.centerClientX);
   // Umbral anti-rotación accidental: el tirador está justo encima del
   // elemento, donde cae el dedo al agarrar el borde superior. No se aplica
   // atan2 hasta mover al menos 14 px en pantalla con al menos 8 px
   // horizontales (rotar es un arco, no un arrastre vertical); al armarse,
   // se re-baselinea el ángulo para no saltar.
   if(!drag.rotateArmed){
    if(Math.hypot(sx,sy)<14||Math.abs(sx)<8)return;
    drag.rotateArmed=true;drag.startAngle=angle;drag.origin.rotation=Number(item.rotation||0);
   }
   item.rotation=Math.round(drag.origin.rotation+(angle-drag.startAngle)*180/Math.PI);
  }
  if(drag.mode==='move'){
   const node=stageEl.querySelector('[data-el-id="'+CSS.escape(item.id)+'"]'),overlay=stageEl.querySelector('.canvas-selection-controls');
   const moveX=Number(item.x)-Number(drag.origin.x),moveY=Number(item.y)-Number(drag.origin.y);
   const transform='translate('+moveX+'px,'+moveY+'px)'+(Number(item.rotation||0)?' rotate('+Number(item.rotation)+'deg)':'');
   if(node)node.style.transform=transform;
   if(overlay)overlay.style.transform=transform;
   (drag.items||[]).forEach(entry=>{if(entry.id===item.id)return;const otherNode=stageEl.querySelector('[data-el-id="'+CSS.escape(entry.id)+'"]');if(otherNode){const other=section.elements.find(element=>element.id===entry.id);if(other)otherNode.style.transform='translate('+(Number(other.x)-Number(entry.origin.x))+'px,'+(Number(other.y)-Number(entry.origin.y))+'px)'+(Number(other.rotation||0)?' rotate('+Number(other.rotation)+'deg)':'');}});
  }else syncElementGeometry(stageEl,item);
 };
 stageEl.addEventListener('pointerdown',event=>{
  if(event.target.isContentEditable)return;
  if(event.button!==undefined&&event.button!==0)return;
  const target = event.target;
  const overlay = target.closest?.('.canvas-selection-controls');
  let node = target.closest?.('[data-el-id]');
  if (!node && overlay) {
   const targetId = overlay.dataset.forElId || state.selectedElementId;
   node = targetId ? stageEl.querySelector('[data-el-id="' + CSS.escape(targetId) + '"]') : null;
  }
  if (!node) { if (!overlay) selectNode(null); return; }
  const item=activeSection()?.elements.find(element=>element.id===node.dataset.elId);if(!item)return;
  const handle=target.closest?.('[data-handle]'),mode=handle?.dataset.handle||'move';
  const rect=mode==='rotate'?node.getBoundingClientRect():null;
  selectNode(node,{toggle:event.shiftKey===true});
  if(event.shiftKey===true&&!selectedIds.includes(item.id))return;
  event.preventDefault();event.stopPropagation();
  // Lienzo con fondo público: seleccionar sí; mover no (la posición la decide
  // la página pública o el flujo). Redimensionar y rotar sí, pero solo para
  // elementos sin enlace del flujo: su tamaño y su giro son suyos. En un
  // marcador ligado, el tamaño y el giro los decide la página.
  if(editPublicActive()){
   const flowNode=node.closest?.('.canvas-unbound-flow');
   const isFlowDrag=!!flowNode&&(mode.startsWith('resize-')||mode==='rotate');
   if(!isFlowDrag)return;
  }
  if(item.locked===true)return;
  drag={mode,id:item.id,isFlow:editPublicActive(),startX:event.clientX,startY:event.clientY,
   startAngle:rect?Math.atan2(event.clientY-(rect.top+rect.height/2),event.clientX-(rect.left+rect.width/2)):0,
   centerClientX:rect?rect.left+rect.width/2:0,centerClientY:rect?rect.top+rect.height/2:0,
   items:selectedItems().map(sel=>({id:sel.id,origin:{...sel}})),origin:{...item},pointerId:event.pointerId,changed:false,rotateArmed:false,altKey:event.altKey===true};
  node.style.willChange='transform';const activeOverlay=stageEl.querySelector('.canvas-selection-controls');if(activeOverlay)activeOverlay.style.willChange='transform';
  try{stageEl.setPointerCapture(event.pointerId);}catch(_){}
 });
 stageEl.addEventListener('pointermove',event=>{
  if(!drag||event.pointerId!==drag.pointerId)return;
  event.preventDefault();
  if(event.altKey===true)drag.altKey=true;
  pendingPointer={clientX:event.clientX,clientY:event.clientY,pointerId:event.pointerId};
  if(!moveFrame)moveFrame=requestAnimationFrame(applyPointerMove);
 });
 const finish=event=>{
  if(!drag||event.pointerId!==drag.pointerId)return;
  if(moveFrame){cancelAnimationFrame(moveFrame);moveFrame=0;applyPointerMove();}
  const active=drag;drag=null;pendingPointer=null;
  try{if(stageEl.hasPointerCapture(active.pointerId))stageEl.releasePointerCapture(active.pointerId);}catch(_){}
  const item=activeSection()?.elements.find(element=>element.id===active.id);
  const node=stageEl.querySelector('[data-el-id="'+CSS.escape(active.id)+'"]'),overlay=stageEl.querySelector('.canvas-selection-controls');
  clearCompositionGuides(stageEl);
  if(node)node.style.removeProperty('will-change');if(overlay)overlay.style.removeProperty('will-change');
  if(item){
   if(event.type==='pointercancel')Object.assign(item,active.origin);
   const restingTransform=Number(item.rotation||0)?'rotate('+Number(item.rotation)+'deg)':'';
   if(node)node.style.transform=restingTransform;
   if(overlay)overlay.style.transform=restingTransform;
   (active.items||[{id:item.id}]).forEach(entry=>{const moved=activeSection()?.elements.find(element=>element.id===entry.id);if(moved)syncElementDom(stageEl,moved);});
   if(event.type!=='pointercancel'&&active.changed){syncSectionsToContent();mark();}
  }
 };
 stageEl.addEventListener('pointerup',finish);
 stageEl.addEventListener('pointercancel',finish);
 stageEl.addEventListener('contextmenu',event=>{if(event.target.closest?.('[data-el-id],.canvas-selection-controls'))event.preventDefault();});
 stageEl.addEventListener('dblclick',event=>{
  const node=event.target.closest?.('[data-el-id]');if(!node||state.canvasMode==='public')return;
  const item=activeSection()?.elements.find(element=>element.id===node.dataset.elId);if(!item||item.locked===true)return;
  const editField=item.type==='text'?'content':(item.type==='shape'&&!item.isBackground&&item.shapeKind!=='line')?'shapeText':null;if(!editField)return;
  const body=node.querySelector('.canvas-element-content');if(!body||body.isContentEditable)return;
  const original=item[editField]||'';
  body.contentEditable='true';body.focus();
  try{const range=document.createRange();range.selectNodeContents(body);const sel=getSelection();sel.removeAllRanges();sel.addRange(range);}catch(_){}
  let done=false;
  const finishEdit=save=>{
   if(done)return;done=true;body.contentEditable='false';
   if(save){const next=body.innerText.replace(/\s+$/,'');if(next!==original){item[editField]=next;syncSectionsToContent();commitSnapshot();render();}else syncElementDom(stageEl,item);}
   else syncElementDom(stageEl,item);
  };
  body.addEventListener('blur',()=>finishEdit(true),{once:true});
  body.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();body.blur();}else if(e.key==='Escape'){e.preventDefault();body.textContent=original;body.blur();}e.stopPropagation();});
 });
 stageEl.addEventListener('dragstart',event=>{if(event.target.closest?.('[data-el-id]'))event.preventDefault();});
}
function syncElementGeometry(stageEl,item){
 const node=stageEl?.querySelector('[data-el-id="'+CSS.escape(item.id)+'"]');if(!node)return;
 // Marcador ligado a la página: su posición la da el nodo público real, no
 // la x/y del elemento. No se toca su geometría aquí.
 if(node.classList&&node.classList.contains('canvas-bound-marker'))return;
 // Nodo del flujo sin enlace: su posición la decide el flujo (no se toca
 // left/top, que lo sacaría de su sitio). Pero su ancho, su alto mínimo y su
 // giro sí son suyos: se actualizan en vivo mientras se arrastra un tirador,
 // para que el cambio se vea durante el arrastre y no solo al soltar.
 if(node.closest&&node.closest('.canvas-unbound-flow')){
  node.style.width=Math.max(1,Number(item.width||1))+'px';
  node.style.minHeight=Math.max(1,Number(item.height||1))+'px';
  node.style.transform=Number(item.rotation||0)?'rotate('+Number(item.rotation)+'deg)':'';
  if (state.selectedElementId === item.id) syncSelectionOverlay(stageEl, item);
  return;
 }
 node.style.left=Number(item.x||0)+'px';node.style.top=Number(item.y||0)+'px';
 node.style.width=Math.max(1,Number(item.width||1))+'px';node.style.height=Math.max(1,Number(item.height||1))+'px';
 node.style.transform=Number(item.rotation||0)?'rotate('+Number(item.rotation)+'deg)':'';
 const image=node.querySelector('.canvas-media-content>img');
 if(image){image.style.width='100%';image.style.height='100%';image.style.maxWidth='none';image.style.maxHeight='none';}
 if (state.selectedElementId === item.id) syncSelectionOverlay(stageEl, item);
}
function syncElementDom(stageEl,item){
 const node=stageEl?.querySelector('[data-el-id="'+CSS.escape(item.id)+'"]');if(!node)return;
 if(!(node.classList&&node.classList.contains('canvas-bound-marker')))syncElementGeometry(stageEl,item);
 /* Marcador ligado (Paso 5D): no muestra contenido propio, así que no se le
  * aplican fondo, color ni tipografía (eso borraría su tinte dorado y le
  * pondría estilos que no se ven); solo visibilidad, opacidad y orden. */
 if(node.classList&&node.classList.contains('canvas-bound-marker')){
  node.style.display=item.visible===false?'none':'flex';
  node.style.opacity=String(Math.max(0,Math.min(1,Number(item.opacity??1))));
  node.style.zIndex=String(Number(item.zIndex||1)+10);
  if (state.selectedElementId === item.id) syncSelectionOverlay(stageEl, item);
  return;
 }
 node.style.display=item.visible===false?'none':'flex';
 node.style.opacity=String(Math.max(0,Math.min(1,Number(item.opacity??1))));
 node.style.zIndex=String(Number(item.zIndex||1));
 node.style.color=safeColor(item.color,'#ffffff');
 const cssBackground=safeBackground(item.background);
 node.style.background=cssBackground||'none';
 node.style.backgroundColor=safeColor(item.backgroundColor,'transparent');
 node.style.fontFamily=item.fontFamily||'inherit';
 node.style.fontSize=Math.max(1,Number(item.fontSize||16))+'px';
 node.style.fontWeight=String(item.fontWeight||'400');
 node.style.fontStyle=item.fontStyle==='italic'?'italic':'normal';
 node.style.textDecoration=item.textDecoration==='underline'?'underline':'none';
 node.style.lineHeight=String(Number.isFinite(Number(item.lineHeight))?Math.max(1,Math.min(2,Number(item.lineHeight))):1.2);
 node.style.textShadow=textShadowCssFor(item);
 node.style.letterSpacing=letterSpacingCssFor(item);
 node.style.boxShadow=boxShadowCssFor(item);
 node.style.textAlign=['left','center','right','justify'].includes(item.textAlign)?item.textAlign:'left';
 node.style.filter=filterCssFor(item)==='none'?'':filterCssFor(item);
 if(item.type==='shape'){node.style.clipPath=shapeClipFor(item)||'none';node.style.borderRadius=(item.shapeKind==='circle'?'50%':Math.max(0,Math.min(200,Number(item.borderRadius||(item.shapeKind==='rounded'?18:0))))+'px');const bw=Math.max(0,Math.min(20,Number(item.borderWidth||0)));node.style.border=bw>0?bw+'px solid '+safeColor(item.borderColor,'#ffffff'):'none';}
 const bg=item.backgroundMode==='color'?'':backgroundAsset(item);
 // El modo Color oculta la imagen sin borrar su URL ni sus opciones guardadas.
 const explicitBackground=item.backgroundMode==='color'?'':resolveAssetUrl(item.backgroundImage);
 if(explicitBackground){
  node.style.backgroundImage='url("'+explicitBackground.replaceAll('"','%22')+'")';
 }else if(!cssBackground){
  node.style.backgroundImage=bg?'url("'+bg.replaceAll('"','%22')+'")':'none';
 }
 node.style.backgroundSize=item.backgroundSize||'cover';
 node.style.backgroundPosition=item.backgroundPosition||'center';
 node.style.backgroundRepeat=item.backgroundRepeat||'no-repeat';
 if(node.dataset.backgroundAsset!==bg)probeBackgroundAsset(node,bg);
 else if(!bg){node.dataset.backgroundState='empty';const fallback=node.querySelector('.canvas-background-error');if(fallback)fallback.hidden=true;}
 const body=node.querySelector('.canvas-media-content');
 const mediaSignature=mediaSignatureFor(item);
 if(body&&node.dataset.mediaSignature!==mediaSignature){
  node.dataset.mediaSignature=mediaSignature;
  body.innerHTML=elementBodyMarkup(item);
  node.dataset.assetState='loading';
 }
 if (state.selectedElementId === item.id) syncSelectionOverlay(stageEl, item);
}
function renderContact(){render();}
async function enter(){
 const go=$('go'),goLabel=go?go.textContent:'',panel=$('panel');
 if(go){go.disabled=true;go.textContent='Entrando...';}
 if(panel)panel.innerHTML='<div class="canvas-loading" role="status" style="display:grid;place-items:center;min-height:240px;padding:24px;text-align:center;color:#dce7f7">Cargando contenido...</div>';
 $('app').hidden=true;
 try{
  const loaded=await api('load');
  if(!loaded?.content||!loaded.contentSha||!loaded.content.hero||!loaded.content.welcome||!loaded.content.menu)throw new Error('No se recibió contenido íntegro. El editor permanece bloqueado.');
  C=loaded.content;contentSha=loaded.contentSha;
  if(!Array.isArray(C.gallery))C.gallery=[];
  if(!Array.isArray(C.customSections))C.customSections=[];
  buildSiteSections();lastSnapshot=snapshot();dirty=false;lastSavedAt=Date.now();setSaveStatus('saved');recordVersion({sha:loaded.contentSha,commit:null});startAutosaveWatcher();render();
  $('login').hidden=true;$('app').hidden=false;
 }catch(error){
  // 'me' ya validó la sesión antes de entrar: un fallo de load distinto de
  // 401 es un error de contenido, no una sesión expirada. No se llama a
  // lock() para no expulsar al login con una sesión válida.
  if(Number(error?.status||0)===401){lock();toast('Sesión expirada. Vuelve a entrar.');}
  else{
   $('login').hidden=true;$('app').hidden=false;
   if(panel){panel.innerHTML='<div class="canvas-loading" role="alert" style="display:grid;place-items:center;gap:12px;min-height:240px;padding:24px;text-align:center;color:#dce7f7"><p>No se pudo cargar el contenido: '+esc(error.message)+'</p><button type="button" data-retry-load style="padding:10px 16px;border-radius:10px">Reintentar</button></div>';panel.querySelector('[data-retry-load]')?.addEventListener('click',()=>enter());}
   toast('No se pudo cargar el contenido: '+error.message);
  }
 }finally{if(go){go.disabled=false;go.textContent=goLabel||'Entrar';}}
}
function lock(){$('app').hidden=true;$('login').hidden=false;token='';contentSha='';C={};dirty=false;autosaveConflict=false;lastSavedAt=0;lastSnapshot=null;undoStack.length=0;redoStack.length=0;state.activeSectionId='home';state.selectedElementId=null;selectedIds=[];clipboardItems=null;state.zoom=1;state.sectionModel={schemaVersion:1,sections:{},views:{}};$('save')?.classList.remove('dirty');syncHistoryButtons();try{sessionStorage.removeItem('t');}catch(_){}}
async function login(){
 const password=$('pw').value;if(!password)return;
 const go=$('go'),goLabel=go?go.textContent:'';
 if(go){go.disabled=true;go.textContent='Entrando...';}
 try{
  const response=await fetch('/api/admin?a=login',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({password})});
  const data=await response.json();
  if(!response.ok)throw new Error(data.error||'Contraseña incorrecta');
  token=data.token;
  try{sessionStorage.setItem('t',token);}catch(_){}
  $('pw').value='';await enter();
 }catch(error){lock();toast(error.message);}
 finally{if(go){go.disabled=false;go.textContent=goLabel||'Entrar';}}
}
$('go').onclick=login;$('pw').onkeydown=event=>{if(event.key==='Enter')login();};
$('panel').addEventListener('click',event=>{
 const railTabBtn=event.target.closest('[data-rail-tab]');
 if(railTabBtn){railTab=railTabBtn.dataset.railTab;if(railTab==='properties')inspectorOpen=true;if(railTab==='sections')state.thumbsCollapsed=false;render();return;}
 const thumbsToggle=event.target.closest('[data-thumbs-toggle]');
 if(thumbsToggle){
  const panelsCompete = Boolean(window.matchMedia?.('(max-width:900px)').matches);
  if(panelsCompete&&inspectorOpen){inspectorOpen=false;state.thumbsCollapsed=false;railTab='tools';}
  else{
   state.thumbsCollapsed=!state.thumbsCollapsed;
   if(panelsCompete&&!state.thumbsCollapsed)inspectorOpen=false;
  }
  thumbsAutoCollapsed=false;
  try{localStorage.setItem('alchemist_thumbs_collapsed',state.thumbsCollapsed?'1':'0');}catch(_){}
  syncEditorPanelState();
  requestAnimationFrame(()=>{applyCanvasZoom(state.zoom);if(!state.thumbsCollapsed)fitThumbnailScales($('canvas-thumbnails'));});
  return;
 }
 const backgroundMode=event.target.closest('[data-background-mode]');if(backgroundMode){const item=selectedElement();if(!item)return;item.backgroundMode=backgroundMode.dataset.backgroundMode;syncElementDom($('canvas-stage'),item);syncSectionsToContent();commitSnapshot();schedulePublicPreviewRefresh();$('inspector-content').querySelectorAll('[data-background-mode]').forEach(button=>button.setAttribute('aria-pressed',String(button===backgroundMode)));$('inspector-content').querySelectorAll('[data-background-panel]').forEach(panel=>panel.hidden=panel.dataset.backgroundPanel!==item.backgroundMode);return;}const backgroundSwatch=event.target.closest('[data-background-color]');if(backgroundSwatch){const item=selectedElement();if(!item)return;item.backgroundColor=backgroundSwatch.dataset.backgroundColor;syncElementDom($('canvas-stage'),item);syncSectionsToContent();dirty=true;$('save')?.classList.add('dirty');commitSnapshot();renderInspector();schedulePublicPreviewRefresh();return;}const clearBackgroundImage=event.target.closest('[data-background-clear-image]');if(clearBackgroundImage){const item=selectedElement();if(!item)return;item.backgroundImage='';syncElementDom($('canvas-stage'),item);syncSectionsToContent();dirty=true;$('save')?.classList.add('dirty');commitSnapshot();renderInspector();schedulePublicPreviewRefresh();return;}const inspectorToggle=event.target.closest('[data-inspector-toggle]');
 if(inspectorToggle){
  inspectorOpen=!inspectorOpen;
  if(!inspectorOpen&&railTab==='properties'){railTab='tools';render();return;}
  if (inspectorOpen && window.matchMedia?.('(max-width:900px)').matches && !state.thumbsCollapsed) {
   state.thumbsCollapsed = true;
   thumbsAutoCollapsed = true;
  }
  syncEditorPanelState();
  renderInspector();
  return;
 }
 const addSection=event.target.closest('[data-add-section]');if(addSection){syncSectionsToContent();const templateSelect=$('panel').querySelector('[data-section-template]');const template=templateSelect?.value||'split';state.newSectionTemplate=template;const templateLabel=templateSelect?.selectedOptions?.[0]?.textContent?.trim()||'';const real=REAL_SECTION_TEMPLATES[template];const item={id:'section-'+Date.now(),title:real?real.title:(templateLabel||'Nueva sección'),text:real?real.text:'',image:real?real.image:'',videoUrl:'',font:'sans',color:'#f2f2f2',background:real&&real.preset==='pricing'?'#161616':'#071329',preset:real?real.preset:template,template,visible:true};const customIndex=(C.customSections||[]).length;C.customSections=[...(C.customSections||[]),item];if(real){const elements=buildRealTemplateElements(template,'custom-'+item.id,customIndex);if(elements)C.sectionEditors['custom-'+item.id]={id:'custom-'+item.id,height:real.height||540,elements};}buildSiteSections();state.activeSectionId='custom-'+item.id;state.selectedElementId=null;selectedIds=[];commitSnapshot();render();return;}const shapeBtn=event.target.closest('[data-shape]');if(shapeBtn){addElement('shape',{shapeKind:shapeBtn.dataset.shape,shapeVariant:shapeBtn.dataset.shapeVariant||undefined});return;}
const widgetBtn=event.target.closest('[data-widget]');if(widgetBtn){addElement('widget',{widgetKind:widgetBtn.dataset.widget});return;}
const emojiPick=event.target.closest('[data-emoji-pick]');if(emojiPick){const item=selectedElement();if(item&&item.type==='emoji'){item.content=emojiPick.dataset.emojiPick;syncElementDom($('canvas-stage'),item);syncSectionsToContent();commitSnapshot();render();}return;}
const addIcon=event.target.closest('[data-add-icon]');if(addIcon){const picked=ICON_PICKER.find(entry=>entry[0]===addIcon.dataset.addIcon);if(!picked){toast('Ese icono no existe. Elige otro en Formas.');return;}addElement('icon',{icon:addIcon.dataset.addIcon});toast('Icono «'+picked[1]+'» añadido al lienzo.');return;}
const iconPick=event.target.closest('[data-icon-pick]');if(iconPick){const item=selectedElement();if(item&&item.type==='icon'){item.icon=iconPick.dataset.iconPick;syncElementDom($('canvas-stage'),item);syncSectionsToContent();commitSnapshot();render();}return;}
const shapeImageClear=event.target.closest('[data-shape-image-clear]');if(shapeImageClear){const item=selectedElement();if(item&&item.type==='shape'){item.backgroundImage='';item.backgroundMode='color';syncElementDom($('canvas-stage'),item);syncSectionsToContent();commitSnapshot();renderInspector();}return;}
const libInsert=event.target.closest('[data-library-insert]');if(libInsert){const url=libInsert.dataset.libraryInsert;const label=libInsert.dataset.libraryName||mediaFileName(url);const item=selectedElement();const replacing=item&&['image','video','pdf'].includes(item.type);if(replacing){item.src=url;syncElementDom($('canvas-stage'),item);}else{addElement('image');const created=selectedElement();if(created)created.src=url;}syncSectionsToContent();commitSnapshot();render();toast('Imagen "'+label+'" '+(replacing?'puesta en la imagen seleccionada.':'añadida al lienzo.'));return;}
const libRemove=event.target.closest('[data-library-remove]');if(libRemove){writeMediaLibrary(readMediaLibrary().filter(x=>x.url!==libRemove.dataset.libraryRemove));render();toast('Imagen quitada de la biblioteca.');return;}
const libUpload=event.target.closest('[data-library-upload]');if(libUpload){$('canvas-image-upload')?.click();toast('Elige una imagen: quedará guardada en la biblioteca.');return;}
const add=event.target.closest('[data-add]');if(add){if(add.dataset.add==='background'){addElement('background');return;}if(['image','video','pdf'].includes(add.dataset.add)){addElement(add.dataset.add);$('canvas-image-upload').click();return;}addElement(add.dataset.add);return;}
 const exportBtn=event.target.closest('[data-export]');if(exportBtn){const kind=exportBtn.dataset.export;if(kind==='png')exportSectionPNG();else if(kind==='jpg')exportSectionJPG();else if(kind==='pdf')exportSectionPDF();else if(kind==='page-pdf')exportPagePDF();return;}
const projectBtn=event.target.closest('[data-project]');if(projectBtn){const kind=projectBtn.dataset.project;if(kind==='export-json')exportProjectJSON();else if(kind==='import-json')$('project-json-upload')?.click();return;}
const guidesBtn=event.target.closest('[data-guides-toggle]');if(guidesBtn){showGuides=!showGuides;try{localStorage.setItem('alchemist_guides',showGuides?'1':'0');}catch(_){}render();return;}
const snapBtn=event.target.closest('[data-snap-toggle]');if(snapBtn){showSnap=!showSnap;try{localStorage.setItem('alchemist_snap',showSnap?'1':'0');}catch(_){}render();return;}
const imageTool=event.target.closest('[data-image-tool]');if(imageTool){if(imageTool.dataset.imageTool==='crop')openCrop();else if(imageTool.dataset.imageTool==='remove-bg')removeBackgroundSimple();else if(imageTool.dataset.imageTool==='remove-bg-ai')removeBackgroundAI();return;}
const canvasMode=event.target.closest('[data-canvas-mode-toggle]');if(canvasMode){state.canvasMode=state.canvasMode==='public'?'edit':'public';render();return;}const tool=event.target.closest('[data-tool]');if(tool){state.activeTool=tool.dataset.tool;$('panel').querySelectorAll('[data-tool]').forEach(button=>button.setAttribute('aria-pressed',String(button===tool)));return;}const secDel=event.target.closest('[data-section-delete]');if(secDel){deleteCustomSection(secDel.dataset.sectionDelete);return;}
const secDup=event.target.closest('[data-section-duplicate]');if(secDup){duplicateCustomSection(secDup.dataset.sectionDuplicate);return;}
const secUp=event.target.closest('[data-section-up]');if(secUp){moveCustomSection(secUp.dataset.sectionUp,-1);return;}
const secDown=event.target.closest('[data-section-down]');if(secDown){moveCustomSection(secDown.dataset.sectionDown,1);return;}
const grpAdd=event.target.closest('[data-group-add]');if(grpAdd){addGroupToSection();return;}
const grpDel=event.target.closest('[data-group-delete]');if(grpDel){deleteGroup(grpDel.dataset.groupDelete);return;}
const grpSel=event.target.closest('[data-group-select]');if(grpSel){const section=activeSection();const group=sectionGroups(section).find(g=>g.id===grpSel.dataset.groupSelect);if(group){setSelection(group.elements.map(e=>e.id));}return;}
const partAlign=event.target.closest('[data-part-align]');if(partAlign){const item=findPartElement(partAlign.dataset.partEl);if(item){item.textAlign=partAlign.dataset.partAlign;item._textStyleEdited=true;syncElementDom($('canvas-stage'),item);syncSectionsToContent();commitSnapshot();render();}return;}
const grpStyle=event.target.closest('[data-group-style]');if(grpStyle){const item=findPartElement(grpStyle.dataset.groupEl);if(item){if(grpStyle.dataset.groupStyle==='bold')item.fontWeight=String(item.fontWeight||'400')==='700'?'400':'700';else if(grpStyle.dataset.groupStyle==='italic')item.fontStyle=item.fontStyle==='italic'?'normal':'italic';else if(grpStyle.dataset.groupStyle==='underline')item.textDecoration=item.textDecoration==='underline'?'none':'underline';item._textStyleEdited=true;syncElementDom($('canvas-stage'),item);syncSectionsToContent();commitSnapshot();render();}return;}
const txtToggle=event.target.closest('[data-text-toggle]');if(txtToggle){const item=selectedElement();if(item){const k=txtToggle.dataset.textToggle;if(k==='bold')item.fontWeight=String(item.fontWeight||'400')==='700'?'400':'700';else if(k==='italic')item.fontStyle=item.fontStyle==='italic'?'normal':'italic';else if(k==='underline')item.textDecoration=item.textDecoration==='underline'?'none':'underline';item._textStyleEdited=true;syncElementDom($('canvas-stage'),item);syncSectionsToContent();commitSnapshot();render();}return;}
const slidesMode=event.target.closest('[data-hero-slides-mode]');if(slidesMode){ensureHeroSlides();C.heroSlides.mode=slidesMode.dataset.heroSlidesMode==='per-slide'?'per-slide':'same';commitSnapshot();render();return;}
const slideStyle=event.target.closest('[data-hero-slide-style]');if(slideStyle){ensureHeroSlides();const s=heroSlidesSettings();const idx=Number(slideStyle.dataset.heroSlideIndex||heroCarouselIndex);const slide=s.slides[Math.max(0,Math.min(s.slides.length-1,idx))];if(slide){const stored=(C.heroSlides.slides||[]).find(function(x){return x&&typeof x==='object'&&x.src===slide.src;});if(stored){const cur=heroSlideStyleOf(stored);const k=slideStyle.dataset.heroSlideStyle;if(k==='bold')cur.bold=!cur.bold;else if(k==='italic')cur.italic=!cur.italic;else if(k==='underline')cur.underline=!cur.underline;stored.style=cur;}}heroSlideTextApplyToCanvas();dirty=true;$('save')?.classList.add('dirty');schedulePublicPreviewRefresh();return;}
const slidePrev=event.target.closest('[data-hero-slide-prev]');if(slidePrev){heroCarouselShow(heroCarouselIndex-1);heroCarouselStartTimer();render();return;}
const slideNext=event.target.closest('[data-hero-slide-next]');if(slideNext){heroCarouselShow(heroCarouselIndex+1);heroCarouselStartTimer();render();return;}
const promoShow=event.target.closest('[data-hero-promo-show]');if(promoShow){if(promoShow.checked){if(!C.promo||!String(C.promo).trim())set('promo',HERO_PROMO_DEFAULT);}else{set('promo','');}commitSnapshot();render();return;}
const photoMove=event.target.closest('[data-hero-photo-move]');if(photoMove){ensureHeroCarousel();const i=Number(photoMove.dataset.heroPhotoIndex);const dir=Number(photoMove.dataset.heroPhotoDir||0);const list=C.heroCarousel.images;const j=i+dir;if(i<0||j<0||i>=list.length||j>=list.length)return;const t=list[i];list[i]=list[j];list[j]=t;heroCarouselIndex=Math.max(0,Math.min(list.length-1,heroCarouselIndex));commitSnapshot();render();return;}
const carPrev=event.target.closest('[data-carousel-prev]');if(carPrev){heroCarouselShow(heroCarouselIndex-1);heroCarouselStartTimer();return;}
const carNext=event.target.closest('[data-carousel-next]');if(carNext){heroCarouselShow(heroCarouselIndex+1);heroCarouselStartTimer();return;}
const carToggle=event.target.closest('[data-carousel-toggle]');if(carToggle){heroCarouselPaused=!heroCarouselPaused;if(heroCarouselPaused)clearInterval(heroCarouselTimer);else heroCarouselStartTimer();render();return;}
const brandReset=event.target.closest('[data-brand-reset]');if(brandReset){if(!confirm('¿Volver al tema original Pizarra? Se pierden los colores, las fuentes y los botones que hayas puesto en el kit.'))return;C.brand=JSON.parse(JSON.stringify(BRAND_DEFAULTS));commitSnapshot();render();toast('Tema original Pizarra restablecido.');return;}
const brandSwatch=event.target.closest('[data-brand-swatch]');if(brandSwatch){const spec=String(brandSwatch.dataset.brandSwatch||'');const cut=spec.indexOf(':');if(cut>0){ensureBrand();const field=spec.slice(0,cut),hex=spec.slice(cut+1);if(Object.prototype.hasOwnProperty.call(BRAND_DEFAULTS,field)&&BRAND_HEX.test(hex)){C.brand[field]=hex.toLowerCase();commitSnapshot();render();}}return;}
const brandFollow=event.target.closest('[data-brand-follow-gold]');if(brandFollow){ensureBrand();C.brand.buttonBg='';commitSnapshot();render();toast('El botón vuelve a seguir el dorado.');return;}
const carReset=event.target.closest('[data-carousel-reset]');if(carReset){ensureHeroCarousel();C.heroCarousel.images=HERO_CAROUSEL_DEFAULT_IMAGES.slice();commitSnapshot();render();toast('Carrusel restablecido a las 6 fotos.');return;}
 const menuMove=event.target.closest('[data-menu-move]');if(menuMove){const key=menuMove.dataset.menuMove,dir=Number(menuMove.dataset.menuDir||0);const items=navMenuItems();const i=items.findIndex(function(it){return it.key===key;});const j=i+dir;if(i<0||j<0||j>=items.length)return;const a=items[i].el,b=items[j].el;['x','y'].forEach(function(p){const t=a[p];a[p]=b[p];b[p]=t;});['layoutDesktop','layoutMobile'].forEach(function(dev){if(a[dev]&&b[dev]){['x','y'].forEach(function(p){const t=a[dev][p];a[dev][p]=b[dev][p];b[dev][p]=t;});}});syncSectionsToContent();commitSnapshot();render();return;}
 const menuAdd=event.target.closest('[data-menu-add]');if(menuAdd){const sel=$('panel').querySelector('[data-menu-add-select]');const key=sel?sel.value:'';const found=MENU_EXTRA_LINKS.find(function(o){return o[0]===key;});if(!found){toast('Elige qué enlace añadir.');return;}const nav=state.sectionModel.views.navigation;if(!nav){toast('No se pudo abrir la navegación.');return;}const items=navMenuItems();const last=items[items.length-1];let nx=30,ny=24;if(last){const lx=Number(last.el.x||0),ly=Number(last.el.y||0);if(lx+180+10+180<=960){nx=lx+190;ny=ly;}else{nx=30;ny=ly+86;}}const maxZ=Math.max(0,...(nav.elements||[]).map(function(e){return Number(e.zIndex||0);}));const el={id:'nav-menu-'+key,type:'text',name:'Menú '+found[1],content:found[1],x:nx,y:ny,width:180,height:70,rotation:0,zIndex:maxZ+1,opacity:1,visible:true,backgroundColor:'transparent',color:'#ffffff',fontFamily:'inherit',fontSize:20,fontWeight:'400',binding:'menu.'+key,src:'',locked:false,layoutMobile:{x:nx,y:ny,width:180,height:70},layoutDesktop:{x:nx,y:ny,width:180,height:70}};nav.elements.push(el);set('menu.'+key,found[1]);syncSectionsToContent();commitSnapshot();render();toast('Enlace «'+found[1]+'» añadido al menú.');return;}
 const menuRemove=event.target.closest('[data-menu-remove]');if(menuRemove){const key=menuRemove.dataset.menuRemove;if(MENU_FIXED_KEYS.indexOf(key)>=0){toast('Ese enlace no se puede borrar, solo ocultar.');return;}const nav=state.sectionModel.views.navigation;const item=(nav?.elements||[]).find(function(e){return e.binding==='menu.'+key;});const label=(C.menu&&C.menu[key])||key;if(!confirm('¿Quitar el enlace «'+label+'» del menú?'))return;if(nav)nav.elements=nav.elements.filter(function(e){return e!==item;});if(C.menu)delete C.menu[key];syncSectionsToContent();commitSnapshot();render();toast('Enlace quitado del menú. Ctrl+Z para recuperarlo.');return;}

const thumb=event.target.closest('[data-section-id]');if(thumb){hydrateSectionFromThumbnail(thumb.dataset.sectionId);state.activeSectionId=thumb.dataset.sectionId;state.selectedElementId=null;selectedIds=[];render();return;}
 const layerAction=event.target.closest('[data-layer-action]');if(layerAction){const section=activeSection(),item=section?.elements.find(x=>x.id===layerAction.dataset.layerId);if(item){const op=layerAction.dataset.layerAction;if(op==='delete'){setSelection([item.id]);deleteSelected();return;}if(op==='hide')item.visible=item.visible===false?true:false;if(op==='lock')item.locked=item.locked!==true;if(op==='up')moveLayer(item.id,1);if(op==='down')moveLayer(item.id,-1);setSelection([item.id]);commitSnapshot();render();}return;}
 const mobileTab=event.target.closest('[data-mobile-tab]');if(mobileTab){const tab=mobileTab.dataset.mobileTab;railTab=tab;inspectorOpen=tab==='properties';state.thumbsCollapsed=true;render();requestAnimationFrame(()=>{if(tab==='sections')fitThumbnailScales($('canvas-thumbnails'));});if(tab==='layers'){const list=$('panel').querySelector('.layer-list');list?.scrollIntoView({block:'nearest'});}return;}
 const layer=event.target.closest('[data-layer]');if(layer){setSelection([layer.dataset.layer]);inspectorOpen=true;if(window.matchMedia?.('(max-width:900px)').matches){railTab='properties';if(!state.thumbsCollapsed){state.thumbsCollapsed=true;thumbsAutoCollapsed=true;}}render();return;}
 const zoom=event.target.closest('[data-zoom]');if(zoom){applyCanvasZoom(zoom.dataset.zoom==='in'?state.zoom+.1:zoom.dataset.zoom==='out'?state.zoom-.1:1);return;}
 const deviceCopy=event.target.closest('[data-device-copy]');if(deviceCopy){const item=selectedElement();if(item){const other=state.device==='mobile'?'desktop':'mobile';copyDeviceGeometry(item,state.device,other);syncSectionsToContent();commitSnapshot();render();toast('Diseño copiado a '+(other==='mobile'?'Móvil':'Escritorio')+'.');}return;}
 const action=event.target.closest('[data-element-action]');if(action){const item=selectedElement();if(!item)return;const op=action.dataset.elementAction;if(op==='lock')item.locked=item.locked!==true;if(op==='delete'){if(!selectedIds.includes(item.id))setSelection([item.id]);deleteSelected();return;}if(op==='hide')item.visible=item.visible===false?true:false; if(op==='front')item.zIndex=Math.max(...activeSection().elements.map(x=>x.zIndex||0))+1;if(op==='back')item.zIndex=Math.min(...activeSection().elements.map(x=>x.zIndex||0))-1;if(op==='duplicate'){const copy={...item,id:'el-'+Date.now(),name:(item.name||'Elemento')+' copia',x:item.x+24,y:item.y+24,zIndex:Math.max(...activeSection().elements.map(x=>x.zIndex||0))+1};delete copy.binding;delete copy.contentBinding;delete copy.linkBinding;if(item.layoutDesktop)copy.layoutDesktop={...item.layoutDesktop};if(item.layoutMobile)copy.layoutMobile={...item.layoutMobile};saveDeviceGeometry(copy);activeSection().elements.push(copy);state.selectedElementId=copy.id;}
if(op==='group'){const items=selectedItems();if(items.length>=2){const gid='grp-'+Date.now();items.forEach(x=>x.groupId=gid);toast('Grupo creado con '+items.length+' elementos. Toca uno para moverlos juntos.');}else toast('Selecciona al menos 2 elementos con Shift para agrupar.');}
if(op==='ungroup'){selectedItems().forEach(x=>{delete x.groupId;});toast('Grupo deshecho.');}
if(op==='to-front')item.zIndex=Math.max(...activeSection().elements.map(x=>x.zIndex||0))+1;
if(op==='to-back')item.zIndex=Math.min(...activeSection().elements.map(x=>x.zIndex||0))-1;
if(op==='copy-style'){copiedStyle=styleSnapshot(item);toast('Estilo copiado. Selecciona otro elemento y pulsa Pegar estilo.');}
if(op==='paste-style'){if(!copiedStyle)toast('Primero copia un estilo con Copiar estilo.');else{const targets=selectedItems().length?selectedItems():[item];targets.forEach(t=>{applyStyleSnapshot(t,copiedStyle);t._textStyleEdited=true;});syncElementDom($('canvas-stage'),item);toast('Estilo pegado.');}}
commitSnapshot();render();return;}
 const align=event.target.closest('[data-align]');if(align){if(editPublicActive()){toast('En este lienzo la posición la decide la página pública.');return;}const a=align.dataset.align;if(a==='distribute-h'||a==='distribute-v'){distributeLayers(a==='distribute-h'?'h':'v');commitSnapshot();render();return;}const section=activeSection(),items=selectedItems();if(!section||!items.length)return;if(items.length>1){const minX=Math.min(...items.map(x=>Number(x.x||0))),minY=Math.min(...items.map(x=>Number(x.y||0))),maxX=Math.max(...items.map(x=>Number(x.x||0)+Number(x.width||0))),maxY=Math.max(...items.map(x=>Number(x.y||0)+Number(x.height||0)));items.forEach(item=>{if(item.locked===true)return;if(a==='left')item.x=minX;if(a==='center')item.x=Math.round(minX+(maxX-minX-Number(item.width||0))/2);if(a==='right')item.x=maxX-Number(item.width||0);if(a==='top')item.y=minY;if(a==='middle')item.y=Math.round(minY+(maxY-minY-Number(item.height||0))/2);if(a==='bottom')item.y=maxY-Number(item.height||0);});}else{const item=items[0];if(a==='left')item.x=0;if(a==='center')item.x=Math.round((960-item.width)/2);if(a==='right')item.x=960-item.width;if(a==='top')item.y=0;if(a==='middle')item.y=Math.round((section.height-item.height)/2);if(a==='bottom')item.y=section.height-item.height;}commitSnapshot();render();}
});
$('panel').addEventListener('input',event=>{
 const iconSearch=event.target.closest('[data-icon-search]');
 if(iconSearch){iconFilter.q=iconSearch.value;const grid=$('panel').querySelector('[data-icon-grid]');if(grid)grid.innerHTML=iconGridItems();const picker=$('panel').querySelector('[data-icon-picker-grid]');if(picker)picker.innerHTML=iconPickerItems();return;}
 const path=event.target.dataset.path;if(!path)return;
 const value=event.target.type==='checkbox'?event.target.checked:event.target.value;
 set(path,value);
 const customTitle=path.match(/^customSections\.(\d+)\.title$/);
 if(customTitle)refreshCustomSectionName(Number(customTitle[1]));
if(path.indexOf('brand.')===0)applyBrandToCanvas();
 // Mantener en memoria los elementos que publican este mismo campo enlazado.
 Object.values(state.sectionModel.views).forEach(section=>(section.elements||[]).forEach(item=>{
  let changed=false;
  if(item.binding===path){if(item.bindingField==='src')item.src=value;else item.content=value;changed=true;}
  if(item.contentBinding===path){item.content=value;changed=true;}
  if(changed)syncElementDom($('canvas-stage'),item);
 }));
 dirty=true;$('save')?.classList.add('dirty');schedulePublicPreviewRefresh();
});
$('panel').addEventListener('input',event=>{
 if(event.target.matches('[data-background-color-picker]')){const item=selectedElement();if(!item)return;item.backgroundColor=event.target.value;const textInput=$('inspector-content')?.querySelector('[data-prop="backgroundColor"]');if(textInput)textInput.value=event.target.value;syncElementDom($('canvas-stage'),item);syncSectionsToContent();dirty=true;$('save')?.classList.add('dirty');schedulePublicPreviewRefresh();return;}const partEl=event.target.dataset.partEl,partField=event.target.dataset.partField;
const heroSlideField=event.target.dataset.heroSlideField;
if(heroSlideField){
 const idx=Number(event.target.dataset.heroSlideIndex||heroCarouselIndex);
 ensureHeroSlides();
 const s=heroSlidesSettings();
 const slide=s.slides[Math.max(0,Math.min(s.slides.length-1,idx))];
 if(slide){
  const stored=(C.heroSlides.slides||[]).find(function(x){return x&&typeof x==='object'&&x.src===slide.src;});
  if(stored)stored[heroSlideField]=event.target.value;
 }
 heroSlideTextApplyToCanvas();
 dirty=true;$('save')?.classList.add('dirty');schedulePublicPreviewRefresh();
 return;
}
const heroSlideLH=event.target.dataset.heroSlideLineheight;
if(heroSlideLH!==undefined){
 const idx=Number(event.target.dataset.heroSlideIndex||heroCarouselIndex);
 ensureHeroSlides();
 const s=heroSlidesSettings();
 const slide=s.slides[Math.max(0,Math.min(s.slides.length-1,idx))];
 if(slide){
  const stored=(C.heroSlides.slides||[]).find(function(x){return x&&typeof x==='object'&&x.src===slide.src;});
  if(stored){const cur=heroSlideStyleOf(stored);cur.lineHeight=Math.max(1,Math.min(2,Number(event.target.value)||1.2));stored.style=cur;}
 }
 heroSlideTextApplyToCanvas();
 dirty=true;$('save')?.classList.add('dirty');schedulePublicPreviewRefresh();
 return;
}

const heroBtnField=event.target.dataset.heroBtnField;
 if(heroBtnField!==undefined){
  const n=Number(event.target.dataset.heroBtn);
  const btn=heroButtonElement(n);
  if(btn){btn[heroBtnField]=event.target.value;syncSectionsToContent();schedulePublicPreviewRefresh();dirty=true;$('save')?.classList.add('dirty');}
  return;
 }

if(partEl&&partField){
 const item=findPartElement(partEl);if(!item)return;
 const numeric=['x','y','width','height','rotation','opacity','fontSize','borderRadius','borderWidth','filterBrightness','filterContrast','filterSaturation','filterBlur','letterSpacing','lineHeight'];
 let next=numeric.includes(partField)?(event.target.value===''?0:Number(event.target.value)):event.target.value;
 if(numeric.includes(partField)&&!Number.isFinite(next))return;
 if(partField==='lineHeight')next=Math.max(1,Math.min(2,Number(next)||1.2));
 if(['fontFamily','fontSize','fontWeight','fontStyle','textDecoration','lineHeight','letterSpacing','color','textAlign'].includes(partField))item._textStyleEdited=true;
 item[partField]=next;
 if(item.binding){const mirror=document.querySelector('[data-path="'+CSS.escape(item.binding)+'"]');if(mirror&&mirror!==event.target)mirror.value=event.target.value;}
 syncElementDom($('canvas-stage'),item);
 syncSectionsToContent();
 schedulePublicPreviewRefresh();
 dirty=true;$('save')?.classList.add('dirty');
 return;
}
const prop=event.target.dataset.prop;if(!prop)return;
 const item=selectedElement();if(!item)return;
 const numeric=['x','y','width','height','rotation','opacity','fontSize','borderRadius','borderWidth','filterBrightness','filterContrast','filterSaturation','filterBlur','letterSpacing','lineHeight'];
 let next=numeric.includes(prop)?(event.target.value===''?0:Number(event.target.value)):event.target.value;
 if(numeric.includes(prop)&&!Number.isFinite(next))return;
 if(prop==='lineHeight')next=Math.max(1,Math.min(2,Number(next)||1.2));
 if(editPublicActive()){
  if((item.binding||item.contentBinding)&&['x','y','width','height'].includes(prop)){if(Date.now()-editPublicToastAt>2000){editPublicToastAt=Date.now();toast('La posición y el tamaño de este elemento los decide la página pública.');}return;}
  if(!(item.binding||item.contentBinding)&&['x','y'].includes(prop)){if(Date.now()-editPublicToastAt>2000){editPublicToastAt=Date.now();toast('Este elemento va al final de la sección, en el orden de las capas.');}return;}
 }
 if(['fontFamily','fontSize','fontWeight','fontStyle','textDecoration','lineHeight','letterSpacing','color','textAlign'].includes(prop))item._textStyleEdited=true;
 item[prop]=next;
 document.querySelectorAll('[data-prop="'+prop+'"]').forEach(other=>{if(other!==event.target)other.value=event.target.value;});
 syncElementDom($('canvas-stage'),item);
 // La serialización conserva los demás campos del elemento y del bloque.
 syncSectionsToContent();
 schedulePublicPreviewRefresh();
 dirty=true;$('save')?.classList.add('dirty');
});
$('panel').addEventListener('change',event=>{
 const templateSel=event.target.closest('[data-section-template]');
 if(templateSel){state.newSectionTemplate=templateSel.value;return;}
 const brandRadius=event.target.closest('[data-brand-radius]');if(brandRadius){ensureBrand();C.brand.buttonRadius=Math.max(0,Math.min(999,Math.round(Number(brandRadius.value)||4)));commitSnapshot();render();return;}
const brandChange=event.target.dataset.path;if(brandChange&&brandChange.indexOf('brand.')===0){applyBrandToCanvas();return;}
const carAuto=event.target.closest('[data-carousel-auto]');if(carAuto){ensureHeroCarousel();C.heroCarousel.auto=carAuto.checked;commitSnapshot();heroCarouselStartTimer();return;}
 const carSec=event.target.closest('[data-carousel-seconds]');if(carSec){ensureHeroCarousel();C.heroCarousel.seconds=Math.max(3,Math.min(15,Math.round(Number(carSec.value)||5)));commitSnapshot();heroCarouselStartTimer();return;}
 const carPhoto=event.target.closest('[data-carousel-photo]');if(carPhoto){ensureHeroCarousel();const src=carPhoto.dataset.carouselPhoto;const list=C.heroCarousel.images.slice();const i=list.indexOf(src);if(carPhoto.checked&&i<0)list.push(src);if(!carPhoto.checked&&i>=0){if(list.length<=1){carPhoto.checked=true;toast('El carrusel necesita al menos una foto.');return;}list.splice(i,1);}C.heroCarousel.images=list;commitSnapshot();render();return;}
 const carPhotoSrc=event.target.closest('[data-carousel-photo-src]');if(carPhotoSrc){ensureHeroCarousel();const i=Number(carPhotoSrc.dataset.heroPhotoIndex);const v=String(carPhotoSrc.value||'').trim();const list=C.heroCarousel.images.slice();if(!v||v.length>200){toast('Escribe el nombre de la foto o su enlace (máximo 200 caracteres).');render();return;}if(list.indexOf(v)>=0&&list.indexOf(v)!==i){toast('Esa foto ya está en el carrusel.');render();return;}list[i]=v;C.heroCarousel.images=list;commitSnapshot();render();return;}
 const iconCat=event.target.closest('[data-icon-category]');
 if(iconCat){iconFilter.cat=iconCat.value;const grid=$('panel').querySelector('[data-icon-grid]');if(grid)grid.innerHTML=iconGridItems();const picker=$('panel').querySelector('[data-icon-picker-grid]');if(picker)picker.innerHTML=iconPickerItems();return;}
 const figureSel=event.target.closest('[data-shape-figure]');
 if(figureSel){const item=selectedElement();if(item&&item.type==='shape'){const v=figureSel.value;if(v.indexOf('variant:')===0){item.shapeKind='rounded';item.shapeVariant=v.slice(8);}else{item.shapeKind=v;delete item.shapeVariant;}syncElementDom($('canvas-stage'),item);syncSectionsToContent();commitSnapshot();renderInspector();}return;}
 const linkTypeSel=event.target.closest('[data-prop="linkType"]');
 if(linkTypeSel){const item=selectedElement();if(item&&item.type==='button'){const t=linkTypeSel.value;item.linkType=t;if(t==='external'&&!String(item.link||'').startsWith('http'))item.link='https://';if(t==='section'&&String(item.link||'').charAt(0)!=='#')item.link='#welcome';if(t==='action'){item.link='';item.linkAction=item.linkAction||'top';}if(t==='none'||t==='whatsapp'){item.link='';}syncSectionsToContent();commitSnapshot();renderInspector();}return;}
 const actionType=event.target.closest('[data-action-link-type]');if(actionType){ensureActionButton();const t=actionType.value;C.actionButton.linkType=t;if(t==='external'&&!String(C.actionButton.link||'').startsWith('http'))C.actionButton.link='https://';if(t==='section'&&String(C.actionButton.link||'').charAt(0)!=='#')C.actionButton.link='#marketing';if(t==='none')C.actionButton.link='';commitSnapshot();render();return;}
 const actionSection=event.target.closest('[data-action-link-section]');if(actionSection){ensureActionButton();C.actionButton.linkType='section';C.actionButton.link=actionSection.value;commitSnapshot();render();return;}
 const heroBtnType=event.target.closest('[data-hero-btn-type]');if(heroBtnType){const n=Number(heroBtnType.dataset.heroBtnType);const btn=heroButtonElement(n);if(btn){const t=heroBtnType.value;btn.linkType=t;if(t==='external'&&!String(btn.link||'').startsWith('http'))btn.link='https://';if(t==='section'&&String(btn.link||'').charAt(0)!=='#')btn.link='#welcome';if(t==='none')btn.link='';syncSectionsToContent();commitSnapshot();render();}return;}
 const heroBtnSection=event.target.closest('[data-hero-btn-link-section]');if(heroBtnSection){const n=Number(heroBtnSection.dataset.heroBtnLinkSection);const btn=heroButtonElement(n);if(btn){btn.linkType='section';btn.link=heroBtnSection.value;syncSectionsToContent();commitSnapshot();render();}return;}
 const menuHide=event.target.closest('[data-menu-hide]');if(menuHide){const key=menuHide.dataset.menuHide;const item=navMenuItems().find(function(it){return it.key===key;});if(item){item.el.visible=menuHide.checked?false:true;syncSectionsToContent();commitSnapshot();render();}return;}

 const textPreset=event.target.closest('[data-text-style-preset]');
 if(textPreset&&textPreset.value){const item=selectedElement();if(item&&(item.type==='text'||item.type==='shape')){applyTextStylePreset(item,textPreset.value);item._textStyleEdited=true;syncElementDom($('canvas-stage'),item);syncSectionsToContent();commitSnapshot();renderInspector();}return;}
 if(event.target.id==='shape-image-upload'){upload(event.target.files[0],'background');event.target.value='';return;}
 if(event.target.id==='canvas-image-upload'){upload(event.target.files[0],'selected');event.target.value='';return;}
if(event.target.id==='project-json-upload'){importProjectFile(event.target.files[0]);event.target.value='';return;}if(event.target.matches('[data-background-upload]')){upload(event.target.files[0],'background');event.target.value='';return;}if(event.target.dataset.prop||event.target.dataset.path||event.target.dataset.partEl||event.target.dataset.heroSlideField||event.target.dataset.heroSlideLineheight!==undefined||event.target.dataset.heroBtn!==undefined){commitSnapshot();}});
function validateSectionResourcesBeforeSave(content){
 const errors=[],sections=content?.sectionEditors;
 if(!sections||typeof sections!=='object'||Array.isArray(sections))return ['La estructura sectionEditors no es válida.'];
 const allowedData=/^data:image\/(?:png|jpe?g|gif|webp|avif);base64,([a-z0-9+/]+={0,2})$/i;
 function validImageDataUri(value){
  const match=String(value||'').trim().match(allowedData);
  if(!match||match[1].length%4!==0)return false;
  try{return atob(match[1]).length>0;}catch(_){return false;}
 }
 function validateUrl(value,label,allowContactLink=false){
  const raw=String(value??'').trim();if(!raw)return;
  if(/[\u0000-\u001f\u007f]/.test(raw)){errors.push(label+': URL con caracteres de control.');return;}
  if(allowContactLink&&/^(?:mailto:|tel:)/i.test(raw)){if(/[<>]/.test(raw))errors.push(label+': enlace de contacto no permitido.');return;}
  if(/^data:/i.test(raw)){if(!validImageDataUri(raw))errors.push(label+': solo se permiten imágenes base64 válidas en data:.');return;}
  if(/^blob:/i.test(raw)){errors.push(label+': los recursos blob temporales no se pueden guardar; sube el archivo a la biblioteca.');return;}
  try{const url=new URL(raw,location.origin+'/');if(url.protocol!=='https:'||url.username||url.password)errors.push(label+': usa una URL HTTPS segura o una ruta relativa.');}
  catch(_){errors.push(label+': URL inválida.');}
 }
 function validateCss(value,label){
  if(typeof value!=='string'||!value.trim())return;
  if(/(?:javascript\s*:|vbscript\s*:|data\s*:\s*text\/html|expression\s*\(|@import)/i.test(value)){errors.push(label+': contiene CSS o un esquema no permitido.');return;}
  const urls=[...value.matchAll(/url\(\s*(?:"([^"]*)"|'([^']*)'|([^)]*))\s*\)/gi)];
  for(const match of urls)validateUrl(match[1]??match[2]??match[3]??'',label);
  if(/url\s*\(/i.test(value)&&!urls.length)errors.push(label+': referencia CSS de recurso mal formada.');
 }
 for(const [sectionId,section] of Object.entries(sections)){
  if(!section||typeof section!=='object'||Array.isArray(section)){errors.push(sectionId+': sección inválida.');continue;}
  if(section.elements!==undefined&&!Array.isArray(section.elements)){errors.push(sectionId+': elements debe ser un arreglo.');continue;}
  for(const [index,item] of (section.elements||[]).entries()){
   const label=sectionId+'.elements['+index+']';
   if(!item||typeof item!=='object'||Array.isArray(item)){errors.push(label+': elemento inválido.');continue;}
   if(item.src)validateUrl(item.src,label+'.src');
   if(item.link)validateUrl(item.link,label+'.link',true);
   if(item.backgroundImage){const bg=String(item.backgroundImage).trim();if(/^(?:data:|blob:|https?:|\/|\.\.?\/)/i.test(bg))validateUrl(bg,label+'.backgroundImage');else validateCss(bg,label+'.backgroundImage');}
   if(item.background)validateCss(item.background,label+'.background');
   if(item.style&&typeof item.style==='object'){
    if(item.style.backgroundImage)validateCss(item.style.backgroundImage,label+'.style.backgroundImage');
    if(item.style.background)validateCss(item.style.background,label+'.style.background');
   }
  }
 }
 // El esquema v2 almacena las secciones en content.sections; se valida también
 // ese formato aunque el editor siga manteniendo sectionEditors por compatibilidad.
 if(Array.isArray(content.sections)){
  for(const [sectionIndex,section] of content.sections.entries()){
   const sectionId=String(section?.id||sectionIndex);
   if(!section||typeof section!=='object'||Array.isArray(section)){errors.push('sections['+sectionIndex+']: sección inválida.');continue;}
   if(section.elements!==undefined&&!Array.isArray(section.elements)){errors.push('sections.'+sectionId+': elements debe ser un arreglo.');continue;}
   for(const [index,item] of (section.elements||[]).entries()){
    const label='sections.'+sectionId+'.elements['+index+']';
    if(!item||typeof item!=='object'||Array.isArray(item)){errors.push(label+': elemento inválido.');continue;}
    if(item.src)validateUrl(item.src,label+'.src');
    if(item.link)validateUrl(item.link,label+'.link',true);
    if(item.backgroundImage){const bg=String(item.backgroundImage).trim();if(/^(?:data:|blob:|https?:|\/|\.\.?\/)/i.test(bg))validateUrl(bg,label+'.backgroundImage');else validateCss(bg,label+'.backgroundImage');}
    if(item.background)validateCss(item.background,label+'.background');
    if(item.style&&typeof item.style==='object'){
     if(item.style.backgroundImage)validateCss(item.style.backgroundImage,label+'.style.backgroundImage');
     if(item.style.background)validateCss(item.style.background,label+'.style.background');
    }
   }
  }
 }else if(content.sections!==undefined){errors.push('sections debe ser un arreglo.');}
 return [...new Set(errors)];
}
$('save').onclick=()=>{saveNow({manual:true});};
$('undo').onclick=()=>{applyHistory(undoStack,redoStack);};$('redo').onclick=()=>{applyHistory(redoStack,undoStack);};
$('out').onclick=()=>{if(!dirty||confirm('Hay cambios sin guardar. ¿Salir?'))lock();};
addEventListener('keydown',event=>{if(!(event.ctrlKey||event.metaKey)||event.altKey)return;if(['INPUT','TEXTAREA','SELECT'].includes(event.target?.tagName)||event.target?.isContentEditable)return;const k=event.key.toLowerCase();if(k==='z'){event.preventDefault();if(event.shiftKey)applyHistory(redoStack,undoStack);else applyHistory(undoStack,redoStack);}if(k==='y'){event.preventDefault();applyHistory(redoStack,undoStack);}if(k==='c'){if(copySelected())event.preventDefault();}
if(k==='v'){if(pasteClipboard())event.preventDefault();}
if(k==='d'){const items=selectedItems();if(items.length){event.preventDefault();const copies=items.map(it=>duplicateElement(it)).filter(Boolean);if(copies.length)setSelection(copies.map(c=>c.id));commitSnapshot();render();}}});
addEventListener('keydown',event=>{if(event.ctrlKey||event.metaKey||event.altKey)return;if(['INPUT','TEXTAREA','SELECT'].includes(event.target?.tagName)||event.target?.isContentEditable)return;const items=selectedItems();if(!items.length||state.canvasMode==='public')return;if(event.key==='Delete'||event.key==='Backspace'){event.preventDefault();deleteSelected();return;}if(event.key.startsWith('Arrow')){if(editPublicActive())return;event.preventDefault();const step=event.shiftKey?10:1;const dx=event.key==='ArrowLeft'?-step:event.key==='ArrowRight'?step:0,dy=event.key==='ArrowUp'?-step:event.key==='ArrowDown'?step:0;items.forEach(it=>{if(it.locked===true)return;it.x=Number(it.x||0)+dx;it.y=Number(it.y||0)+dy;syncElementDom($('canvas-stage'),it);});syncSectionsToContent();commitSnapshot();}});
addEventListener('beforeunload',event=>{if(dirty){event.preventDefault();event.returnValue='';}});
initViewAndZoom();initHeaderControls();syncHistoryButtons();
$('versionsBtn')?.addEventListener('click',openVersions);
$('versionsClose')?.addEventListener('click',closeVersions);
$('versionsModal')?.addEventListener('click',event=>{if(event.target===$('versionsModal'))closeVersions();const btn=event.target.closest('[data-version-restore]');if(btn)restoreVersion(btn.dataset.versionRestore);});
$('cropApply')?.addEventListener('click',applyCrop);
$('cropCancel')?.addEventListener('click',closeCrop);
$('cropOverlay')?.addEventListener('click',event=>{if(event.target===$('cropOverlay'))closeCrop();});
(async()=>{try{token=sessionStorage.getItem('t')||'';if(!token)return;await api('me',{});enter();}catch(_){lock();}})();
