(() => {
const $=id=>document.getElementById(id), st={content:{},section:0,element:-1,device:"desktop",token:"",dirty:false,drag:-1};
const types={heading:"Título",text:"Texto",image:"Fotografía",video:"Video"};
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const section=()=>st.content.customSections[st.section], el=()=>section()?.elements[st.element];
const toast=m=>{const t=$("toast");t.textContent=m;t.hidden=false;clearTimeout(toast.timer);toast.timer=setTimeout(()=>t.hidden=true,3200)};
const mark=()=>{st.dirty=true;$("save").classList.add("dirty")};
const layout=e=>{e.layout=e.layout||{};e.layout[st.device]=e.layout[st.device]||{align:"center",width:"100%"};return e.layout[st.device]};
function normalize(d){st.content=Object.assign({customSections:[]},d||{});if(!Array.isArray(st.content.customSections))st.content.customSections=[];st.content.customSections.forEach(s=>{s.elements=s.elements||[];s.background=s.background||"#17163f"});if(st.section>=st.content.customSections.length)st.section=Math.max(0,st.content.customSections.length-1)}
async function api(a,p){const r=await fetch("/api/admin?a="+a,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(Object.assign({},p,{token:st.token}))});const j=await r.json().catch(()=>({error:"Respuesta inválida"}));if(!r.ok)throw Error(j.error||"Error");return j}
async function load(){try{const r=await fetch("/content.json",{cache:"no-store"});if(!r.ok)throw Error();normalize(await r.json())}catch(e){normalize({});toast("No se pudo leer el contenido guardado.")}render()}
async function login(){const password=$("password").value;if(!password)return toast("Escribe la contraseña.");try{const r=await fetch("/api/admin?a=login",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({password})});const j=await r.json();if(!r.ok)throw Error(j.error||"No se pudo entrar.");st.token=j.token;sessionStorage.setItem("unmask-editor-token",st.token);$("login").hidden=true;$("workspace").hidden=false;await load()}catch(e){toast(e.message)}}
async function save(){try{$("save").disabled=true;$("save").textContent="Guardando…";await api("save",{content:st.content});st.dirty=false;$("save").classList.remove("dirty");toast("Cambios guardados en la rama de esta vista previa.")}catch(e){toast(e.message)}finally{$("save").disabled=false;$("save").textContent="Guardar"}}
function addSection(){const title=$("new-section-name").value.trim();if(!title)return toast("Escribe el nombre de la sección.");st.content.customSections.push({id:"sec-"+Date.now(),title,background:$("new-section-color").value,elements:[]});st.section=st.content.customSections.length-1;st.element=-1;$("new-section-name").value="";$("section-form").hidden=true;mark();render()}
function addElement(){const s=section();if(!s)return;const type=$("new-element-type").value;s.elements.push({id:"el-"+Date.now(),type,content:type==="heading"?"Nuevo título":"",src:"",videoUrl:"",alt:"",style:{fontFamily:type==="heading"?"Special Elite":"Work Sans",fontSize:type==="heading"?32:18,color:"#f8f9fb",background:"transparent"},layout:{desktop:{align:"center",width:"100%"},mobile:{align:"center",width:"100%"}}});st.element=s.elements.length-1;$("element-form").hidden=true;mark();render()}
function move(from,to){const a=section()?.elements;if(!a||to<0||to>=a.length||from===to)return;const x=a.splice(from,1)[0];a.splice(to,0,x);st.element=to;mark();render()}
function render(){
const s=section(),e=el();
$("section-tabs").innerHTML=st.content.customSections.map((x,i)=>'<span class="tab-group"><button class="tab '+(i===st.section?"active":"")+'" data-section="'+i+'">'+esc(x.title)+'</button><button class="tab-order" type="button" data-section-move="'+i+'" data-dir="-1" aria-label="Mover sección hacia arriba" title="Mover arriba" '+(i===0?"disabled":"")+ '>↑</button><button class="tab-order" type="button" data-section-move="'+i+'" data-dir="1" aria-label="Mover sección hacia abajo" title="Mover abajo" '+(i===st.content.customSections.length-1?"disabled":"")+ '>↓</button></span>').join("");
$("section-title").value=s?.title||"";$("section-bg").value=s?.background||"#17163f";$("section-delete").disabled=!s;
$("element-list").innerHTML=(s?.elements||[]).map((x,i)=>'<div class="element-row '+(i===st.element?"chosen":"")+'" draggable="true" data-drag="'+i+'"><button class="drag">⠿</button><button class="element-select" data-select-element="'+i+'">'+esc(types[x.type]||x.type)+' '+(i+1)+'</button><button class="move" data-move="'+i+'" data-dir="-1">↑</button><button class="move" data-move="'+i+'" data-dir="1">↓</button></div>').join("");
$("element-editor").hidden=!e;
if(e){$("element-content-label").textContent=e.type==="heading"?"Título":e.type==="text"?"Texto":e.type==="image"?"Texto alternativo":"Enlace del video";$("element-content").value=e.type==="image"?(e.alt||""):e.type==="video"?(e.videoUrl||""):(e.content||"");$("element-content").hidden=e.type==="image";$("image-upload-row").hidden=e.type!=="image";$("element-options").hidden=e.type==="image"||e.type==="video";$("element-font").value=e.style?.fontFamily||"Work Sans";$("element-size").value=e.style?.fontSize||18;$("element-color").value=e.style?.color||"#f8f9fb";$("element-weight").value=e.style?.fontWeight||"400";$("element-italic").value=e.style?.fontStyle||"normal";$("element-decoration").value=e.style?.textDecoration||"none";$("element-spacing").value=e.style?.letterSpacing||0;$("element-lineheight").value=e.style?.lineHeight||1.4;$("element-shadow").value=e.style?.textShadow||"none";$("lock-element").textContent=e.locked?"Desbloquear":"Bloquear";$("element-bg").value=e.style?.background==="transparent"?"#17163f":(e.style?.background||"#17163f");$("element-align").value=e.layout?.[st.device]?.align||"center";$("element-width").value=e.layout?.[st.device]?.width||"100%";$("element-x").value=e.layout?.[st.device]?.offsetX||0;$("element-y").value=e.layout?.[st.device]?.offsetY||0}
const preview=$("preview");preview.className="preview "+st.device;
if(!s)preview.innerHTML='<p class="empty">Crea una sección para comenzar.</p>';
else{const items=s.elements.map((x,i)=>{const l=x.layout?.[st.device]||{},z=x.style||{};let c="";if(x.type==="heading")c="<h2>"+esc(x.content)+"</h2>";if(x.type==="text")c="<p>"+esc(x.content).replace(/\n/g,"<br>")+"</p>";if(x.type==="image")c=x.src?'<img src="'+esc(x.src)+'" alt="'+esc(x.alt||"")+'">':'<div class="placeholder">Fotografía pendiente</div>';if(x.type==="video"){const m=(x.videoUrl||"").match(/(?:youtu\.be\/|v=|embed\/)([A-Za-z0-9_-]{6,})/);c=m?'<iframe src="https://www.youtube-nocookie.com/embed/'+m[1]+'" title="Video" allowfullscreen></iframe>':'<div class="placeholder">Pega el enlace de un video</div>'}return '<div class="preview-element '+(i===st.element?"selected":"")+'" data-element="'+i+'" style="text-align:'+(l.align||"center")+';width:'+(l.width||"100%")+';font-family:'+esc(z.fontFamily||"Work Sans")+';font-size:'+(Number(z.fontSize)||18)+'px;font-weight:'+(z.fontWeight||"400")+';font-style:'+(z.fontStyle||"normal")+';text-decoration:'+(z.textDecoration||"none")+';letter-spacing:'+(Number(z.letterSpacing)||0)+'px;line-height:'+(Number(z.lineHeight)||1.4)+';text-shadow:'+esc(z.textShadow||"none")+';color:'+esc(z.color||"#f8f9fb")+';background:'+esc(z.background||"transparent")+';transform:translate('+(Number(l.offsetX)||0)+'px,'+(Number(l.offsetY)||0)+'px)">'+c+'</div>'}).join("");preview.innerHTML='<div class="preview-section" style="background:'+esc(s.background||"#17163f")+'"><h3>'+esc(s.title)+'</h3>'+(items||'<p class="empty">Esta sección está vacía. Pulsa + Agregar.</p>')+'</div>'}
$("device-desktop").classList.toggle("active",st.device==="desktop");$("device-mobile").classList.toggle("active",st.device==="mobile");$("device-label").textContent=st.device==="desktop"?"Vista de computadora":"Vista móvil";
}
function update(field,value){
const e=el();if(!e)return;
if(field==="content"||field==="videoUrl"||field==="alt")e[field]=value;
else if(field.indexOf("style.")===0){e.style=e.style||{};e.style[field.slice(6)]=value}
else if(field.indexOf("layout.")===0)layout(e)[field.slice(7)]=value;
mark();
const node=$("preview").querySelector('[data-element="'+st.element+'"]');if(!node)return;
if(field==="content"){const target=node.querySelector("h2,p");if(target)target.textContent=value}
if(field==="videoUrl"){const m=String(value||"").match(/(?:youtu\.be\/|v=|embed\/)([A-Za-z0-9_-]{6,})/);node.innerHTML=m?'<iframe src="https://www.youtube-nocookie.com/embed/'+m[1]+'" title="Video" allowfullscreen></iframe>':'<div class="placeholder">Pega el enlace de un video</div>'}
if(field.indexOf("style.")===0){const k=field.slice(6);node.style[k]=k==="fontSize"||k==="letterSpacing"?Number(value)+"px":value;}
if(field.indexOf("layout.")===0){const l=layout(e);if(field==="layout.offsetX"||field==="layout.offsetY")node.style.transform="translate("+(Number(l.offsetX)||0)+"px,"+(Number(l.offsetY)||0)+"px)";else if(field==="layout.align")node.style.textAlign=value;else node.style[field.slice(7)]=value}
if(field==="layout.offsetX")$("element-x").value=value;if(field==="layout.offsetY")$("element-y").value=value;
}
async function upload(file){if(!file)return;try{toast("Subiendo fotografía…");const b=await createImageBitmap(file),k=Math.min(1,1400/b.width),c=document.createElement("canvas");c.width=Math.round(b.width*k);c.height=Math.round(b.height*k);c.getContext("2d").drawImage(b,0,0,c.width,c.height);const data=c.toDataURL("image/jpeg",.82).split(",")[1];const r=await api("upload",{name:file.name.replace(/\.[^.]+$/,""),data});el().src=r.path;mark();render();toast("Fotografía cargada.")}catch(e){toast(e.message)}}
$("login-button").onclick=login;$("password").onkeydown=e=>{if(e.key==="Enter")login()};
$("logout").onclick=()=>{if(st.dirty&&!confirm("Hay cambios sin guardar. ¿Salir?"))return;sessionStorage.removeItem("unmask-editor-token");st.token="";$("workspace").hidden=true;$("login").hidden=false};
$("save").onclick=save;$("add-section-open").onclick=()=>$("section-form").hidden=!$("section-form").hidden;$("add-section-confirm").onclick=addSection;$("add-section-cancel").onclick=()=>$("section-form").hidden=true;$("add-element-open").onclick=()=>$("element-form").hidden=!$("element-form").hidden;$("add-element-confirm").onclick=addElement;$("add-element-cancel").onclick=()=>$("element-form").hidden=true;
$("section-tabs").onclick=e=>{const moveButton=e.target.closest("[data-section-move]");if(moveButton){const from=Number(moveButton.dataset.sectionMove),to=from+Number(moveButton.dataset.dir);if(to>=0&&to<st.content.customSections.length){const item=st.content.customSections.splice(from,1)[0];st.content.customSections.splice(to,0,item);st.section=to;st.element=-1;mark();render()}return}const b=e.target.closest("[data-section]");if(!b)return;st.section=Number(b.dataset.section);st.element=-1;render()};
$("element-list").onclick=e=>{const b=e.target.closest("[data-select-element]");if(b){st.element=Number(b.dataset.selectElement);render();return}const m=e.target.closest("[data-move]");if(m)move(Number(m.dataset.move),Number(m.dataset.move)+Number(m.dataset.dir))};
$("element-list").ondragstart=e=>{const n=e.target.closest("[data-drag]");if(n){st.drag=Number(n.dataset.drag);e.dataTransfer.effectAllowed="move"}};$("element-list").ondragover=e=>{if(e.target.closest("[data-drag]"))e.preventDefault()};$("element-list").ondrop=e=>{const n=e.target.closest("[data-drag]");if(n){e.preventDefault();move(st.drag,Number(n.dataset.drag))}};
$("preview").onclick=e=>{const n=e.target.closest("[data-element]");if(n){st.element=Number(n.dataset.element);render()}};$("preview").ondragstart=e=>{const n=e.target.closest("[data-element]");if(n){st.drag=Number(n.dataset.element);e.dataTransfer.effectAllowed="move"}};$("preview").ondragover=e=>{if(e.target.closest("[data-element]"))e.preventDefault()};$("preview").ondrop=e=>{const n=e.target.closest("[data-element]");if(n){e.preventDefault();move(st.drag,Number(n.dataset.element))}};
$("section-title").oninput=e=>{if(section()){section().title=e.target.value;mark();const tab=$("section-tabs").children[st.section];if(tab)tab.textContent=e.target.value;const h=$("preview").querySelector(".preview-section>h3");if(h)h.textContent=e.target.value}};$("section-bg").oninput=e=>{if(section()){section().background=e.target.value;mark();const h=$("preview").querySelector(".preview-section");if(h)h.style.background=e.target.value}};
$("duplicate-element").onclick=()=>{const s=section(),e=el();if(!s||!e)return;const copy=JSON.parse(JSON.stringify(e));copy.id="el-"+Date.now();s.elements.splice(st.element+1,0,copy);st.element++;mark();render()};$("delete-element").onclick=()=>{const s=section();if(!s||!el())return;s.elements.splice(st.element,1);st.element=-1;mark();render()};$("lock-element").onclick=()=>{const e=el();if(!e)return;e.locked=!e.locked;mark();render()};$("align-center").onclick=()=>{const e=el();if(!e)return;layout(e).align="center";mark();render()};$("section-delete").onclick=()=>{if(!section()||!confirm("¿Eliminar esta sección y todo su contenido?"))return;st.content.customSections.splice(st.section,1);st.section=Math.max(0,st.section-1);st.element=-1;mark();render()};
$("element-content").oninput=e=>update(el()?.type==="video"?"videoUrl":el()?.type==="image"?"alt":"content",e.target.value);$("element-font").onchange=e=>update("style.fontFamily",e.target.value);$("element-size").oninput=e=>update("style.fontSize",Number(e.target.value));$("element-color").oninput=e=>update("style.color",e.target.value);$("element-bg").oninput=e=>update("style.background",e.target.value);$("element-weight").onchange=e=>update("style.fontWeight",e.target.value);$("element-italic").onchange=e=>update("style.fontStyle",e.target.value);$("element-decoration").onchange=e=>update("style.textDecoration",e.target.value);$("element-spacing").oninput=e=>update("style.letterSpacing",Number(e.target.value));$("element-lineheight").oninput=e=>update("style.lineHeight",Number(e.target.value));$("element-shadow").onchange=e=>update("style.textShadow",e.target.value);$("element-align").onchange=e=>update("layout.align",e.target.value);$("element-width").onchange=e=>update("layout.width",e.target.value);$("element-x").oninput=e=>update("layout.offsetX",Number(e.target.value));$("element-y").oninput=e=>update("layout.offsetY",Number(e.target.value));$("image-file").onchange=e=>upload(e.target.files?.[0]);$("device-desktop").onclick=()=>{st.device="desktop";render()};$("device-mobile").onclick=()=>{st.device="mobile";render()};

function enableTouchReorder(container,selector,key){
let origin=-1;
container.addEventListener("pointerdown",function(e){
if(e.pointerType!=="touch")return;
const item=e.target.closest(selector);if(!item)return;
origin=Number(item.dataset[key]);if(!Number.isFinite(origin))return;
if(item.setPointerCapture)item.setPointerCapture(e.pointerId);
});
container.addEventListener("pointerup",function(e){
if(origin<0)return;
const target=document.elementFromPoint(e.clientX,e.clientY);
const item=target&&target.closest(selector);
if(item){const destination=Number(item.dataset[key]);if(Number.isFinite(destination))move(origin,destination)}
origin=-1;
});
container.addEventListener("pointercancel",function(){origin=-1});
}
enableTouchReorder($("element-list"),"[data-drag]","drag");
let pointerMove=null;
$("preview").addEventListener("pointerdown",function(e){
const n=e.target.closest("[data-element]");if(!n||e.button!==0)return;
st.element=Number(n.dataset.element);const l=layout(el());
if(el()?.locked)return;pointerMove={id:e.pointerId,x:e.clientX,y:e.clientY,offsetX:Number(l.offsetX)||0,offsetY:Number(l.offsetY)||0,node:n};
if(n.setPointerCapture)n.setPointerCapture(e.pointerId);e.preventDefault();
});
$("preview").addEventListener("pointermove",function(e){
if(!pointerMove||pointerMove.id!==e.pointerId)return;
const l=layout(el());l.offsetX=Math.max(-180,Math.min(180,Math.round(pointerMove.offsetX+e.clientX-pointerMove.x)));l.offsetY=Math.max(-180,Math.min(180,Math.round(pointerMove.offsetY+e.clientY-pointerMove.y)));
pointerMove.node.style.transform="translate("+l.offsetX+"px,"+l.offsetY+"px)";
$("element-x").value=l.offsetX;$("element-y").value=l.offsetY;mark();
});
function finishPointer(e){if(!pointerMove||pointerMove.id!==e.pointerId)return;pointerMove=null;render()}
$("preview").addEventListener("pointerup",finishPointer);$("preview").addEventListener("pointercancel",finishPointer);
try{st.token=sessionStorage.getItem("unmask-editor-token")||"";if(st.token){$("login").hidden=true;$("workspace").hidden=false;load()}}catch(e){}
})();