const menu = document.querySelector("#mobileMenuLink button");
const nav = document.querySelector("#mobileNav");
function toggle(open) {
  menu.setAttribute("aria-expanded", String(open));
  nav.classList.toggle("is-open", open);
  if (open) nav.querySelector("a")?.focus();
}
menu?.addEventListener("click", () =>
  toggle(!nav.classList.contains("is-open")),
);
document.body.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && nav?.classList.contains("is-open")) {
    toggle(false);
    menu.focus();
  }
});
const viewer = document.querySelector("#lightbox");
const image = viewer.querySelector("img");
const caption = viewer.querySelector("figcaption");
let slides = [],
  index = 0;
function show(i) {
  index = (i + slides.length) % slides.length;
  const slide = slides[index];
  const source = slide.querySelector("img");
  image.hidden = !source;
  if (source) {
    image.src = source.src;
    image.alt = source.alt;
  } else image.removeAttribute("src");
  const detail = slide
    .closest(".slide")
    .querySelector(".image-slide-title,.image-slide-description");
  caption.textContent = [
    index + 1 + " / " + slides.length,
    source ? detail?.textContent : "Image pending review",
  ]
    .filter(Boolean)
    .join("  ·  ");
}
document.querySelectorAll(".sqs-gallery").forEach((gallery) => {
  const items = [...gallery.querySelectorAll(".js-gallery-lightbox-opener")];
  items.forEach((item, i) => {
    item.addEventListener("click", () => {
      slides = items;
      show(i);
      viewer.showModal();
    });
  });
});
viewer.querySelector("#prev").onclick = () => show(index - 1);
viewer.querySelector("#next").onclick = () => show(index + 1);
viewer.querySelector("#close").onclick = () => viewer.close();
viewer.onkeydown = (e) => {
  if (e.key === "ArrowLeft") show(index - 1);
  if (e.key === "ArrowRight") show(index + 1);
};
let start;
viewer.ontouchstart = (e) => {
  start = e.touches[0].clientX;
};
viewer.ontouchend = (e) => {
  const delta = e.changedTouches[0].clientX - start;
  if (Math.abs(delta) > 60) show(index + (delta < 0 ? 1 : -1));
};
