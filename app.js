
let guests=[], allGuests=[], activities=[], mapPoints=[], exploreItems=[], selectedGuest=null, map=null, deferredPrompt=null;
let markersLayer=null, lang=localStorage.getItem("zionLang")||"en";
const cfg=window.WEDDING_CONFIG;

const i18n={
 en:{
  welcome:"Welcome to Zion ❤️",enterCode:"Enter the wedding code from your invitation.",enter:"Enter",
  weekendTitle:"Our Wedding Week in Greater Zion",weekendIntro:"Make a week of it — explore activities, lodging and celebrations from St. George and Snow Canyon to Springdale and Zion.",
  install:"Add App to Phone",chooseActivities:"Choose Activities",myItinerary:"My Itinerary",weekendMap:"Weekend Map",weddingInfo:"Wedding Info",
  quickNote:"Quick note",quickNoteText:"Some Zion activities depend on permits, trail conditions, river flow, weather, and final group transportation. Your selection tells Emily & Francisco what you would like to do; final confirmations will follow.",
  findName:"Find your name",yourName:"Your name",busSeat:"Bus seat needed?",notes:"Dietary / accessibility notes",saveChoices:"Save My Choices",
  saveFirst:"Choose your name and save your activities first.",editChoices:"Edit My Choices",weddingWeekend:"Wedding Weekend",
  thu:"Thursday, May 6",thuText:"Wedding ceremony + reception.",fri:"Friday, May 7",friText:"Golf or Snow Canyon / relaxed Springdale options.",
  sat:"Saturday, May 8",satText:"Main Zion day with adventure, explorer, scenic and e-bike tracks.",sun:"Sunday, May 9",sunText:"Kolob, East Canyon, Kanarra Falls, or recovery / departure options.",
  mon:"Monday, May 10",monText:"Optional brunch and departures.",placeholders:"Final wedding venue, golf course, shuttle times, and any permit-dependent activities will be added when confirmed.",
  npsNote:"For trail and shuttle conditions, always follow current National Park Service guidance.",
  home:"Home",signup:"Signup",mine:"Mine",map:"Map",chooseOption:"Choose an option…",savedLocal:"Saved on this phone.",
  savedCentral:"Saved and sent to Emily & Francisco.",syncFail:"Saved on this phone, but central syncing did not complete. Please try again when online.",
  noSelection:"No selection yet",bus:"Bus seat",invitation:"Invitation",all:"All",directions:"Directions"
 },
 es:{
  welcome:"Bienvenidos a Zion ❤️",enterCode:"Ingresa el código de la boda que aparece en tu invitación.",enter:"Entrar",
  weekendTitle:"Nuestra semana de boda en Greater Zion",weekendIntro:"Conviértelo en una semana de viaje — explora actividades, alojamiento y celebraciones desde St. George y Snow Canyon hasta Springdale y Zion.",
  install:"Agregar la app al teléfono",chooseActivities:"Elegir actividades",myItinerary:"Mi itinerario",weekendMap:"Mapa del fin de semana",weddingInfo:"Información de la boda",
  quickNote:"Importante",quickNoteText:"Algunas actividades en Zion dependen de permisos, condiciones de los senderos, caudal del río, clima y transporte final del grupo. Tu selección nos indica qué te gustaría hacer; enviaremos confirmaciones finales más adelante.",
  findName:"Busca tu nombre",yourName:"Tu nombre",busSeat:"¿Necesitas asiento en el bus?",notes:"Notas de alimentación / accesibilidad",saveChoices:"Guardar mis elecciones",
  saveFirst:"Primero elige tu nombre y guarda tus actividades.",editChoices:"Editar mis elecciones",weddingWeekend:"Fin de semana de boda",
  thu:"Jueves 6 de mayo",thuText:"Ceremonia de boda + recepción.",fri:"Viernes",friText:"Golf o Snow Canyon / opciones tranquilas en Springdale.",
  sat:"Sábado",satText:"Día principal en Zion con opciones de aventura, exploración, paseo panorámico y e-bike.",sun:"Domingo",sunText:"Kolob, East Canyon, Kanarra Falls, descanso o salida.",
  mon:"Lunes",monText:"Brunch opcional y salidas.",placeholders:"El lugar final de la boda, campo de golf, horarios de transporte y actividades con permisos se agregarán cuando estén confirmados.",
  npsNote:"Para condiciones de senderos y transporte, sigue siempre la información actual del National Park Service.",
  home:"Inicio",signup:"Elegir",mine:"Mi plan",map:"Mapa",chooseOption:"Elige una opción…",savedLocal:"Guardado en este teléfono.",
  savedCentral:"Guardado y enviado a Emily y Francisco.",syncFail:"Guardado en este teléfono, pero no se pudo sincronizar. Inténtalo de nuevo cuando tengas conexión.",
  noSelection:"Sin selección",bus:"Asiento en bus",invitation:"Invitación",all:"Todos",directions:"Cómo llegar"
 }
};

document.getElementById("apptitle").textContent=cfg.title;
document.getElementById("subtitle").textContent=cfg.subtitle;

Object.assign(i18n.en,{
 arrivalDay:"Arrival day",departureDay:"Departure day",planDays:"Plan my activities",
 previousDay:"Back",nextDay:"Next day",reviewDays:"Review choices",
 travelError:"Select an arrival day and a departure day on or after arrival.",
 noActivityPlanned:"No activities selected"
});
Object.assign(i18n.es,{
 arrivalDay:"Día de llegada",departureDay:"Día de salida",planDays:"Planear mis actividades",
 previousDay:"Atrás",nextDay:"Siguiente día",reviewDays:"Revisar opciones",
 travelError:"Elige un día de llegada y un día de salida igual o posterior.",
 noActivityPlanned:"Sin actividades seleccionadas"
});
let tripDays=[],tripStep=-1;
function resetTrip(){
 tripDays=[];
 tripStep=-1;
 const saved=selectedGuest&&JSON.parse(localStorage.getItem(storageKey(selectedGuest.id))||"null");
 const days=Object.keys(byDay());
 for(const [id,day] of [["arrivalDay",saved?.arrivalDay],["departureDay",saved?.departureDay]]){
  const select=document.getElementById(id);
  select.replaceChildren(new Option("—",""),...days.map(date=>new Option(date,date)));
  select.value=days.includes(day)?day:"";
 }
 document.getElementById("travelStatus").textContent="";
 document.getElementById("saveMsg").textContent="";
 document.getElementById("bus").value=saved?.bus||"Maybe";
 document.getElementById("notes").value=saved?.notes||"";
 renderTripStep();
}
function startActivityDays(){
 if(!selectedGuest)return;
 const days=Object.keys(byDay());
 const arrival=days.indexOf(document.getElementById("arrivalDay").value);
 const departure=days.indexOf(document.getElementById("departureDay").value);
 document.getElementById("travelStatus").textContent=arrival<0||departure<arrival?t("travelError"):"";
 if(arrival<0||departure<arrival)return;
 tripDays=days.slice(arrival,departure+1);
 tripStep=0;
 renderTripStep();
}
function moveActivityDay(direction){
 tripStep=Math.min(tripDays.length,Math.max(-1,tripStep+direction));
 renderTripStep();
}
function renderTripStep(){
 const planning=tripStep>=0;
 const reviewing=planning&&tripStep===tripDays.length;
 document.getElementById("travelDates").classList.toggle("hidden",!selectedGuest||planning);
 document.getElementById("activityForm").classList.toggle("hidden",!planning||reviewing);
 for(const element of document.querySelectorAll("#activityForm .activity-day")){
  element.classList.toggle("hidden",element.dataset.tripDay!==tripDays[tripStep]);
 }
 document.getElementById("activitySteps").classList.toggle("hidden",!planning);
 document.getElementById("finishSignup").classList.toggle("hidden",!reviewing);
 document.getElementById("nextActivityDay").classList.toggle("hidden",reviewing);
 document.getElementById("nextActivityDay").textContent=t(tripStep===tripDays.length-1?"reviewDays":"nextDay");
 const review=document.getElementById("activityReview");
 review.classList.toggle("hidden",!reviewing);
 if(reviewing){
  review.replaceChildren();
  const choices=getPayload().choices;
  for(const day of tripDays){
   const row=document.createElement("p");
   const label=document.createElement("strong");
   label.textContent=day;
   row.append(label,document.createTextNode(" · "+(choices[day].filter(Boolean).map(choice=>choice.activity).join(", ")||t("noActivityPlanned"))));
   review.append(row);
  }
 }
}
function t(k){return (i18n[lang]&&i18n[lang][k])||i18n.en[k]||k}
function applyLanguage(){
 document.documentElement.lang=lang;
 document.getElementById("langBtn").textContent=lang==="en"?"ES":"EN";
 document.querySelectorAll("[data-i18n]").forEach(el=>{el.textContent=t(el.dataset.i18n)});
 document.getElementById("guestSearch").placeholder=lang==="en"?"Start typing your name…":"Empieza a escribir tu nombre…";
 renderGuestOptions();
 renderTripStep();
 buildMapFilters();
 if(!document.getElementById("mine").classList.contains("hidden")) renderMine();
}
function toggleLanguage(){lang=lang==="en"?"es":"en";localStorage.setItem("zionLang",lang);applyLanguage()}

window.addEventListener("beforeinstallprompt",e=>{
 e.preventDefault();deferredPrompt=e;document.getElementById("installBtn").classList.remove("hidden");
});
document.getElementById("installBtn").addEventListener("click",async()=>{
 if(!deferredPrompt)return;deferredPrompt.prompt();await deferredPrompt.userChoice;deferredPrompt=null;
 document.getElementById("installBtn").classList.add("hidden");
});

const fallback=[window.WEDDING_DATA_GUESTS||[],window.WEDDING_DATA_ACTIVITIES||[],window.WEDDING_DATA_MAPPOINTS||[],window.WEDDING_DATA_EXPLORE||[]];
Promise.all([
 fetch("data/guests.json").then(r=>r.json()).catch(()=>fallback[0]),
 fetch("data/activities.json").then(r=>r.json()).catch(()=>fallback[1]),
 fetch("data/map_points.json").then(r=>r.json()).catch(()=>fallback[2]),
 fetch("data/explore.json").then(r=>r.json()).catch(()=>fallback[3])
]).then(([g,a,m,e])=>{
 allGuests=g.sort((a,b)=>a.name.localeCompare(b.name));guests=allGuests.filter(x=>x.activeSignup!==false);activities=a;mapPoints=m;exploreItems=e;
 renderGuestOptions();buildActivityForm();buildPlaceList();buildMapFilters();buildExplore();applyLanguage();
 if(localStorage.getItem("zionWeddingUnlocked")==="1")openApp();
 const savedGuest=localStorage.getItem("zionWeddingGuest");
 if(savedGuest){document.getElementById("guestSelect").value=savedGuest;guestChanged(); if(selectedGuest) document.getElementById("guestSearch").value=selectedGuest.name}
}).catch(console.error);

function unlock(){
 const val=document.getElementById("code").value.trim().toUpperCase();
 if(val===String(cfg.accessCode).toUpperCase()){localStorage.setItem("zionWeddingUnlocked","1");openApp()}
 else alert(lang==="en"?"That code does not match. Please check your invitation.":"El código no coincide. Revisa tu invitación.")
}
function openApp(){document.getElementById("gate").classList.add("hidden");document.getElementById("app").classList.remove("hidden");document.getElementById("nav").classList.remove("hidden")}
function showPage(id){
 document.querySelectorAll(".page").forEach(x=>x.classList.add("hidden"));document.getElementById(id).classList.remove("hidden");
 if(id==="mapPage")setTimeout(initMap,80);if(id==="mine")renderMine();if(id==="explore")buildExplore();if(id==="popularity")renderPopularity();window.scrollTo({top:0,behavior:"smooth"})
}
function renderGuestOptions(){
 const sel=document.getElementById("guestSelect");const current=sel.value;sel.innerHTML=`<option value="">${lang==="en"?"Choose your name…":"Elige tu nombre…"}</option>`;
 guests.forEach(g=>{const o=document.createElement("option");o.value=g.id;o.textContent=g.name;sel.appendChild(o)});
 if(current&&guests.some(g=>String(g.id)===String(current)))sel.value=current;
 sel.onchange=guestChanged;
}
function filterGuests(){
 const q=document.getElementById("guestSearch").value.trim().toLowerCase();
 const eligible=allGuests.filter(g=>g.activeSignup!==false);
 guests=!q?eligible:eligible.filter(g=>(g.name+" "+g.group+" "+g.party).toLowerCase().includes(q));
 renderGuestOptions();
 const box=document.getElementById("guestMatches");
 if(!q){box.classList.add("hidden");box.innerHTML="";return}
 box.innerHTML=guests.slice(0,8).map(g=>`<button type="button" onclick="selectGuest(${g.id})"><b>${escapeHtml(g.name)}</b><span>${escapeHtml(g.response||"")} · ${escapeHtml(g.group||g.party||"")}</span></button>`).join("") || `<div class="no-match">${lang==="en"?"No invited guest found. Check spelling or contact the wedding team.":"No encontramos un invitado. Revisa el nombre o contacta al equipo de la boda."}</div>`;
 box.classList.remove("hidden");
}
function selectGuest(id){
 const g=allGuests.find(x=>x.id===id);if(!g)return;
 document.getElementById("guestSelect").value=String(id);document.getElementById("guestSearch").value=g.name;
 document.getElementById("guestMatches").classList.add("hidden");guestChanged();
}
function guestChanged(){
 const id=Number(document.getElementById("guestSelect").value);
 selectedGuest=allGuests.find(g=>g.id===id&&g.activeSignup!==false)||null;
 document.getElementById("partyHint").textContent=selectedGuest?`${t("invitation")}: ${selectedGuest.party}`:"";
 if(selectedGuest)localStorage.setItem("zionWeddingGuest",String(selectedGuest.id));
 buildActivityForm();resetTrip();
}
function byDay(){const out={};activities.forEach(a=>{(out[a.Day]??=[]).push(a)});return out}
function fieldKey(day){return day.replace(/[^a-z0-9]/gi,"_")}
function isWeddingParty(g){if(!g)return false;const role=(g.role||"").toLowerCase(),group=(g.group||"").toLowerCase();return ["bridesmaid","groomsman","bride","groom"].includes(role)||group.includes("wedding party")}
function allowedOptions(opts){return opts.filter(o=>!o.restricted||(o.restricted==="weddingParty"&&isWeddingParty(selectedGuest)))}
function categoriesFor(opts){return [...new Set(allowedOptions(opts).map(o=>o.Category||o.Track||"Other"))]}
function updateThingsForSlot(day,opts,slot){
 const key=fieldKey(day),cat=document.getElementById(`cat_${key}_${slot}`),thing=document.getElementById(`day_${key}_${slot}`),info=document.getElementById(`info_${key}_${slot}`);
 if(!cat||!thing)return;const chosen=cat.value;const pool=allowedOptions(opts);const matches=chosen?pool.filter(o=>(o.Category||o.Track||"Other")===chosen):[];
 thing.innerHTML=`<option value="">${lang==="en"?"Choose something to do…":"Elige algo para hacer…"}</option>`;matches.forEach(o=>{const op=document.createElement("option");op.value=o.Activity;op.textContent=o.Activity;thing.appendChild(op)});thing.disabled=!chosen;if(info)info.textContent=chosen?(lang==="en"?"Now choose an activity from this category.":"Ahora elige una actividad de esta categoría."):"";
}
function buildActivityForm(){
 const wrap=document.getElementById("activityForm"),days=byDay();wrap.innerHTML="";
 Object.entries(days).forEach(([day,opts])=>{const key=fieldKey(day),d=document.createElement("div");d.className="day activity-day hidden";d.dataset.tripDay=day;d.innerHTML=`<h3>${day}</h3>`;
  for(let slot=1;slot<=3;slot++){const box=document.createElement("div");box.className="choice-slot";box.innerHTML=`<div class="choice-slot-title">${lang==="en"?`Option ${slot}`:`Opción ${slot}`}</div>`;
   const cat=document.createElement("select");cat.id=`cat_${key}_${slot}`;cat.innerHTML=`<option value="">${lang==="en"?"Choose a category…":"Elige una categoría…"}</option>`;categoriesFor(opts).forEach(c=>{const op=document.createElement("option");op.value=c;op.textContent=c;cat.appendChild(op)});
   const thing=document.createElement("select");thing.id=`day_${key}_${slot}`;thing.disabled=true;thing.innerHTML=`<option value="">${lang==="en"?"Choose a category first…":"Primero elige una categoría…"}</option>`;const info=document.createElement("div");info.id=`info_${key}_${slot}`;info.className="meta";
   cat.addEventListener("change",()=>updateThingsForSlot(day,opts,slot));thing.addEventListener("change",()=>{const c=allowedOptions(opts).find(o=>o.Activity===thing.value);info.textContent=c?`${c.Effort} · ${c["Approx Time"]} · ${lang==="en"?"Pre-book":"Reserva"}: ${c["Needs Pre-Book?"]}`:""});box.append(cat,thing,info);d.appendChild(box)}
  if(!isWeddingParty(selectedGuest)&&selectedGuest){const n=document.createElement("div");n.className="private-note";n.textContent=lang==="en"?"Private wedding-party choices are hidden unless they apply to this guest.":"Las opciones privadas de la comitiva están ocultas salvo que correspondan a este invitado.";d.appendChild(n)}wrap.appendChild(d)});const savedGuest=localStorage.getItem("zionWeddingGuest");if(selectedGuest&&savedGuest)loadSaved(Number(savedGuest));
}
function storageKey(id){return"zionSignup_"+id}
function getPayload(){
 if(!selectedGuest)return null;
 const choices={};
 for(const day of tripDays){
  const key=fieldKey(day);
  const slots=[];
  for(let slot=1;slot<=3;slot++){
   const category=document.getElementById(`cat_${key}_${slot}`).value;
   const activity=document.getElementById(`day_${key}_${slot}`).value;
   slots.push(activity?{category,activity}:null);
  }
  choices[day]=slots;
 }
 return{guestId:selectedGuest.id,guestName:selectedGuest.name,party:selectedGuest.party,arrivalDay:tripDays[0],departureDay:tripDays.at(-1),choices,bus:document.getElementById("bus").value,notes:document.getElementById("notes").value.trim(),submittedAt:new Date().toISOString()};
}
function saveSignup(){
 if(!tripDays.length||tripStep!==tripDays.length)return;
 if(!selectedGuest){alert(lang==="en"?"Please choose your name first.":"Primero elige tu nombre.");return}
 const payload=getPayload();localStorage.setItem(storageKey(selectedGuest.id),JSON.stringify(payload));
 document.getElementById("saveMsg").innerHTML=`<div class="notice success">${t("savedLocal")}</div>`;
 if(cfg.backendUrl){
  fetch(cfg.backendUrl,{method:"POST",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify(payload)})
   .then(r=>r.json()).then(x=>{if(x.ok)document.getElementById("saveMsg").innerHTML=`<div class="notice success">${t("savedCentral")}</div>`;else throw new Error(x.error||"Submit failed")})
   .catch(()=>document.getElementById("saveMsg").innerHTML=`<div class="notice">${t("syncFail")}</div>`)
 }
 renderMine()
}
function loadSaved(id){const raw=localStorage.getItem(storageKey(id));if(!raw)return;const p=JSON.parse(raw),days=byDay();Object.entries(p.choices||{}).forEach(([day,val])=>{const key=fieldKey(day),opts=days[day]||[],vals=Array.isArray(val)?val:[val];vals.slice(0,3).forEach((v,i)=>{const slot=i+1,activity=typeof v==="string"?v:(v?.activity||""),category=typeof v==="object"?(v?.category||""):((opts.find(o=>o.Activity===activity)||{}).Category||"");const catEl=document.getElementById(`cat_${key}_${slot}`),thingEl=document.getElementById(`day_${key}_${slot}`);if(!catEl||!thingEl)return;catEl.value=category;updateThingsForSlot(day,opts,slot);thingEl.value=activity;thingEl.dispatchEvent(new Event("change"))})});document.getElementById("bus").value=p.bus||"Maybe";document.getElementById("notes").value=p.notes||""}
function renderMine(){const root=document.getElementById("myItinerary"),id=Number(localStorage.getItem("zionWeddingGuest")||0),g=allGuests.find(x=>x.id===id);if(!g){root.innerHTML=`<p class="small">${t("saveFirst")}</p>`;return}const raw=localStorage.getItem(storageKey(id));if(!raw){root.innerHTML=`<p><strong>${g.name}</strong></p><p class="small">${t("saveFirst")}</p>`;return}const p=JSON.parse(raw);let h=`<h3>${g.name}</h3>`;Object.entries(p.choices||{}).forEach(([day,val])=>{const vals=Array.isArray(val)?val:[val];const lines=vals.filter(Boolean).map(v=>{const activity=typeof v==="string"?v:(v.activity||"");const category=typeof v==="object"?(v.category||""):"";return `${category?`<span class="chip">${escapeHtml(category)}</span> `:""}${escapeHtml(activity||t("noSelection"))}`}).join("<br>");h+=`<div class="option"><strong>${day}</strong><div>${lines||t("noSelection")}</div></div>`});h+=`<div class="option"><strong>${t("bus")}</strong><div>${escapeHtml(p.bus||"Maybe")}</div></div>`;if(p.notes)h+=`<div class="option"><strong>${t("notes")}</strong><div>${escapeHtml(p.notes)}</div></div>`;root.innerHTML=h}
async function renderPopularity(){
 const root=document.getElementById("popularityList");
 if(!root)return;
 if(!cfg.backendUrl){
  root.textContent=lang==="en"?"Shared activity totals are not available yet.":"Los totales de actividades aún no están disponibles.";
  return;
 }
 root.textContent=lang==="en"?"Loading shared activity totals…":"Cargando totales de actividades…";
 try{
  const response=await fetch(cfg.backendUrl,{cache:"no-store"});
  const result=await response.json();
  if(!response.ok||!result.ok||!result.counts)throw new Error("Activity totals unavailable");
  const publicActivities=new Set(activities.filter(activity=>!activity.restricted).map(activity=>activity.Activity));
  const rows=Object.entries(result.counts)
   .filter(([activity,count])=>publicActivities.has(activity)&&Number.isSafeInteger(count)&&count>0)
   .sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0]));
  root.innerHTML=rows.map(([activity,count])=>
   `<div class="popularity-row"><span>${escapeHtml(activity)}</span><span class="popularity-count">${count}</span></div>`
  ).join("");
  if(!rows.length)root.textContent=lang==="en"?"No activities have been selected yet.":"Todavía no se han elegido actividades.";
 }catch{
  root.textContent=lang==="en"?"Shared totals could not load. Reopen Popular Choices to try again.":"No se pudieron cargar los totales. Vuelve a abrir Opciones Populares.";
 }
}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[m]))}
function directionsLinks(p){
 const q=encodeURIComponent(p.address||`${p.lat},${p.lng}`),ll=(p.lat!=null&&p.lng!=null)?`${p.lat},${p.lng}`:q;
 return `<div class="links"><a target="_blank" rel="noopener" href="https://maps.apple.com/?daddr=${ll}">Apple Maps</a><a target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&destination=${q}">Google Maps</a></div>`
}
function buildPlaceList(category="All"){
 const root=document.getElementById("placeList"),items=category==="All"?mapPoints:mapPoints.filter(p=>p.category===category);
 root.innerHTML=items.map((p,i)=>`<div class="place"><div class="place-title"><span class="place-num">${i+1}</span><div><strong>${escapeHtml(p.name)}</strong><span class="chip">${escapeHtml(p.category)}</span></div></div><div class="small">${escapeHtml(p.address)}</div><div class="meta">${escapeHtml(p.note)}</div>${p.lat==null?"<div class=\"meta pending\">Location to be confirmed.</div>":directionsLinks(p)}</div>`).join("")
}
function buildMapFilters(){
 const cats=["All",...new Set(mapPoints.map(p=>p.category))],root=document.getElementById("mapFilters");root.innerHTML="";
 cats.forEach((c,i)=>{const b=document.createElement("button");b.textContent=c==="All"?t("all"):c;if(i===0)b.classList.add("active");
  b.onclick=()=>{root.querySelectorAll("button").forEach(x=>x.classList.remove("active"));b.classList.add("active");filterMap(c)};root.appendChild(b)})
}
function renderOverviewMap(category="All"){
 const root=document.getElementById("mapMarkers");if(!root)return;
 const items=(category==="All"?mapPoints:mapPoints.filter(p=>p.category===category)).filter(p=>p.lat!=null&&p.lng!=null);
 const bounds={minLat:37.16,maxLat:37.57,minLng:-113.70,maxLng:-112.94};
 root.innerHTML=items.map((p,i)=>{
   const x=Math.max(5,Math.min(95,(p.lng-bounds.minLng)/(bounds.maxLng-bounds.minLng)*100));
   const y=Math.max(7,Math.min(93,(bounds.maxLat-p.lat)/(bounds.maxLat-bounds.minLat)*100));
   return `<button class="map-pin cat-${escapeHtml(p.category).toLowerCase().replace(/[^a-z0-9]+/g,'-')}" style="left:${x.toFixed(1)}%;top:${y.toFixed(1)}%" title="${escapeHtml(p.name)}" onclick="document.querySelectorAll('.place')[${i}]?.scrollIntoView({behavior:'smooth',block:'center'})"><span>${i+1}</span><em>${escapeHtml(p.name)}</em></button>`;
 }).join("");
}
function filterMap(category){buildPlaceList(category);renderOverviewMap(category);const frame=document.getElementById("realMapFrame");if(frame){const q=category==="All"?"Greater Zion Utah":category==="Golf"?"golf courses St George Utah":category==="Wedding"?"Entrada at Snow Canyon Country Club":category==="Zion"?"Zion National Park":category==="Lodging"?"lodging St George Springdale Utah":category+" near St George Utah";frame.src="https://www.google.com/maps?q="+encodeURIComponent(q)+"&output=embed"}}
function initMap(){filterMap("All")}

function buildExplore(category="All"){
 const filters=document.getElementById("exploreFilters"),root=document.getElementById("exploreCards"); if(!filters||!root)return;
 const cats=["All",...new Set(exploreItems.map(x=>x.category))];
 filters.innerHTML="";
 cats.forEach(c=>{const b=document.createElement("button");b.type="button";b.textContent=c;b.className=c===category?"active":"";b.addEventListener("click",()=>buildExplore(c));filters.appendChild(b)});
 const items=category==="All"?exploreItems:exploreItems.filter(x=>x.category===category);
 root.innerHTML=items.map(x=>{const link=x.url?`<div class="experience-links"><a target="_blank" rel="noopener" href="${escapeHtml(x.url)}">${escapeHtml(x.linkLabel||"Official website")}</a></div>`:"";const desc=lang==="es"?(x.descriptionEs||x.description):x.description;const nm=lang==="es"?(x.nameEs||x.name):x.name;const contact=(x.address||x.phone)?`<div class="contactline">${x.address?`📍 ${escapeHtml(x.address)}<br>`:""}${x.phone?`☎️ <a href="tel:${escapeHtml(x.phone.replace(/[^0-9+]/g,""))}">${escapeHtml(x.phone)}</a>`:""}</div>`:"";return `<article class="experience-card"><div class="experience-top"><span class="experience-emoji">${x.emoji||'📍'}</span><div><h3>${escapeHtml(nm)}</h3><div><span class="chip">${escapeHtml(x.category)}</span><span class="chip">${escapeHtml(x.effort)}</span></div></div></div><p>${escapeHtml(desc)}</p><div class="experience-meta"><b>${lang==="es"?"Tiempo":"Time"}:</b> ${escapeHtml(x.time)}<br><b>${lang==="es"?"Ideal para":"Best for"}:</b> ${escapeHtml(x.bestFor)}<br><b>${lang==="es"?"Zona":"Area"}:</b> ${escapeHtml(x.area)}</div>${contact}${link}<div class="tripbadge">${escapeHtml(x.source||"Wedding weekend research")}</div></article>`}).join("");
}

if("serviceWorker"in navigator){window.addEventListener("load",()=>navigator.serviceWorker.register("sw.js"))}
