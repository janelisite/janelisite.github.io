/* Homepage: the desk. Needs desk.js loaded first. */

const desk = document.getElementById("desk");
const tag = makeTag();
// phones show the whole desk as one picture (assets/desk-mobile.webp) and use the buttons below it
const PHONE = matchMedia("(max-width: 700px)").matches;
if (!PHONE) placeObjects(document.getElementById("deskObjects"), OBJECTS);

let current = null;
function setHover(o, x, y) {
  if (current !== o) {
    current?.el.classList.remove("is-hover");
    o?.el.classList.add("is-hover");
    current = o;
  }
  desk.classList.toggle("is-pointing", !!o);
  if (o) tag.show(o.label, x, y); else tag.hide();
}

let raf = 0, last = null;
desk.addEventListener("pointermove", (e) => {
  if (e.pointerType !== "mouse") return;
  last = e;
  if (raf) return;
  raf = requestAnimationFrame(() => {
    raf = 0;
    const { fx, fy } = toFrame(desk, last.clientX, last.clientY);
    setHover(objectAt(OBJECTS, fx, fy), last.clientX, last.clientY);
  });
});
desk.addEventListener("pointerleave", () => setHover(null));
addEventListener("scroll", () => current && setHover(null), { passive: true });

desk.addEventListener("click", (e) => {
  if (e.target.closest("a, button")) return;
  const { fx, fy } = toFrame(desk, e.clientX, e.clientY);
  const o = objectAt(OBJECTS, fx, fy);
  if (o) activate(o);
});

function activate(o) {
  if (o.action === "contact") return openContact();
  if (o.action === "copy") return copyText(CONFIG.email, (msg) => tag.set(msg));
  if (o.external) return void window.open(o.href, "_blank", "noopener");
  location.href = o.href;
}

/* keyboard route: hidden links that light up their object when focused */
const index = document.getElementById("deskIndex");
const seen = new Set();
OBJECTS.forEach((o) => {
  if (seen.has(o.label)) return;
  seen.add(o.label);
  const a = document.createElement("a");
  a.textContent = o.label;
  a.href = o.href || "#";
  if (o.external) { a.target = "_blank"; a.rel = "noopener"; }
  a.addEventListener("click", (e) => { if (o.action) { e.preventDefault(); activate(o); } });
  a.addEventListener("focus", () => {
    const r = desk.getBoundingClientRect(), k = r.width / FRAME.w;
    const cx = Math.min(Math.max(o.x + o.w / 2, 0), FRAME.w), cy = Math.min(Math.max(o.y + o.h / 2, 0), FRAME.h);
    setHover(o, r.left + cx * k, r.top + cy * k);
  });
  a.addEventListener("blur", () => setHover(null));
  index.appendChild(a);
});

/* contact card */
const card = document.getElementById("contactCard");
let lastFocus = null;
function openContact() {
  lastFocus = document.activeElement;
  setHover(null);
  card.hidden = false;
  card.querySelector("[data-copy]").focus();
}
function closeContact() { card.hidden = true; lastFocus?.focus?.(); }
document.getElementById("contactClose").addEventListener("click", closeContact);
card.addEventListener("click", (e) => { if (e.target === card) closeContact(); });
addEventListener("keydown", (e) => { if (e.key === "Escape" && !card.hidden) closeContact(); });
document.querySelectorAll('[data-action="contact"]').forEach((a) =>
  a.addEventListener("click", (e) => { e.preventDefault(); openContact(); }));
