/* ------------------------------------------------------------
   Shared by every page: where each desk object sits, and the
   shape-aware hover check.
   ------------------------------------------------------------ */

// ✏️ Edit these
const CONFIG = {
  email: "jal221@ucsd.edu",
  scholar: "https://scholar.google.com/citations?user=4_IKIgwAAAAJ&hl=en",
  linkedin: "https://www.linkedin.com/in/jane-li-hanqi/",
};

const FRAME = { w: 2470, h: 2112 };

// Bottom → top, same order as the layers in Figma.
// x, y, w, h = the exported PNG's position and size in the 2470 × 2112 frame.
const OBJECTS = [
  { key: "contact",        x: 799,  y: 0,    w: 1610, h: 1248, label: "Contact",      action: "contact" },
  { key: "cv",             x: 536,  y: 738,  w: 1142, h: 1257, label: "CV",           href: "cv.html" },
  { key: "badge-linkedin", x: 1530, y: 1431, w: 331,  h: 331,  label: "LinkedIn ↗",   href: CONFIG.linkedin, external: true },
  { key: "badge-scholar",  x: 1349, y: 1385, w: 224,  h: 244,  label: "Google Scholar ↗", href: CONFIG.scholar, external: true },
  { key: "badge-email",    x: 1451, y: 1672, w: 244,  h: 224,  label: CONFIG.email,   action: "copy" },
  { key: "community",      x: 2028, y: 235,  w: 442,  h: 533,  label: "Teaching & Mentoring", href: "teaching.html" },
  { key: "illustration",   x: 1573, y: 448,  w: 897,  h: 1563, label: "Illustration", href: "illustration.html" },
  { key: "about",          x: 1685, y: 180,  w: 319,  h: 800,  label: "About",        href: "about.html" },
  { key: "pencil",         x: 1391, y: 915,  w: 997,  h: 1184, label: "Illustration", href: "illustration.html" },
  { key: "teaching",       x: 2067, y: 507,  w: 403,  h: 547,  label: "Teaching & Mentoring", href: "teaching.html" },
  { key: "research",       x: 0,    y: 0,    w: 1458, h: 1480, label: "Research & Publications", href: "research.html" },
  { key: "news",           x: 0,    y: 911,  w: 776,  h: 684,  label: "News",         href: "news.html" },
];

// Pictures used only on detail pages (not on the desk)
const PAGE_OBJECTS = [
  // About page: the original photo strip, in the same place as the desk one
  { key: "about-original", file: "orig_photo", x: 1695, y: 185, w: 299, h: 780 },
];

const MASK_SCALE = 0.25;
const ALPHA_MIN = 40;
const pct = (v, of) => `${(v / of) * 100}%`;

/* Put objects into `layer` (positioned in % of the frame). */
function placeObjects(layer, list) {
  list.forEach((o, z) => {
    const el = document.createElement("div");
    el.className = "obj";
    el.style.left = pct(o.x, FRAME.w);
    el.style.top = pct(o.y, FRAME.h);
    el.style.width = pct(o.w, FRAME.w);
    el.style.zIndex = z + 1;
    const img = new Image();
    img.alt = "";
    img.decoding = "async";
    img.src = `assets/${o.file || o.key}.webp`;
    img.onload = () => { o.mask = buildMask(img); };
    img.onerror = () => {
      el.classList.add("is-missing");
      el.style.height = pct(o.h, FRAME.h);
      el.textContent = `${o.file || o.key}.webp`;
    };
    el.appendChild(img);
    layer.appendChild(el);
    o.el = el;
  });
}

function buildMask(img) {
  const w = Math.max(1, Math.round(img.naturalWidth * MASK_SCALE));
  const h = Math.max(1, Math.round(img.naturalHeight * MASK_SCALE));
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  const ctx = c.getContext("2d", { willReadFrequently: true });
  ctx.drawImage(img, 0, 0, w, h);
  try {
    const data = ctx.getImageData(0, 0, w, h).data;
    const a = new Uint8Array(w * h);
    for (let i = 0; i < a.length; i++) a[i] = data[i * 4 + 3];
    return { w, h, a };
  } catch {
    return null; // opened as file:// — use Live Server
  }
}

/* Topmost object whose actual pixels are under (fx, fy) in frame coordinates. */
function objectAt(list, fx, fy) {
  for (let i = list.length - 1; i >= 0; i--) {
    const o = list[i];
    const u = (fx - o.x) / o.w, v = (fy - o.y) / o.h;
    if (u < 0 || v < 0 || u >= 1 || v >= 1) continue;
    if (o.mask) {
      const mx = Math.floor(u * o.mask.w), my = Math.floor(v * o.mask.h);
      if (o.mask.a[my * o.mask.w + mx] < ALPHA_MIN) continue;
    } else if (!o.el?.classList.contains("is-missing")) {
      continue;
    }
    return o;
  }
  return null;
}

function toFrame(stage, clientX, clientY) {
  const r = stage.getBoundingClientRect();
  const s = FRAME.w / r.width; // frame px per screen px (same on both axes)
  return { fx: (clientX - r.left) * s, fy: (clientY - r.top) * s };
}

/* The white label that follows the cursor. */
function makeTag() {
  const tag = document.getElementById("tag");
  return {
    show(text, x, y) {
      if (tag.hidden || tag.textContent !== text) {
        tag.textContent = text;
        tag.hidden = false;
        tag.style.animation = "none"; void tag.offsetWidth; tag.style.animation = "";
      }
      const pad = 12, w = tag.offsetWidth, h = tag.offsetHeight;
      let left = x + 18, top = y + 22;
      if (left + w > innerWidth - pad) left = x - w - 12;
      if (top + h > innerHeight - pad) top = y - h - 12;
      tag.style.left = `${Math.max(pad, left)}px`;
      tag.style.top = `${Math.max(pad, top)}px`;
    },
    set(text) { tag.textContent = text; },
    hide() { tag.hidden = true; },
  };
}

function copyText(text, report) {
  if (navigator.clipboard?.writeText) navigator.clipboard.writeText(text).then(() => report("copied!"), () => report(text));
  else report(text);
}

document.querySelectorAll("[data-copy]").forEach((b) =>
  b.addEventListener("click", () => {
    const original = b.textContent;
    copyText(b.dataset.copy, (msg) => { b.textContent = msg; setTimeout(() => (b.textContent = original), 1400); });
  }));

/* footer year updates itself every January 1 */
document.querySelectorAll(".js-year").forEach((el) => (el.textContent = new Date().getFullYear()));
