"use strict";

document.documentElement.classList.add("js");

const themeToggle = document.querySelector(".theme-toggle");
function updateThemeControl() {
  const dark = document.documentElement.dataset.theme === "dark";
  themeToggle.setAttribute("aria-pressed", String(dark));
  themeToggle.setAttribute("aria-label", dark ? "Switch to light theme" : "Switch to dark theme");
  document.querySelector('meta[name="theme-color"]').content = dark ? "#11151c" : "#ffffff";
}
themeToggle.addEventListener("click", () => {
  const theme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  document.documentElement.dataset.theme = theme;
  try { localStorage.setItem("magic-theme", theme); } catch (_) { /* Storage may be disabled. */ }
  updateThemeControl();
});
updateThemeControl();
themeToggle.hidden = false;

const header = document.querySelector(".site-header");
const menuToggle = document.querySelector(".menu-toggle");
const nav = document.querySelector(".site-nav");
function closeMenu() {
  header.classList.remove("is-open");
  menuToggle.setAttribute("aria-expanded", "false");
  menuToggle.setAttribute("aria-label", "Open navigation");
}
menuToggle.addEventListener("click", () => {
  const open = header.classList.toggle("is-open");
  menuToggle.setAttribute("aria-expanded", String(open));
  menuToggle.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
});
nav.addEventListener("click", event => {
  if (event.target.closest("a")) closeMenu();
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && header.classList.contains("is-open")) {
    closeMenu();
    menuToggle.focus();
  }
});
window.matchMedia("(min-width: 1001px)").addEventListener("change", event => {
  if (event.matches) closeMenu();
});

const cards = [...document.querySelectorAll(".publication")];
const viewButtons = [...document.querySelectorAll("[data-view]")];
const search = document.querySelector("#publication-query");
const year = document.querySelector("#publication-year");
const publicationCount = document.querySelector("#publication-count");
const empty = document.querySelector(".publication-empty");
const showAll = document.querySelector("#show-all-publications");
let view = "selected";
function filterPublications() {
  const query = search.value.trim().toLocaleLowerCase();
  let shown = 0;
  cards.forEach(card => {
    const matches = (view === "all" || card.dataset.selected === "true") &&
      (year.value === "all" || card.dataset.year === year.value) &&
      card.dataset.search.toLocaleLowerCase().includes(query);
    card.hidden = !matches;
    shown += Number(matches);
  });
  viewButtons.forEach(button => button.setAttribute("aria-pressed", String(button.dataset.view === view)));
  publicationCount.textContent = `${shown} of ${cards.length} publications`;
  empty.hidden = shown > 0;
  showAll.hidden = view === "all";
  document.querySelector("#publication-list").classList.toggle("is-all", view === "all");
}
viewButtons.forEach(button => button.addEventListener("click", () => {
  view = button.dataset.view;
  if (view === "selected") {
    search.value = "";
    year.value = "all";
  }
  filterPublications();
}));
search.addEventListener("input", () => {
  view = "all";
  filterPublications();
});
year.addEventListener("change", () => {
  view = "all";
  filterPublications();
});
document.querySelector("#reset-publications").addEventListener("click", () => {
  view = "all";
  search.value = "";
  year.value = "all";
  filterPublications();
  search.focus();
});
showAll.addEventListener("click", () => {
  view = "all";
  search.value = "";
  year.value = "all";
  filterPublications();
  viewButtons.find(button => button.dataset.view === "all").focus();
});
filterPublications();
document.querySelector(".publication-controls").hidden = false;

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const heroVideo = document.querySelector("#hero-video");
const videoToggle = document.querySelector(".video-toggle");
let userPaused = false;
let videoVisible = false;
function loadVideo() {
  const source = heroVideo.querySelector("source");
  if (!source.hasAttribute("src")) {
    source.src = source.dataset.src;
    heroVideo.load();
  }
}
function playVideo() {
  loadVideo();
  heroVideo.play().catch(() => updateVideoButton());
}
function updateVideoButton() {
  const paused = heroVideo.paused;
  videoToggle.setAttribute("aria-label", paused ? "Play research demo" : "Pause research demo");
  videoToggle.innerHTML = paused ? '<span aria-hidden="true">▶</span> Play demo' : '<span aria-hidden="true">Ⅱ</span> Pause';
}
videoToggle.hidden = false;
heroVideo.addEventListener("play", updateVideoButton);
heroVideo.addEventListener("pause", updateVideoButton);
videoToggle.addEventListener("click", () => {
  userPaused = !heroVideo.paused;
  if (heroVideo.paused) playVideo();
  else heroVideo.pause();
});
function mayAutoplay() {
  return !reducedMotion.matches && !navigator.connection?.saveData && !userPaused && !document.hidden;
}
if ("IntersectionObserver" in window) {
  new IntersectionObserver(entries => {
    videoVisible = entries[0].isIntersecting;
    if (videoVisible && mayAutoplay()) playVideo();
    else heroVideo.pause();
  }, {threshold: .2}).observe(heroVideo);
}
reducedMotion.addEventListener("change", event => {
  if (event.matches) heroVideo.pause();
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden) heroVideo.pause();
  else if (videoVisible && mayAutoplay()) playVideo();
});

const photoCarousel = document.querySelector(".photo-carousel");
if (photoCarousel) {
  const track = photoCarousel.querySelector(".photo-track");
  const slides = [...photoCarousel.querySelectorAll(".photo-slide")];
  const dots = [...photoCarousel.querySelectorAll(".photo-dot")];
  const status = photoCarousel.querySelector(".photo-status");
  const labels = ["Latest group photo", "Previous group photo"];
  let currentSlide = 0;
  function updatePhotoStatus() {
    currentSlide = Math.max(0, Math.min(slides.length - 1, Math.round(track.scrollLeft / track.clientWidth)));
    dots.forEach((dot, i) => dot.setAttribute("aria-pressed", String(i === currentSlide)));
    status.textContent = `${currentSlide + 1} / ${slides.length} · ${labels[currentSlide]}`;
  }
  function showPhoto(index) {
    currentSlide = (index + slides.length) % slides.length;
    track.scrollTo({left: currentSlide * track.clientWidth, behavior: reducedMotion.matches ? "instant" : "smooth"});
  }
  track.addEventListener("scroll", updatePhotoStatus, {passive: true});
  photoCarousel.querySelector("[data-photo-prev]").addEventListener("click", () => showPhoto(currentSlide - 1));
  photoCarousel.querySelector("[data-photo-next]").addEventListener("click", () => showPhoto(currentSlide + 1));
  dots.forEach((dot, index) => dot.addEventListener("click", () => showPhoto(index)));
  track.addEventListener("keydown", event => {
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      showPhoto(currentSlide + (event.key === "ArrowRight" ? 1 : -1));
    }
  });
  new ResizeObserver(() => {
    track.scrollTo({left: currentSlide * track.clientWidth, behavior: "instant"});
  }).observe(track);
  photoCarousel.querySelector(".photo-controls").hidden = false;
  photoCarousel.classList.add("is-ready");
}

if ("IntersectionObserver" in window) {
  const navLinks = [...nav.querySelectorAll('a[href^="#"]')];
  const sectionObserver = new IntersectionObserver(entries => {
    const active = entries.find(entry => entry.isIntersecting);
    if (!active) return;
    navLinks.forEach(link => {
      if (link.hash === `#${active.target.id}`) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
  }, {rootMargin: "-15% 0px -55% 0px"});
  navLinks.forEach(link => {
    const section = document.querySelector(link.hash);
    if (section) sectionObserver.observe(section);
  });
}

document.querySelector("#current-year").textContent = new Date().getFullYear();
