const $=id=>document.getElementById(id), page=document.body.dataset.page;
const PAGES={home:"Home",wishes:"Wishes",photos:"Photos",memories:"Memories",reasons:"Reasons",quiz:"Quiz",coupons:"Gifts",game:"Game",cake:"Cake",letter:"Letter"};
function add(parent,tag,text,cls){const e=document.createElement(tag);e.textContent=text??"";if(cls)e.className=cls;$(parent).append(e);return e}
function party(){for(let i=0;i<90;i++){const d=document.createElement("div");d.className="drop";
  d.style.cssText=`left:${Math.random()*100}vw;background:${["#ff6f91","#ffc145","#8fe3c4"][i%3]};animation-delay:${Math.random()}s`;
  document.body.append(d);setTimeout(()=>d.remove(),4200)}}
if(page!=="lock"){
  try{if(!sessionStorage.getItem("open"))location.replace("index.html")}catch(e){}
  for(const k in PAGES){const a=add("nav","a",PAGES[k],k===page?"on":"");a.href=k+".html"}
  const audio=new Audio(`songs/${page}.mp3`);audio.loop=true;
  const m=document.createElement("button");m.id="music";document.body.append(m);
  const label=()=>m.textContent=audio.paused?"Play music":"Pause music";
  audio.onplay=audio.onpause=label;label();audio.play().catch(label);
  m.onclick=()=>audio.paused?audio.play().catch(()=>{}):audio.pause();
}
