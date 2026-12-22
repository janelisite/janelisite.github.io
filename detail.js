/* Detail pages: show this page's desk object(s) in their desk position.
   Hovering them says "back to desk"; clicking goes home. Needs desk.js. */

const stage = document.querySelector(".stage");
const keys = (document.body.dataset.objects || "").split(/\s+/).filter(Boolean);
const mine = [...OBJECTS, ...PAGE_OBJECTS].filter((o) => keys.includes(o.key));
const tag = makeTag();
// phones: no desk objects on these pages, just the ← back link
if (!matchMedia("(max-width: 700px)").matches) placeObjects(stage.querySelector(".stage__objects"), mine);

let hovered = null;
function setHover(o, x, y) {
  if (hovered !== o) {
    hovered?.el.classList.remove("is-hover");
    o?.el.classList.add("is-hover");
    hovered = o;
  }
  stage.classList.toggle("is-pointing", !!o);
  if (o) tag.show("← back to desk", x, y); else tag.hide();
}

// ignore the pointer while it's on the page's own text, links and pictures
const onContent = (t) => t.closest(".d-content > *, .cs-body, .d-name, .d-footer");

stage.addEventListener("pointermove", (e) => {
  if (e.pointerType !== "mouse") return;
  if (onContent(e.target)) return setHover(null);
  const { fx, fy } = toFrame(stage, e.clientX, e.clientY);
  setHover(objectAt(mine, fx, fy), e.clientX, e.clientY);
});
stage.addEventListener("pointerleave", () => setHover(null));
addEventListener("scroll", () => hovered && setHover(null), { passive: true });

stage.addEventListener("click", (e) => {
  if (onContent(e.target)) return;
  const { fx, fy } = toFrame(stage, e.clientX, e.clientY);
  if (objectAt(mine, fx, fy)) location.href = "index.html";
});
