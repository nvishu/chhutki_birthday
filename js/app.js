/* =========================================================
   Birthday surprise - app
   ========================================================= */
(() => {
"use strict";
const C = window.CONFIG || {};
const $ = id => document.getElementById(id);
const el = (tag, cls, text, parent) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; if (parent) parent.append(e); return e; };
const rand = (a, b) => a + Math.random() * (b - a);
const pick = a => a[Math.random() * a.length | 0];
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
const vibrate = p => { try { navigator.vibrate && navigator.vibrate(p); } catch (e) {} };
const stagger = box => [...box.children].forEach((c, i) => { c.classList.add("rv"); c.style.setProperty("--i", i + 2); });
const restartAnim = (node, cls) => { node.classList.remove(cls); void node.offsetWidth; node.classList.add(cls); };

/* ---------------- Sounds (generated, no files needed) ---------------- */
let actx = null, noise = null;
function ac() {
  if (!actx) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return null; actx = new A(); }
  if (actx.state === "suspended") actx.resume();
  return actx;
}
function popSound() {
  const a = ac(); if (!a) return; const t = a.currentTime;
  if (!noise) { const len = a.sampleRate * .2 | 0; noise = a.createBuffer(1, len, a.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3); }
  const n = a.createBufferSource(); n.buffer = noise;
  const f = a.createBiquadFilter(); f.type = "bandpass"; f.frequency.value = rand(900, 1900); f.Q.value = .7;
  const g = a.createGain(); g.gain.setValueAtTime(.6, t); g.gain.exponentialRampToValueAtTime(.001, t + .18);
  n.connect(f).connect(g).connect(a.destination); n.start(t);
  const o = a.createOscillator(), og = a.createGain(); o.type = "sine";
  o.frequency.setValueAtTime(rand(200, 260), t); o.frequency.exponentialRampToValueAtTime(60, t + .12);
  og.gain.setValueAtTime(.35, t); og.gain.exponentialRampToValueAtTime(.001, t + .14);
  o.connect(og).connect(a.destination); o.start(t); o.stop(t + .16);
}
function chime() {
  const a = ac(); if (!a) return; const t = a.currentTime;
  [1046.5, 1318.5, 1568, 2093].forEach((fr, i) => {
    const o = a.createOscillator(), g = a.createGain(); o.type = "triangle"; o.frequency.value = fr;
    g.gain.setValueAtTime(0, t + i * .08); g.gain.linearRampToValueAtTime(.08, t + i * .08 + .02); g.gain.exponentialRampToValueAtTime(.001, t + i * .08 + .5);
    o.connect(g).connect(a.destination); o.start(t + i * .08); o.stop(t + i * .08 + .55);
  });
}

/* ---------------- Balloons + particles engine ---------------- */
const cv = $("fx"), cx = cv.getContext("2d");
let W = 0, H = 0, DPR = 1;
function resize() {
  DPR = Math.min(window.devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight;
  cv.width = W * DPR | 0; cv.height = H * DPR | 0; cx.setTransform(DPR, 0, 0, DPR, 0, 0);
}
addEventListener("resize", resize); resize();

/* [main, light, dark] */
const PALETTE = [["#ff5c93", "#ffc6dc", "#b8124f"], ["#a46bff", "#e3d1ff", "#5f2fc0"], ["#ff9a5c", "#ffd9c2", "#cc5a1f"],
  ["#ffcc33", "#fff2b8", "#c99000"], ["#3cc9b5", "#c6f6ee", "#17857a"], ["#ff7eb3", "#ffe3ef", "#cf3f7c"], ["#6f9dff", "#d8e5ff", "#2f56c9"]];
const CONF = ["#ff5c93", "#a46bff", "#ffcc33", "#3cc9b5", "#ff9a5c", "#6f9dff", "#ffffff", "#ff9ac2"];
let balloons = [], parts = [];
const maxBalloons = () => { const b = W < 600 ? 6 : W < 1040 ? 9 : 13; return reduce ? Math.ceil(b / 2) : b; };
const MAX_PARTS = 800;

function spawnX() {
  const content = Math.min(980, W), gutter = (W - content) / 2;
  if (gutter > 90 && Math.random() < .8) return Math.random() < .5 ? rand(40, gutter - 10) : rand(W - gutter + 10, W - 40);
  return rand(30, W - 30);
}
function makeBalloon(y) {
  const s = W < 600 ? rand(.7, 1) : rand(.85, 1.25);
  return { x0: spawnX(), x: 0, y: y ?? H + rand(60, 320), rx: 30 * s, ry: 37 * s, c: pick(PALETTE),
    speed: rand(30, 58) * s * (reduce ? .5 : 1), sw: rand(10, 26), f: rand(.6, 1.3), ph: rand(0, 6.28), rot: 0, t: 0, pop: -1, len: rand(70, 110) * s };
}
function releaseWave(n) {
  for (let i = 0; i < n && balloons.length < 34; i++) balloons.push(makeBalloon(H + rand(20, 420)));
}
function drawBalloon(b) {
  const { rx, ry, c } = b;
  cx.save(); cx.translate(b.x, b.y); cx.rotate(b.rot);
  // string
  const w = Math.sin(b.t * 3 + b.ph) * 8;
  cx.strokeStyle = "rgba(120,60,90,.5)"; cx.lineWidth = 1.2; cx.beginPath(); cx.moveTo(0, ry + 6);
  cx.bezierCurveTo(w, ry + b.len * .35, -w, ry + b.len * .7, w * .6, ry + b.len); cx.stroke();
  if (b.pop >= 0) { const k = Math.min(b.pop / .09, 1); cx.scale(1 + .28 * k, 1 - .14 * k); }
  // knot
  cx.fillStyle = c[2]; cx.beginPath(); cx.moveTo(0, ry - 2); cx.lineTo(-5, ry + 7); cx.lineTo(5, ry + 7); cx.closePath(); cx.fill();
  // body
  const g = cx.createRadialGradient(-rx * .35, -ry * .45, rx * .1, 0, 0, ry * 1.15);
  g.addColorStop(0, c[1]); g.addColorStop(.45, c[0]); g.addColorStop(1, c[2]);
  cx.fillStyle = g; cx.beginPath(); cx.moveTo(0, ry);
  cx.bezierCurveTo(-rx * 1.4, ry * .45, -rx * 1.1, -ry, 0, -ry);
  cx.bezierCurveTo(rx * 1.1, -ry, rx * 1.4, ry * .45, 0, ry); cx.fill();
  // shine
  cx.fillStyle = "#fff"; cx.globalAlpha = .5;
  cx.beginPath(); cx.ellipse(-rx * .42, -ry * .42, rx * .15, ry * .3, -.5, 0, 6.283); cx.fill();
  cx.globalAlpha = .85; cx.beginPath(); cx.arc(-rx * .2, -ry * .78, rx * .07, 0, 6.283); cx.fill();
  if (b.pop >= 0) { cx.globalAlpha = Math.min(b.pop / .09, 1) * .5; cx.beginPath(); cx.ellipse(0, -ry * .15, rx, ry, 0, 0, 6.283); cx.fill(); }
  cx.restore();
}
const addPart = p => { if (parts.length < MAX_PARTS) parts.push(p); };
const confetti = (x, y, vx, vy) => ({ k: "conf", x, y, vx, vy, rot: rand(0, 6), vr: rand(-10, 10), w: rand(6, 10), h: rand(9, 15), life: 0, max: rand(2.2, 3.4), col: pick(CONF), fl: rand(0, 6) });

function burst(x, y, c) {
  addPart({ k: "ring", x, y, life: 0, max: .45, col: c[0] });
  for (let i = 0; i < (reduce ? 6 : 12); i++) { const a = rand(0, 6.283), v = rand(160, 380); addPart({ k: "shard", x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 80, rot: rand(0, 6), vr: rand(-12, 12), s: rand(6, 12), life: 0, max: rand(.6, 1), col: pick([c[0], c[0], c[2], c[1]]) }); }
  for (let i = 0; i < (reduce ? 8 : 22); i++) { const a = rand(0, 6.283), v = rand(120, 420); const p = confetti(x, y, Math.cos(a) * v, Math.sin(a) * v - 160); p.max = rand(1.2, 2); addPart(p); }
  sparkleAt(x, y, reduce ? 3 : 9);
  addPart({ k: "txt", x, y: y - 12, vy: -70, life: 0, max: 1, txt: "+1" });
}
function sparkleAt(x, y, n = 8, spread = 200) {
  for (let i = 0; i < n; i++) { const a = rand(0, 6.283), v = rand(40, spread); addPart({ k: "spark", x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, s: rand(4, 9), life: 0, max: rand(.4, .85), col: pick(["#fff6c2", "#ffffff", "#ffd1e6", "#e3d1ff"]) }); }
}
function sparkleAtEl(node, n = 10) { const r = node.getBoundingClientRect(); sparkleAt(r.left + r.width / 2, r.top + r.height / 2, n, 240); }
function party(k = 1) {
  const n = Math.round((reduce ? 30 : 120) * k), half = n / 2 | 0;
  for (let i = 0; i < half; i++) addPart(confetti(rand(-10, 30), H + 10, rand(.25, .7) * W, -rand(.85, 1.4) * H));
  for (let i = 0; i < n - half; i++) addPart(confetti(W - rand(-10, 30), H + 10, -rand(.25, .7) * W, -rand(.85, 1.4) * H));
  if (!reduce) releaseWave(Math.round(3 * k));
  chime();
}
function star(x, y, r) { cx.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, rr = i % 2 ? r * .35 : r; cx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } cx.closePath(); cx.fill(); }

let last = 0, raf = 0;
function frame(t) {
  raf = requestAnimationFrame(frame);
  const dt = Math.min((t - last) / 1000 || 0, .05); last = t;
  cx.clearRect(0, 0, W, H);
  if (balloons.length < maxBalloons() && Math.random() < dt * 1.6) balloons.push(makeBalloon());
  for (const b of balloons) {
    b.t += dt;
    if (b.pop >= 0) { b.pop += dt; if (b.pop > .09) { burst(b.x, b.y - b.ry * .15, b.c); b.dead = 1; continue; } }
    else b.y -= b.speed * dt;
    b.x = b.x0 + Math.sin(b.t * b.f + b.ph) * b.sw;
    b.rot = Math.cos(b.t * b.f + b.ph) * .12;
    if (b.y < -b.ry - b.len - 30) b.dead = 1;
    else drawBalloon(b);
  }
  balloons = balloons.filter(b => !b.dead);
  for (const p of parts) {
    p.life += dt; if (p.life > p.max) { p.dead = 1; continue; }
    const k = p.life / p.max;
    cx.save();
    switch (p.k) {
      case "conf":
        p.vy += 520 * dt; p.vx *= 1 - 1.6 * dt; p.vy *= 1 - 1.1 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt; p.fl += dt * 9;
        cx.globalAlpha = p.max - p.life < .5 ? (p.max - p.life) / .5 : 1;
        cx.translate(p.x, p.y); cx.rotate(p.rot); cx.fillStyle = p.col;
        cx.fillRect(-p.w / 2 * Math.cos(p.fl), -p.h / 2, p.w * Math.cos(p.fl), p.h); break;
      case "shard":
        p.vy += 700 * dt; p.vx *= 1 - 2 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
        cx.globalAlpha = 1 - k; cx.translate(p.x, p.y); cx.rotate(p.rot); cx.fillStyle = p.col;
        cx.beginPath(); cx.moveTo(-p.s, 0); cx.quadraticCurveTo(0, -p.s, p.s, 0); cx.quadraticCurveTo(0, -p.s * .4, -p.s, 0); cx.fill(); break;
      case "spark":
        p.vx *= 1 - 3 * dt; p.vy *= 1 - 3 * dt; p.x += p.vx * dt; p.y += p.vy * dt;
        cx.globalAlpha = 1 - k; cx.fillStyle = p.col; star(p.x, p.y, p.s * (1 - k * .5)); break;
      case "ring":
        cx.globalAlpha = 1 - k; cx.strokeStyle = p.col; cx.lineWidth = 5 * (1 - k) + .5;
        cx.beginPath(); cx.arc(p.x, p.y, 8 + k * 70, 0, 6.283); cx.stroke(); break;
      case "txt":
        p.y += p.vy * dt; cx.globalAlpha = 1 - k * k; cx.font = "700 22px Quicksand, sans-serif"; cx.textAlign = "center";
        cx.lineWidth = 4; cx.strokeStyle = "#fff"; cx.strokeText(p.txt, p.x, p.y); cx.fillStyle = "#e0367a"; cx.fillText(p.txt, p.x, p.y); break;
    }
    cx.restore();
  }
  parts = parts.filter(p => !p.dead);
}
for (let i = 0; i < maxBalloons(); i++) balloons.push(makeBalloon(rand(H * .25, H + 260)));
raf = requestAnimationFrame(frame);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) cancelAnimationFrame(raf);
  else { last = performance.now(); raf = requestAnimationFrame(frame); }
});

/* Popping */
let pops = 0;
try { pops = +localStorage.getItem("bdayPops") || 0; } catch (e) {}
const MILESTONES = { 10: "10 balloons popped! 🎉", 25: "25 pops! You're a pro ✨", 50: "50 balloons! Unstoppable 💥", 100: "100 balloons! Balloon queen 👑", 200: "200 pops! Legendary 🎈🎈🎈" };
function toast(msg) { const t = el("div", "toast", msg, $("toasts")); setTimeout(() => t.remove(), 3000); }
function updateCount() { $("popN").textContent = pops; restartAnim($("popCount"), "bump"); }
function popBalloon(b) {
  b.pop = 0; pops++; popSound(); vibrate(12); updateCount();
  try { localStorage.setItem("bdayPops", pops); } catch (e) {}
  if (MILESTONES[pops]) { toast(MILESTONES[pops]); party(.8); }
}
const NO_POP = "button,a,input,textarea,select,label,#scratch,#nav,.lightbox,.fab";
document.addEventListener("pointerdown", e => {
  ac();
  if (e.target.closest && e.target.closest(NO_POP)) return;
  const x = e.clientX, y = e.clientY;
  for (let i = balloons.length - 1; i >= 0; i--) {
    const b = balloons[i]; if (b.pop >= 0) continue;
    const dx = (x - b.x) / (b.rx * 1.05), dy = (y - (b.y - b.ry * .15)) / (b.ry * 1.05);
    if (dx * dx + dy * dy <= 1.2) { popBalloon(b); break; }
  }
}, { passive: true });

/* Sparkle trail */
if (!reduce) {
  let lastTrail = 0;
  document.addEventListener("pointermove", e => {
    if (e.pointerType !== "mouse" && !e.buttons && e.pressure === 0) return;
    const now = performance.now(); if (now - lastTrail < 35) return; lastTrail = now;
    addPart({ k: "spark", x: e.clientX, y: e.clientY, vx: rand(-30, 30), vy: rand(10, 60), s: rand(3, 6), life: 0, max: rand(.4, .7), col: pick(["#ffcc33", "#ff9ac2", "#c7a6ff", "#ffffff"]) });
  }, { passive: true });
}

/* Button ripple */
document.addEventListener("pointerdown", e => {
  const b = e.target.closest && e.target.closest(".btn"); if (!b || reduce) return;
  const r = b.getBoundingClientRect(), s = Math.max(r.width, r.height);
  const sp = el("span", "ripple", null, b);
  sp.style.cssText = `width:${s}px;height:${s}px;left:${e.clientX - r.left - s / 2}px;top:${e.clientY - r.top - s / 2}px`;
  setTimeout(() => sp.remove(), 650);
});

/* ---------------- Pages, navigation & music ---------------- */
const PAGES = [["home", "Home", "🏠"], ["wishes", "Wishes", "🌟"], ["photos", "Photos", "📸"], ["memories", "Memories", "💭"], ["reasons", "Reasons", "💗"],
  ["games", "Games", "🎮"], ["wheel", "Spin", "🎡"], ["quiz", "Quiz", "❓"], ["gifts", "Gifts", "🎁"], ["cake", "Cake", "🎂"], ["letter", "Letter", "💌"]];
const ids = PAGES.map(p => p[0]);
const nav = $("nav");
const navBtns = PAGES.map(([id, label, ic]) => {
  const b = el("button", "", null, nav); b.type = "button"; b.dataset.go = id;
  el("span", "ic", ic, b).setAttribute("aria-hidden", "true"); el("span", "lb", label, b); return b;
});
PAGES.forEach(([id], i) => {
  const p = el("div", "pager", null, $(id));
  if (i > 0) { const b = el("button", "btn ghost", `← ${PAGES[i - 1][1]}`, p); b.type = "button"; b.dataset.go = PAGES[i - 1][0]; } else el("span", "sp", null, p);
  const nx = i < PAGES.length - 1 ? PAGES[i + 1] : ["home", "Back home"];
  const b = el("button", "btn", i < PAGES.length - 1 ? `${nx[1]} →` : "Back home 🏠", p); b.type = "button"; b.dataset.go = nx[0];
});

const audio = new Audio(); audio.loop = true; audio.preload = "auto";
let wantMusic = true;
audio.onerror = () => { if (audio.src && !audio.src.endsWith("song1.mp3")) { audio.src = "songs/song1.mp3"; if (wantMusic) audio.play().catch(() => {}); } };
const musicUI = () => { const m = $("music"); m.classList.toggle("paused", audio.paused); const l = audio.paused ? "Play music" : "Pause music"; m.setAttribute("aria-label", l); m.title = l; };
audio.onplay = audio.onpause = musicUI;
$("music").onclick = () => { if (audio.paused) { wantMusic = true; audio.play().catch(musicUI); } else { wantMusic = false; audio.pause(); } };
function playFor(id) {
  const src = `songs/song${ids.indexOf(id) + 1}.mp3`;
  if (!audio.src.endsWith(src)) audio.src = src;
  if (wantMusic) audio.play().catch(musicUI);
}

const hooks = {};
const seen = {};
function show(id) {
  if (!ids.includes(id)) return;
  document.querySelectorAll(".page").forEach(p => p.classList.toggle("on", p.id === id));
  navBtns.forEach(b => {
    const on = b.dataset.go === id; b.classList.toggle("on", on);
    if (on) { b.setAttribute("aria-current", "page"); b.scrollIntoView({ inline: "center", block: "nearest", behavior: reduce ? "auto" : "smooth" }); } else b.removeAttribute("aria-current");
  });
  playFor(id);
  scrollTo(0, 0);
  releaseWave(W < 600 ? 2 : 4);
  const h = document.querySelector(`#${id} h1, #${id} h2`); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); }
  if (hooks[id]) hooks[id](!seen[id]); seen[id] = true;
}
document.addEventListener("click", e => { const g = e.target.closest && e.target.closest("[data-go]"); if (g) show(g.dataset.go); });

/* Lock */
$("lockForm").onsubmit = e => {
  e.preventDefault();
  const v = $("pw").value.trim().toLowerCase();
  if (v !== String(C.password || "").trim().toLowerCase()) {
    $("err").textContent = "Not that one. Try your pet name 💗"; restartAnim($("lockCard"), "shake"); vibrate([30, 40, 30]); return;
  }
  $("err").textContent = "";
  playFor("home");
  $("lockCard").classList.add("unlocking"); party(1.2);
  setTimeout(() => { $("nav").hidden = $("music").hidden = $("popCount").hidden = false; $("lock").remove(); show("home"); }, reduce ? 0 : 480);
};

/* Home */
(() => {
  const h = $("hello"), txt = `Happy Birthday, ${C.name || ""}!`; let d = 0;
  h.setAttribute("aria-label", txt);
  txt.split(" ").forEach((w, i) => {
    if (i) h.append(" ");
    const ws = el("span", "word", null, h); ws.setAttribute("aria-hidden", "true");
    Array.from(w).forEach(ch => el("span", "ch", ch, ws).style.setProperty("--d", d++));
  });
  $("release").onclick = () => { releaseWave(W < 600 ? 8 : 14); toast("Pop them all! 🎈"); };
})();

/* Wishes */
const WI = ["💫", "🌈", "🎀", "🌷", "🦋", "⭐"];
(C.wishes || []).forEach((w, i) => { const c = el("div", "card wish", null, $("wishList")); el("span", "ic", WI[i % WI.length], c); el("p", "", w, c); });
stagger($("wishList"));

/* Photos + lightbox */
const loaded = [];
const photoNum = s => +s.match(/pic(\d+)/)[1];
const photoCount = C.photoCount || 12;
const photoBtns = [];
for (let n = 1; n <= photoCount; n++) {
  const b = el("button", "photo", null, $("photoList")); b.type = "button"; b.setAttribute("aria-label", `Open photo ${n}`);
  b.style.setProperty("--tilt", (n % 3 === 0 ? 0 : n % 2 ? -2.5 : 2.5) + "deg"); photoBtns.push(b);
}
stagger($("photoList"));
hooks.photos = first => {
  if (!first) return;
  photoBtns.forEach((b, i) => {
    const n = i + 1, src = `photos/pic${n}.jpg`, img = new Image(); img.alt = ""; img.decoding = "async";
    img.onload = () => { b.classList.add("ok"); loaded.push(src); loaded.sort((a, c) => photoNum(a) - photoNum(c)); b.onclick = () => openLB(loaded.indexOf(src)); };
    img.onerror = () => { if (n > 6) b.remove(); else { b.classList.add("empty"); b.disabled = true; el("span", "ph", "💗", b); img.remove(); } };
    b.append(img); img.src = src;
  });
};
const lb = $("big"), lbImg = $("lbImg"); let cur = 0, timer = null;
function openLB(i) {
  if (!loaded.length) return;
  cur = (i + loaded.length) % loaded.length; lbImg.src = loaded[cur]; restartAnim(lbImg, "in");
  $("lbCount").textContent = `${cur + 1} / ${loaded.length}`;
  if (lb.hidden) { lb.hidden = false; document.body.style.overflow = "hidden"; $("lbClose").focus({ preventScroll: true }); }
}
function stopShow() { clearInterval(timer); timer = null; $("lbPlay").textContent = "▶ Play"; }
function startShow() { if (!loaded.length) return; openLB(cur); clearInterval(timer); timer = setInterval(() => openLB(cur + 1), 3000); $("lbPlay").textContent = "❚❚ Pause"; }
function closeLB() { stopShow(); lb.hidden = true; document.body.style.overflow = ""; }
$("slide").onclick = () => { if (!loaded.length) { toast("Add photos to the photos folder 📸"); return; } cur = 0; startShow(); };
$("lbPrev").onclick = () => openLB(cur - 1);
$("lbNext").onclick = () => openLB(cur + 1);
$("lbClose").onclick = closeLB;
$("lbPlay").onclick = () => timer ? stopShow() : startShow();
lb.addEventListener("click", e => { if (e.target === lb || e.target.classList.contains("lb-stage")) closeLB(); });
let swipeX = null;
lb.addEventListener("pointerdown", e => { swipeX = e.clientX; });
lb.addEventListener("pointerup", e => { if (swipeX == null) return; const dx = e.clientX - swipeX; swipeX = null; if (Math.abs(dx) > 50) openLB(cur + (dx < 0 ? 1 : -1)); });
document.addEventListener("keydown", e => {
  if (lb.hidden) return;
  if (e.key === "Escape") closeLB(); else if (e.key === "ArrowLeft") openLB(cur - 1); else if (e.key === "ArrowRight") openLB(cur + 1);
});

/* Memories */
(C.memories || []).forEach(([t, d]) => { const m = el("div", "card mem", null, $("memList")); el("h3", "", t, m); el("p", "", d, m); });
stagger($("memList"));

/* Reasons */
(C.reasons || []).forEach((r, i) => {
  const b = el("button", "flip", null, $("reasonList")); b.type = "button"; b.setAttribute("aria-label", `Reason ${i + 1}, tap to reveal`);
  const inn = el("span", "in", null, b), f = el("span", "f", null, inn);
  el("span", "heart", "💗", f); el("small", "", `Reason #${i + 1}`, f); el("span", "b", r, inn);
  b.onclick = () => { const on = b.classList.toggle("on"); b.setAttribute("aria-label", on ? r : `Reason ${i + 1}, tap to reveal`); if (on) sparkleAtEl(b, 12); };
});
stagger($("reasonList"));

/* Memory match */
const EMO = ["🌸", "🎀", "🍰", "🧸", "🦋", "🍭"];
let first = null, busy = false, pairs = 0, moves = 0;
const updMatch = () => { $("moves").textContent = moves; $("pairs").textContent = pairs; };
function buildMatch() {
  const g = $("match"); g.textContent = ""; first = null; busy = false; pairs = moves = 0; updMatch(); $("matchMsg").textContent = "";
  shuffle([...EMO, ...EMO]).forEach(v => {
    const b = el("button", "mcard", null, g); b.type = "button"; b.setAttribute("aria-label", "Hidden card"); b.v = v;
    const inn = el("span", "in", null, b); el("span", "f", "?", inn); el("span", "b", v, inn);
    b.onclick = () => flipCard(b);
  });
}
function flipCard(b) {
  if (busy || b === first || b.classList.contains("on")) return;
  b.classList.add("on"); b.setAttribute("aria-label", b.v);
  if (!first) { first = b; return; }
  moves++; const a = first; first = null;
  if (a.v === b.v) {
    pairs++; updMatch();
    setTimeout(() => { a.classList.add("ok"); b.classList.add("ok"); sparkleAtEl(b, 10); }, 350);
    if (pairs === EMO.length) setTimeout(() => { $("matchMsg").textContent = `All matched in ${moves} moves! 🎉`; party(); }, 650);
  } else {
    updMatch(); busy = true;
    setTimeout(() => { [a, b].forEach(c => { c.classList.remove("on"); c.setAttribute("aria-label", "Hidden card"); }); busy = false; }, 900);
  }
}
$("resetMatch").onclick = buildMatch;
buildMatch();

/* Catch the hearts */
let gameOn = false;
$("start").onclick = () => {
  if (gameOn) return; gameOn = true;
  const arena = $("arena"), total = 20, t0 = performance.now(); let score = 0;
  arena.textContent = ""; $("start").disabled = true; $("score").textContent = "Hearts: 0";
  const spawn = () => {
    if (!gameOn) return;
    const h = el("button", "heartb", pick(["💖", "💗", "💓", "💝"]), arena); h.type = "button"; h.setAttribute("aria-label", "Heart");
    h.style.left = rand(3, 80) + "%"; h.style.top = rand(4, 72) + "%";
    const hit = e => { if (e) e.preventDefault(); if (h.got || !gameOn) return; h.got = 1; score++; $("score").textContent = `Hearts: ${score}`; h.classList.add("got"); sparkleAtEl(h, 6); vibrate(8); setTimeout(() => h.remove(), 350); };
    h.addEventListener("pointerdown", hit); h.addEventListener("click", hit);
    setTimeout(() => { if (!h.got) { h.classList.add("bye"); setTimeout(() => h.remove(), 300); } }, 1400);
  };
  const iv = setInterval(spawn, 800); spawn();
  const tick = () => {
    const s = (performance.now() - t0) / 1000;
    $("timerBar").style.transform = `scaleX(${Math.max(0, 1 - s / total)})`; $("timeLeft").textContent = Math.ceil(Math.max(0, total - s)) + "s";
    if (s >= total) {
      clearInterval(iv); gameOn = false; arena.textContent = ""; $("start").disabled = false; $("start").textContent = "Play again ↻";
      const won = score >= 10; $("score").textContent = won ? `You won with ${score} hearts! 🏆` : `You caught ${score}. Try again!`; if (won) party(); return;
    }
    requestAnimationFrame(tick);
  };
  tick();
};

/* Spin wheel */
const prizes = C.wheel || [];
const WC = ["#ff7eb3", "#a46bff", "#ff9a5c", "#ff5c93", "#c7a6ff", "#ffb84d", "#3cc9b5", "#ff9ac2"];
function drawWheel() {
  const c = $("disc"), size = c.clientWidth; if (!size || !prizes.length) return;
  const d = Math.min(window.devicePixelRatio || 1, 2); c.width = size * d; c.height = size * d;
  const x = c.getContext("2d"); x.setTransform(d, 0, 0, d, 0, 0);
  const r = size / 2, n = prizes.length, seg = 2 * Math.PI / n;
  for (let i = 0; i < n; i++) {
    const a0 = -Math.PI / 2 + i * seg;
    x.beginPath(); x.moveTo(r, r); x.arc(r, r, r, a0, a0 + seg); x.closePath();
    let col = WC[i % WC.length]; if (i === n - 1 && n > 1 && col === WC[0]) col = WC[3];
    const g = x.createRadialGradient(r, r, r * .2, r, r, r); g.addColorStop(0, "#ffffff"); g.addColorStop(.18, col); g.addColorStop(1, col);
    x.fillStyle = g; x.fill(); x.strokeStyle = "rgba(255,255,255,.95)"; x.lineWidth = 3; x.stroke();
    x.save(); x.translate(r, r); x.rotate(a0 + seg / 2); x.textAlign = "right"; x.textBaseline = "middle"; x.fillStyle = "#fff";
    let fs = Math.max(12, size / 21); x.font = `700 ${fs}px Quicksand, sans-serif`;
    while (x.measureText(prizes[i]).width > r * .6 && fs > 10) { fs--; x.font = `700 ${fs}px Quicksand, sans-serif`; }
    x.shadowColor = "rgba(80,10,40,.35)"; x.shadowBlur = 4; x.fillText(prizes[i], r - 14, 0); x.restore();
  }
  for (let i = 0; i < n * 2; i++) { const a = -Math.PI / 2 + i * seg / 2; x.beginPath(); x.arc(r + Math.cos(a) * (r - 7), r + Math.sin(a) * (r - 7), 3, 0, 6.283); x.fillStyle = "#fff"; x.fill(); }
}
prizes.forEach(p => el("li", "", p, $("wheelList")));
hooks.wheel = () => { drawWheel(); if (document.fonts) document.fonts.ready.then(drawWheel); };
addEventListener("resize", () => { if ($("wheel").classList.contains("on")) drawWheel(); });
let rot = 0;
$("spin").onclick = () => {
  if (!prizes.length) return;
  const n = prizes.length, seg = 360 / n, i = Math.random() * n | 0, aim = (i + .5) * seg + rand(-seg * .35, seg * .35);
  rot = Math.ceil(rot / 360) * 360 + 360 * (reduce ? 2 : 6) + ((360 - aim) % 360 + 360) % 360;
  const dur = reduce ? 1.2 : 5;
  $("disc").style.transitionDuration = dur + "s"; $("disc").style.transform = `rotate(${rot}deg)`;
  $("spin").disabled = true; $("won").textContent = ""; $("wheelWrap").classList.add("spinning");
  [...$("wheelList").children].forEach(li => li.classList.remove("win"));
  setTimeout(() => {
    $("wheelWrap").classList.remove("spinning"); $("won").textContent = `You won: ${prizes[i]} 🎉`; restartAnim($("won"), "win");
    $("wheelList").children[i].classList.add("win"); $("spin").disabled = false; $("spin").textContent = "Spin again 🎡"; party();
  }, dur * 1000 + 100);
};

/* Quiz */
const quiz = C.quiz || [];
let qi = 0, qs = 0;
function ask() {
  const box = $("answers"), total = quiz.length; box.textContent = "";
  $("qbar").style.width = (total ? qi / total * 100 : 100) + "%";
  const c = quiz[qi];
  if (!c) {
    $("qnum").textContent = "Result"; $("q").textContent = `You scored ${qs}/${total} 💕`; restartAnim($("q"), "qtext");
    const b = el("button", "btn", "Play again ↻", box); b.type = "button"; b.onclick = () => { qi = qs = 0; ask(); };
    if (total && qs === total) party(1.3); return;
  }
  $("qnum").textContent = `Question ${qi + 1} of ${total}`; $("q").textContent = c[0]; restartAnim($("q"), "qtext");
  c[1].forEach((o, i) => {
    const b = el("button", "ans", o, box); b.type = "button";
    b.onclick = () => {
      [...box.children].forEach(x => x.disabled = true);
      if (i === c[2]) { qs++; b.classList.add("right"); sparkleAtEl(b, 12); chime(); }
      else { b.classList.add("wrong"); if (box.children[c[2]]) box.children[c[2]].classList.add("right"); vibrate(40); }
      setTimeout(() => { qi++; ask(); }, 1100);
    };
  });
}
ask();

/* Gifts */
const GC = [["#ff7eb3", "#ff5c93", "#ffe08a"], ["#b993ff", "#9b6bff", "#ffd1e6"], ["#ffb18a", "#ff8f5c", "#ffffff"], ["#5fd6c2", "#3cc9b5", "#ff9ac2"]];
(C.gifts || []).forEach((g, i) => {
  const card = el("div", "card gift", null, $("giftList")), st = el("div", "gstage", null, card);
  const b = el("button", "gbox", null, st); b.type = "button"; b.setAttribute("aria-label", `Open gift ${i + 1}`);
  const [c1, c2, rb] = GC[i % GC.length]; b.style.cssText = `--c1:${c1};--c2:${c2};--rb:${rb}`;
  el("span", "gbody", null, b); el("span", "glid", null, b);
  el("p", "gtext", g, st); const lab = el("p", "glabel", `Gift #${i + 1} · tap to open`, card);
  b.onclick = () => { if (card.classList.contains("open")) return; card.classList.add("open"); lab.textContent = "Yours to claim 💝"; sparkleAtEl(b, 16); party(.6); };
});
stagger($("giftList"));

/* Scratch card */
$("secret").textContent = C.secret || "";
const sc = $("scratch"), sx = sc.getContext("2d", { willReadFrequently: true });
let scratched = false, scratchReady = false, drawing = false, lastPt = null, strokes = 0;
function paintScratch() {
  const r = { width: sc.offsetWidth, height: sc.offsetHeight }; if (!r.width) return;
  const d = Math.min(window.devicePixelRatio || 1, 2); sc.width = r.width * d; sc.height = r.height * d; sx.setTransform(d, 0, 0, d, 0, 0);
  sx.globalCompositeOperation = "source-over";
  const g = sx.createLinearGradient(0, 0, r.width, r.height); g.addColorStop(0, "#ff7eb3"); g.addColorStop(.5, "#e0367a"); g.addColorStop(1, "#a46bff");
  sx.fillStyle = g; sx.fillRect(0, 0, r.width, r.height);
  for (let i = 0; i < 70; i++) { sx.fillStyle = `rgba(255,255,255,${rand(.15, .55)})`; sx.beginPath(); sx.arc(rand(0, r.width), rand(0, r.height), rand(.8, 2.4), 0, 7); sx.fill(); }
  sx.fillStyle = "#fff"; sx.font = "700 21px Quicksand, sans-serif"; sx.textAlign = "center"; sx.textBaseline = "middle"; sx.fillText("Scratch me ✨", r.width / 2, r.height / 2);
  sx.globalCompositeOperation = "destination-out"; sx.lineCap = sx.lineJoin = "round"; sx.lineWidth = 40; scratchReady = true;
}
hooks.gifts = () => { if (!scratchReady) { paintScratch(); if (document.fonts) document.fonts.ready.then(() => { if (!strokes) paintScratch(); }); } };
const ptOf = e => { const r = sc.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
function scratchTo(p) {
  sx.beginPath(); const s = lastPt || p; sx.moveTo(s[0], s[1]); sx.lineTo(p[0] + .01, p[1]); sx.stroke(); lastPt = p;
  if (++strokes % 10 === 0) checkScratch();
}
function checkScratch() {
  if (scratched || !sc.width) return;
  const data = sx.getImageData(0, 0, sc.width, sc.height).data; let clear = 0, tot = 0;
  for (let i = 3; i < data.length; i += 64) { tot++; if (data[i] < 40) clear++; }
  if (clear / tot > .5) { scratched = true; sc.classList.add("gone"); party(); toast("Secret revealed 💗"); }
}
sc.addEventListener("pointerdown", e => { drawing = true; try { sc.setPointerCapture(e.pointerId); } catch (er) {} lastPt = null; scratchTo(ptOf(e)); });
sc.addEventListener("pointermove", e => { if (!drawing && e.pointerType !== "mouse") return; scratchTo(ptOf(e)); });
sc.addEventListener("pointerup", () => { drawing = false; lastPt = null; checkScratch(); });
sc.addEventListener("pointercancel", () => { drawing = false; lastPt = null; });
sc.addEventListener("pointerleave", () => { lastPt = null; });

/* Cake */
let lit = 0;
function buildCake() {
  const box = $("candles"); box.textContent = ""; lit = Math.max(1, Math.min(C.candles || 5, 9));
  $("done").textContent = ""; $("relight").hidden = true;
  for (let i = 0; i < lit; i++) {
    const c = el("button", "candle", null, box); c.type = "button"; c.setAttribute("aria-label", `Blow out candle ${i + 1}`); c.style.setProperty("--d", (-i * .23) + "s");
    el("span", "flame", null, c); el("span", "smoke", null, c); el("span", "stick", null, c);
    c.onclick = () => {
      if (c.classList.contains("out")) return; c.classList.add("out"); c.setAttribute("aria-label", "Candle blown out"); vibrate(10);
      const r = c.getBoundingClientRect(); sparkleAt(r.left + r.width / 2, r.top + 20, 6, 120);
      if (--lit === 0) { $("done").textContent = `Happy birthday, ${C.name || ""}! 🎉`; restartAnim($("done"), "win"); $("relight").hidden = false; party(1.5); }
    };
  }
}
$("relight").onclick = buildCake;
buildCake();

/* Letter */
let typing = null;
$("env").onclick = () => {
  const env = $("env"); if (env.classList.contains("open")) return; env.classList.add("open"); sparkleAtEl(env, 14); chime();
  setTimeout(() => {
    $("envWrap").hidden = true; const box = $("text"), body = $("letterBody"), chars = Array.from(C.letter || ""); let n = 0;
    box.hidden = false; $("skip").hidden = false;
    const finish = () => { clearInterval(typing); body.textContent = chars.join(""); $("sign").textContent = C.from || ""; $("sign").classList.add("show"); $("skip").hidden = true; box.classList.add("done"); party(.8); };
    $("skip").onclick = finish;
    if (reduce) return finish();
    typing = setInterval(() => { body.textContent = chars.slice(0, ++n).join(""); if (n >= chars.length) finish(); }, 38);
  }, reduce ? 0 : 1300);
};

updateCount(); musicUI();
})();

