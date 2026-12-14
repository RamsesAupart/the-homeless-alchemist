const DEF={};
const ev=[0,1,2,3].flatMap(i=>[['','Evento '+(i+1),'h'],['events.'+i+'.title','Título'],['events.'+i+'.sub','Subtítulo'],['events.'+i+'.img','Foto','img']]);
const idn=[0,1].flatMap(i=>[['','Identity Pursuit '+(i+1),'h'],['identity.'+i+'.title','Título'],['identity.'+i+'.sub','Subtítulo'],['identity.'+i+'.img','Foto','img']]);
const S=[
 {t:'Inicio',c:'red',f:[['promo','Banner superior'],['hero.title','Título principal'],['hero.l1','Frase 1'],['hero.l2','Frase 2']]},
 {t:'Bienvenida',c:'blue',f:[['welcome.title','Título'],['welcome.h1','Subtítulo 1'],['welcome.t1','Texto 1','area'],['welcome.h2','Subtítulo 2'],['welcome.t2','Texto 2','area']]},
 {t:'Video',c:'gold',f:[['videoId','Código del video de YouTube (lo que va después de v=)']]},
 {t:'Eventos',c:'white',f:ev},
 {t:'Colección',c:'red',f:[...idn,['','Suscripción','h'],['subscribe.title','Título'],['subscribe.text','Texto','area']]},
 {t:'Menú',c:'gold',f:[['menu.home','Texto: Inicio'],['menu.collection','Texto: Colección'],['menu.events','Texto: Eventos'],['menu.play','Texto: Cómo jugar'],['menu.contact','Texto: Contacto'],['menu.order','Orden (separa con comas: home,collection,events,play,contact)']]},
 {t:'Secciones',c:'white',f:[['sectionTitles.video','Título: Video'],['sectionTitles.events','Título: Eventos'],['sectionTitles.collection','Título: Colección'],['sectionTitles.identity','Título: Identity Pursuit'],['sectionTitles.play','Título: Cómo jugar'],['sectionTitles.contact','Título: Contacto']]},
 {t:'Galería',c:'red',f:[0,1,2,3,4,5,6,7].flatMap(i=>[['','Imagen '+(i+1),'h'],['gallery.'+i,'Foto','img']])},
 {t:'Contacto',c:'blue',f:[['contact.email','Correo de contacto'],['contact.displayEmail','Correo visible en la página'],['contact.phone','Teléfono']]}
];
let C={},cur=0,token='',demo=false,dirty=false;
const $=i=>document.getElementById(i);
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]));
const get=p=>p.split('.').reduce((a,k)=>a==null?a:a[k],C);
function set(p,v){const k=p.split('.');let o=C;k.slice(0,-1).forEach(x=>o=o[x]=o[x]||{});o[k[k.length-1]]=v}
function toast(m){const t=$('toast');t.textContent=m;t.hidden=false;clearTimeout(toast.t);toast.t=setTimeout(()=>t.hidden=true,3200)}
function mark(d){dirty=d;$('save').classList.toggle('dirty',d)}
function render(){
  const tabs=[...S,{t:'Secciones nuevas',c:'blue'}];
  $('tabs').innerHTML=tabs.map((s,i)=>`<button class="${i==cur?'on':''}" style="--c:var(--${s.c})" data-tab="${i}">${s.t}</button>`).join('');
  const P=$('panel');P.style.setProperty('--c',cur===S.length?'#9fcaff':'var(--'+S[cur].c+')');
  if(cur===S.length){renderCustom();return}
  P.innerHTML=S[cur].f.map(([p,l,ty])=>ty=='h'?`<h3>${l}</h3>`:ty=='img'
    ?`<div class="im"><div class="pv" style="background-image:url('/${esc(get(p))}')"></div><label class="up">Cambiar foto<input type="file" accept="image/*" data-up="${p}" hidden></label></div>`
    :`<label>${l}${ty=='area'?`<textarea data-p="${p}">${esc(get(p))}</textarea>`:`<input data-p="${p}" value="${esc(get(p))}">`}</label>`).join('');
}
function renderCustom(){
  C.customSections=Array.isArray(C.customSections)?C.customSections:[];
  const cards=C.customSections.map((s,i)=>`
    <article class="custom-card">
      <div class="custom-card-head"><strong>Sección ${i+1}</strong><button class="btn ghost danger" data-remove="${i}" type="button">Eliminar</button></div>
      <label>Título<input data-custom="${i}.title" value="${esc(s.title)}" placeholder="Título de la sección"></label>
      <label>Texto<textarea data-custom="${i}.text" placeholder="Escribe el contenido de esta sección">${esc(s.text)}</textarea></label>
      <div class="im"><div class="pv" style="background-image:url('${esc(s.image||'')}')"></div><label class="up">Agregar / cambiar foto<input type="file" accept="image/*" data-up="customSections.${i}.image" hidden></label></div>
      <label>Video (pega el enlace de YouTube)<input data-custom="${i}.videoUrl" value="${esc(s.videoUrl)}" placeholder="https://www.youtube.com/watch?v=..."></label>
      <div class="custom-options">
        <label>Fuente<select data-custom="${i}.font"><option value="sans" ${s.font==='sans'?'selected':''}>Work Sans</option><option value="type" ${s.font==='type'?'selected':''}>Special Elite</option><option value="serif" ${s.font==='serif'?'selected':''}>Georgia</option></select></label>
        <label>Color del texto<input type="color" data-custom="${i}.color" value="${esc(s.color||'#f2f2f2')}"></label>
        <label>Color de fondo<input type="color" data-custom="${i}.background" value="${esc(s.background||'#262626')}"></label>
      </div>
    </article>`).join('');
  $('panel').innerHTML=`
    <div class="custom-intro">
      <h3>Secciones personalizadas</h3>
      <p>Las secciones nuevas pueden incluir fotos, videos, títulos, textos, fuentes y colores.</p>
      <button class="btn add-section" id="addSection" type="button">＋ Agregar sección</button>
    </div>
    <div class="custom-list">${cards||'<p class="empty-custom">Todavía no has agregado secciones.</p>'}</div>`;
  $('addSection').onclick=()=>{
    C.customSections.push({id:'section-'+Date.now(),title:'Nueva sección',text:'',image:'',videoUrl:'',font:'sans',color:'#f2f2f2',background:'#262626'});
    mark(true);renderCustom();
  };
  $('panel').querySelectorAll('[data-remove]').forEach(b=>b.onclick=()=>{
    const i=Number(b.dataset.remove);if(confirm('¿Eliminar esta sección?')){C.customSections.splice(i,1);mark(true);renderCustom()}
  });
}
$('tabs').onclick=e=>{const b=e.target.closest('[data-tab]');if(b){cur=Number(b.dataset.tab);render()}};
$('panel').oninput=e=>{
  if(e.target.dataset.p){set(e.target.dataset.p,e.target.value);mark(true)}
  if(e.target.dataset.custom){const [i,k]=e.target.dataset.custom.split('.');C.customSections[Number(i)][k]=e.target.value;mark(true)}
};
$('panel').onchange=async e=>{
  if(e.target.dataset.custom){const [i,k]=e.target.dataset.custom.split('.');C.customSections[Number(i)][k]=e.target.value;mark(true)}
  const f=e.target.files&&e.target.files[0],p=e.target.dataset.up;if(!f)return;
  toast('Subiendo foto…');
  try{
    const im=await createImageBitmap(f),k=Math.min(1,1400/im.width),c=document.createElement('canvas');
    c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);
    const url=c.toDataURL('image/jpeg',.82);
    if(demo){const target=$('panel').querySelector('[data-up="'+p+'"]');if(target)target.closest('.im').querySelector('.pv').style.backgroundImage='url('+url+')';toast('Demostración: la foto no se subió');return}
    const r=await api('upload',{name:f.name.replace(/\.[^.]+$/,''),data:url.split(',')[1]});
    set(p,r.path);mark(true);render();toast('Foto lista. Pulsa Guardar.');
  }catch(x){toast(x.message||'No se pudo subir')}
};
async function api(a,body){
  const r=await fetch('/api/admin?a='+a,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({...body,token})});
  const j=await r.json();
  if(!r.ok){if(r.status==401&&a!='login'){lock()}throw new Error(j.error||'Error')}
  return j;
}
function lock(){$('app').hidden=true;$('login').hidden=false;token='';try{sessionStorage.removeItem('t')}catch(e){}}
async function enter(){
  $('login').hidden=true;$('app').hidden=false;
  try{const r=await fetch('/content.json',{cache:'no-cache'});C=await r.json()}catch(e){C=JSON.parse(JSON.stringify(DEF))}
  if(!C||!C.hero)C=JSON.parse(JSON.stringify(DEF));
  if(!Array.isArray(C.customSections))C.customSections=[];
  mark(false);render();
}
async function login(){
  const pw=$('pw').value;if(!pw)return;
  try{
    const r=await fetch('/api/admin?a=login',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({password:pw})});
    let j;try{j=await r.json()}catch(e){throw new TypeError('sin servidor')}
    if(!r.ok)return toast(j.error||'Contraseña incorrecta');
    token=j.token;try{sessionStorage.setItem('t',token)}catch(e){}
    $('pw').value='';enter();
  }catch(e){demo=true;enter();toast('Modo demostración: aún no hay servidor conectado')}
}
$('go').onclick=login;$('pw').onkeydown=e=>{if(e.key=='Enter')login()};
$('out').onclick=()=>{if(!dirty||confirm('Hay cambios sin guardar. ¿Salir?'))lock()};
$('save').onclick=async()=>{
  if(demo)return toast('Demostración: no se guardó nada');
  toast('Guardando…');
  try{await api('save',{content:C});mark(false);toast('Guardado. Tu página se actualiza en 1 o 2 minutos.')}catch(e){toast(e.message)}
};
addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue=''}});
try{token=sessionStorage.getItem('t')||'';if(token)enter()}catch(e){}
