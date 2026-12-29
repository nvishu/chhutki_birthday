const P={
lock(){const go=()=>{if($("pw").value.trim().toLowerCase()!==CONFIG.password.toLowerCase())return $("msg").textContent="That nickname does not match. Try again.";
  try{sessionStorage.setItem("open","1")}catch(e){}location.href="home.html"};$("go").onclick=go;$("pw").onkeydown=e=>{if(e.key==="Enter")go()}},
home(){$("hello").textContent=`Happy birthday, ${CONFIG.name}!`;$("go").onclick=party;party();
  if(CONFIG.birthday){const [m,d]=CONFIG.birthday.split("-").map(Number),t=new Date();t.setHours(0,0,0,0);
    const n=new Date(t.getFullYear(),m-1,d);if(n<t)n.setFullYear(n.getFullYear()+1);const days=Math.round((n-t)/864e5);
    $("count").textContent=days?`${days} days until your birthday`:"It is today!"}},
wishes(){CONFIG.wishes.forEach(w=>add("list","div",w,"card"))},
memories(){CONFIG.memories.forEach(m=>add("list","div",m[0]+"\n"+m[1],"card"))},
photos(){let i=0,timer,found=[];const view=n=>{i=n;$("big").style.backgroundImage=`url("${found[n]}")`;$("big").hidden=false};
  for(let n=1;n<=12;n++){const src=`photos/${n}.jpg`,d=add("list","div","","photo"),img=new Image();d.style.backgroundImage=`url("${src}")`;
    img.onload=()=>{found.push(src);d.onclick=()=>view(found.indexOf(src))};img.onerror=()=>{if(n>6)d.remove()};img.src=src}
  $("go").onclick=()=>{if(!found.length)return;view(0);timer=setInterval(()=>view((i+1)%found.length),3000)};
  $("big").onclick=()=>{clearInterval(timer);$("big").hidden=true}},
reasons(){CONFIG.reasons.forEach((r,n)=>{const b=add("list","button",n+1,"tile");b.onclick=()=>{b.textContent=r;b.classList.add("open")}})},
quiz(){let q=0,score=0;const next=()=>{$("list").textContent="";const c=CONFIG.quiz[q];
  if(!c){$("q").textContent=`You scored ${score} of ${CONFIG.quiz.length}`;party();return}
  $("q").textContent=c[0];c[1].forEach((o,n)=>add("list","button",o).onclick=()=>{if(n===c[2])score++;q++;next()})};next()},
coupons(){CONFIG.coupons.forEach(c=>{const d=add("list","div",c+"\n","card"),b=document.createElement("button");b.textContent="Redeem";d.append(b);
  b.onclick=()=>{b.textContent="Redeemed. Show this to "+CONFIG.from;b.disabled=true;party()}})},
game(){const play=()=>{$("list").textContent=$("msg").textContent="";const win=Math.floor(Math.random()*9);
  for(let n=0;n<9;n++){const b=add("list","button","🎈","big");b.onclick=()=>{b.disabled=true;b.textContent=n===win?"🎁":"💥";
    if(n===win){$("msg").textContent="You found the gift!";party()}}}};$("go").onclick=play;play()},
cake(){const light=()=>{$("list").textContent=$("msg").textContent="";let left=5;
  for(let n=0;n<5;n++){const c=add("list","button","🔥","big");c.setAttribute("aria-label","Blow out candle");
    c.onclick=()=>{c.textContent="💨";c.disabled=true;if(!--left){$("msg").textContent="Happy birthday! Make your wish.";party()}}}};$("go").onclick=light;light()},
letter(){const full=CONFIG.letter+"\n"+CONFIG.from;$("go").onclick=()=>{$("go").hidden=true;$("list").hidden=false;let n=0;
  const t=setInterval(()=>{$("list").textContent=full.slice(0,++n);if(n>=full.length)clearInterval(t)},35)}}
};
P[page]();
