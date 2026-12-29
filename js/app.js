const $=id=>document.getElementById(id),C=CONFIG;
function add(p,tag,text,cls){const e=document.createElement(tag);e.textContent=text??"";if(cls)e.className=cls;$(p).append(e);return e}
const shuffle=a=>a.sort(()=>Math.random()-.5);
function float(icon){const s=add("sky","span",icon);s.style.left=Math.random()*95+"vw";s.style.fontSize=14+Math.random()*24+"px";setTimeout(()=>s.remove(),7000)}
setInterval(()=>float(["💗","🌸","✨","🎀"][Math.random()*4|0]),600);
const party=()=>{for(let i=0;i<40;i++)setTimeout(()=>float(["🎉","💖","🎈","🌷"][i%4]),i*40)};
const PAGES={home:"Home",wishes:"Wishes",photos:"Photos",memories:"Memories",reasons:"Reasons",games:"Games",wheel:"Spin",quiz:"Quiz",gifts:"Gifts",cake:"Cake",letter:"Letter"};
const audio=new Audio();audio.loop=true;audio.onerror=()=>{if(!audio.src.endsWith("song1.mp3")){audio.src="songs/song1.mp3";audio.play().catch(()=>{})}};
const label=()=>$("music").textContent=audio.paused?"Play music":"Pause music";audio.onplay=audio.onpause=label;
$("music").onclick=()=>audio.paused?audio.play().catch(()=>{}):audio.pause();
function show(id){document.querySelectorAll(".page").forEach(p=>p.classList.toggle("on",p.id===id));
  document.querySelectorAll("nav button").forEach(b=>b.classList.toggle("on",b.dataset.go===id));
  const quiet=audio.paused&&audio.src;audio.src=`songs/song${Object.keys(PAGES).indexOf(id)+1}.mp3`;if(!quiet)audio.play().catch(label);scrollTo(0,0);party()}
for(const k in PAGES)add("nav","button",PAGES[k]).dataset.go=k;
document.addEventListener("click",e=>{const g=e.target.dataset.go;if(g)show(g)});
const unlock=()=>{if($("pw").value.trim().toLowerCase()!==C.password)return $("err").textContent="Not that one. Try your pet name 💗";$("nav").hidden=$("music").hidden=false;show("home")};
$("open").onclick=unlock;$("pw").onkeydown=e=>{if(e.key==="Enter")unlock()};
$("hello").textContent=`Happy Birthday, ${C.name}!`;
C.wishes.forEach(w=>add("wishList","div",w,"card"));C.memories.forEach(m=>add("memList","div",m.join("\n"),"card"));
let pics=[],cur=0,timer;const view=n=>{cur=n;$("big").style.backgroundImage=`url("${pics[n]}")`;$("big").hidden=false};
for(let n=1;n<=12;n++){const src=`photos/pic${n}.jpg`,d=add("photoList","div","","photo"),i=new Image();d.style.backgroundImage=`url("${src}")`;
  i.onload=()=>{pics.push(src);d.onclick=()=>view(pics.indexOf(src))};i.onerror=()=>{if(n>6)d.remove()};i.src=src}
$("slide").onclick=()=>{if(pics.length){view(0);timer=setInterval(()=>view((cur+1)%pics.length),3000)}};$("big").onclick=()=>{clearInterval(timer);$("big").hidden=true};
C.reasons.forEach(r=>{const b=add("reasonList","button","💗","flip");b.onclick=()=>{b.textContent=r;b.classList.add("on")}});
let first=null,busy=false,pairs=0;
shuffle([..."🌸🎀🍰🧸🦋🍭".matchAll(/./gu)].flatMap(m=>[m[0],m[0]])).forEach(v=>{const b=add("match","button","❔");b.onclick=()=>{
  if(busy||b===first||b.disabled)return;b.textContent=v;if(!first){first=b;first.v=v;return}
  if(first.v===v){b.disabled=first.disabled=true;first=null;if(++pairs===6){$("matchMsg").textContent="All matched! 🎉";party()}}
  else{busy=true;setTimeout(()=>{b.textContent=first.textContent="❔";first=null;busy=false},700)}}});
$("start").onclick=()=>{let score=0,left=20;$("start").disabled=true;const t=setInterval(()=>{$("arena").textContent="";
  if(left--<=0){clearInterval(t);$("start").disabled=false;$("score").textContent=score>=10?`You won with ${score}! 🏆`:`You caught ${score}. Try again!`;if(score>=10)party();return}
  const h=add("arena","button","💖");h.style.left=Math.random()*80+"%";h.style.top=Math.random()*78+"%";h.onclick=()=>{h.remove();$("score").textContent=`Hearts: ${++score}`}},1000)};
let turn=0;C.wheel.forEach((w,i)=>add("wheelList","li",`${i+1}. ${w}`));
$("spin").onclick=()=>{const i=Math.random()*C.wheel.length|0;turn+=1800;$("spin").disabled=true;$("won").textContent="";
  $("disc").style.transform=`rotate(${turn-(i*60+30)}deg)`;setTimeout(()=>{$("won").textContent="You won: "+C.wheel[i];$("spin").disabled=false;party()},3600)};
let q=0,s=0;(function ask(){$("answers").textContent="";const c=C.quiz[q];if(!c){$("q").textContent=`You scored ${s}/${C.quiz.length} 💕`;return}
  $("q").textContent=c[0];c[1].forEach((o,i)=>add("answers","button",o).onclick=()=>{if(i===c[2]){s++;party()}q++;ask()})})();
C.gifts.forEach(g=>{const b=add("giftList","button","🎁 Open gift");b.onclick=()=>{b.textContent=g;party()}});
$("secret").textContent=C.secret;const x=$("scratch").getContext("2d");x.fillStyle="#ff8fb8";x.fillRect(0,0,300,140);x.fillStyle="#fff";x.font="20px sans-serif";x.fillText("Rub me ✨",105,76);x.globalCompositeOperation="destination-out";
$("scratch").onpointermove=e=>{const r=e.target.getBoundingClientRect();x.beginPath();x.arc(e.clientX-r.left,e.clientY-r.top,22,0,7);x.fill()};
let lit=5;for(let i=0;i<5;i++){const c=add("candles","button","🔥");c.onclick=()=>{c.textContent="💨";c.disabled=true;if(!--lit){$("done").textContent="Happy birthday, Chhutki! 🎉";party()}}}
$("env").onclick=()=>{$("env").hidden=true;$("text").hidden=false;const full=C.letter+"\n"+C.from;let n=0;const t=setInterval(()=>{$("text").textContent=full.slice(0,++n);if(n>=full.length)clearInterval(t)},35)};
