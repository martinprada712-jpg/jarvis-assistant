
const $=id=>document.getElementById(id),log=$("log"),state=$("state"),hint=$("hint"),notice=$("notice"),reactor=document.querySelector(".reactor");
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
const endpoint=window.JARVIS_API_ENDPOINT;
let rec;
const STORAGE_KEY="jarvis_conversation_v1";
let history=[];
try{const saved=JSON.parse(sessionStorage.getItem(STORAGE_KEY)||"[]");if(Array.isArray(saved))history=saved.filter(m=>m&&["user","assistant"].includes(m.role)&&typeof m.content==="string").slice(-12)}catch(e){}
function line(who,msg){const p=document.createElement("p");p.className="line "+(who==="Tú"?"user":"jarvis");p.textContent=who+": "+msg;log.appendChild(p);log.scrollTop=log.scrollHeight}
function say(msg){if(!("speechSynthesis"in window))return;speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(msg);u.lang="es-ES";u.rate=.92;u.pitch=.85;speechSynthesis.speak(u)}
function local(q){q=q.toLowerCase();if(q.includes("hora"))return "La hora es "+new Date().toLocaleTimeString("es-CO",{hour:"2-digit",minute:"2-digit"});if(q.includes("fecha")||q.includes("día es"))return "Hoy es "+new Date().toLocaleDateString("es-CO",{weekday:"long",year:"numeric",month:"long",day:"numeric"});if(q.includes("hola"))return "Saludos. Estoy a su disposición.";if(q.includes("quién eres")||q.includes("que eres"))return "Soy JARVIS, su asistente personal.";if(q.includes("ayuda")||q.includes("puedes hacer"))return "Puedo conversar, explicar temas y ayudarte con distintas tareas. También tengo algunas funciones locales.";return "Ahora mismo no puedo acceder al servidor. Comprueba tu conexión e inténtalo de nuevo."}
async function answer(q){
 q=q.trim();if(!q)return;
 line("Tú",q);state.textContent="PROCESANDO";hint.textContent="Consultando y recordando el contexto";
 history.push({role:"user",content:q});history=history.slice(-12);
 let reply=local(q);
 if(endpoint){try{
  const r=await fetch(endpoint,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({message:q,history})});
  const d=await r.json();if(!r.ok)throw Error(d.error||"Error del servidor");
  reply=d.reply||reply;
 }catch(e){reply="No pude conectar con el servidor. "+(e.message||"Inténtalo de nuevo.")}}
 history.push({role:"assistant",content:reply});history=history.slice(-12);
 try{sessionStorage.setItem(STORAGE_KEY,JSON.stringify(history))}catch(e){}
 line("JARVIS",reply);say(reply);state.textContent="EN ESPERA";hint.textContent="Pulsa para hablar";
}
$("talk").onclick=()=>{if(!SR){notice.textContent="Este navegador no admite reconocimiento de voz. Prueba Chrome actualizado.";return}if(!window.isSecureContext){notice.textContent="El micrófono requiere HTTPS.";return}rec=new SR();rec.lang="es-CO";rec.onstart=()=>{state.textContent="ESCUCHANDO";hint.textContent="Le estoy escuchando";reactor.classList.add("active")};rec.onresult=e=>answer(e.results[0][0].transcript);rec.onerror=e=>{notice.textContent="No se pudo reconocer la voz: "+e.error;state.textContent="EN ESPERA";reactor.classList.remove("active")};rec.onend=()=>reactor.classList.remove("active");rec.start()};
$("stop").onclick=()=>{if(rec)rec.stop();if("speechSynthesis"in window)speechSynthesis.cancel();state.textContent="EN ESPERA";hint.textContent="Pulsa para hablar"};
if("serviceWorker"in navigator&&window.isSecureContext)addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
