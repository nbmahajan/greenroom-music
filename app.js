const $=s=>document.querySelector(s), audio=$("#audio");
let queue=[], current=-1, liked=JSON.parse(localStorage.getItem("gr_liked")||"[]"), recent=JSON.parse(localStorage.getItem("gr_recent")||"[]"), shuffle=false, repeat=false;
const esc=s=>String(s||"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function toast(t){const x=$("#toast");x.textContent=t;x.classList.add("show");setTimeout(()=>x.classList.remove("show"),2200)}
function time(n){if(!Number.isFinite(n))return"0:00";return Math.floor(n/60)+":"+String(Math.floor(n%60)).padStart(2,"0")}
function safeLicense(u){return typeof u==="string" && (/creativecommons\.org\/licenses\//i.test(u)||/creativecommons\.org\/publicdomain\//i.test(u)||/creativecommons\.org\/publicdomain\/zero/i.test(u))}
async function search(term){
 $("#results").innerHTML='<div class="empty">Finding music…</div>';
 try{
  const q=`mediatype:audio AND (${term.split(/\s+/).filter(Boolean).map(w=>`title:${w} OR subject:${w}`).join(" OR ")})`;
  const url="https://archive.org/advancedsearch.php?"+new URLSearchParams({q,"fl[]":"identifier,title,creator,year,licenseurl",rows:"40",page:"1",output:"json"});
  const data=await (await fetch(url)).json(), docs=data.response?.docs||[];
  const licensed=docs.filter(d=>safeLicense(d.licenseurl));
  const detailed=await Promise.all(licensed.slice(0,18).map(async d=>{
    try{const m=await (await fetch("https://archive.org/metadata/"+encodeURIComponent(d.identifier))).json();
      const fs=(m.files||[]).filter(f=>f.name && /\.(mp3|ogg|flac|m4a)$/i.test(f.name) && !f.name.includes("__ia_thumb"));
      const f=fs.find(f=>/vbr mp3|mp3/i.test(f.format||""))||fs[0];
      if(!f)return null;
      return {id:d.identifier,title:d.title||d.identifier,artist:Array.isArray(d.creator)?d.creator.join(", "):(d.creator||"Internet Archive"),year:d.year||"",license:d.licenseurl,url:`https://archive.org/download/${encodeURIComponent(d.identifier)}/${f.name.split("/").map(encodeURIComponent).join("/")}`,image:m.metadata?.image?`https://archive.org/services/img/${encodeURIComponent(d.identifier)}`:""};
    }catch{return null}
  }));
  queue=detailed.filter(Boolean); renderTracks(queue,$("#results"));
  if(!queue.length)$("#results").innerHTML='<div class="empty">No matching tracks with a recognised Creative Commons or public-domain licence were found. Try another search.</div>';
 }catch(e){$("#results").innerHTML='<div class="empty">Could not reach the music catalogue. Check your internet connection and try again.</div>'}
}
function renderTracks(items,el){
 if(!items.length){el.innerHTML='<div class="empty">No songs here yet.</div>';return}
 el.innerHTML=items.map((t,i)=>`<div class="track"><div class="cover">${t.image?`<img src="${esc(t.image)}" alt="">`:"♫"}</div><div class="trackmeta" data-play="${i}"><b>${esc(t.title)}</b><span>${esc(t.artist)} · ${esc(t.year)}</span></div><button data-like="${i}" aria-label="Like">${liked.some(x=>x.id===t.id)?"♥":"♡"}</button><button data-play="${i}" aria-label="Play">▶</button></div>`).join("");
 el.querySelectorAll("[data-play]").forEach(b=>b.addEventListener("click",()=>play(Number(b.dataset.play),items)));
 el.querySelectorAll("[data-like]").forEach(b=>b.addEventListener("click",()=>toggleLike(items[Number(b.dataset.like)])));
}
function toggleLike(t){if(!t)return;const i=liked.findIndex(x=>x.id===t.id);if(i>=0)liked.splice(i,1);else liked.unshift(t);localStorage.setItem("gr_liked",JSON.stringify(liked));renderLibrary();if(current>=0)$("#likeCurrent").textContent=liked.some(x=>x.id===queue[current]?.id)?"♥":"♡";toast(i>=0?"Removed from liked songs":"Added to liked songs")}
function renderLibrary(){ $("#likedCount").textContent=liked.length+" songs";renderTracks(liked,$("#likedTracks"));renderTracks(recent,$("#recentTracks"))}
function play(i,items=queue){if(!items[i])return;queue=items;current=i;const t=queue[current];audio.src=t.url;audio.play().catch(()=>toast("Tap play again if your browser blocked playback"));recent=[t,...recent.filter(x=>x.id!==t.id)].slice(0,15);localStorage.setItem("gr_recent",JSON.stringify(recent));updatePlayer();renderLibrary()}
function updatePlayer(){const t=queue[current];if(!t)return;$("#miniTitle").textContent=t.title;$("#miniArtist").textContent=t.artist;$("#playerTitle").textContent=t.title;$("#playerArtist").textContent=t.artist;$("#miniArt").innerHTML=t.image?`<img src="${esc(t.image)}" style="width:100%;height:100%;object-fit:cover">`:"♫";$("#playerArt").innerHTML=t.image?`<img src="${esc(t.image)}" alt="">`:"♫";$("#miniPlayer").classList.remove("hidden");$("#likeCurrent").textContent=liked.some(x=>x.id===t.id)?"♥":"♡"}
function togglePlay(){if(!audio.src)return toast("Choose a track first");if(audio.paused)audio.play();else audio.pause()}
function playNext(){if(!queue.length)return;let n=shuffle?Math.floor(Math.random()*queue.length):(current+1)%queue.length;play(n,queue)}
function showScreen(name){document.querySelectorAll(".screen").forEach(x=>x.classList.toggle("active",x.id===name));document.querySelectorAll(".navitem").forEach(x=>x.classList.toggle("active",x.dataset.screen===name))}
$("#searchBtn").onclick=()=>search($("#searchInput").value.trim()||"ambient");$("#searchInput").addEventListener("keydown",e=>{if(e.key==="Enter")$("#searchBtn").click()});
document.querySelectorAll(".chip").forEach(b=>b.onclick=()=>{document.querySelectorAll(".chip").forEach(x=>x.classList.remove("selected"));b.classList.add("selected");search(b.dataset.term)});
document.querySelectorAll(".navitem").forEach(b=>b.onclick=()=>showScreen(b.dataset.screen));
$("#miniPlay").onclick=togglePlay;$("#miniNext").onclick=playNext;$("#bigPlay").onclick=togglePlay;$("#next").onclick=playNext;$("#prev").onclick=()=>{if(audio.currentTime>3)audio.currentTime=0;else if(current>0)play(current-1,queue)};
$("#shuffle").onclick=()=>{shuffle=!shuffle;$("#shuffle").style.color=shuffle?"#1ed760":"white"};$("#repeat").onclick=()=>{repeat=!repeat;$("#repeat").style.color=repeat?"#1ed760":"white"};$("#likeCurrent").onclick=()=>toggleLike(queue[current]);
$("#miniPlayer").addEventListener("click",e=>{if(!e.target.closest("button"))$("#nowPlaying").classList.remove("hidden")});$("#closePlayer").onclick=()=>$("#nowPlaying").classList.add("hidden");
audio.addEventListener("play",()=>{$("#bigPlay").textContent="Ⅱ";$("#miniPlay").textContent="Ⅱ"});audio.addEventListener("pause",()=>{$("#bigPlay").textContent="▶";$("#miniPlay").textContent="▶"});audio.addEventListener("timeupdate",()=>{if(!audio.duration)return;$("#seek").value=audio.currentTime/audio.duration*100;$("#elapsed").textContent=time(audio.currentTime);$("#duration").textContent=time(audio.duration)});$("#seek").oninput=e=>{if(audio.duration)audio.currentTime=audio.duration*e.target.value/100};audio.addEventListener("ended",()=>{if(repeat){audio.currentTime=0;audio.play()}else playNext()});
$("#aboutBtn").onclick=()=>$("#about").classList.remove("hidden");$("#closeAbout").onclick=$("#okAbout").onclick=()=>$("#about").classList.add("hidden");
renderLibrary();search("ambient");
if("serviceWorker" in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
