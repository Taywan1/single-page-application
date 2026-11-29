/* Recursos HTML5 usados: Pointer Events (arrastar para concluir/excluir), Notifications (lembretes),
   Vibration e Web Audio (feedback), Geolocation (local da tarefa), Web Share, Clipboard,
   File API (importar), SpeechSynthesis (ler pendentes). */
const $=s=>document.querySelector(s),
esc=s=>s.replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])),
ic=d=>`<svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" aria-hidden="true"><path d="${d}"/></svg>`,
I={add:"M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z",
del:"M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z",
share:"M18 16.08c-.76 0-1.44.3-1.96.77L8.91 12.7c.05-.23.09-.46.09-.7s-.04-.47-.09-.7l7.05-4.11c.54.5 1.25.81 2.04.81 1.66 0 3-1.34 3-3s-1.34-3-3-3-3 1.34-3 3c0 .24.04.47.09.7L8.04 9.81C7.5 9.31 6.79 9 6 9c-1.66 0-3 1.34-3 3s1.34 3 3 3c.79 0 1.5-.31 2.04-.81l7.12 4.16c-.05.21-.08.43-.08.65 0 1.61 1.31 2.92 2.92 2.92s2.92-1.31 2.92-2.92-1.31-2.92-2.92-2.92z",
more:"M12 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z",
vol:"M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z",
copy:"M16 1H4c-1.1 0-2 .9-2 2v14h2V3h12V1zm3 4H8c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h11c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm0 16H8V7h11v14z",
down:"M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z",
up:"M9 16h6v-6h4l-7-7-7 7h4zm-4 2h14v2H5z",note:"M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z"};
let tasks=[],filter="all",timers={},snT,ac,prev=-1,lastNew=0;
const RM=()=>matchMedia("(prefers-reduced-motion: reduce)").matches;
let prefs={music:true,fx:true};try{Object.assign(prefs,JSON.parse(localStorage.getItem("prefs")||"{}"))}catch{}
try{tasks=JSON.parse(localStorage.getItem("tarefas")||"[]")}catch{}
const save=()=>{try{localStorage.setItem("tarefas",JSON.stringify(tasks))}catch{}},
nid=()=>1+tasks.reduce((m,t)=>Math.max(m,t.id),0),
fmt=d=>new Date(d).toLocaleString("pt-BR",{dateStyle:"short",timeStyle:"short"}),
vib=p=>navigator.vibrate&&navigator.vibrate(p),
listText=()=>tasks.length?"Minhas tarefas:\n"+tasks.map(t=>`${t.done?"[x]":"[ ]"} ${t.text}${t.due?" ("+fmt(t.due)+")":""}`).join("\n"):"";

function toast(m,ms=3200,a){
  const e=$("#sn");e.textContent=m;
  if(a){const b=document.createElement("button");b.textContent=a.l;b.onclick=a.f;e.append(b)}
  e.classList.add("on");clearTimeout(snT);snT=setTimeout(()=>e.classList.remove("on"),ms);
}
function beep(f){if(!prefs.fx)return;try{ac=ac||new AudioContext();ac.resume();const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=f;g.gain.value=.08;o.connect(g).connect(ac.destination);o.start();o.stop(ac.currentTime+.15)}catch{}}

function render(){
  const open=tasks.filter(t=>!t.done).length;
  $("#sub").textContent=tasks.length?`${open} pendente${open==1?"":"s"} de ${tasks.length}`:"Nenhuma tarefa ainda";
  const dn=tasks.length-open;
  $("#hn").textContent=dn;$("#ht").textContent="/ "+tasks.length;
  $("#hs").textContent=!tasks.length?"Adicione sua primeira tarefa":dn==tasks.length?"Tudo concluído. Bom trabalho!":"tarefas concluídas";
  if(dn!==prev){prev=dn;const nm=$(".num");nm.classList.remove("bump");void nm.offsetWidth;nm.classList.add("bump")}
  window.__prog={done:dn,total:tasks.length};
  dispatchEvent(new CustomEvent("progress",{detail:window.__prog}));
  const l=tasks.filter(t=>filter=="all"||(filter=="open")==!t.done);
  $("#list").innerHTML=l.length?l.map(t=>`<div class="t${t.done?" d":""}${t.id===lastNew?" pop":""}" data-id="${t.id}"><input type="checkbox" ${t.done?"checked":""} aria-label="Concluir: ${esc(t.text)}"><div class="tx"><b>${esc(t.text)}</b>${t.due||t.geo?`<div class="meta">${t.due?`<span${!t.done&&new Date(t.due)<Date.now()?' class="late"':""}>Lembrete: ${fmt(t.due)}</span>`:""}${t.geo?`<a href="https://maps.google.com/?q=${t.geo[0]},${t.geo[1]}" target="_blank" rel="noopener">Ver no mapa</a>`:""}</div>`:""}</div><button class="ib del" aria-label="Excluir tarefa">${ic(I.del)}</button></div>`).join(""):`<p class="empty">${tasks.length?"Nenhuma tarefa neste filtro.":"Toque em Nova tarefa para começar.<br>Arraste uma tarefa para a direita para concluir ou para a esquerda para excluir."}</p>`;
  lastNew=0;
  document.querySelectorAll(".chip").forEach(c=>c.setAttribute("aria-pressed",c.dataset.f==filter));
}

function sched(t){
  clearTimeout(timers[t.id]);
  const ms=new Date(t.due)-Date.now();
  if(t.done||!t.due||!(ms>0)||ms>2**31-1)return;
  timers[t.id]=setTimeout(()=>alarm(t),ms);
}
function alarm(t){
  vib([200,100,200]);beep(740);toast("Lembrete: "+t.text);
  try{if(Notification.permission=="granted")new Notification("Lembrete de tarefa",{body:t.text})}catch{}
}
function toggle(id){
  const t=tasks.find(x=>x.id==id);if(!t)return;
  t.done=!t.done;save();sched(t);vib(30);beep(t.done?880:520);
  if(t.done)dispatchEvent(new Event("celebrate"));
  const el=document.querySelector(`.t[data-id="${id}"]`);
  if(filter!="all"&&el&&!RM()){el.classList.add("out");setTimeout(render,300)}else render();
}
function remove(id){
  const i=tasks.findIndex(t=>t.id==id);if(i<0)return;
  const t=tasks[i],el=document.querySelector(`.t[data-id="${id}"]`),
  undo=()=>{tasks.splice(Math.min(i,tasks.length),0,t);lastNew=t.id;save();render();sched(t);$("#sn").classList.remove("on")},
  run=()=>{const k=tasks.findIndex(x=>x.id==id);if(k<0)return;tasks.splice(k,1);clearTimeout(timers[id]);save();render();toast("Tarefa excluída",5000,{l:"Desfazer",f:undo})};
  vib([20,40,20]);
  if(el&&!RM()){el.classList.add("out");setTimeout(run,300)}else run();
}

/* Geolocation */
let geoErr=0;
const getPos=()=>new Promise(r=>{
  if(!navigator.geolocation)return r(null);
  navigator.geolocation.getCurrentPosition(p=>r([+p.coords.latitude.toFixed(5),+p.coords.longitude.toFixed(5)]),e=>{geoErr=e.code;r(null)},{timeout:10000});
});

const dNew=$("#dNew"),dMenu=$("#dMenu");
$("#add").onclick=()=>{$("#f").reset();dNew.showModal();$("#tx").focus()};
$("#cancel").onclick=()=>dNew.close();
$("#f").addEventListener("submit",async e=>{
  e.preventDefault();
  const t={id:nid(),text:$("#tx").value.trim(),done:false,due:$("#due").value,geo:null};
  if(!t.text)return;
  $("#ok").disabled=true;$("#ok").textContent=$("#geo").checked?"Obtendo localização…":"Salvando…";
  if(t.due&&"Notification" in window&&Notification.permission=="default"){try{await Notification.requestPermission()}catch{}}
  const wantGeo=$("#geo").checked;
  if(wantGeo){geoErr=0;t.geo=await getPos()}
  tasks.unshift(t);lastNew=t.id;save();render();sched(t);dNew.close();$("#ok").disabled=false;$("#ok").textContent="Salvar tarefa";vib(20);
  if(wantGeo&&!t.geo)toast("Tarefa salva sem localização: "+({1:"permissão negada",2:"localização indisponível neste navegador",3:"tempo esgotado"}[geoErr]||"recurso indisponível"),5000);
});

/* Lista: marcar, excluir e arrastar (Pointer Events) */
const L=$("#list");let el=null,sx=0,dx=0;
L.addEventListener("change",e=>toggle(+e.target.closest(".t").dataset.id));
L.addEventListener("click",e=>{if(e.target.closest(".del"))remove(+e.target.closest(".t").dataset.id)});
L.addEventListener("pointerdown",e=>{
  const t=e.target.closest(".t");
  if(!t||e.target.closest("button,a,input"))return;
  el=t;sx=e.clientX;dx=0;t.classList.add("drag");t.setPointerCapture(e.pointerId);
});
L.addEventListener("pointermove",e=>{
  if(!el)return;
  dx=e.clientX-sx;el.dataset.dir=dx>0?"r":"l";el.style.transform=`translateX(${dx}px)`;el.style.opacity=1-Math.min(Math.abs(dx),200)/400;
});
const drop=act=>{
  if(!el)return;
  const id=+el.dataset.id,x=dx;
  const e=el;el=null;e.classList.remove("drag");
  if(act&&x<-90)return remove(id);
  e.style.transform=e.style.opacity="";delete e.dataset.dir;
  if(act&&x>90)toggle(id);
};
L.addEventListener("pointerup",()=>drop(true));
L.addEventListener("pointercancel",()=>drop(false));

document.querySelectorAll(".chip").forEach(c=>c.onclick=()=>{filter=c.dataset.f;render()});

/* Web Share e Clipboard */
async function copy(){
  const text=listText();
  if(!text)return toast("Não há tarefas para copiar");
  try{await navigator.clipboard.writeText(text);toast("Lista copiada!")}catch{toast("Não foi possível copiar")}
}
$("#share").onclick=async()=>{
  const text=listText();
  if(!text)return toast("Não há tarefas para compartilhar");
  if(!navigator.share)return copy();
  try{await navigator.share({title:"Minhas tarefas",text})}catch(e){if(e.name!="AbortError")toast("Compartilhamento indisponível")}
};
$("#cp").onclick=()=>{dMenu.close();copy()};

/* SpeechSynthesis: prefere voz feminina em pt-BR, mais suave e pausada */
const FEM=/francisca|luciana|maria|vit[oó]ria|camila|fernanda|google portugu[eê]s do brasil|female|feminina/i;
function voz(){
  const v=speechSynthesis.getVoices().filter(x=>/^pt/i.test(x.lang));
  return v.find(x=>/^pt-BR/i.test(x.lang)&&FEM.test(x.name))||v.find(x=>FEM.test(x.name))||v.find(x=>/^pt-BR/i.test(x.lang))||null;
}
$("#speak").onclick=()=>{
  if(!("speechSynthesis" in window))return toast("Voz não suportada neste navegador");
  speechSynthesis.cancel();
  const p=tasks.filter(t=>!t.done),
  msg=p.length?`Você tem ${p.length} tarefa${p.length>1?"s":""} pendente${p.length>1?"s":""}. `+p.map((t,i)=>`${i+1}. ${t.text}`).join(". "):"Você não tem tarefas pendentes.",
  u=new SpeechSynthesisUtterance(msg);
  u.lang="pt-BR";const vz=voz();if(vz)u.voice=vz;
  u.pitch=1.12;u.rate=.92;
  u.onstart=()=>window.Music?.duck(true);u.onend=u.onerror=()=>window.Music?.duck(false);
  speechSynthesis.speak(u);
};

/* Menu, exportar e File API (importar) */
$("#more").onclick=()=>dMenu.showModal();
dMenu.addEventListener("click",e=>{if(e.target==dMenu)dMenu.close()});
$("#exp").onclick=()=>{
  dMenu.close();
  const a=document.createElement("a");
  a.href=URL.createObjectURL(new Blob([JSON.stringify(tasks,null,1)],{type:"application/json"}));
  a.download="tarefas.json";a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
};
$("#imp").onclick=()=>{dMenu.close();$("#file").click()};
$("#file").onchange=async e=>{
  const f=e.target.files[0];if(!f)return;
  try{
    const d=JSON.parse(await f.text());
    if(!Array.isArray(d))throw 0;
    let n=0;
    d.forEach(o=>{
      if(o&&typeof o.text=="string"&&o.text.trim()){
        tasks.push({id:nid(),text:o.text.trim().slice(0,120),done:!!o.done,
          due:o.due&&!isNaN(new Date(o.due))?String(o.due):"",
          geo:Array.isArray(o.geo)&&o.geo.length==2&&o.geo.every(Number.isFinite)?o.geo:null});
        n++;
      }
    });
    save();render();tasks.forEach(sched);toast(n+" tarefa(s) importada(s)");
  }catch{toast("Arquivo inválido. Use um .json exportado por este app.")}
  e.target.value="";
};

document.querySelectorAll("[data-i]").forEach(e=>e.insertAdjacentHTML("afterbegin",ic(I[e.dataset.i])));
render();tasks.forEach(sched);

/* Ripple (MD3) */
document.addEventListener("pointerdown",e=>{
  const b=e.target.closest(".ib,.fab,.chip,.tb,.mi");if(!b)return;
  const r=b.getBoundingClientRect(),s=Math.max(r.width,r.height)*2,o=document.createElement("span");
  o.className="ripple";
  o.style.cssText=`width:${s}px;height:${s}px;left:${e.clientX-r.left-s/2}px;top:${e.clientY-r.top-s/2}px`;
  b.appendChild(o);o.onanimationend=()=>o.remove();
});

/* Sons: música de fundo, efeitos e toque no objeto 3D */
function chime(){
  if(!prefs.fx)return;
  try{
    ac=ac||new AudioContext();ac.resume();
    const n=[523.25,587.33,659.25,783.99,880][Math.random()*5|0],t=ac.currentTime;
    [[n,.09],[n*2,.035]].forEach(([f,g])=>{
      const o=ac.createOscillator(),e=ac.createGain();
      o.frequency.setValueAtTime(f*.97,t);o.frequency.exponentialRampToValueAtTime(f,t+.06);
      e.gain.setValueAtTime(g,t);e.gain.exponentialRampToValueAtTime(.0001,t+.7);
      o.connect(e).connect(ac.destination);o.start(t);o.stop(t+.75);
    });
  }catch{}
}
let gest=false;
const savePrefs=()=>{try{localStorage.setItem("prefs",JSON.stringify(prefs))}catch{}},
sync=()=>(gest&&prefs.music&&!document.hidden)?window.Music?.start():window.Music?.stop(),
lab=()=>{$("#mu .lb").textContent="Música de fundo: "+(prefs.music?"ligada":"desligada");$("#fx .lb").textContent="Efeitos sonoros: "+(prefs.fx?"ligados":"desligados")},
first=()=>{gest=true;sync()};
$("#mu").onclick=()=>{prefs.music=!prefs.music;gest=true;savePrefs();lab();sync()};
$("#fx").onclick=()=>{prefs.fx=!prefs.fx;savePrefs();lab();chime()};
$("#clr").onclick=()=>{
  dMenu.close();const n=tasks.filter(t=>t.done).length;
  if(!n)return toast("Nenhuma tarefa concluída");
  tasks=tasks.filter(t=>!t.done);save();render();toast(n+" tarefa(s) removida(s)");
};
$("#c3d").addEventListener("click",()=>{chime();vib(10)});
addEventListener("click",first,{once:true});addEventListener("keydown",first,{once:true});
document.addEventListener("visibilitychange",sync);
lab();
