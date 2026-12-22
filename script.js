"use strict";
const $=s=>document.querySelector(s);
const KEY="neenddost.v1";
const TAGS=["📱 Phone late tak","☕ Shaam ki chai/coffee","🏃 Exercise kiya","🍽️ Heavy dinner","😰 Tension thi","🧘 Relax karke soya","🎬 Movie/series late","💤 Dopahar ki jhapki"];
const WIND=["📵 Phone doosre room mein / DND on","💡 Lights dim, screen brightness kam","🚿 Halka garam shower ya munh-haath dhoya","📖 10 min kitaab / journal — kal ke 3 kaam likhe","☕ Chai/coffee band (shaam 6 ke baad nahi)","🌡️ Room thanda aur andhera kiya"];
const QLAB=["","Bahut kharab 😖","Kharab 😕","Theek-thaak 😐","Achhi 🙂","Mast, fresh! 🤩"];
let quality=3, selTags=new Set(), mode="wake";

function iso(d){return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")}
function sample(){
  const rows=[[23*60+45,7*60,4,["🧘 Relax karke soya"]],[0*60+30,7*60+10,3,["📱 Phone late tak"]],[23*60+15,6*60+45,4,["🏃 Exercise kiya"]],[1*60+15,7*60+30,2,["🎬 Movie/series late","☕ Shaam ki chai/coffee"]],[23*60+50,7*60+5,4,[]],[0*60+20,6*60+50,3,["😰 Tension thi"]]];
  return rows.map((r,i)=>{const d=new Date();d.setDate(d.getDate()-(rows.length-1-i));
    return{date:iso(d),bed:r[0],wake:r[1],q:r[2],tags:r[3]}});
}
function load(){try{const s=JSON.parse(localStorage.getItem(KEY));if(s&&Array.isArray(s.logs))return s}catch(e){}return{logs:sample(),sample:true,wind:{}}}
function save(){localStorage.setItem(KEY,JSON.stringify(state))}
let state=load();
const mins=t=>{const[a,b]=t.split(":").map(Number);return a*60+b};
const fmtT=m=>{m=Math.round(m);m=((m%1440)+1440)%1440;let h=Math.floor(m/60),mm=m%60;const ap=h>=12?"PM":"AM";h=h%12||12;return h+":"+String(mm).padStart(2,"0")+" "+ap};
const durOf=l=>{let d=l.wake-l.bed;if(d<=0)d+=1440;return d};
const fmtD=m=>{m=Math.round(m);return Math.floor(m/60)+"h "+String(m%60).padStart(2,"0")+"m"};
const dayName=ds=>new Date(ds+"T12:00:00").toLocaleDateString("en-IN",{weekday:"short"});
const dateLbl=ds=>new Date(ds+"T12:00:00").toLocaleDateString("en-IN",{day:"numeric",month:"short",weekday:"short"});
function toast(msg){const t=$("#toast");t.textContent=msg;t.classList.add("show");clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove("show"),2800)}
function countUp(el,text){el.textContent=text;el.animate([{transform:"scale(1.18)"},{transform:"scale(1)"}],{duration:450,easing:"cubic-bezier(.22,1.36,.36,1)"})}

/* ---------- cycle calculator ---------- */
function cycles(){
  const t=mins($("#cycleTime").value||"07:00"),out=$("#cycleOut");out.innerHTML="";
  [6,5,4,3].forEach((c,i)=>{
    const total=c*90+15;
    const when=mode==="wake"?t-total:t+total;
    const div=document.createElement("div");
    div.className="cyc"+(c>=5?" best":"");div.style.animationDelay=(i*0.09)+"s";
    div.innerHTML="<b>"+fmtT(when)+"</b><span>"+c+" cycles · "+fmtD(c*90)+" neend</span>"+
      (c===6?'<br><span class="tag">SABSE BEST</span>':c===5?'<br><span class="tag">ACHHA</span>':c===3?'<br><span class="tag" style="background:#e2725b;color:#fff">KAM HAI</span>':"");
    out.appendChild(div);
  });
}
function setMode(m){mode=m;
  $("#tabWake").classList.toggle("on",m==="wake");$("#tabBed").classList.toggle("on",m==="bed");
  $("#tabWake").setAttribute("aria-selected",m==="wake");$("#tabBed").setAttribute("aria-selected",m==="bed");
  $("#cycleLabel").textContent=m==="wake"?"Uthne ka time":"Sone ka time";cycles();}
$("#tabWake").onclick=()=>setMode("wake");
$("#tabBed").onclick=()=>setMode("bed");
$("#cycleBtn").onclick=cycles;
$("#cycleTime").onchange=cycles;
$("#nowBtn").onclick=()=>{const n=new Date();$("#cycleTime").value=String(n.getHours()).padStart(2,"0")+":"+String(n.getMinutes()).padStart(2,"0");if(mode==="wake")setMode("bed");else cycles()};

/* ---------- log form ---------- */
const chipsEl=$("#tagChips");
TAGS.forEach(t=>{const b=document.createElement("button");b.type="button";b.className="chip";b.textContent=t;
  b.onclick=()=>{selTags.has(t)?selTags.delete(t):selTags.add(t);b.classList.toggle("on")};chipsEl.appendChild(b)});
function paintStars(){document.querySelectorAll("#stars button").forEach(b=>b.classList.toggle("on",+b.dataset.q<=quality));$("#qLabel").textContent=QLAB[quality]}
document.querySelectorAll("#stars button").forEach(b=>b.onclick=()=>{quality=+b.dataset.q;paintStars()});
function preview(){
  const bed=mins($("#fBed").value||"23:30"),wake=mins($("#fWake").value||"07:00");
  let d=wake-bed;if(d<=0)d+=1440;
  const verdict=d>=450?"✅ 7.5+ ghante — solid neend!":d>=390?"🟡 Thodi kam hai, 1 cycle aur mil jata toh mast.":"🔴 Bahut kam — udhaar badhega, kal jaldi sona.";
  $("#durPreview").innerHTML="Neend: <b>"+fmtD(d)+"</b> · "+(d/90).toFixed(1)+" cycles<br>"+verdict;
}
["fBed","fWake"].forEach(id=>$("#"+id).onchange=preview);
$("#logForm").onsubmit=e=>{e.preventDefault();
  const date=$("#fDate").value;if(!date)return;
  const entry={date,bed:mins($("#fBed").value),wake:mins($("#fWake").value),q:quality,tags:[...selTags]};
  if(state.sample){state.logs=[];state.sample=false}
  const ix=state.logs.findIndex(l=>l.date===date);
  if(ix>=0)state.logs[ix]=entry;else state.logs.push(entry);
  state.logs.sort((a,b)=>a.date<b.date?-1:1);save();render();
  toast("🌙 "+dateLbl(date)+" ki neend save ho gayi — "+fmtD(durOf(entry)));
};

/* ---------- render ---------- */
function last7(){
  const out=[];for(let i=6;i>=0;i--){const d=new Date();d.setDate(d.getDate()-i);const k=iso(d);
    out.push({date:k,log:state.logs.find(l=>l.date===k)||null})}return out;
}
function render(){
  const logs=[...state.logs].sort((a,b)=>a.date<b.date?-1:1);
  $("#sampleNote").style.display=state.sample?"":"none";
  const week=last7(),have=week.filter(w=>w.log);
  const last=logs[logs.length-1];
  countUp($("#stLast"),last?fmtD(durOf(last)):"—");
  const avg=have.length?have.reduce((s,w)=>s+durOf(w.log),0)/have.length:0;
  countUp($("#stAvg"),have.length?fmtD(avg):"—");
  const debt=have.reduce((s,w)=>s+Math.max(0,480-durOf(w.log)),0);
  countUp($("#stDebt"),have.length?fmtD(debt):"—");
  let score=0;
  if(have.length){const durScore=Math.min(1,avg/480)*60;
    const qScore=have.reduce((s,w)=>s+w.log.q,0)/have.length/5*25;
    const beds=have.map(w=>w.log.bed<720?w.log.bed+1440:w.log.bed);
    const spread=Math.max(...beds)-Math.min(...beds);
    const regScore=Math.max(0,1-spread/240)*15;
    score=Math.round(durScore+qScore+regScore);}
  countUp($("#stScore"),have.length?String(score):"—");

  const chart=$("#chart");chart.innerHTML="";
  week.forEach(w=>{const col=document.createElement("div");col.className="col";
    if(!w.log){col.classList.add("none");col.innerHTML='<span class="v">—</span><div class="b" style="height:14px"></div><span class="d">'+dayName(w.date)+"</span>"}
    else{const d=durOf(w.log);if(d<390)col.classList.add("low");else if(d>=450)col.classList.add("good");
      col.innerHTML='<span class="v">'+fmtD(d)+'</span><div class="b"></div><span class="d">'+dayName(w.date)+"</span>";
      requestAnimationFrame(()=>{col.querySelector(".b").style.height=Math.min(100,d/600*100)+"%"})}
    chart.appendChild(col)});

  const ins=$("#insights");ins.innerHTML="";
  const add=h=>{const d=document.createElement("div");d.className="ins";d.innerHTML=h;ins.appendChild(d)};
  if(!have.length)add("🌑 Abhi data nahi hai — pehli raat log karo, insights yahin dikhenge.");
  else{
    const best=have.reduce((a,w)=>durOf(w.log)>durOf(a.log)?w:a);
    add("🏆 Sabse achhi raat: <b>"+dateLbl(best.date)+"</b> — "+fmtD(durOf(best.log))+", quality "+"★".repeat(best.log.q));
    const avgBed=have.reduce((s,w)=>s+(w.log.bed<720?w.log.bed+1440:w.log.bed),0)/have.length;
    add("🛏️ Average sone ka time: <b>"+fmtT(avgBed)+"</b>"+(avgBed>1440+60?" — 1 baje ke baad! 30 min pehle try karo.":" — badhiya routine hai."));
    if(debt>=120)add("⚠️ Neend udhaar <b>"+fmtD(debt)+"</b> hai. Ek din mein pura nahi utrega — 3-4 din 30 min jaldi so jao.");
    else if(debt>0)add("👍 Udhaar sirf <b>"+fmtD(debt)+"</b> — ek achhi raat mein clear ho jayega.");
    else add("🎉 Koi udhaar nahi! 7 din se target pura — aise hi rakho.");
    const phone=have.filter(w=>w.log.tags.some(t=>t.includes("Phone")));
    if(phone.length>=2)add("📱 Phone-late wali "+phone.length+" raaton mein average quality kam rahi — wind-down checklist try karo.");
  }

  const hist=$("#histList");hist.innerHTML="";
  $("#histEmpty").hidden=logs.length>0;
  $("#histCount").textContent=logs.length?logs.length+" raatein":"";
  [...logs].reverse().slice(0,14).forEach(l=>{
    const li=document.createElement("li");
    li.innerHTML='<span class="dur">'+fmtD(durOf(l))+'</span><span class="meta"><b>'+dateLbl(l.date)+"</b> · "+fmtT(l.bed)+" → "+fmtT(l.wake)+" · "+"★".repeat(l.q)+(l.tags.length?"<br>"+l.tags.join(" · "):"")+'</span>';
    const del=document.createElement("button");del.className="del";del.textContent="🗑";del.setAttribute("aria-label","Delete "+l.date);
    del.onclick=()=>{state.logs=state.logs.filter(x=>x!==l);save();render();toast("Entry hata di")};
    li.appendChild(del);hist.appendChild(li);
  });
  renderWind();
}

/* ---------- wind-down ---------- */
function renderWind(){
  const today=iso(new Date());
  if(state.wind.date!==today)state.wind={date:today,done:[]};
  const ul=$("#windList");ul.innerHTML="";
  WIND.forEach((w,i)=>{const li=document.createElement("li");const done=state.wind.done.includes(i);
    li.className=done?"done":"";li.setAttribute("role","checkbox");li.setAttribute("aria-checked",done);li.tabIndex=0;
    li.innerHTML='<span class="box">'+(done?"✓":"")+'</span><span class="t">'+w+"</span>";
    const flip=()=>{const s=new Set(state.wind.done);s.has(i)?s.delete(i):s.add(i);state.wind.done=[...s];save();renderWind();
      if(state.wind.done.length===WIND.length)toast("🕯️ Wind-down pura! Ab phone rakho, so jao. Shubh raatri 🌙")};
    li.onclick=flip;li.onkeydown=e=>{if(e.key===" "||e.key==="Enter"){e.preventDefault();flip()}};
    ul.appendChild(li)});
  const pct=Math.round(state.wind.done.length/WIND.length*100);
  $("#windBar").style.width=pct+"%";$("#windPct").textContent=pct+"% · "+state.wind.done.length+"/"+WIND.length;
  $("#windMsg").textContent=pct===100?"Sab ho gaya — ab sach mein so jao 😴":pct>=50?"Aadha ho gaya, bas thoda aur.":"Sone se 1 ghanta pehle shuru karo — dimaag ko signal milta hai.";
}

$("#copyBtn").onclick=async()=>{
  const week=last7().filter(w=>w.log);
  if(!week.length){toast("Pehle ek raat log karo");return}
  const avg=week.reduce((s,w)=>s+durOf(w.log),0)/week.length;
  const txt="🌙 Meri neend — pichhle 7 din\nAverage: "+fmtD(avg)+"\n"+week.map(w=>dayName(w.date)+": "+fmtD(durOf(w.log))+" "+"★".repeat(w.log.q)).join("\n")+"\n— SleepTrack se";
  try{await navigator.clipboard.writeText(txt);toast("📋 Summary copy ho gaya!")}catch(e){toast("Copy nahi hua — browser permission check karo")}
};
$("#resetBtn").onclick=()=>{state={logs:sample(),sample:true,wind:state.wind};save();render();toast("Sample data wapas aa gaya")};

/* ---------- init ---------- */
$("#fDate").value=iso(new Date());
paintStars();preview();cycles();render();
