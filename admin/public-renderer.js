/* Renderer público central: una lectura del DOM real, miniaturas escaladas y cero iframes por sección. */
(function(){
 'use strict';
 const PUBLIC_SECTIONS=[
  ['navigation','Navegación','header'],
  ['home','Inicio','#hero'],
  ['welcome','Bienvenida','#welcome'],
  ['video','Vídeo','#video'],
  ['marketing','Marketing','#marketing'],
  ['events','Eventos','#events'],
  ['collection','Colección','#collection'],
  ['identity','Identidad','#identity'],
  ['play','Cómo jugar','#play'],
  ['subscribe','Suscripción','#subscribe'],
  ['contact','Contacto','#contact']
 ];
 let documentPromise=null, stylesheetNodes=[];
 const esc=value=>String(value==null?'':value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 function loadPublicDocument(){
  if(!documentPromise)documentPromise=fetch('/',{cache:'no-store',credentials:'same-origin'}).then(response=>{if(!response.ok)throw new Error('No se pudo leer el sitio público ('+response.status+').');return response.text();}).then(markup=>{
   const parsed=new DOMParser().parseFromString(markup,'text/html');
   stylesheetNodes=Array.from(parsed.querySelectorAll('link[rel="stylesheet"],style')).map(node=>node.cloneNode(true));
   return parsed;
  }).catch(error=>{documentPromise=null;throw error;});
  return documentPromise;
 }
 function findSection(doc,id,index){
  const def=PUBLIC_SECTIONS.find(item=>item[0]===id);
  if(id.indexOf('custom-')===0){const customIndex=Number(index);return doc.querySelector('#custom-sections > section:nth-of-type('+(customIndex+1)+')');}
  if(!def)return null;
  return doc.querySelector(def[2]);
 }
 function addStyles(root){
  const base=document.createElement('base');base.href=location.origin+'/';root.append(base);
  stylesheetNodes.forEach(source=>{
   const node=source.cloneNode(true);
   if(node.tagName==='LINK')node.href=new URL(node.getAttribute('href'),location.origin+'/').href;
   root.append(node);
  });
  const style=document.createElement('style');
  style.textContent=':host{display:block;color-scheme:normal}*{box-sizing:border-box}body{margin:0}img,video{max-width:100%}';
  root.append(style);
 }
 function sectionEntries(){
  const entries=PUBLIC_SECTIONS.map(([id,label])=>({id,label,index:null}));
  const model=window.AlchemistEditorData?window.AlchemistEditorData():{};const custom=Array.isArray(model.customSections)?model.customSections:[];
  custom.forEach((item,index)=>entries.push({id:'custom-'+String(item.id||index),label:item.title||'Sección personalizada '+(index+1),index}));
  return entries;
 }
 function renderThumbnails(){
  const rail=document.getElementById('canvas-thumbnails');if(!rail)return;
  loadPublicDocument().then(doc=>{
   if(!rail.isConnected)return;
   const entries=sectionEntries();
   rail.replaceChildren();
   entries.forEach(entry=>{
    const button=document.createElement('button');button.type='button';button.className='canvas-thumbnail'+(window.AlchemistEditorState?.activeSectionId===entry.id?' is-active':'');button.dataset.sectionId=entry.id;if(window.AlchemistEditorState?.activeSectionId===entry.id)button.classList.add('is-active');
    const viewport=document.createElement('span');viewport.className='canvas-thumbnail-viewport';
    const scale=document.createElement('span');scale.className='thumbnail-scale';scale.style.display='block';scale.style.width='960px';scale.style.height='620px';scale.style.transform='scale(.145)';
    const source=findSection(doc,entry.id,entry.index);
    if(source){
     const shadowHost=document.createElement('span');shadowHost.style.display='block';shadowHost.style.width='960px';shadowHost.style.minHeight='500px';
     const root=shadowHost.attachShadow({mode:'open'});addStyles(root);
     const clone=source.cloneNode(true);clone.querySelectorAll('[src]').forEach(node=>{const value=node.getAttribute('src');if(value&&!/^(data:|blob:|https?:|\/\/)/i.test(value))node.setAttribute('src',new URL(value,location.origin+'/').href);});clone.querySelectorAll('iframe,video,object,embed').forEach(media=>{const placeholder=doc.createElement('div');placeholder.textContent=media.tagName==='IFRAME'?'Reproductor de vídeo':'Contenido multimedia';placeholder.style.cssText='display:grid;place-items:center;min-height:90px;background:#101827;color:#dce7f7;border:1px solid #52698e;font:14px Arial';media.replaceWith(placeholder);});clone.querySelectorAll('a[href]').forEach(link=>{const value=link.getAttribute('href');if(value&&!value.startsWith('#')&&!/^(https?:|mailto:|tel:|\/\/)/i.test(value))link.setAttribute('href',new URL(value,location.origin+'/').href);});clone.style.setProperty('display','block','important');clone.style.setProperty('width','960px','important');clone.style.setProperty('max-width','none','important');clone.style.setProperty('margin','0','important');
     root.append(clone);scale.append(shadowHost);
     const measured=entryHeight(entry.id);
     viewport.style.height=Math.max(58,Math.min(90,measured*.145))+'px';
    }else{
     scale.innerHTML='<span style="display:block;width:960px;height:420px;padding:40px;background:#111b30;color:#dce7f7;font:36px Arial">Esta sección aún no aparece en el sitio público</span>';
     viewport.style.height='68px';
    }
    viewport.append(scale);
    const label=document.createElement('span');label.className='canvas-thumbnail-label';label.textContent=entry.label;
    button.append(viewport,label);rail.append(button);
   });
  }).catch(error=>{rail.innerHTML='<span class="canvas-thumbnail-label">No se pudieron generar miniaturas: '+esc(error.message)+'</span>';});
 }
 function entryHeight(id){return ({navigation:180,home:620,welcome:540,video:540,marketing:460,events:620,collection:620,identity:620,play:540,subscribe:420,contact:420})[id]||480;}
 function refresh(){documentPromise=null;renderThumbnails();}
 window.AlchemistPublicRenderer={renderThumbnails,refresh,version:'central-public-dom-thumbnails-v2'};
})();