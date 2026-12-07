const $ = (s) => document.querySelector(s);
const el = (tag, cls, text) => {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text) node.textContent = text;
  return node;
};

// ---- text from config ----
document.querySelectorAll("[data-text]").forEach((n) => (n.textContent = CONFIG[n.dataset.text]));
document.title = `${CONFIG.groom} weds ${CONFIG.bride}`;

// ---- artwork ----
document.querySelectorAll("[data-art]").forEach((n) => n.insertAdjacentHTML("afterbegin", ART[n.dataset.art]()));

// Put assets/<name>.jpg|png|webp in the folder to replace a drawing.
function loadAsset(name, onFound, exts = ["jpg", "png", "webp"]) {
  if (!exts.length) return;
  const img = new Image();
  img.onload = () => onFound(img);
  img.onerror = () => loadAsset(name, onFound, exts.slice(1));
  img.src = `assets/${name}.${exts[0]}`;
}
document.querySelectorAll("[data-img]").forEach((n) =>
  loadAsset(n.dataset.img, (img) => {
    img.className = "slot";
    img.alt = "";
    n.classList.add("has-img");
    n.appendChild(img);
  })
);

// ---- events ----
CONFIG.events.forEach((e, i) => {
  const card = el("div", "event reveal");
  card.style.transitionDelay = `${i * 0.18}s`;
  const shape = el("div", "shape");
  shape.innerHTML = ART.card();
  card.append(shape, el("h4", "", e.name), el("p", "", e.date), el("p", "", e.time), el("p", "", e.place));
  $("#events").append(card);
});

// ---- photos around "Almost time to celebrate" ----
[-72, -36, 0, 36, 72].forEach((angle, i) => {
  const p = el("div", "polaroid", "♥");
  p.style.setProperty("--a", `${angle}deg`);
  p.style.setProperty("--hue", 340 + i * 14);
  loadAsset(`photo${i + 1}`, (img) => {
    img.alt = "";
    p.append(img);
  });
  $("#orbit").append(p);
});

// ---- venue tabs ----
function showVenue(i) {
  const v = CONFIG.venues[i];
  const q = encodeURIComponent(v.map);
  $("#venue-name").textContent = v.name;
  $("#venue-address").textContent = v.address;
  $("#map").src = `https://www.google.com/maps?q=${q}&output=embed`;
  $("#open-map").href = `https://www.google.com/maps/search/?api=1&query=${q}`;
  [...$("#tabs").children].forEach((b, j) => b.setAttribute("aria-selected", j === i));
}
CONFIG.venues.forEach((v, i) => {
  const b = el("button", "", v.tab);
  b.type = "button";
  b.setAttribute("role", "tab");
  b.onclick = () => showVenue(i);
  $("#tabs").append(b);
});
showVenue(0);

// ---- RSVP ----
$("#rsvp").onsubmit = (ev) => {
  ev.preventDefault();
  const msg = `Hello! ${$("#guest").value} will be attending the wedding of ${CONFIG.groom} & ${CONFIG.bride} (${$("#count").value}).`;
  window.open(`https://wa.me/${CONFIG.rsvpWhatsApp}?text=${encodeURIComponent(msg)}`, "_blank", "noopener");
};

// ---- things to know ----
CONFIG.thingsToKnow.forEach((t) => {
  const tip = el("div", "tip reveal");
  tip.append(el("b", "", t.title), el("p", "", t.text));
  $("#know-grid").append(tip);
});

// ---- countdown ----
const target = new Date(CONFIG.weddingDate).getTime();
function tick() {
  let s = Math.max(0, Math.floor((target - Date.now()) / 1000));
  const parts = { d: Math.floor(s / 86400), h: Math.floor(s / 3600) % 24, m: Math.floor(s / 60) % 60, s: s % 60 };
  for (const [id, value] of Object.entries(parts)) $("#" + id).textContent = String(value).padStart(2, "0");
}
tick();
setInterval(tick, 1000);

// ---- reveal on scroll ----
const seen = new IntersectionObserver(
  (entries) => entries.forEach((e) => e.isIntersecting && (e.target.classList.add("in"), seen.unobserve(e.target))),
  { threshold: 0.15 }
);
document.querySelectorAll(".reveal").forEach((n) => seen.observe(n));

// ---- scroll animation: temple zoom -> aisle -> couple walks away ----
const clamp = (v) => Math.min(1, Math.max(0, v));
const journey = $("#journey");
function onScroll() {
  const p = clamp(-journey.getBoundingClientRect().top / (journey.offsetHeight - innerHeight));
  journey.style.setProperty("--zoom", clamp(p / 0.45));
  journey.style.setProperty("--fade", clamp((p - 0.32) / 0.1));
  journey.style.setProperty("--walk", clamp((p - 0.35) / 0.65));

  const layer = $(".parallax");
  const box = layer.parentElement.getBoundingClientRect();
  layer.style.setProperty("--par", `${((box.top + box.height / 2 - innerHeight / 2) / innerHeight) * -60}px`);
}
addEventListener("scroll", onScroll, { passive: true });
addEventListener("resize", onScroll);
onScroll();

// ---- falling petals ----
for (let i = 0; i < (innerWidth < 700 ? 7 : 14); i++) {
  const petal = el("i");
  petal.style.left = `${Math.random() * 100}%`;
  petal.style.animationDuration = `${9 + Math.random() * 9}s`;
  petal.style.animationDelay = `${-Math.random() * 15}s`;
  $("#petals").append(petal);
}

// ---- music (only if assets/music.mp3 exists) ----
const song = new Audio("assets/music.mp3");
song.loop = true;
const musicBtn = $("#music");
song.addEventListener("loadedmetadata", () => (musicBtn.hidden = false));
song.onplay = () => musicBtn.classList.add("playing");
song.onpause = () => musicBtn.classList.remove("playing");
musicBtn.onclick = () => (song.paused ? song.play() : song.pause());
