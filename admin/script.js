const DEF=/*DEF*/{};
const NAMES={welcome:'Bienvenida',video:'Video',marketing:'Marketing',events:'Eventos',collection:'Colección (galería)',identity:'Identity Pursuit',play:'Cómo se juega',subscribe:'Suscripción',contact:'Contacto'};
const ev=[0,1,2,3].flatMap(i=>[['','Evento '+(i+1),'h'],['events.'+i+'.title','Título'],['events.'+i+'.sub','Subtítulo'],['events.'+i+'.img','Foto','img']]);
const idn=[0,1].flatMap(i=>[['','Identity Pursuit '+(i+1),'h'],['identity.'+i+'.title','Título'],['identity.'+i+'.sub','Subtítulo'],['identity.'+i+'.img','Foto','img']]);
const S=[
 {t:'Inicio',c:'red',f:[['promo','Banner de descuento'],['hero.title','Título principal'],['hero.l1','Frase 1'],['hero.l2','Frase 2']]},
 {t:'Secciones',c:'gold',r:'secs'},
 {t:'Fotos',c:'blue',r:'photos'},
 {t:'Bienvenida',c:'white',f:[['welcome.title','Título'],['welcome.h1','Subtítulo 1'],['welcome.t1','Texto 1','area'],['welcome.h2','Subtítulo 2'],['welcome.t2','Texto 2','area']]},
 {t:'Video',c:'red',f:[['videoId','Código del video de YouTube (lo que va después de v=)']]},
 {t:'Eventos',c:'blue',f:ev},
 {t:'Identity',c:'gold',f:[...idn,['','Suscripción','h'],['subscribe.title','Título'],['subscribe.text','Texto','area']]},
 {t:'Contacto',c:'white',f:[['contact.email','Correo'],['contact.phone','Teléfono']]}
];
let C={},cur=0,token='',demo=false,dirty=false,pickFor='';
const $=i=>document.getElementById(i);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
const src=p=>/^data:/.test(p)?p:'/'+p;
const get=p=>p.split('.').reduce((a,k)=>a==null?a:a[k],C);
function set(p,v){const k=p.split('.');let o=C;k.slice(0,-1).forEach(x=>o=o[x]=o[x]||{});o[k[k.length-1]]=v}
function toast(m){const t=$('toast');t.textContent=m;t.hidden=false;clearTimeout(toast.t);toast.t=setTimeout(()=>t.hidden=true,3200)}
function mark(d){dirty=d;$('save').classList.toggle('dirty',d)}
const imgF=p=>`<div class="im"><div class="pv" style="background-image:url('${esc(src(get(p)||''))}')"></div><div class="bt"><button class="up" data-act="pick:${p}">Elegir de la galería</button><label class="up">Subir nueva<input type="file" accept="image/*" data-up="${p}" hidden></label></div></div>`;
const fld=([p,l,ty])=>ty=='h'?`<h3>${l}</h3>`:ty=='img'?imgF(p):`<label>${l}${ty=='area'?`<textarea data-p="${p}">${esc(get(p))}</textarea>`:`<input data-p="${p}" value="${esc(get(p))}">`}</label>`;
function secs(){
  const rows=C.order.map((id,i)=>{
    const x=id[0]=='x',ci=x?C.custom.findIndex(s=>s.id==id):-1;
    const name=x?esc((C.custom[ci]||{}).title||'Sección nueva'):NAMES[id];
    const ctl=`<button data-act="up:${id}" ${i==0?'disabled':''} aria-label="Subir">↑</button><button data-act="dn:${id}" ${i==C.order.length-1?'disabled':''} aria-label="Bajar">↓</button><label class="sw"><input type="checkbox" data-act="tog:${id}" ${C.hidden.includes(id)?'':'checked'} aria-label="Mostrar"><span></span></label>${x?`<button data-act="del:${id}" aria-label="Eliminar">✕</button>`:''}`;
    const inner=x&&ci>=0?[['custom.'+ci+'.title','Título'],['custom.'+ci+'.text','Texto','area'],['custom.'+ci+'.img','Foto','img']].map(fld).join(''):'';
    return `<div class="row"><b>${name}</b><div class="ctl">${ctl}</div></div>${inner?`<div class="sub">${inner}</div>`:''}`;
  }).join('');
  return `<p class="hint">Usa ↑ ↓ para cambiar el orden y el interruptor para mostrar u ocultar.</p>${rows}<button class="btn" data-act="add">+ Nueva sección</button>`;
}
function photos(){
  return `<label class="up big">Subir fotos (puedes elegir varias)<input type="file" accept="image/*" multiple data-lib hidden></label><p class="hint">★ = aparece en el carrusel de la colección. ✕ = quitar de la galería.</p><div class="grid">${C.library.map(p=>`<div class="ph"><div class="pv big" style="background-image:url('${esc(src(p))}')"></div><div class="pc"><button class="${C.gallery.includes(p)?'on':''}" data-act="gal:${esc(p)}" aria-label="En la colección">★</button><button data-act="rm:${esc(p)}" aria-label="Quitar">✕</button></div></div>`).join('')}</div>`;
}
function render(){
  $('tabs').innerHTML=S.map((s,i)=>`<button class="${i==cur?'on':''}" style="--c:var(--${s.c})" onclick="cur=${i};render()">${s.t}</button>`).join('');
  const P=$('panel'),s=S[cur];P.style.setProperty('--c','var(--'+s.c+')');
  P.innerHTML=s.r=='secs'?secs():s.r=='photos'?photos():s.f.map(fld).join('');
}
function openPick(p){pickFor=p;$('pgrid').innerHTML=C.library.map(q=>`<button data-sel="${esc(q)}" class="pv big" style="background-image:url('${esc(src(q))}')" aria-label="Elegir"></button>`).join('');$('pick').hidden=false}
$('pick').onclick=e=>{const b=e.target.closest('[data-sel]');if(b){set(pickFor,b.dataset.sel);mark(true);render();$('pick').hidden=true}else if(e.target.id=='pick'||e.target.id=='pcancel')$('pick').hidden=true};
function act(a){
  const i=a.indexOf(':'),k=i<0?a:a.slice(0,i),v=i<0?'':a.slice(i+1),o=C.order;
  if(k=='pick')return openPick(v);
  if(k=='up'||k=='dn'){const j=o.indexOf(v),n=k=='up'?j-1:j+1;if(n>=0&&n<o.length){[o[j],o[n]]=[o[n],o[j]]}}
  if(k=='tog'){const j=C.hidden.indexOf(v);j<0?C.hidden.push(v):C.hidden.splice(j,1)}
  if(k=='del'){if(!confirm('¿Eliminar esta sección?'))return;C.order=o.filter(x=>x!=v);C.custom=C.custom.filter(x=>x.id!=v)}
  if(k=='add'){const id='x'+Date.now();C.custom.push({id,title:'Nueva sección',text:'',img:''});o.push(id)}
  if(k=='gal'){const j=C.gallery.indexOf(v);j<0?C.gallery.push(v):C.gallery.splice(j,1)}
  if(k=='rm'){if(!confirm('¿Quitar esta foto de la galería?'))return;C.library=C.library.filter(x=>x!=v);C.gallery=C.gallery.filter(x=>x!=v)}
  mark(true);render();
}
$('panel').oninput=e=>{if(e.target.dataset.p){set(e.target.dataset.p,e.target.value);mark(true)}};
$('panel').onclick=e=>{const b=e.target.closest('button[data-act]');if(b)act(b.dataset.act)};
async function shrink(f){const im=await createImageBitmap(f),k=Math.min(1,1400/im.width),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);return c.toDataURL('image/jpeg',.82)}
async function upOne(f){
  const url=await shrink(f);
  if(demo)return url;
  return (await api('upload',{name:f.name.replace(/\.[^.]+$/,''),data:url.split(',')[1]})).path;
}
$('panel').onchange=async e=>{
  const t=e.target;
  if(t.dataset.act&&t.dataset.act.startsWith('tog:'))return act(t.dataset.act);
  if(!t.files||!t.files.length)return;
  toast('Subiendo…');
  try{
    for(const f of t.files){
      const p=await upOne(f);
      if(!C.library.includes(p))C.library.push(p);
      if(t.dataset.up)set(t.dataset.up,p);
    }
    mark(true);render();toast(demo?'Demostración: las fotos no se subieron':'Listo. Pulsa Guardar.');
  }catch(x){toast(x.message||'No se pudo subir')}
};
async function api(a,body){
  const r=await fetch('/api/admin?a='+a,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({...body,token})});
  const j=await r.json();
  if(!r.ok){if(r.status==401&&a!='login')lock();throw new Error(j.error||'Error')}
  return j;
}
function lock(){$('app').hidden=true;$('login').hidden=false;token='';try{sessionStorage.removeItem('t')}catch(e){}}
async function enter(){
  $('login').hidden=true;$('app').hidden=false;
  try{const r=await fetch('/content.json',{cache:'no-cache'});C=await r.json()}catch(e){C=null}
  if(!C||!C.hero)C=JSON.parse(JSON.stringify(DEF));
  C.library=C.library||[];C.gallery=C.gallery||[];C.hidden=C.hidden||[];C.custom=C.custom||[];C.order=C.order||Object.keys(NAMES);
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
