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

function setupSlider(name) {
  const slider = byId(`${name}-slider`);
  const prev = byId(`${name}-prev`);
  const next = byId(`${name}-next`);

  function scrollSlides(direction) {
    const [first, second] = slider.children;
    const slideWidth = second.getBoundingClientRect().left - first.getBoundingClientRect().left;
    slider.scrollBy({ left: direction * slideWidth });
  }

  function updateControls() {
    prev.disabled = slider.scrollLeft <= 1;
    next.disabled = slider.scrollLeft >= slider.scrollWidth - slider.clientWidth - 1;
  }

  prev.addEventListener("click", () => scrollSlides(-1));
  next.addEventListener("click", () => scrollSlides(1));
  slider.addEventListener("scroll", updateControls, { passive: true });
  window.addEventListener("resize", updateControls);
  updateControls();
}

const toysPerPage = 6;
const extraToys = collections.toys.slice(toysPerPage);
const moreToys = byId("toy-more");

if (extraToys.length) {
  for (const link of extraToys) {
    link.closest("figure").hidden = true;
  }
  moreToys.hidden = false;
  let revealed = 0;
  moreToys.addEventListener("click", () => {
    const nextToys = extraToys.slice(revealed, revealed + toysPerPage);
    for (const link of nextToys) {
      link.closest("figure").hidden = false;
    }
    revealed += nextToys.length;
    moreToys.setAttribute("aria-expanded", "true");
    moreToys.hidden = revealed >= extraToys.length;
    nextToys[0].focus({ preventScroll: true });
  });
}

setupSlider("painting");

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
