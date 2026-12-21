"use strict";

const byId = (id) => document.getElementById(id);
const collections = {
  paintings: [...document.querySelectorAll('[data-group="paintings"]')],
  toys: [...document.querySelectorAll('[data-group="toys"]')],
  dolls: [...document.querySelectorAll('[data-group="dolls"]')],
};

function step(index, direction, length) {
  return (index + direction + length) % length;
}

const toySlider = byId("toy-slider");
const toyPrev = byId("toy-prev");
const toyNext = byId("toy-next");

function scrollToys(direction) {
  const [first, second] = toySlider.children;
  const slideWidth = second.getBoundingClientRect().left - first.getBoundingClientRect().left;
  toySlider.scrollBy({ left: direction * slideWidth });
}

function updateToyControls() {
  toyPrev.disabled = toySlider.scrollLeft <= 1;
  toyNext.disabled = toySlider.scrollLeft >= toySlider.scrollWidth - toySlider.clientWidth - 1;
}

toyPrev.addEventListener("click", () => scrollToys(-1));
toyNext.addEventListener("click", () => scrollToys(1));
toySlider.addEventListener("scroll", updateToyControls, { passive: true });
window.addEventListener("resize", updateToyControls);
updateToyControls();

const dialog = document.querySelector("dialog");
let currentCollection;
let currentIndex;

function changeViewer(direction) {
  currentIndex = step(currentIndex, direction, currentCollection.length);
  const link = currentCollection[currentIndex];
  const image = byId("viewer-image");
  const caption = byId("viewer-title");
  const title = link.closest("figure").querySelector("figcaption")?.textContent ?? "";
  image.src = link.href;
  image.alt = link.querySelector("img").alt;
  caption.textContent = title;
  caption.hidden = !title;
  dialog.setAttribute("aria-label", title || image.alt);
}

for (const links of Object.values(collections)) {
  links.forEach((link, index) => {
    link.addEventListener("click", (event) => {
      if (!dialog.showModal || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      currentCollection = links;
      currentIndex = index;
      changeViewer(0);
      dialog.showModal();
      dialog.querySelector(".dismiss").focus();
    });
  });
}

byId("viewer-prev").addEventListener("click", () => changeViewer(-1));
byId("viewer-next").addEventListener("click", () => changeViewer(1));
dialog.querySelector(".dismiss").addEventListener("click", () => dialog.close());
dialog.addEventListener("click", (event) => {
  if (event.target === dialog) dialog.close();
});
dialog.addEventListener("keydown", (event) => {
  if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
    event.preventDefault();
    changeViewer(event.key === "ArrowLeft" ? -1 : 1);
  }
});
