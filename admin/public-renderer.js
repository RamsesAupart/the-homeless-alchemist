/* Renderer público único: hidrata el sitio real una vez y reutiliza su DOM para todas las miniaturas. */
(function(){
 'use strict';
 const PUBLIC_SECTIONS=[
  ['navigation','Navegación','header'],['home','Inicio','#hero'],['welcome','Bienvenida','#welcome'],
  ['video','Vídeo','#video'],['marketing','Marketing','#marketing'],['events','Eventos','#events'],
  ['collection','Colección','#collection'],['identity','Identidad','#identity'],['play','Cómo jugar','#play'],
  ['subscribe','Suscripción','#subscribe'],['reservations','Reservas','#reservations'],['contact','Contacto','#contact'],['mosaic','Mosaico','#mosaic']
 ];
 let htmlPromise=null,frame=null,lastContent='',renderSequence=0,thumbnailHeightFrame=null,documentQueue=Promise.resolve(),pendingDocumentPromise=null,pendingDocumentContent='';
 const thumbnailRefreshSequences=new Map();
 const pendingThumbnailRails=new Set();
 function scheduleThumbnailHeightChange(rail){
  pendingThumbnailRails.add(rail);
  if(thumbnailHeightFrame!==null)return;
  thumbnailHeightFrame=requestAnimationFrame(()=>{
   thumbnailHeightFrame=null;
   const rails=Array.from(pendingThumbnailRails);pendingThumbnailRails.clear();
   rails.forEach(target=>{if(target.isConnected)target.dispatchEvent(new CustomEvent('alchemist:thumbnail-height-change'));});
  });
 }
 const esc=value=>String(value==null?'':value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 function getContent(){return window.AlchemistEditorData?window.AlchemistEditorData():{};}
 function loadPublicHtml(){
  if(!htmlPromise)htmlPromise=fetch('/',{cache:'no-store',credentials:'same-origin'}).then(response=>{if(!response.ok)throw new Error('No se pudo leer el sitio público ('+response.status+').');return response.text();}).catch(error=>{htmlPromise=null;throw error;});
  return htmlPromise;
 }
 function getFrame(){
  if(frame&&frame.isConnected)return frame;
  frame=document.getElementById('alchemist-central-public-frame');
  if(!frame){frame=document.createElement('iframe');frame.id='alchemist-central-public-frame';frame.title='Fuente central de miniaturas públicas';frame.setAttribute('sandbox','allow-scripts allow-same-origin allow-forms allow-popups');frame.setAttribute('aria-hidden','true');frame.tabIndex=-1;frame.style.cssText='position:fixed;left:-10000px;top:0;width:960px;height:1200px;opacity:0;pointer-events:none;z-index:-1;border:0';document.body.appendChild(frame);}
  return frame;
 }
 function injectContent(html,content){
  const json=JSON.stringify(content).replace(/</g,'\\u003c');
  const bootstrap='<script>window.__ALCHEMIST_EDITOR_CONTENT__='+json+';var __alchemistFetch=window.fetch.bind(window);window.fetch=function(input,init){var raw=typeof input==="string"?input:(input&&input.url)||"";var method=(init&&init.method)||"GET";try{if(new URL(raw,location.href).pathname==="/content.json"&&method.toUpperCase()==="GET")return Promise.resolve(new Response(JSON.stringify(window.__ALCHEMIST_EDITOR_CONTENT__),{status:200,headers:{"Content-Type":"application/json"}}));}catch(e){}return __alchemistFetch(input,init);};</scr'+'ipt>';
  if(/<head[^>]*>/i.test(html))return html.replace(/<head([^>]*)>/i,(match)=>match+ '<base href="'+location.origin+'/">'+bootstrap);
  return '<base href="'+location.origin+'/">'+bootstrap+html;
 }
 function publicDocument(){
  const content=getContent(),serialized=JSON.stringify(content),target=getFrame();
  if(serialized===pendingDocumentContent&&pendingDocumentPromise)return pendingDocumentPromise;
  if(serialized===lastContent&&!pendingDocumentPromise&&target.contentDocument?.readyState==='complete')return Promise.resolve(target.contentDocument);
  lastContent=serialized;
  const request=documentQueue.catch(()=>{}).then(()=>loadPublicHtml().then(html=>new Promise((resolve,reject)=>{
   const timeout=setTimeout(()=>{
    try{if(target.contentDocument?.readyState==='complete')resolve(target.contentDocument);else reject(new Error('El sitio público no terminó de cargar.'));}
    catch(error){reject(error);}
   },7000);
   target.onload=()=>setTimeout(()=>{
    clearTimeout(timeout);
    try{resolve(target.contentDocument);}catch(error){reject(error);}
   },900);
   target.onerror=()=>{clearTimeout(timeout);reject(new Error('Falló la carga del sitio público.'));};
   target.srcdoc=injectContent(html,content);
  })));
  pendingDocumentContent=serialized;
  pendingDocumentPromise=request;
  documentQueue=request.catch(()=>{});
  request.then(()=>{
   if(pendingDocumentPromise===request)pendingDocumentPromise=null;
  },()=>{
   if(pendingDocumentPromise===request)pendingDocumentPromise=null;
   if(lastContent===serialized)lastContent='';
  });
  return request;
 }
 function sectionEntries(){
  const model=getContent(),custom=Array.isArray(model.customSections)?model.customSections:[];
  return PUBLIC_SECTIONS.map(([id,label])=>({id,label,index:null})).concat(custom.map((item,index)=>({id:'custom-'+String(item.id||index),label:item.title||'Sección personalizada '+(index+1),index})));
 }
 function findSection(doc,id,index){
  const def=PUBLIC_SECTIONS.find(item=>item[0]===id);
  if(id.indexOf('custom-')===0){var customs=doc.querySelectorAll('#custom-sections > section');for(var c=0;c<customs.length;c++){if(customs[c].dataset&&customs[c].dataset.customId===id)return customs[c];}return doc.querySelector('#custom-sections > section:nth-of-type('+(Number(index)+1)+')');}
  return def?doc.querySelector(def[2]):null;
 }
 function copyPublicStyles(root,doc){
  const base=document.createElement('base');base.href=location.origin+'/';root.append(base);
  Array.from(doc.head.querySelectorAll('link[rel="stylesheet"],style')).forEach(source=>{
   const node=source.cloneNode(true);if(node.tagName==='LINK'&&node.getAttribute('href'))node.href=new URL(node.getAttribute('href'),location.origin+'/').href;root.append(node);
  });
  const publicBody=doc.defaultView?.getComputedStyle(doc.body);
  if(publicBody){
   const host=root.host;
   ['font-family','font-size','font-weight','line-height'].forEach(property=>{
    const value=publicBody.getPropertyValue(property);if(value)host.style.setProperty(property,value);
   });
   const sans=publicBody.getPropertyValue('--sans');if(sans)host.style.setProperty('--sans',sans);
/* Paso 9 — Kit de marca: las variables del kit se heredan dentro de la
    * copia pública (también a través de su Shadow DOM). Lo que viene del
    * documento descargado son los valores por defecto; justo debajo, si
    * el panel ya tiene un kit, manda el kit. */
   ['--gold','--gold-hi','--type','--bg','--ink','--header-bg','--btn-bg','--btn-text','--btn-radius'].forEach(function(property){const value=publicBody.getPropertyValue(property);if(value)host.style.setProperty(property,value);});
   try{if(window.AlchemistBrand&&window.AlchemistBrand.vars){const brandVars=window.AlchemistBrand.vars();Object.keys(brandVars).forEach(function(k){host.style.setProperty(k,brandVars[k]);});}}catch(_){}
  }
  const reset=document.createElement('style');reset.textContent=':host{display:block;color-scheme:normal}*{box-sizing:border-box}img,video{max-width:100%}';root.append(reset);
 }
 function disposeThumbnailFrames(rail){
  rail.querySelectorAll('iframe[data-thumbnail-frame]').forEach(frame=>{
   const observer=frame._thumbnailMeasureObserver;if(observer){observer.disconnect();frame._thumbnailMeasureObserver=null;}
   frame.onload=null;frame.remove();
  });
 }
 let thumbnailViewportWidth=960;
 function thumbnailWidth(){
  thumbnailViewportWidth=document.getElementById('app')?.classList.contains('is-mobile-view')===true?390:960;
  return thumbnailViewportWidth;
 }
 function thumbnailDocumentMarkup(clone,doc,width){
  const base='<base href="'+esc(location.origin+'/')+'">';
  const viewport='<meta name="viewport" content="width='+width+', initial-scale=1">';
  const styles=Array.from(doc.head.querySelectorAll('link[rel="stylesheet"],style')).map(node=>node.outerHTML).join('');
  const reset='<style>html,body{margin:0!important;padding:0!important;width:100%!important;min-height:0!important}body{overflow:visible!important}*,*::before,*::after{box-sizing:border-box}</style>';
/* Paso 9 — Kit de marca: la miniatura es un documento aparte y sus
   * guiones no se ejecutan, así que el kit entra como un <style> con las
   * variables en :root. Si el panel no expone el kit, no se añade nada
   * y la miniatura queda con el tema por defecto. */
  let brandStyle='';
  try{if(window.AlchemistBrand&&window.AlchemistBrand.cssText)brandStyle='<style>'+window.AlchemistBrand.cssText()+'</style>';}catch(_){}
  return '<!doctype html><html><head><meta charset="utf-8">'+viewport+base+styles+brandStyle+reset+'</head><body>'+clone.outerHTML+'</body></html>';
 }
 function prepareThumbnailClone(entry,doc){
  const source=findSection(doc,entry.id,entry.index);
  if(!source)return null;
  const clone=source.cloneNode(true);
  normalizeMediaReferences(clone);
  clone.querySelectorAll('script').forEach(script=>script.remove());
  clone.querySelectorAll('iframe,video,object,embed').forEach(media=>{
   const placeholder=doc.createElement('div');
   placeholder.textContent=media.tagName==='IFRAME'?'Reproductor de vídeo':'Contenido multimedia';
   placeholder.style.cssText='display:grid;place-items:center;min-height:90px;background:#101827;color:#dce7f7;border:1px solid #52698e;font:14px Arial';
   media.replaceWith(placeholder);
  });
  [clone,...clone.querySelectorAll('*')].forEach(node=>Array.from(node.attributes||[]).forEach(attribute=>{
   if(/^on/i.test(attribute.name)||attribute.name==='srcdoc')node.removeAttribute(attribute.name);
  }));
  clone.querySelectorAll('a[href]').forEach(link=>{
   const value=link.getAttribute('href');
   if(value&&!value.startsWith('#')&&!/^(https?:|mailto:|tel:)/i.test(value)&&!value.startsWith('//'))link.setAttribute('href',new URL(value,location.origin+'/').href);
  });
  clone.style.setProperty('display','block','important');
  clone.style.setProperty('width','100%','important');
  clone.style.setProperty('max-width','none','important');
  clone.style.setProperty('margin','0','important');
  return clone;
 }
 function buildThumbnailScale(entry,doc,rail,logicalWidth,onReady,preparedClone){
  const scale=document.createElement('span');
  scale.className='thumbnail-scale';
  const estimatedHeight=sectionHeight(entry.id);
  // Escala inicial: si el riel ya tiene una miniatura medida, usar su ancho real; si no,
  // .1 es SOLO un placeholder hasta el primer fitThumbnailScales() (admin/script.js), que
  // ahora reintenta cuando el viewport se hace visible en vez de retornar en silencio con w/h 0.
  const knownViewport=rail?.querySelector('.canvas-thumbnail-viewport');
  const knownWidth=knownViewport?.clientWidth||0;
  const initialScale=knownWidth>0?(knownWidth/logicalWidth).toFixed(4):'0.1000';
  scale.style.cssText='display:block;position:absolute;left:0;top:0;width:'+logicalWidth+'px;height:'+estimatedHeight+'px;transform:scale('+initialScale+');transform-origin:top left';
  scale.dataset.logicalWidth=String(logicalWidth);
  scale.dataset.logicalHeight=String(estimatedHeight);
  const clone=preparedClone===undefined?prepareThumbnailClone(entry,doc):preparedClone;
  if(!clone){
   const missing=document.createElement('span');
   missing.textContent='Esta sección aún no aparece en el sitio público';
   missing.style.cssText='display:block;width:'+logicalWidth+'px;height:420px;padding:40px;background:#111b30;color:#dce7f7;font:36px Arial';
   scale.append(missing);
   scale.dataset.logicalHeight='420';
   if(onReady)requestAnimationFrame(onReady);
   return scale;
  }
  const iframe=document.createElement('iframe');
  iframe.className='thumbnail-frame';
  iframe.dataset.thumbnailFrame='true';
  iframe.dataset.logicalWidth=String(logicalWidth);
  iframe.dataset.logicalHeight=String(estimatedHeight);
  iframe.title='Vista previa de '+entry.label;
  iframe.setAttribute('aria-hidden','true');
  iframe.setAttribute('sandbox','allow-same-origin');
  iframe.tabIndex=-1;
  iframe.style.cssText='display:block;width:'+logicalWidth+'px;height:'+estimatedHeight+'px;max-width:none;border:0;pointer-events:none';
  const markup=thumbnailDocumentMarkup(clone,doc,logicalWidth);
  iframe._thumbnailSrcdoc=markup;
  scale.append(iframe);
  let ready=false;
  const measure=()=>{
   if(!iframe.isConnected)return estimatedHeight;
   const innerSection=iframe.contentDocument?.body?.firstElementChild;
   if(!innerSection)return Number(iframe.dataset.logicalHeight)||estimatedHeight;
   const height=Math.ceil(Math.max(innerSection.scrollHeight,innerSection.offsetHeight,innerSection.getBoundingClientRect().height));
   if(Number.isFinite(height)&&height>0){
    iframe.dataset.logicalHeight=String(height);
    scale.dataset.logicalHeight=String(height);
    scale.style.height=height+'px';
    iframe.style.height=height+'px';
    scheduleThumbnailHeightChange(rail);
    return height;
   }
   return Number(iframe.dataset.logicalHeight)||estimatedHeight;
  };
  const scheduleMeasure=()=>requestAnimationFrame(()=>requestAnimationFrame(measure));
  iframe.addEventListener('load',()=>{
   if(!iframe.isConnected||!rail.isConnected)return;
   const innerDoc=iframe.contentDocument;
   if(!innerDoc)return;
   rail.dispatchEvent(new CustomEvent('alchemist:thumbnail-frame-load'));
   const innerSection=innerDoc.body?.firstElementChild;
   if(innerSection&&window.ResizeObserver){
    const observer=new ResizeObserver(scheduleMeasure);
    observer.observe(innerSection);
    iframe._thumbnailMeasureObserver=observer;
   }
   const waits=Array.from(innerDoc.querySelectorAll('img')).map(image=>{
    if(!image.complete)return new Promise(resolve=>{
     image.addEventListener('load',resolve,{once:true});
     image.addEventListener('error',resolve,{once:true});
    }).then(()=>typeof image.decode==='function'?image.decode().catch(()=>{}):undefined);
    return typeof image.decode==='function'?image.decode().catch(()=>{}):Promise.resolve();
   });
   if(innerDoc.fonts?.ready)waits.push(innerDoc.fonts.ready.catch(()=>{}));
   Promise.allSettled(waits).then(()=>{
    if(!iframe.isConnected||ready)return;
    measure();
    requestAnimationFrame(()=>requestAnimationFrame(()=>{
     if(!iframe.isConnected||ready)return;
     ready=true;
     if(onReady)onReady();
    }));
   });
   scheduleMeasure();
  },{once:true});
  iframe.srcdoc=markup;
  return scale;
 }
 function createThumbnail(entry,doc,rail,logicalWidth){
  const button=document.createElement('button');
  button.type='button';
  button.className='canvas-thumbnail';
  button.dataset.sectionId=entry.id;
  if(window.AlchemistEditorState?.activeSectionId===entry.id)button.classList.add('is-active');
  const viewport=document.createElement('span');
  viewport.className='canvas-thumbnail-viewport';
  viewport.append(buildThumbnailScale(entry,doc,rail,logicalWidth,()=>{
   if(rail.isConnected)rail.dispatchEvent(new CustomEvent('alchemist:thumbnail-frame-load'));
  }));
  const label=document.createElement('span');
  label.className='canvas-thumbnail-label';
  label.textContent=entry.label;
  button.append(viewport,label);
  return button;
 }
 function renderThumbnails(){
  const rail=document.getElementById('canvas-thumbnails');
  if(!rail)return;
  const sequence=++renderSequence,logicalWidth=thumbnailWidth();
  thumbnailRefreshSequences.clear();
  // No se vacía el riel hasta que el documento público resuelve: vaciarlo
  // antes dejaba la cuadrícula vacía sin feedback tras el login.
  publicDocument().then(doc=>{
   if(!rail.isConnected||sequence!==renderSequence)return;
   disposeThumbnailFrames(rail);
   rail.replaceChildren();
   sectionEntries().forEach(entry=>rail.append(createThumbnail(entry,doc,rail,logicalWidth)));
   scheduleThumbnailHeightChange(rail);
  }).catch(error=>{
   if(rail.isConnected&&sequence===renderSequence)rail.innerHTML='<span class="canvas-thumbnail-label">No se pudieron generar miniaturas: '+esc(error.message)+'</span>';
  });
 }
 function applyInlineThumbnailScale(viewport,scaleNode,logicalWidth){
  const viewportWidth=viewport.clientWidth||viewport.getBoundingClientRect().width;
  const viewportHeight=viewport.clientHeight||1;
  const logicalHeight=Math.max(1,Number(scaleNode.dataset.logicalHeight)||620);
  if(viewportWidth>0&&logicalWidth>0){
   const scale=viewportWidth/logicalWidth;
   scaleNode.style.width=logicalWidth+'px';
   scaleNode.style.height=logicalHeight+'px';
   scaleNode.style.transform='scale('+scale.toFixed(4)+')';
  }
 }
 function refreshThumbnail(sectionId){
  const rail=document.getElementById('canvas-thumbnails');
  if(!rail||!sectionId)return;
  const entry=sectionEntries().find(item=>item.id===sectionId);
  if(!entry)return;
  const globalSequence=renderSequence;
  const sectionSequence=(thumbnailRefreshSequences.get(sectionId)||0)+1;
  thumbnailRefreshSequences.set(sectionId,sectionSequence);
  const logicalWidth=thumbnailWidth();
  const existing=rail.querySelector('.canvas-thumbnail[data-section-id="'+CSS.escape(sectionId)+'"]');
  const viewport=existing?.querySelector('.canvas-thumbnail-viewport');
  const existingScale=viewport?.querySelector('.thumbnail-scale');
  const existingFrame=existingScale?.querySelector('iframe[data-thumbnail-frame]');
  const isStale=()=>!rail.isConnected||globalSequence!==renderSequence||thumbnailRefreshSequences.get(sectionId)!==sectionSequence;
  publicDocument().then(doc=>{
   if(isStale())return;
   const clone=prepareThumbnailClone(entry,doc);
   const nextMarkup=clone?thumbnailDocumentMarkup(clone,doc,logicalWidth):null;
   if(existingFrame&&existingFrame._thumbnailSrcdoc===nextMarkup&&Number(existingFrame.dataset.logicalWidth)===logicalWidth){
    const label=existing.querySelector('.canvas-thumbnail-label');
    if(label)label.textContent=entry.label;
    rail.querySelectorAll('.canvas-thumbnail').forEach(button=>button.classList.toggle('is-active',button.dataset.sectionId===window.AlchemistEditorState?.activeSectionId));
    return;
   }
   if(!existing||!viewport){
    rail.append(createThumbnail(entry,doc,rail,logicalWidth));
    scheduleThumbnailHeightChange(rail);
    return;
   }
   let swapped=false,fallbackTimer=null;
   const candidateScale=buildThumbnailScale(entry,doc,rail,logicalWidth,commitSwap,clone);
   candidateScale.style.visibility='hidden';
   candidateScale.style.opacity='0';
   candidateScale.style.pointerEvents='none';
   candidateScale.style.position='absolute';
   candidateScale.style.inset='0 auto auto 0';
   viewport.append(candidateScale);
   function commitSwap(){
    if(swapped)return;
    swapped=true;
    if(fallbackTimer!==null)clearTimeout(fallbackTimer);
    if(isStale()){
     const observer=candidateScale.querySelector('iframe')?._thumbnailMeasureObserver;
     if(observer)observer.disconnect();
     candidateScale.remove();
     return;
    }
    applyInlineThumbnailScale(viewport,candidateScale,logicalWidth);
    candidateScale.style.removeProperty('visibility');
    candidateScale.style.removeProperty('opacity');
    candidateScale.style.removeProperty('pointer-events');
    if(existingScale&&existingScale!==candidateScale){
     const oldFrame=existingScale.querySelector('iframe[data-thumbnail-frame]');
     const oldObserver=oldFrame?._thumbnailMeasureObserver;
     if(oldObserver)oldObserver.disconnect();
     existingScale.remove();
    }
    const label=existing.querySelector('.canvas-thumbnail-label');
    if(label)label.textContent=entry.label;
    rail.querySelectorAll('.canvas-thumbnail').forEach(button=>button.classList.toggle('is-active',button.dataset.sectionId===window.AlchemistEditorState?.activeSectionId));
    rail.dispatchEvent(new CustomEvent('alchemist:thumbnail-frame-load',{detail:{sectionId}}));
    scheduleThumbnailHeightChange(rail);
    if(window.AlchemistEditorState?.canvasMode==='public'){
     const stage=document.getElementById('canvas-stage');
     if(stage)renderCanvas(stage,window.AlchemistEditorState.activeSectionId,stage.offsetHeight);
    }
   }
   fallbackTimer=setTimeout(commitSwap,1500);
   if(!candidateScale.querySelector('iframe[data-thumbnail-frame]'))requestAnimationFrame(commitSwap);
  }).catch(error=>{
   if(!isStale()&&existing?.isConnected){
    const label=existing.querySelector('.canvas-thumbnail-label');
    if(label)label.textContent='Error al actualizar: '+esc(error.message);
   }
  });
 }
 function setThumbnailViewportWidth(width){
  const next=Number(width)===390?390:960,changed=next!==thumbnailViewportWidth;thumbnailViewportWidth=next;
  const rail=document.getElementById('canvas-thumbnails');if(changed&&rail?.isConnected)renderThumbnails();
 }
 function sectionHeight(id){return ({navigation:180,home:620,welcome:540,video:540,marketing:460,events:620,collection:800,identity:620,mosaic:700,play:540,subscribe:420,reservations:460,contact:420})[id]||480;}
 // El <base> del iframe público no se hereda al insertar nodos en Shadow DOM.
 // Convertimos los recursos relativos a URLs absolutas desde la raíz del sitio.
 function resolvePublicAssetUrl(value){
  const raw=String(value==null?'':value).trim();
  if(!raw||raw[0]==='#'||/^(?:data:|blob:)/i.test(raw))return raw;
  try{const url=new URL(raw,location.origin+'/');if(!['http:','https:'].includes(url.protocol)||url.username||url.password)return '';return url.href;}
  catch(_){return '';}
 }
 function normalizeSrcset(value){
  const input=String(value||''),items=[];let index=0;
  while(index<input.length){
   while(index<input.length&&(input[index]===','||/\\s/.test(input[index])))index++;
   if(index>=input.length)break;
   const isData=input.slice(index,index+5).toLowerCase()==='data:';
   const start=index;
   while(index<input.length&&!/\\s/.test(input[index])&&(isData||input[index]!==','))index++;
   let candidate=input.slice(start,index);
   // A data URL may contain its own comma; strip only a trailing candidate separator.
   if(isData&&candidate.endsWith(','))candidate=candidate.slice(0,-1);
   while(index<input.length&&/\\s/.test(input[index]))index++;
   const descriptorStart=index;
   while(index<input.length&&input[index]!==',')index++;
   const descriptor=input.slice(descriptorStart,index).trim();
   const resolved=resolvePublicAssetUrl(candidate);
   if(resolved)items.push(resolved+(descriptor?' '+descriptor:''));
   if(index<input.length)index++;
  }
  return items.join(', ');
 }
 function normalizeInlineAssetUrls(value){
  return String(value||'').replace(/url\(\s*(?:"([^"]*)"|'([^']*)'|([^)]*))\s*\)/gi,(match,doubleQuoted,singleQuoted,unquoted)=>{
   const raw=String(doubleQuoted??singleQuoted??unquoted??'').trim(),resolved=resolvePublicAssetUrl(raw);
   return resolved?'url("'+resolved.replace(/"/g,'%22')+'")':match;
  });
 }
 function normalizeMediaReferences(root){
  if(!root)return;
  const nodes=[];if(root.nodeType===1)nodes.push(root);if(root.querySelectorAll)nodes.push(...root.querySelectorAll('*'));
  nodes.forEach(node=>{
   ['src','poster','background','data-src','data-lazy-src','data-original'].forEach(attribute=>{
    const value=node.getAttribute?.(attribute);if(!value)return;
    const resolved=resolvePublicAssetUrl(value);if(resolved)node.setAttribute(attribute,resolved);
   });
   ['srcset','data-srcset'].forEach(attribute=>{
    const value=node.getAttribute?.(attribute);if(!value)return;
    const resolved=normalizeSrcset(value);if(resolved)node.setAttribute(attribute,resolved);
   });
   const style=node.getAttribute?.('style');if(style&&/url\(/i.test(style))node.setAttribute('style',normalizeInlineAssetUrls(style));
   if(node.namespaceURI==='http://www.w3.org/2000/svg'&&node.localName==='image'){
    ['href','xlink:href'].forEach(attribute=>{const value=node.getAttribute(attribute);if(value){const resolved=resolvePublicAssetUrl(value);if(resolved)node.setAttribute(attribute,resolved);}});
   }
   const lazy=node.getAttribute?.('data-src')||node.getAttribute?.('data-lazy-src');
   if(lazy&&node.tagName==='IMG'&&!node.getAttribute('src')){const resolved=resolvePublicAssetUrl(lazy);if(resolved)node.setAttribute('src',resolved);}
  });
 }
 // Paso 2B: fondo real en modo edición. Igual que renderCanvas (DOM público
 // clonado), pero NO toca el lienzo: devuelve el host por onReady para que
 // admin/script.js lo coloque y dibuje encima los marcadores editables.
 function renderEditCanvas(stage,id,fallbackHeight,onReady){
  if(!stage){if(onReady)onReady({stage,sectionId:id,error:new Error('Sin lienzo')});return;}
  publicDocument().then(doc=>{
   if(!stage.isConnected){if(onReady)onReady({stage,sectionId:id,error:new Error('Lienzo cambiado')});return;}
   const entry=sectionEntries().find(item=>item.id===id);
   const source=entry?findSection(doc,id,entry.index):null;
   if(!source){if(onReady)onReady({stage,sectionId:id,error:new Error('Esta sección no tiene composición pública')});return;}
   const host=document.createElement('div');host.className='canvas-public-shadow-host';host.dataset.editBackground='true';
   host.style.cssText='display:block;position:relative;width:960px;min-height:'+Number(fallbackHeight||sectionHeight(id))+'px;overflow:hidden;background:transparent;pointer-events:none';
   const root=host.attachShadow({mode:'open'});copyPublicStyles(root,doc);
   const clone=source.cloneNode(true);
   normalizeMediaReferences(clone);
   clone.querySelectorAll('iframe,video,object,embed').forEach(media=>{const placeholder=doc.createElement('div');placeholder.textContent=media.tagName==='IFRAME'?'Vista previa del reproductor':'Contenido multimedia';placeholder.style.cssText='display:grid;place-items:center;min-height:100px;background:#101827;color:#dce7f7;border:1px solid #52698e;font:14px Arial';media.replaceWith(placeholder);});
   clone.style.setProperty('display','block','important');clone.style.setProperty('width','960px','important');clone.style.setProperty('max-width','none','important');clone.style.setProperty('min-height','0','important');clone.style.setProperty('margin','0','important');
   root.append(clone);
   if(onReady)onReady({stage,sectionId:id,host,root,clone,height:Number(fallbackHeight||sectionHeight(id))});
  }).catch(error=>{if(onReady)onReady({stage,sectionId:id,error});});
 }
 function renderCanvas(stage,id,fallbackHeight){
  if(!stage)return;
  publicDocument().then(doc=>{
   if(!stage.isConnected)return;
   const entry=sectionEntries().find(item=>item.id===id);
   const source=entry?findSection(doc,id,entry.index):null;
   stage.replaceChildren();
   if(!source){const label=entry?entry.label:id;const selector=entry&&entry.index!=null?'#custom-sections > section[data-custom-id="'+entry.id+'"]':(PUBLIC_SECTIONS.find(item=>item[0]===id)||[])[2]||id;console.warn('[AlchemistPublicRenderer] Sin composición pública',{id,label,selector});const missing=document.createElement('div');missing.className='canvas-public-missing';missing.textContent='Esta sección no tiene una composición pública disponible: '+label+' ('+id+', '+selector+').';const retry=document.createElement('button');retry.type='button';retry.textContent='Reintentar';retry.style.cssText='display:inline-block;margin-top:16px;padding:10px 24px;border-radius:4px;background:#b8860b;color:#fff;border:0;cursor:pointer';retry.addEventListener('click',()=>refresh());missing.append(document.createElement('br'),retry);stage.append(missing);return;}
   const host=document.createElement('div');host.className='canvas-public-shadow-host';
   host.style.cssText='display:block;position:relative;width:960px;min-height:'+Number(fallbackHeight||sectionHeight(id))+'px;overflow:hidden;background:transparent';
   const root=host.attachShadow({mode:'open'});copyPublicStyles(root,doc);
   const clone=source.cloneNode(true);
    normalizeMediaReferences(clone);
   clone.querySelectorAll('iframe,video,object,embed').forEach(media=>{const placeholder=doc.createElement('div');placeholder.textContent=media.tagName==='IFRAME'?'Vista previa del reproductor':'Contenido multimedia';placeholder.style.cssText='display:grid;place-items:center;min-height:100px;background:#101827;color:#dce7f7;border:1px solid #52698e;font:14px Arial';media.replaceWith(placeholder);});
   clone.style.setProperty('display','block','important');clone.style.setProperty('width','960px','important');clone.style.setProperty('max-width','none','important');clone.style.setProperty('min-height','0','important');clone.style.setProperty('margin','0','important');
   root.append(clone);stage.append(host);
   requestAnimationFrame(()=>{if(!stage.isConnected||!host.isConnected)return;const height=Math.max(Number(fallbackHeight||0),Math.ceil(clone.getBoundingClientRect().height),Math.ceil(host.scrollHeight));if(height>0){stage.style.height=height+'px';host.style.minHeight=height+'px';}});
  }).catch(error=>{if(!stage.isConnected)return;const missing=document.createElement('div');missing.className='canvas-public-missing';missing.textContent='No se pudo cargar la composición pública: '+error.message;stage.replaceChildren(missing);});
 }
 function refresh(){lastContent='';renderThumbnails();if(window.AlchemistEditorState?.canvasMode==='public'){const stage=document.getElementById('canvas-stage');if(stage)renderCanvas(stage,window.AlchemistEditorState.activeSectionId,stage.offsetHeight);}}
 window.AlchemistPublicRenderer={renderThumbnails,refreshThumbnail,renderCanvas,renderEditCanvas,refresh,setThumbnailViewportWidth,sectionIds:()=>sectionEntries().map(entry=>entry.id),thumbnailViewportWidth:()=>thumbnailWidth(),version:'central-hydrated-public-dom-v7'};
})();