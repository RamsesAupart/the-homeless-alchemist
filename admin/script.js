const S=[{t:'Secciones',c:'gold'},{t:'Galería',c:'gold'},{t:'Contacto',c:'gold'}];
let C={},cur=0,token='',dirty=false,blobFiles=[],contentSha='';
const undoStack=[],redoStack=[];let lastSnapshot=null,historyApplying=false;
const $=id=>document.getElementById(id);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const get=p=>p.split('.').reduce((o,k)=>o==null?o:o[k],C);
function set(p,v){const a=p.split('.');let o=C;for(const k of a.slice(0,-1)){if(!o[k]||typeof o[k]!=='object')o[k]={};o=o[k]}o[a.at(-1)]=v}
function syncHistoryButtons(){const undo=$('undo'),redo=$('redo');if(undo)undo.disabled=!undoStack.length;if(redo)redo.disabled=!redoStack.length}
function mark(v=true){
 if(v&&!historyApplying&&C&&lastSnapshot!==null){
  const current=JSON.stringify(C);
  if(current!==lastSnapshot){undoStack.push(lastSnapshot);if(undoStack.length>80)undoStack.shift();redoStack.length=0;lastSnapshot=current;}
 }else if(!v){undoStack.length=0;redoStack.length=0;lastSnapshot=JSON.stringify(C||{});}
 dirty=v;$('save').classList.toggle('dirty',v);syncHistoryButtons();
}
function applyHistory(from,to){
 if(!from.length)return;
 to.push(JSON.stringify(C||{}));C=JSON.parse(from.pop());historyApplying=true;
 lastSnapshot=JSON.stringify(C);dirty=true;$('save').classList.toggle('dirty',true);
 render();historyApplying=false;syncHistoryButtons();
 toast(to===redoStack?'Cambio restaurado.':'Cambio deshecho.');
}

function toast(v){$('toast').textContent=v;$('toast').hidden=false;clearTimeout(toast.t);toast.t=setTimeout(()=>$('toast').hidden=true,3500)}
function field(path,label,value,type='text',placeholder=''){return '<label>'+label+(type==='textarea'?'<textarea data-path="'+path+'" placeholder="'+placeholder+'">'+esc(value)+'</textarea>':'<input data-path="'+path+'" type="'+type+'" value="'+esc(value)+'" placeholder="'+placeholder+'">')+'</label>'}
function media(path,url,label='Agregar imagen'){return '<div class="media-row"><div class="preview" style="background-image:url(&quot;'+esc(url||'')+'&quot;)"></div><label class="upload-button">▧ '+label+'<input type="file" accept="image/*" data-upload="'+path+'" hidden></label>'+(url?'<button class="small danger" data-clear="'+path+'" type="button">Quitar</button>':'')+'</div>'}
function card(title,body,sub=''){return '<article class="section-card"><div class="card-heading"><span class="stack-icon">▱</span><div><strong>'+title+'</strong>'+(sub?'<small>'+sub+'</small>':'')+'</div><button class="collapse" type="button" aria-label="Contraer">⌃</button></div><div class="card-body">'+body+'</div></article>'}
function render(){
 $('tabs').innerHTML=S.map((s,i)=>'<button data-tab="'+i+'" class="'+(cur===i?'on':'')+'" style="--dot:var(--'+s.c+')">'+s.t+'</button>').join('');
 $('panel').innerHTML=cur===0?renderSections():cur===1?renderGallery():renderContact();
 $('panel').querySelectorAll('.collapse').forEach(b=>b.onclick=()=>{const body=b.closest('.section-card').querySelector('.card-body');body.hidden=!body.hidden;b.textContent=body.hidden?'⌄':'⌃'});
}
function renderSections(){
 C.customSections=Array.isArray(C.customSections)?C.customSections:[];
 const sections=[];
 sections.push(card('Video',field('sectionTitles.video','Título',get('sectionTitles.video')||"The Hero's Journey")+field('videoId','ID de YouTube',C.videoId||'')+field('videoUrl','Enlace de YouTube (opcional)',C.videoUrl||''),'Contenido principal'));
 sections.push(card('Inicio',field('hero.title','Título principal',get('hero.title'))+field('hero.l1','Frase principal',get('hero.l1'))+field('hero.l2','Frase secundaria',get('hero.l2'))+field('promo','Banner superior',C.promo||'')));
 sections.push(card('Bienvenida',field('welcome.title','Título',get('welcome.title'))+field('welcome.h1','Subtítulo',get('welcome.h1'))+field('welcome.t1','Contenido',get('welcome.t1'),'textarea')+field('welcome.h2','Segundo subtítulo',get('welcome.h2'))+field('welcome.t2','Segundo contenido',get('welcome.t2'),'textarea')));
 sections.push(card('Eventos',arrayCards('events','Evento')));
 sections.push(card('Colección',arrayCards('identity','Elemento de colección')));
 sections.push(card('Secciones personalizadas',C.customSections.map((s,i)=>'<div class="custom-editor"><div class="card-heading"><strong>Sección '+(i+1)+'</strong><button class="small" data-move-section="'+i+'" data-direction="-1" type="button" '+(i===0?'disabled':'')+'>↑ Subir</button><button class="small" data-move-section="'+i+'" data-direction="1" type="button" '+(i===C.customSections.length-1?'disabled':'')+'>↓ Bajar</button><button class="small danger" data-remove="'+i+'" type="button">Eliminar</button></div>'+field('customSections.'+i+'.title','Título',s.title)+field('customSections.'+i+'.text','Texto',s.text,'textarea')+media('customSections.'+i+'.image',s.image,'Agregar foto')+field('customSections.'+i+'.videoUrl','Video de YouTube',s.videoUrl)+ '<div class="settings-grid"><label>Distribución<select data-path="customSections.'+i+'.layout"><option value="image-left" '+((s.layout||'image-left')==='image-left'?'selected':'')+'>Imagen izquierda</option><option value="image-top" '+(s.layout==='image-top'?'selected':'')+'>Imagen arriba</option><option value="image-right" '+(s.layout==='image-right'?'selected':'')+'>Imagen derecha</option><option value="stacked" '+(s.layout==='stacked'?'selected':'')+'>Apilado</option><option value="text-overlay" '+(s.layout==='text-overlay'?'selected':'')+'>Texto sobre imagen</option></select></label><label>Alineación<select data-path="customSections.'+i+'.align"><option value="left" '+((s.align||'left')==='left'?'selected':'')+'>Izquierda</option><option value="center" '+(s.align==='center'?'selected':'')+'>Centro</option><option value="right" '+(s.align==='right'?'selected':'')+'>Derecha</option></select></label>'+field('customSections.'+i+'.spacing','Espaciado (px)',s.spacing??20,'number')+field('customSections.'+i+'.fontSize','Tamaño del texto (px)',s.fontSize??18,'number')+'<label>Tipografía<select data-path="customSections.'+i+'.font"><option value="sans" '+((s.font||'sans')==='sans'?'selected':'')+'>Work Sans</option><option value="type" '+(s.font==='type'?'selected':'')+'>Special Elite</option><option value="serif" '+(s.font==='serif'?'selected':'')+'>Georgia</option></select></label>'+ '<label>Orden del contenido<select data-path="customSections.'+i+'.contentOrder"><option value="text-image" '+((s.contentOrder||'text-image')==='text-image'?'selected':'')+'>Texto primero</option><option value="image-text" '+(s.contentOrder==='image-text'?'selected':'')+'>Imagen primero</option></select></label>'+field('customSections.'+i+'.color','Color del texto',s.color||'#f2f2f2','color')+field('customSections.'+i+'.background','Color de fondo',s.background||'#262626','color')+'<label><input type="checkbox" data-path="customSections.'+i+'.bold" '+(s.bold?'checked':'')+'> Negrita</label><label><input type="checkbox" data-path="customSections.'+i+'.italic" '+(s.italic?'checked':'')+'> Cursiva</label><label><input type="checkbox" data-path="customSections.'+i+'.underline" '+(s.underline?'checked':'')+'> Subrayado</label></div></div>').join('')+'<button class="add-button" id="addSection" type="button">＋ Agregar sección</button>','Añade bloques nuevos con foto, video, texto y estilo'));
 return '<div class="add-top"><button class="add-button" id="addSectionTop" type="button">＋ Agregar sección</button></div>'+sections.join('');
}
function arrayCards(key,label){
 const arr=Array.isArray(C[key])?C[key]:[];
 return arr.map((item,i)=>'<div class="custom-editor"><div class="card-heading"><strong>'+label+' '+(i+1)+'</strong><button class="small danger" data-array-remove="'+key+'.'+i+'" type="button">Eliminar</button></div>'+field(key+'.'+i+'.title','Título',item.title)+field(key+'.'+i+'.sub','Descripción',item.sub)+media(key+'.'+i+'.img',item.img,'Agregar foto')+'</div>').join('')+'<button class="add-button" data-array-add="'+key+'" type="button">＋ Agregar '+label.toLowerCase()+'</button>';
}
function renderGallery(){
 const items=Array.isArray(C.gallery)?C.gallery:[];
 return '<div class="gallery-intro"><strong>Biblioteca multimedia</strong><p>Sube nuevas imágenes desde tu dispositivo. Los archivos se guardan en Vercel Blob.</p><label class="add-button">＋ Subir imágenes<input id="galleryUpload" type="file" accept="image/*" multiple hidden></label></div><div class="gallery-grid">'+items.map((url,i)=>'<div class="gallery-item"><div class="gallery-photo" style="background-image:url(&quot;'+esc(url)+'&quot;)"></div><div class="gallery-meta"><span>Imagen '+(i+1)+'</span><button class="small danger" data-gallery-remove="'+i+'" type="button">Eliminar</button></div></div>').join('')+'</div>'+(blobFiles.length?'<h3>Archivos almacenados</h3><div class="gallery-grid">'+blobFiles.map(f=>'<div class="gallery-item"><div class="gallery-photo" style="background-image:url(&quot;'+esc(f.url)+'&quot;)"></div><div class="gallery-meta"><span>'+esc(f.pathname.split('/').pop())+'</span><button class="small danger" data-blob-delete="'+esc(f.url)+'" type="button">Eliminar archivo</button></div></div>').join('')+'</div>':'');
}
function renderContact(){return card('Datos de contacto',field('contact.email','Correo de contacto',get('contact.email'))+field('contact.displayEmail','Correo visible',get('contact.displayEmail'))+field('contact.phone','Teléfono',get('contact.phone')))}
function renderCustomKeep(){render()}
async function api(action,payload={}){const r=await fetch('/api/admin?a='+action,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({...payload,token})});const j=await r.json();if(!r.ok)throw new Error(j.error||'Error');return j}
async function upload(file,path){
 if(!file)return;
 const isImage=file.type.startsWith('image/'),isVideo=['video/mp4','video/webm'].includes(file.type),isPdf=file.type==='application/pdf';
 if(!isImage&&!isVideo&&!isPdf){toast('Formato no compatible. Usa JPG, PNG, WebP, GIF, MP4, WebM o PDF.');return}
 if(file.size>3*1024*1024){toast('El archivo supera el límite de 3 MB.');return}
 toast(isPdf?'Preparando PDF…':isVideo?'Preparando video…':'Preparando imagen…');
 try{
  let data,mimeType=file.type;
  if(isImage){
   const bmp=await createImageBitmap(file),scale=Math.min(1,1800/bmp.width),canvas=document.createElement('canvas');
   canvas.width=Math.round(bmp.width*scale);canvas.height=Math.round(bmp.height*scale);canvas.getContext('2d').drawImage(bmp,0,0,canvas.width,canvas.height);
   data=canvas.toDataURL('image/jpeg',.86).split(',')[1];mimeType='image/jpeg';
  }else{
   const bytes=new Uint8Array(await file.arrayBuffer());let binary='';
   for(let i=0;i<bytes.length;i++)binary+=String.fromCharCode(bytes[i]);
   data=btoa(binary);
  }
  const result=await api('upload',{name:file.name.replace(/\.[^.]+$/,''),data,mimeType});
  if(path==='gallery')C.gallery=[...(C.gallery||[]),result.url];else set(path,result.url);
  mark();render();toast((isPdf?'PDF':isVideo?'Video':'Imagen')+' subido a Vercel Blob. Pulsa Guardar para conservarlo.');
 }catch(e){toast(e.message)}
}
$('tabs').onclick=e=>{const b=e.target.closest('[data-tab]');if(b){cur=Number(b.dataset.tab);render();if(cur===1)loadBlobs()}};
$('addSectionHeader').onclick=()=>{C.customSections=Array.isArray(C.customSections)?C.customSections:[];C.customSections.push({id:'section-'+Date.now(),title:'Nueva sección',text:'',image:'',videoUrl:'',font:'sans',color:'#f2f2f2',background:'#262626'});cur=0;mark(true);render()};
$('panel').oninput=e=>{const p=e.target.dataset.path;if(p){set(p,e.target.type==='checkbox'?e.target.checked:e.target.value);mark()}};
$('panel').onchange=e=>{if(e.target.dataset.upload){const files=Array.from(e.target.files||[]);files.reduce((promise,file)=>promise.then(()=>upload(file,e.target.dataset.upload)),Promise.resolve())}if(e.target.id==='galleryUpload')Array.from(e.target.files).reduce((p,f)=>p.then(()=>upload(f,'gallery')),Promise.resolve())};
$('panel').onclick=e=>{
 const mv=e.target.closest('[data-move-section]');if(mv){const i=Number(mv.dataset.moveSection),j=i+Number(mv.dataset.direction);if(j>=0&&j<C.customSections.length){const [item]=C.customSections.splice(i,1);C.customSections.splice(j,0,item);mark();render()}return}
 const rm=e.target.closest('[data-remove]');if(rm){C.customSections.splice(+rm.dataset.remove,1);mark();render()}
 const ar=e.target.closest('[data-array-remove]');if(ar){const [k,i]=ar.dataset.arrayRemove.split('.');C[k].splice(+i,1);mark();render()}
 const add=e.target.closest('[data-array-add]');if(add){const k=add.dataset.arrayAdd;C[k]=C[k]||[];C[k].push({title:'',sub:'',img:''});mark();render()}
 const gr=e.target.closest('[data-gallery-remove]');if(gr){C.gallery.splice(+gr.dataset.galleryRemove,1);mark();render()}
 const cl=e.target.closest('[data-clear]');if(cl){set(cl.dataset.clear,'');mark();render()}
 const bd=e.target.closest('[data-blob-delete]');if(bd){if(confirm('¿Eliminar definitivamente este archivo de Blob?'))api('delete',{url:bd.dataset.blobDelete}).then(()=>{toast('Archivo eliminado');loadBlobs()}).catch(x=>toast(x.message))}
 const addSectionControl=e.target.closest('#addSection, #addSectionTop, #addSectionContact');if(addSectionControl){C.customSections.push({id:'section-'+Date.now(),title:'Nueva sección',text:'',image:'',videoUrl:'',font:'sans',color:'#f2f2f2',background:'#262626'});if(addSectionControl.id==='addSectionContact')cur=0;mark();render()}
};
async function loadBlobs(){try{const r=await api('list-blobs');blobFiles=r.blobs||[];if(cur===1)render()}catch(e){toast('No se pudo cargar la biblioteca: '+e.message)}}
function lock(){$('app').hidden=true;$('login').hidden=false;token='';contentSha='';C={};try{sessionStorage.removeItem('t')}catch(e){}}
async function enter(){
 $('app').hidden=true;
 try{
  const loaded=await api('load');
  if(!loaded||!loaded.content||typeof loaded.content!=='object'||Array.isArray(loaded.content)||Object.keys(loaded.content).length===0||!loaded.contentSha||!('hero'in loaded.content)||!('welcome'in loaded.content)||!('menu'in loaded.content)){
   throw new Error('GitHub no devolvió un contenido íntegro con la estructura esperada. El editor permanece bloqueado para proteger los datos.');
  }
  C=loaded.content;contentSha=loaded.contentSha;
  if(!Array.isArray(C.gallery))C.gallery=[];
  if(!Array.isArray(C.customSections))C.customSections=[];
  mark(false);render();$('login').hidden=true;$('app').hidden=false;
 }catch(e){
  lock();toast('No se pudo cargar el contenido de forma segura: '+e.message);
 }
}
async function login(){const password=$('pw').value;if(!password)return;try{const r=await fetch('/api/admin?a=login',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({password})});const j=await r.json();if(!r.ok)throw new Error(j.error||'Contraseña incorrecta');token=j.token;try{sessionStorage.setItem('t',token)}catch(e){}$('pw').value='';await enter()}catch(e){lock();toast(e.message)}}
$('go').onclick=login;$('pw').onkeydown=e=>{if(e.key==='Enter')login()};
$('out').onclick=()=>{if(!dirty||confirm('Hay cambios sin guardar. ¿Salir?'))lock()};
$('save').onclick=async()=>{if(!dirty){toast('No hay cambios pendientes por guardar.');return}if(!confirm('Vas a guardar los cambios del sitio de PRUEBA en la rama cleanup/admin-api. Esto no modifica producción. ¿Deseas continuar?'))return;const button=$('save');button.disabled=true;button.textContent='Guardando…';try{const saved=await api('save',{content:C,expectedSha:contentSha});if(!saved.contentSha)throw new Error('GitHub no confirmó la nueva versión del contenido. No se marcó como guardado.');contentSha=saved.contentSha;mark(false);const commit=saved.commit?String(saved.commit).slice(0,7):'confirmado';const target=saved.branch||'cleanup/admin-api';toast('Contenido del sitio guardado en content.json · rama '+target+' · commit '+commit+'. Solo Preview.')}catch(e){toast(e.message)}finally{button.disabled=false;button.textContent='Guardar cambios'}};
addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue=''}});
$('undo').onclick=()=>applyHistory(undoStack,redoStack);
$('redo').onclick=()=>applyHistory(redoStack,undoStack);
addEventListener('keydown',e=>{
 if(!(e.ctrlKey||e.metaKey)||e.altKey)return;
 const tag=e.target&&e.target.tagName;
 if(['INPUT','TEXTAREA','SELECT'].includes(tag)||e.target?.isContentEditable)return;
 if(e.key.toLowerCase()==='z'){
  e.preventDefault();if(e.shiftKey)applyHistory(redoStack,undoStack);else applyHistory(undoStack,redoStack);
 }
});
syncHistoryButtons();
try{token=sessionStorage.getItem('t')||'';if(token)enter().catch(e=>{lock();toast(e.message)})}catch(e){}
