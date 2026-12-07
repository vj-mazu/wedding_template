// ---- opening gates ----
$("#monogram").textContent = `${CONFIG.groom[0]} & ${CONFIG.bride[0]}`;
$("#open").onclick = () => {
  song.play().catch(() => {}); // no music file: nothing happens
  const gate = $("#gate");
  gate.classList.add("opening");
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  setTimeout(() => document.body.classList.add("opened"), still ? 0 : 900);
  setTimeout(() => gate.remove(), still ? 0 : 2400);
};
history.scrollRestoration = "manual";
scrollTo(0, 0);

// ---- dividers and corner ornaments ----
const ornament = (name, cls) => {
  const n = el("div", cls);
  n.innerHTML = ART[name]();
  return n;
};
document.querySelectorAll("#timeline > h2, #venue h2, #know > h2, #countdown > h2")
  .forEach((h) => h.before(ornament("divider", "divider reveal")));
document.querySelectorAll(".panel, .tip").forEach((box) =>
  ["tl", "tr", "bl", "br"].forEach((pos) => box.append(ornament("corner", `corner ${pos}`)))
);

// ---- headings appear letter by letter ----
document.querySelectorAll("#timeline > h2, #venue h2, #know > h2, #countdown > h2").forEach((h) => {
  let i = 0;
  const words = h.textContent.split(" ");
  h.setAttribute("aria-label", h.textContent);
  h.textContent = "";
  words.forEach((word, w) => {
    const group = el("span", "word");
    for (const letter of word) {
      const span = el("span", "letter", letter);
      span.style.transitionDelay = `${i++ * 0.035}s`;
      group.append(span);
    }
    h.append(group, w < words.length - 1 ? " " : "");
  });
});
document.querySelectorAll(".divider").forEach((n) => seen.observe(n));

// ---- gold dust ----
for (let i = 0; i < (innerWidth < 700 ? 14 : 30); i++) {
  const dust = el("b");
  dust.style.left = `${Math.random() * 100}%`;
  dust.style.top = `${Math.random() * 100}%`;
  dust.style.animationDelay = `${-Math.random() * 6}s`;
  $("#petals").append(dust);
}
