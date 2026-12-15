const crypto=require("crypto"),env=process.env;
const branch=env.VERCEL_ENV==="preview"?(env.VERCEL_GIT_COMMIT_REF||env.GITHUB_BRANCH||"main"):(env.GITHUB_BRANCH||"main");
const secret=env.SESSION_SECRET||crypto.createHash("sha256").update("unmask:"+(env.ADMIN_PASSWORD||"")).digest("hex");
const sign=v=>crypto.createHmac("sha256",secret).update(v).digest("hex");
const digest=v=>crypto.createHash("sha256").update(String(v)).digest();
const safe=(a,b)=>crypto.timingSafeEqual(digest(a),digest(b));
const valid=t=>{const [e,s]=String(t||"").split(".");return Boolean(e&&s&&Number(e)>Date.now()&&safe(s,sign(e)))};
async function put(path,b64,message){
const url="https://api.github.com/repos/"+env.GITHUB_REPO+"/contents/"+path.split("/").map(encodeURIComponent).join("/");
const headers={Authorization:"Bearer "+env.GITHUB_TOKEN,"User-Agent":"UNMASK-visual-editor",Accept:"application/vnd.github+json"};
const old=await fetch(url+"?ref="+encodeURIComponent(branch),{headers}),sha=old.ok?(await old.json()).sha:undefined;
const r=await fetch(url,{method:"PUT",headers,body:JSON.stringify({message,content:b64,branch,sha})});
if(!r.ok){const j=await r.json().catch(()=>({}));throw Error("GitHub no pudo guardar ("+r.status+"): "+(j.message||"error de escritura"))}
}
module.exports=async(req,res)=>{
res.setHeader("Cache-Control","no-store, max-age=0");
if(req.method!=="POST")return res.status(405).json({error:"Usa POST"});
if(env.VERCEL_ENV!=="preview"||!branch||branch==="main")return res.status(403).json({error:"El administrador solo puede guardar cambios desde una vista previa de una rama de trabajo."});
try{
const b=typeof req.body==="string"?JSON.parse(req.body||"{}"):(req.body||{}),a=req.query.a;
if(!env.ADMIN_PASSWORD||!env.GITHUB_TOKEN||!env.GITHUB_REPO)return res.status(500).json({error:"Faltan ADMIN_PASSWORD, GITHUB_TOKEN o GITHUB_REPO en Vercel."});
if(a==="login"){if(!safe(b.password||"",env.ADMIN_PASSWORD)){await new Promise(r=>setTimeout(r,800));return res.status(401).json({error:"Contraseña incorrecta."})}const e=String(Date.now()+12*60*60*1000);return res.json({token:e+"."+sign(e)})}
if(!valid(b.token))return res.status(401).json({error:"Sesión expirada. Vuelve a entrar."});
if(a==="save"){if(!b.content||typeof b.content!=="object"||Array.isArray(b.content))return res.status(400).json({error:"Contenido inválido."});const txt=JSON.stringify(b.content,null,2);if(txt.length>200000)return res.status(413).json({error:"El contenido supera el límite permitido."});await put("content.json",Buffer.from(txt,"utf8").toString("base64"),"Actualizar contenido desde el editor visual UNMASK");return res.json({ok:true,branch})}
if(a==="upload"){if(typeof b.data!=="string"||b.data.length>4.2e6)return res.status(400).json({error:"La imagen está vacía o supera el límite permitido."});const name=(String(b.name||"imagen").toLowerCase().replace(/[^a-z0-9-]+/g,"-").slice(0,45)||"imagen");const path="img/"+Date.now()+"-"+name+".jpg";await put(path,b.data,"Subir imagen desde el editor visual UNMASK");return res.json({path})}
return res.status(404).json({error:"Acción desconocida."});
}catch(e){return res.status(500).json({error:String(e.message||e)})}
};