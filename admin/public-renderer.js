/* Renderer público único: hidrata el sitio real una vez y reutiliza su DOM para todas las miniaturas. */
(function(){
 'use strict';
 const PUBLIC_SECTIONS=[
  ['navigation','Navegación','header'],['home','Inicio','#hero'],['welcome','Bienvenida','#welcome'],
  ['video','Vídeo','#video'],['marketing','Marketing','#marketing'],['events','Eventos','#events'],
  ['collection','Colección','#collection'],['identity','Identidad','#identity'],['play','Cómo jugar','#play'],
  ['subscribe','Suscripción','#subscribe'],['contact','Contacto','#contact']
 ];
 let htmlPromise=null,frame=null,lastContent='',renderSequence=0,thumbnailHeightFrame=null;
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
  const content=getContent(),serialized=JSON.stringify(content);
  const target=getFrame();
  if(serialized===lastContent&&target.contentDocument&&target.contentDocument.readyState==='complete')return Promise.resolve(target.contentDocument);
  lastContent=serialized;
  return loadPublicHtml().then(html=>new Promise((resolve,reject)=>{
   const timeout=setTimeout(()=>{try{if(target.contentDocument?.readyState==='complete')resolve(target.contentDocument);else reject(new Error('El sitio público no terminó de cargar.'));}catch(error){reject(error);}},7000);
   target.onload=()=>setTimeout(()=>{clearTimeout(timeout);try{resolve(target.contentDocument);}catch(error){reject(error);}},900);
   target.onerror=()=>{clearTimeout(timeout);reject(new Error('Falló la carga del sitio público.'));};
   target.srcdoc=injectContent(html,content);
  })).catch(error=>{lastContent='';throw error;});
 }
 function sectionEntries(){
  const model=getContent(),custom=Array.isArray(model.customSections)?model.customSections:[];
  return PUBLIC_SECTIONS.map(([id,label])=>({id,label,index:null})).concat(custom.map((item,index)=>({id:'custom-'+String(item.id||index),label:item.title||'Sección personalizada '+(index+1),index})));
 }
 function findSection(doc,id,index){
  const def=PUBLIC_SECTIONS.find(item=>item[0]===id);
  if(id.indexOf('custom-')===0)return doc.querySelector('#custom-sections > section:nth-of-type('+(Number(index)+1)+')');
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
  }
  const reset=document.createElement('style');reset.textContent=':host{display:block;color-scheme:normal}*{box-sizing:border-box}img,video{max-width:100%}';root.append(reset);
 }
 function renderThumbnails(){
  const rail=document.getElementById('canvas-thumbnails');if(!rail)return;
  const sequence=++renderSequence;
  publicDocument().then(doc=>{
   if(!rail.isConnected||sequence!==renderSequence)return;
   rail.querySelectorAll('*').forEach(node=>{const observer=node._thumbnailMeasureObserver;if(observer){observer.disconnect();node._thumbnailMeasureObserver=null;}});
   rail.replaceChildren();
   sectionEntries().forEach(entry=>{
    const button=document.createElement('button');button.type='button';button.className='canvas-thumbnail';button.dataset.sectionId=entry.id;
    if(window.AlchemistEditorState?.activeSectionId===entry.id)button.classList.add('is-active');
    const viewport=document.createElement('span');viewport.className='canvas-thumbnail-viewport';viewport.style.height=Math.max(58,Math.min(90,sectionHeight(entry.id)*.145))+'px';
    const scale=document.createElement('span');scale.className='thumbnail-scale';scale.style.cssText='display:block;position:absolute;left:0;top:0;width:960px;height:'+sectionHeight(entry.id)+'px;transform:scale(.145);transform-origin:top left';
    const source=findSection(doc,entry.id,entry.index);
    if(source){
     const host=document.createElement('span');host.style.cssText='display:block;width:960px;height:auto;min-height:0';
     const root=host.attachShadow({mode:'open'});copyPublicStyles(root,doc);
     const clone=source.cloneNode(true);
     normalizeMediaReferences(clone);
     clone.querySelectorAll('iframe,video,object,embed').forEach(media=>{const placeholder=doc.createElement('div');placeholder.textContent=media.tagName==='IFRAME'?'Reproductor de vídeo':'Contenido multimedia';placeholder.style.cssText='display:grid;place-items:center;min-height:90px;background:#101827;color:#dce7f7;border:1px solid #52698e;font:14px Arial';media.replaceWith(placeholder);});
     clone.querySelectorAll('a[href]').forEach(link=>{const value=link.getAttribute('href');if(value&&!value.startsWith('#')&&!/^(https?:|mailto:|tel:)/i.test(value)&&!value.startsWith('//'))link.setAttribute('href',new URL(value,location.origin+'/').href);});
     clone.style.setProperty('display','block','important');clone.style.setProperty('width','960px','important');clone.style.setProperty('max-width','none','important');clone.style.setProperty('margin','0','important');
     root.append(clone);scale.append(host);
     const measure=()=>{
      if(!clone.isConnected||!host.isConnected||!rail.isConnected)return;
      const height=Math.ceil(Math.max(clone.scrollHeight,clone.offsetHeight));
      if(!Number.isFinite(height)||height<=0)return;
      if(Number(scale.dataset.logicalHeight)===height)return;
      scale.dataset.logicalHeight=String(height);host.dataset.logicalHeight=String(height);
      scale.style.height=height+'px';host.style.height=height+'px';
      scheduleThumbnailHeightChange(rail);
     };
     const scheduleMeasure=()=>requestAnimationFrame(()=>requestAnimationFrame(measure));
     if(window.ResizeObserver){const observer=new ResizeObserver(scheduleMeasure);observer.observe(clone);host._thumbnailMeasureObserver=observer;}
     clone.querySelectorAll('img').forEach(image=>{
      if(image.complete){if(typeof image.decode==='function')image.decode().then(scheduleMeasure).catch(scheduleMeasure);else scheduleMeasure();}
      else{image.addEventListener('load',scheduleMeasure,{once:true});image.addEventListener('error',scheduleMeasure,{once:true});}
     });
     Promise.all([doc.fonts?.ready,document.fonts?.ready].filter(Boolean)).then(scheduleMeasure);
     scheduleMeasure();
    }else{
     const missing=document.createElement('span');missing.textContent='Esta sección aún no aparece en el sitio público';missing.style.cssText='display:block;width:960px;height:420px;padding:40px;background:#111b30;color:#dce7f7;font:36px Arial';scale.append(missing);
     scale.dataset.logicalHeight='420';
    }
    viewport.append(scale);const label=document.createElement('span');label.className='canvas-thumbnail-label';label.textContent=entry.label;button.append(viewport,label);rail.append(button);
   });
  }).catch(error=>{if(rail.isConnected)rail.innerHTML='<span class="canvas-thumbnail-label">No se pudieron generar miniaturas: '+esc(error.message)+'</span>';});
 }
 function sectionHeight(id){return ({navigation:180,home:620,welcome:540,video:540,marketing:460,events:620,collection:620,identity:620,play:540,subscribe:420,contact:420})[id]||480;}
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
 function renderCanvas(stage,id,fallbackHeight){
  if(!stage)return;
  publicDocument().then(doc=>{
   if(!stage.isConnected)return;
   const entry=sectionEntries().find(item=>item.id===id);
   const source=entry?findSection(doc,id,entry.index):null;
   stage.replaceChildren();
   if(!source){const missing=document.createElement('div');missing.className='canvas-public-missing';missing.textContent='Esta sección no tiene una composición pública disponible.';stage.append(missing);return;}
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
 window.AlchemistPublicRenderer={renderThumbnails,renderCanvas,refresh,version:'central-hydrated-public-dom-v4'};
})();