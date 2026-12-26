

const $=s=>document.querySelector(s);
const $$=s=>document.querySelectorAll(s);
const KEY="horizonte2027_data";
const DB="Horizonte2027DB";
const today=()=>new Date().toISOString().slice(0,10);
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
let data={goals:[],events:[],habits:[],journal:[]};
let photos=[];
let selectedDate=today();
let calendarDate=new Date(2027,0,1);

function load(){
try{const saved=JSON.parse(localStorage.getItem(KEY));if(saved)data={...data,...saved}}catch(e){toast("Não foi possível carregar os dados.")}}
function save(){try{localStorage.setItem(KEY,JSON.stringify(data))}catch(e){toast("Armazenamento cheio. Exporta os teus dados.")}}
function toast(msg){
const el=document.createElement("div");el.className="toast";el.textContent=msg;$("#toast-container").append(el);setTimeout(()=>el.remove(),3000);
}
function openModal(id){const el=$("#"+id);if(el)el.classList.add("show")}
function closeModal(id){const el=$("#"+id);if(el)el.classList.remove("show")}
function resetForm(id){const f=$("#"+id);if(f)f.reset();const hidden=f?.querySelector('input[type="hidden"]');if(hidden)hidden.value=""}
function dateText(d){if(!d)return "Sem data";return new Date(d+"T12:00:00").toLocaleDateString("pt-AO",{day:"2-digit",month:"short",year:"numeric"})}
function empty(msg){return `<div class="empty-state"><i class="fa-regular fa-folder-open"></i>${esc(msg)}</div>`}
function page(name){
$$(".page").forEach(p=>p.classList.toggle("active",p.id==="page-"+name));
$$(".nav-item").forEach(a=>a.classList.toggle("active",a.dataset.page===name));
$(".sidebar").classList.remove("open");
window.scrollTo({top:0,behavior:"smooth"});
}
document.addEventListener("click",e=>{
const nav=e.target.closest("[data-page]");
if(nav){e.preventDefault();page(nav.dataset.page)}
const close=e.target.closest("[data-close]");
if(close)closeModal(close.dataset.close);
if(e.target.classList.contains("modal"))e.target.classList.remove("show");
});
$("#menu-toggle").addEventListener("click",()=>$(".sidebar").classList.toggle("open"));

function setTheme(dark){
document.body.classList.toggle("dark",dark);
localStorage.setItem("horizonte2027_theme",dark?"dark":"light");
const icon=$("#theme-toggle i");
if(icon)icon.className=dark?"fa-solid fa-sun":"fa-solid fa-moon";
}
function toggleTheme(){setTheme(!document.body.classList.contains("dark"))}
$("#theme-toggle").addEventListener("click",toggleTheme);
$("#settings-theme-toggle").addEventListener("click",toggleTheme);
setTheme(localStorage.getItem("horizonte2027_theme")==="dark");

function goalForm(g={}){
resetForm("goal-form");
$("#goal-modal-title").textContent=g.id?"Editar meta":"Nova meta";
$("#goal-id").value=g.id||"";
$("#goal-title").value=g.title||"";
$("#goal-description").value=g.description||"";
$("#goal-category").value=g.category||"Pessoal";
$("#goal-date").value=g.date||"";
$("#goal-priority").value=g.priority||"Média";
openModal("goal-modal");
}
$("#add-goal-btn").addEventListener("click",()=>goalForm());
$("#dashboard-add-goal").addEventListener("click",()=>goalForm());

$("#goal-form").addEventListener("submit",e=>{
e.preventDefault();
const id=$("#goal-id").value;
const old=data.goals.find(g=>g.id===id);
const goal={id:id||uid(),title:$("#goal-title").value.trim(),description:$("#goal-description").value.trim(),category:$("#goal-category").value,date:$("#goal-date").value,priority:$("#goal-priority").value,done:old?.done||false,created:old?.created||today()};
if(!goal.title)return;
if(old)Object.assign(old,goal);else data.goals.push(goal);
save();closeModal("goal-modal");render();toast(old?"Meta atualizada.":"Meta criada.");
});

function deleteItem(type,id){
if(!confirm("Tens a certeza de que queres apagar este registo?"))return;
data[type]=data[type].filter(x=>x.id!==id);save();render();toast("Registo apagado.");
}
function goalHTML(g){
const pct=g.done?100:0;
return `<article class="goal-card"><div class="goal-info"><small>${esc(g.category)} · ${esc(g.priority)} prioridade</small><h4>${esc(g.title)}</h4><p>${esc(g.description||"Sem descrição")}</p><small>${dateText(g.date)}</small><div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div></div><div class="goal-actions"><button data-action="done-goal" data-id="${g.id}" title="Concluir"><i class="fa-solid fa-check"></i></button><button data-action="edit-goal" data-id="${g.id}" title="Editar"><i class="fa-solid fa-pen"></i></button><button data-action="delete-goal" data-id="${g.id}" title="Apagar"><i class="fa-solid fa-trash"></i></button></div></article>`;
}
function renderGoals(){
const q=($("#goal-search")?.value||"").toLowerCase();
const filter=$("#goal-filter")?.value||"all";
let list=data.goals.filter(g=>g.title.toLowerCase().includes(q)||g.category.toLowerCase().includes(q));
if(filter==="active")list=list.filter(g=>!g.done);
if(filter==="completed")list=list.filter(g=>g.done);
$("#goals-list").innerHTML=list.length?list.map(goalHTML).join(""):empty("Ainda não existem metas nesta lista.");
const active=data.goals.filter(g=>!g.done);
$("#dashboard-goals").innerHTML=active.length?active.slice(0,4).map(goalHTML).join(""):empty("Adiciona a tua primeira meta.");
}
$("#goal-search").addEventListener("input",renderGoals);
$("#goal-filter").addEventListener("change",renderGoals);

$("#goals-list").addEventListener("click",goalActions);
$("#dashboard-goals").addEventListener("click",goalActions);
function goalActions(e){
const b=e.target.closest("[data-action]");if(!b)return;
const id=b.dataset.id,g=data.goals.find(x=>x.id===id);if(!g)return;
if(b.dataset.action==="edit-goal")goalForm(g);
if(b.dataset.action==="delete-goal")deleteItem("goals",id);
if(b.dataset.action==="done-goal"){g.done=!g.done;save();render();toast(g.done?"Meta concluída!":"Meta reaberta.")}
}

function eventForm(){
resetForm("event-form");openModal("event-modal");
}
$("#add-event-btn").addEventListener("click",eventForm);
$("#event-form").addEventListener("submit",e=>{
e.preventDefault();
data.events.push({id:uid(),title:$("#event-title").value.trim(),date:$("#event-date").value,description:$("#event-description").value.trim()});
save();closeModal("event-modal");render();toast("Evento guardado.");
});
function eventHTML(ev){
return `<div class="event-card"><div><h4>${esc(ev.title)}</h4><small>${dateText(ev.date)}</small><p>${esc(ev.description||"")}</p></div><div class="card-actions"><button data-action="delete-event" data-id="${ev.id}" title="Apagar"><i class="fa-solid fa-trash"></i></button></div></div>`;
}
$("#dashboard-events").addEventListener("click",eventActions);
$("#month-events").addEventListener("click",eventActions);
function eventActions(e){
const b=e.target.closest('[data-action="delete-event"]');if(b)deleteItem("events",b.dataset.id);
}

function renderCalendar(){
const year=calendarDate.getFullYear(),month=calendarDate.getMonth();
$("#calendar-month").textContent=calendarDate.toLocaleDateString("pt-AO",{month:"long",year:"numeric"});
const first=(new Date(year,month,1).getDay()+6)%7;
const total=new Date(year,month+1,0).getDate();
let html="";
for(let i=0;i<first;i++)html+='<div class="calendar-day empty"></div>';
for(let d=1;d<=total;d++){
const date=`${year}-${String(month+1).padStart(2,"0")}-${String(d).padStart(2,"0")}`;
const has=data.events.some(x=>x.date===date)||data.goals.some(x=>x.date===date);
html+=`<button class="calendar-day ${date===today()?"today":""} ${date===selectedDate?"selected":""} ${has?"has-event":""}" data-date="${date}">${d}</button>`;
}
$("#calendar-days").innerHTML=html;
renderMonthEvents();
}
function renderMonthEvents(){
const y=calendarDate.getFullYear(),m=calendarDate.getMonth();
const list=data.events.filter(x=>{const d=new Date(x.date+"T12:00:00");return d.getFullYear()===y&&d.getMonth()===m});
const goals=data.goals.filter(x=>{if(!x.date)return false;const d=new Date(x.date+"T12:00:00");return d.getFullYear()===y&&d.getMonth()===m});
const all=[...list.map(x=>({...x,kind:"Evento"})),...goals.map(x=>({...x,title:x.title,kind:"Meta"}))].sort((a,b)=>a.date.localeCompare(b.date));
$("#month-events").innerHTML=all.length?all.map(x=>`<div class="event-card"><small>${dateText(x.date)} · ${x.kind}</small><h4>${esc(x.title)}</h4>${x.id&&x.kind==="Evento"?`<button data-action="delete-event" data-id="${x.id}"><i class="fa-solid fa-trash"></i></button>`:""}</div>`).join(""):empty("Não há eventos ou metas neste mês.");
}
$("#calendar-days").addEventListener("click",e=>{
const b=e.target.closest("[data-date]");if(!b)return;
selectedDate=b.dataset.date;renderCalendar();
const events=data.events.filter(x=>x.date===selectedDate);
if(events.length)toast(events.map(x=>x.title).join(", "));
});
$("#prev-month").addEventListener("click",()=>{calendarDate.setMonth(calendarDate.getMonth()-1);renderCalendar()});
$("#next-month").addEventListener("click",()=>{calendarDate.setMonth(calendarDate.getMonth()+1);renderCalendar()});

$("#add-habit-btn").addEventListener("click",()=>{resetForm("habit-form");openModal("habit-modal")});
$("#habit-form").addEventListener("submit",e=>{
e.preventDefault();
data.habits.push({id:uid(),title:$("#habit-title").value.trim(),description:$("#habit-description").value.trim(),history:[]});
save();closeModal("habit-modal");render();toast("Hábito criado.");
});
function habitHTML(h){
const checked=h.history.includes(today());
return `<div class="habit-card"><div class="habit-info"><h4>${esc(h.title)}</h4><p>${esc(h.description||"")}</p></div><label><input type="checkbox" data-action="check-habit" data-id="${h.id}" ${checked?"checked":""}> Feito</label><button data-action="delete-habit" data-id="${h.id}" title="Apagar"><i class="fa-solid fa-trash"></i></button></div>`;
}
$("#habits-list").addEventListener("click",habitActions);
$("#dashboard-habits").addEventListener("click",habitActions);
function habitActions(e){
const b=e.target.closest("[data-action]");if(!b)return;
const h=data.habits.find(x=>x.id===b.dataset.id);if(!h)return;
if(b.dataset.action==="delete-habit")deleteItem("habits",h.id);
}
function habitChange(e){
if(e.target.dataset.action!=="check-habit")return;
const h=data.habits.find(x=>x.id===e.target.dataset.id);if(!h)return;
h.history=h.history||[];
if(e.target.checked){if(!h.history.includes(today()))h.history.push(today())}
else h.history=h.history.filter(d=>d!==today());
save();render();toast(e.target.checked?"Hábito concluído hoje.":"Registo atualizado.");
}
$("#habits-list").addEventListener("change",habitChange);
$("#dashboard-habits").addEventListener("change",habitChange);

$("#add-journal-btn").addEventListener("click",()=>{
resetForm("journal-form");$("#journal-date").value=today();openModal("journal-modal");
});
$("#journal-form").addEventListener("submit",e=>{
e.preventDefault();
const id=$("#journal-id").value;
const item={id:id||uid(),title:$("#journal-title").value.trim(),date:$("#journal-date").value,mood:$("#journal-mood").value,content:$("#journal-content").value.trim()};
const old=data.journal.find(x=>x.id===id);
if(old)Object.assign(old,item);else data.journal.push(item);
save();closeModal("journal-modal");render();toast("Anotação guardada.");
});
function journalHTML(j){
return `<article class="journal-card"><small>${dateText(j.date)} · ${esc(j.mood)}</small><h4>${esc(j.title)}</h4><p>${esc(j.content)}</p><div class="card-actions"><button data-action="edit-journal" data-id="${j.id}"><i class="fa-solid fa-pen"></i></button><button data-action="delete-journal" data-id="${j.id}"><i class="fa-solid fa-trash"></i></button></div></article>`;
}
$("#journal-list").addEventListener("click",e=>{
const b=e.target.closest("[data-action]");if(!b)return;
const j=data.journal.find(x=>x.id===b.dataset.id);if(!j)return;
if(b.dataset.action==="delete-journal")deleteItem("journal",j.id);
if(b.dataset.action==="edit-journal"){
$("#journal-id").value=j.id;$("#journal-title").value=j.title;$("#journal-date").value=j.date;$("#journal-mood").value=j.mood;$("#journal-content").value=j.content;openModal("journal-modal");
}
});

function openDB(){
return new Promise((resolve,reject)=>{
const req=indexedDB.open(DB,1);
req.onupgradeneeded=()=>req.result.createObjectStore("photos",{keyPath:"id"});
req.onsuccess=()=>resolve(req.result);
req.onerror=()=>reject(req.error);
});
}
async function photoStore(mode,item){
const db=await openDB();
return new Promise((resolve,reject)=>{
const tx=db.transaction("photos",mode),store=tx.objectStore("photos");
let req;
if(mode==="readonly")req=store.getAll();
else if(item?.delete)req=store.delete(item.id);
else req=store.put(item);
tx.oncomplete=()=>{resolve(req?.result);db.close()};
tx.onerror=()=>{reject(tx.error);db.close()};
});
}
async function loadPhotos(){
try{photos=await photoStore("readonly")||[]}catch(e){photos=[]}
renderPhotos();
}
$("#add-photo-btn").addEventListener("click",()=>{resetForm("photo-form");$("#photo-date").value=today();openModal("photo-modal")});
$("#photo-form").addEventListener("submit",async e=>{
e.preventDefault();
const file=$("#photo-file").files[0];if(!file)return;
if(file.size>8*1024*1024){toast("A fotografia deve ter menos de 8 MB.");return}
try{
await photoStore("readwrite",{id:uid(),title:$("#photo-title").value.trim(),date:$("#photo-date").value,image:await toBase64(file)});
closeModal("photo-modal");await loadPhotos();toast("Fotografia guardada.");
}catch(err){toast("Não foi possível guardar a fotografia.")}
});
function toBase64(file){
return new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=reject;r.readAsDataURL(file)});
}
function renderPhotos(){
$("#gallery-grid").innerHTML=photos.length?photos.map(p=>`<article class="gallery-item"><img src="${p.image}" alt="${esc(p.title)}" data-photo="${p.id}"><div><h4>${esc(p.title)}</h4><p>${dateText(p.date)}</p><button data-action="delete-photo" data-id="${p.id}"><i class="fa-solid fa-trash"></i> Apagar</button></div></article>`).join(""):empty("Ainda não adicionaste fotografias.");
}
$("#gallery-grid").addEventListener("click",async e=>{
const img=e.target.closest("[data-photo]");
if(img){const p=photos.find(x=>x.id===img.dataset.photo);if(p){$("#viewer-image").src=p.image;$("#viewer-caption").textContent=p.title;$("#image-viewer").classList.add("show")}return}
const b=e.target.closest('[data-action="delete-photo"]');
if(b&&confirm("Apagar esta fotografia?")){await photoStore("readwrite",{id:b.dataset.id,delete:true});await loadPhotos();toast("Fotografia apagada.")}
});
$("#close-image-viewer").addEventListener("click",()=>$("#image-viewer").classList.remove("show"));

function renderAchievements(){
const done=data.goals.filter(g=>g.done);
$("#achievements-list").innerHTML=done.length?done.map(g=>`<div class="achievement-card"><i class="fa-solid fa-trophy"></i><h4>${esc(g.title)}</h4><small>${esc(g.category)} · Concluída</small></div>`).join(""):empty("As tuas conquistas aparecerão aqui.");
}
function renderReports(){
const total=data.goals.length,done=data.goals.filter(g=>g.done).length;
$("#goals-report").innerHTML=`<strong>${done} / ${total}</strong><p>Metas concluídas</p><div class="progress-track"><div class="progress-fill" style="width:${total?done/total*100:0}%"></div></div>`;
const checks=data.habits.reduce((n,h)=>n+(h.history||[]).length,0);
$("#habits-report").innerHTML=`<strong>${checks}</strong><p>Registos de hábitos concluídos</p>`;
$("#journal-report").innerHTML=`<strong>${data.journal.length}</strong><p>Anotações guardadas</p>`;
}
function renderStats(){
const total=data.goals.length,done=data.goals.filter(g=>g.done).length;
const pct=total?Math.round(done/total*100):0;
$("#stat-total-goals").textContent=total;
$("#stat-completed-goals").textContent=done;
$("#stat-habits").textContent=data.habits.length;
$("#stat-progress").textContent=pct+"%";
$("#annual-progress-value").textContent=pct+"%";
$("#annual-progress-bar").style.width=pct+"%";
$("#annual-progress-text").textContent=total?`${done} de ${total} metas concluídas.`:"Ainda não adicionaste metas.";
}
function render(){
renderGoals();
$("#dashboard-events").innerHTML=data.events.filter(x=>x.date>=today()).sort((a,b)=>a.date.localeCompare(b.date)).slice(0,4).map(eventHTML).join("")||empty("Não tens eventos próximos.");
$("#habits-list").innerHTML=data.habits.map(habitHTML).join("")||empty("Adiciona o teu primeiro hábito.");
$("#dashboard-habits").innerHTML=data.habits.map(habitHTML).join("")||empty("Ainda não tens hábitos.");
$("#journal-list").innerHTML=data.journal.slice().sort((a,b)=>b.date.localeCompare(a.date)).map(journalHTML).join("")||empty("O teu diário ainda está vazio.");
renderCalendar();renderAchievements();renderReports();renderStats();
}
$("#export-data-btn").addEventListener("click",async()=>{
try{
const backup={version:1,data,photos:await photoStore("readonly")};
const blob=new Blob([JSON.stringify(backup)],{type:"application/json"});
const url=URL.createObjectURL(blob),a=document.createElement("a");
a.href=url;a.download="horizonte-2027-backup.json";a.click();URL.revokeObjectURL(url);toast("Cópia de segurança exportada.");
}catch(e){toast("Erro ao exportar os dados.")}
});
$("#import-data-btn").addEventListener("click",()=>$("#import-file").click());
$("#import-file").addEventListener("change",async e=>{
const file=e.target.files[0];if(!file)return;
try{
const backup=JSON.parse(await file.text());
if(!backup.data||!Array.isArray(backup.data.goals))throw Error();
if(!confirm("A importação substituirá os dados atuais. Continuar?"))return;
data={...data,...backup.data};save();
if(Array.isArray(backup.photos)){const db=await openDB();await new Promise((resolve,reject)=>{const tx=db.transaction("photos","readwrite");tx.objectStore("photos").clear();backup.photos.forEach(p=>tx.objectStore("photos").put(p));tx.oncomplete=resolve;tx.onerror=reject})}
await loadPhotos();render();toast("Dados importados com sucesso.");
}catch(err){toast("Ficheiro inválido ou danificado.")}
e.target.value="";
});

load();
render();
loadPhotos();

