
(() => {
"use strict";
const $ = s => document.querySelector(s);
const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const KEY = "rusca_a2_b1_progress_v1";
const pronouns = ["я","ты","он/она","мы","вы","они"];
let words = [], state = {tab:"home",group:1,index:0,known:[],review:[],dailyGoal:20,streak:0,flashIndex:0,showAnswer:false,quiz:null};
let toastTimer;

function save(){try{localStorage.setItem(KEY,JSON.stringify(state));}catch(e){}}
function load(){try{const x=JSON.parse(localStorage.getItem(KEY)||"null");if(x)state={...state,...x};}catch(e){}}
function notify(msg){const t=$("#toast");t.textContent=msg;t.classList.remove("hidden");clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.add("hidden"),2300);}
function currentGroup(){return words.filter(w=>Number(w.group)===Number(state.group));}
function currentWord(){const list=currentGroup();return list[Math.min(state.index,list.length-1)]||words[0];}
function completed(){return state.known.length;}
function speak(text,lang="ru-RU"){
 if(!("speechSynthesis" in window)){notify("Bu tarayıcı seslendirmeyi desteklemiyor.");return;}
 speechSynthesis.cancel();
 const u=new SpeechSynthesisUtterance(text);
 u.lang=lang;u.rate=.82;speechSynthesis.speak(u);
}
function setTab(tab){state.tab=tab;save();render();}
function shell(html){
 $("#main-content").innerHTML=html;
 document.querySelectorAll(".nav-item").forEach(b=>b.classList.toggle("active",b.dataset.tab===state.tab));
 $("#header-group-label").textContent=`Grup ${state.group} / 76`;
 const n=state.review.length;
 $("#review-badge").textContent=n;
 $("#review-badge").classList.toggle("hidden",!n);
}
function wordCard(w){
 return `<div class="card">
 <div class="badge-row"><span class="badge">Fiil ${w.order}/758</span><span class="badge">${esc(w.aspect||"")}</span>${w.is_motion?'<span class="badge">Hareket fiili</span>':''}</div>
 <div class="ru-word">${esc(w.infinitive)}</div>
 <div class="tr-meaning">${esc(w.tr)}</div>
 <p class="small-muted">${esc(w.case_government||"")}</p>
 ${w.motion_info?`<p class="small-muted">${esc(w.motion_info.type||"")} · ${esc(w.motion_info.pair||"")}</p>`:""}
 <div class="button-row">
 <button class="btn-secondary" data-speak="${esc(w.infinitive)}">🔊 Dinle</button>
 <button class="btn-secondary btn-sage" data-known="${esc(w.id)}">✓ Öğrendim</button>
 <button class="btn-secondary btn-sand" data-review="${esc(w.id)}">↻ Tekrar listesine ekle</button>
 </div></div>`;
}
function conjugationBlock(label,obj){
 if(!obj)return "";
 const forms=Array.isArray(obj.present_future)?obj.present_future:[];
 const past=Array.isArray(obj.past)?obj.past:[];
 const imp=Array.isArray(obj.imperative)?obj.imperative:[];
 return `<div class="card"><h3>${esc(label)} · ${esc(obj.infinitive||"")}</h3>
 <h4 class="section-title">Şimdiki zaman / gelecek zaman</h4>
 <table class="conj-table">${forms.map((f,i)=>`<tr><td class="conj-pronoun">${pronouns[i]||"—"}</td><td>${esc(f)}</td></tr>`).join("")}</table>
 <h4 class="section-title">Geçmiş zaman</h4><p>${past.map(esc).join(" · ")||"Veri yok"}</p>
 <h4 class="section-title">Emir kipi</h4><p>${imp.map(esc).join(" · ")||"Veri yok"}</p>
 ${obj.note?`<p class="small-muted">${esc(obj.note)}</p>`:""}</div>`;
}
function home(){
 const pct=Math.round(completed()/Math.max(words.length,1)*100);
 shell(`<section class="hero-card"><h2 class="hero-title">Bugünkü Rusça çalışmana başla</h2>
 <p class="hero-sub">758 fiil · 76 grup · çevrimdışı çalışma desteği</p>
 <button class="cta-primary" data-goto="lesson">Derse devam et →</button></section>
 <div class="stats-grid">
 <div class="stat-box"><div class="stat-label">Toplam fiil</div><div class="stat-value">${words.length}</div></div>
 <div class="stat-box"><div class="stat-label">Öğrendim</div><div class="stat-value">${completed()}</div></div>
 <div class="stat-box"><div class="stat-label">İlerleme</div><div class="stat-value">%${pct}</div></div>
 <div class="stat-box"><div class="stat-label">Tekrar listesi</div><div class="stat-value">${state.review.length}</div></div>
 </div>
 <div class="card"><div class="row-between"><h3 class="section-title">Genel ilerleme</h3><b>%${pct}</b></div>
 <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div></div>
 <div class="card"><h3 class="section-title">Fiil grupları</h3>
 <p class="small-muted">Bir grubu seçerek o gruptaki fiillere çalış.</p>
 <div class="group-strip">${Array.from({length:76},(_,i)=>i+1).map(g=>`<button class="group-chip ${g===state.group?"current":""} ${words.some(w=>Number(w.group)===g&&state.known.includes(String(w.id)))?"completed":""}" data-group="${g}">${g}. Grup</button>`).join("")}</div></div>
 <div class="card"><h3 class="section-title">Çalışma önerisi</h3>
 <p class="small-muted">Önce fiilin anlamını öğren, sesli dinle, çekimlerini incele ve ardından kendini test et. Öğrendiklerini tekrar listesine ekleyebilirsin.</p></div>`);
}
function lesson(){
 const w=currentWord(),g=currentGroup();
 shell(`<div class="row-between"><div><h2>Grup ${state.group}</h2><p class="small-muted">${g.length} fiil · ${state.index+1}. fiil</p></div>
 <div class="button-row"><button class="btn-secondary" data-prev>←</button><button class="btn-secondary" data-next>→</button></div></div>
 ${wordCard(w)}
 ${conjugationBlock("НСВ · Bitmemiş görünüş",w.nsv)}
 ${conjugationBlock("СВ · Bitmiş görünüş",w.sv)}
 <div class="card"><h3 class="section-title">Fiil görünüşü</h3>
 <p>${w.sv?`НСВ: <b>${esc(w.nsv?.infinitive||"")}</b><br>СВ: <b>${esc(w.sv.infinitive||"")}</b>`:"Bu kayıtta eşleşen СВ fiili bulunmuyor."}</p>
 <p class="small-muted">НСВ genellikle süreci, tekrarı veya devam eden eylemi; СВ ise tamamlanmış sonucu vurgular.</p></div>`);
}
function cards(){
 const w=currentGroup()[state.flashIndex%Math.max(currentGroup().length,1)]||words[0];
 shell(`<h2>Kart çalışması</h2><p class="small-muted">Kartın üzerine dokunarak Türkçe anlamı göster.</p>
 <div class="flashcard" data-flip><div class="badge">Grup ${state.group}</div>
 <div class="ru-word">${esc(w.infinitive)}</div>
 ${state.showAnswer?`<div class="tr-meaning">${esc(w.tr)}</div>`:'<p class="muted">Anlamı görmek için dokun</p>'}
 <button class="btn-secondary" data-speak="${esc(w.infinitive)}">🔊 Dinle</button></div>
 <div class="button-row"><button class="btn-secondary" data-card-prev>← Önceki</button>
 <button class="btn-secondary" data-flip>Göster / Gizle</button>
 <button class="btn-secondary" data-card-next>Sonraki →</button></div>
 ${conjugationBlock("НСВ",w.nsv)}`);
}
function writeMode(){
 const w=words[(state.group-1)*10+state.index]||words[0];
 shell(`<h2>Yazma çalışması</h2><p class="small-muted">Türkçe anlamı görüp Rusça mastarı yaz.</p>
 <div class="card"><div class="tr-meaning">${esc(w.tr)}</div>
 <input class="text-input" id="write-answer" autocomplete="off" autocapitalize="off" placeholder="Rusça fiili yaz...">
 <button class="cta-primary" data-check-write="${esc(w.id)}">Cevabı kontrol et</button>
 <div id="write-feedback"></div></div>${wordCard(w)}`);
}
function makeQuiz(){
 const w=words[Math.floor(Math.random()*words.length)];
 const pool=[w,...words.filter(x=>x.id!==w.id).sort(()=>Math.random()-.5).slice(0,3)].sort(()=>Math.random()-.5);
 state.quiz={id:w.id,answer:w.tr,options:pool.map(x=>({id:x.id,text:x.tr})),done:false};
}
function testMode(){
 if(!state.quiz||state.quiz.done)makeQuiz();
 const q=state.quiz,w=words.find(x=>String(x.id)===String(q.id));
 shell(`<h2>Mini test</h2><p class="small-muted">Rusça fiilin Türkçe karşılığını seç.</p>
 <div class="card"><div class="ru-word">${esc(w.infinitive)}</div>
 <div class="quiz-options">${q.options.map(o=>`<button class="quiz-option" data-answer="${esc(o.id)}">${esc(o.text)}</button>`).join("")}</div>
 <div id="quiz-feedback"></div><div class="button-row"><button class="btn-secondary" data-new-quiz>Yeni soru</button></div></div>`);
}
function review(){
 const list=state.review.map(id=>words.find(w=>String(w.id)===String(id))).filter(Boolean);
 shell(`<h2>Tekrar listesi</h2><p class="small-muted">${list.length} fiil tekrar için kaydedildi.</p>
 ${list.length?`<div class="word-list">${list.map(w=>`<div class="word-row"><div><b>${esc(w.infinitive)}</b><div class="small-muted">${esc(w.tr)}</div></div><button class="btn-secondary btn-sage" data-remove-review="${esc(w.id)}">Kaldır</button></div>`).join("")}</div>`:'<div class="card">Tekrar listesi boş. Ders ekranından fiil ekleyebilirsin.</div>'}`);
}
function render(){
 if(!words.length)return;
 ({home,lesson,cards,write:writeMode,test:testMode,review}[state.tab]||home)();
}
function modal(title,html){
 $("#modal-title").textContent=title;
 $("#modal-body").innerHTML=html;
 $("#modal-backdrop").classList.remove("hidden");
}
function closeModal(){$("#modal-backdrop").classList.add("hidden");}
function grammar(){
 modal("Rusça isim hâlleri",`<p>Rusçada altı temel isim hâli vardır:</p><ol>
 <li><b>Именительный</b> — yalın hâl: кто? что?</li>
 <li><b>Родительный</b> — -in / yokluk: кого? чего?</li>
 <li><b>Дательный</b> — yönelme: кому? чему?</li>
 <li><b>Винительный</b> — belirtme: кого? что?</li>
 <li><b>Творительный</b> — araç / birliktelik: кем? чем?</li>
 <li><b>Предложный</b> — edatlı hâl: о ком? о чём?</li>
 </ol><p class="small-muted">Fiillerin yanında gösterilen yönetim bilgileri, hangi hâlin veya edatın kullanılabileceğini belirtir.</p>`);
}
function settings(){
 modal("Ayarlar ve yedekleme",`<label>Günlük hedef (dakika)
 <input class="text-input" id="goal-input" type="number" min="5" max="180" value="${state.dailyGoal}"></label>
 <button class="cta-primary" id="save-goal">Hedefi kaydet</button>
 <div class="button-row"><button class="btn-secondary" id="export-data">Yedeği indir</button>
 <button class="btn-secondary" id="import-trigger">Yedek yükle</button>
 <input id="import-file" type="file" accept="application/json" class="hidden"></div>
 <p class="small-muted">İlerleme bu cihazın tarayıcısında saklanır. Tarayıcı verilerini silmeden önce yedek al.</p>`);
}
function markKnown(id){
 if(!state.known.includes(String(id)))state.known.push(String(id));
 state.review=state.review.filter(x=>String(x)!==String(id));
 save();notify("Öğrenildi olarak kaydedildi.");render();
}
document.addEventListener("click",e=>{
 const b=e.target.closest("button,[data-flip]");
 if(!b)return;
 if(b.dataset.tab){setTab(b.dataset.tab);return;}
 if(b.dataset.goto){setTab(b.dataset.goto);return;}
 if(b.dataset.group){state.group=Number(b.dataset.group);state.index=0;state.flashIndex=0;state.showAnswer=false;save();render();return;}
 if(b.dataset.speak!==undefined){speak(b.dataset.speak);return;}
 if(b.dataset.known){markKnown(b.dataset.known);return;}
 if(b.dataset.review){
  if(!state.review.includes(String(b.dataset.review)))state.review.push(String(b.dataset.review));
  save();notify("Tekrar listesine eklendi.");render();return;
 }
 if(b.hasAttribute("data-next")){state.index=(state.index+1)%Math.max(currentGroup().length,1);save();render();return;}
 if(b.hasAttribute("data-prev")){state.index=(state.index-1+Math.max(currentGroup().length,1))%Math.max(currentGroup().length,1);save();render();return;}
 if(b.hasAttribute("data-flip")){state.showAnswer=!state.showAnswer;render();return;}
 if(b.hasAttribute("data-card-next")){state.flashIndex++;state.showAnswer=false;render();return;}
 if(b.hasAttribute("data-card-prev")){state.flashIndex=Math.max(0,state.flashIndex-1);state.showAnswer=false;render();return;}
 if(b.dataset.checkWrite){
  const w=words.find(x=>String(x.id)===String(b.dataset.checkWrite));
  const val=$("#write-answer").value.trim().toLowerCase().replaceAll("ё","е");
  const expected=(w.nsv?.infinitive||w.infinitive).toLowerCase().replaceAll("ё","е");
  $("#write-feedback").innerHTML=val===expected?`<div class="feedback-box">Doğru! ${esc(w.infinitive)} — ${esc(w.tr)}</div>`:`<div class="feedback-box" style="border-color:var(--accent-coral)">Doğru cevap: <b>${esc(w.infinitive)}</b></div>`;
  return;
 }
 if(b.dataset.answer){
  const ok=String(b.dataset.answer)===String(state.quiz.id);
  $("#quiz-feedback").innerHTML=`<div class="feedback-box">${ok?"Doğru cevap!":"Doğru cevap: "+esc(state.quiz.answer)}</div>`;
  state.quiz.done=true;if(ok)markKnown(state.quiz.id);return;
 }
 if(b.hasAttribute("data-new-quiz")){makeQuiz();render();return;}
 if(b.dataset.removeReview){state.review=state.review.filter(x=>String(x)!==String(b.dataset.removeReview));save();render();return;}
 if(b.id==="btn-grammar-ref"){grammar();return;}
 if(b.id==="btn-settings"){settings();return;}
 if(b.id==="modal-close"||b.id==="modal-backdrop"){closeModal();return;}
 if(b.id==="save-goal"){
  state.dailyGoal=Math.max(5,Math.min(180,Number($("#goal-input").value)||20));
  save();closeModal();notify("Hedef kaydedildi.");return;
 }
 if(b.id==="export-data"){
  const blob=new Blob([JSON.stringify(state,null,2)],{type:"application/json"});
  const a=document.createElement("a");a.href=URL.createObjectURL(blob);
  a.download="rusca-a2-b1-yedek.json";a.click();URL.revokeObjectURL(a.href);return;
 }
 if(b.id==="import-trigger"){$("#import-file").click();return;}
});
document.addEventListener("change",e=>{
 if(e.target.id==="import-file"){
  const f=e.target.files[0];if(!f)return;
  const r=new FileReader();
  r.onload=()=>{
   try{state={...state,...JSON.parse(r.result)};save();closeModal();render();notify("Yedek yüklendi.");}
   catch(err){notify("Yedek dosyası okunamadı.");}
  };
  r.readAsText(f);
 }
});
document.querySelectorAll(".nav-item").forEach(b=>b.addEventListener("click",()=>setTab(b.dataset.tab)));
$("#btn-grammar-ref").addEventListener("click",grammar);
$("#btn-settings").addEventListener("click",settings);
$("#modal-close").addEventListener("click",closeModal);
window.addEventListener("online",()=>{
 $("#offline-pill").textContent="Çevrimiçi";
 $("#offline-pill").classList.remove("offline");
});
window.addEventListener("offline",()=>{
 $("#offline-pill").textContent="Çevrimdışı";
 $("#offline-pill").classList.add("offline");
});
if(!navigator.onLine){
 $("#offline-pill").textContent="Çevrimdışı";
 $("#offline-pill").classList.add("offline");
}
load();
fetch("./data/vocabulary.json")
 .then(r=>{if(!r.ok)throw new Error("Veri dosyası bulunamadı");return r.json();})
 .then(data=>{
  words=Array.isArray(data.words)?data.words:[];
  if(!words.length)throw new Error("Fiil listesi boş");
  state.group=Math.max(1,Math.min(76,Number(state.group)||1));
  render();
  if("serviceWorker" in navigator)
   navigator.serviceWorker.register("./service-worker.js").catch(()=>{});
 })
 .catch(err=>{
  $("#main-content").innerHTML=`<div class="card"><h2>Veri yüklenemedi</h2>
  <p>${esc(err.message)}</p>
  <p class="small-muted">GitHub Pages'e yüklerken data/vocabulary.json dosyasının aynı klasör yapısında olduğundan emin ol.</p></div>`;
 });
})();
