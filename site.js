const navigation = document.querySelectorAll("nav a");
const work = document.querySelector("#work");
const about = document.querySelector("#about");
const header = document.querySelector("header");

function highlightSection() {
  const top = header.offsetHeight + 8;
  const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
  let current = "#home";
  if (work.getBoundingClientRect().top <= top) current = "#work";
  if (atEnd) {
    // On tall screens both section links can land at the end of the page.
    current = location.hash === "#work" ? "#work" : "#about";
  }
  for (const item of navigation) {
    if (item.hash === current) item.setAttribute("aria-current", "location");
    else item.removeAttribute("aria-current");
  }
}

window.addEventListener("scroll", highlightSection, { passive: true });
window.addEventListener("resize", highlightSection);
window.addEventListener("hashchange", highlightSection);
highlightSection();

const sharing = document.querySelector("#sharing");
const shareButton = document.querySelector(".share");
const copy = sharing.querySelector(".copy");
const url = sharing.querySelector("input");
const viewer = document.querySelector("#viewer");
const photos = [...document.querySelectorAll(".gallery a")];
const image = viewer.querySelector("img");
const label = viewer.querySelector("strong");
const counter = viewer.querySelector(".counter");
const slideshow = document.querySelector(".slideshow");
const toggle = viewer.querySelector(".toggle");
let index = 0;
let timer;

function showPhoto(position) {
  index = (position + photos.length) % photos.length;
  const photo = photos[index];
  image.src = photo.href;
  image.alt = photo.querySelector("img").alt;
  label.textContent = photo.closest("figure").querySelector("h3").textContent;
  counter.textContent = (index + 1) + " / " + photos.length;
}

function play(enabled) {
  clearInterval(timer);
  timer = enabled ? setInterval(() => showPhoto(index + 1), 4500) : null;
  toggle.setAttribute("aria-label", enabled ? "暂停" : "播放");
  toggle.querySelector("use").setAttribute("href", enabled ? "#pause" : "#play");
}

function openViewer(position, autoplay) {
  showPhoto(position);
  viewer.showModal();
  play(autoplay);
}

function step(direction) {
  play(false);
  showPhoto(index + direction);
}

// Without dialog support, each photograph still links to its full-size file.
if (typeof viewer.showModal === "function") {
  shareButton.hidden = false;
  slideshow.hidden = false;
  for (const dialog of [viewer, sharing]) {
    dialog.querySelector(".close").addEventListener("click", () => dialog.close());
    dialog.addEventListener("click", event => {
      if (event.target !== dialog) return;
      const box = dialog.getBoundingClientRect();
      if (event.clientX < box.left || event.clientX > box.right ||
          event.clientY < box.top || event.clientY > box.bottom) dialog.close();
    });
  }
  photos.forEach((photo, i) => {
    photo.setAttribute("aria-haspopup", "dialog");
    photo.addEventListener("click", event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      openViewer(i, false);
    });
  });
}

slideshow.addEventListener("click", () => openViewer(0, true));
toggle.addEventListener("click", () => play(!timer));
viewer.querySelector(".prev").addEventListener("click", () => step(-1));
viewer.querySelector(".next").addEventListener("click", () => step(1));
viewer.addEventListener("close", () => play(false));
viewer.addEventListener("keydown", event => {
  if (event.key === "ArrowLeft") step(-1);
  if (event.key === "ArrowRight") step(1);
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden && viewer.open) play(false);
});

let start;
image.addEventListener("touchstart", event => {
  start = event.touches.length === 1 ? event.touches[0] : null;
}, { passive: true });
image.addEventListener("touchend", event => {
  if (!start) return;
  const dx = event.changedTouches[0].clientX - start.clientX;
  const dy = event.changedTouches[0].clientY - start.clientY;
  if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) step(dx < 0 ? 1 : -1);
  start = null;
});

shareButton.addEventListener("click", () => {
  copy.textContent = "复制链接";
  sharing.showModal();
});
url.addEventListener("click", () => url.select());
copy.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(url.value);
    copy.textContent = "链接已复制";
  } catch {
    url.focus();
    url.select();
    copy.textContent = "请手动复制选中的链接";
  }
});
