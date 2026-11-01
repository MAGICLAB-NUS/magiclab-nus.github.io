const menuToggle = document.querySelector(".menu-toggle");
const siteHeader = document.querySelector(".site-header");
const currentYear = document.querySelector("#current-year");

if (menuToggle && siteHeader) {
  menuToggle.addEventListener("click", () => {
    const isOpen = siteHeader.classList.toggle("is-open");
    menuToggle.setAttribute("aria-expanded", String(isOpen));
  });
}

if (currentYear) {
  currentYear.textContent = new Date().getFullYear();
}

const photoCarousel = document.querySelector(".photo-carousel");

if (photoCarousel) {
  const track = photoCarousel.querySelector(".photo-track");
  const slides = [...photoCarousel.querySelectorAll(".photo-slide")];
  const dots = [...photoCarousel.querySelectorAll(".photo-dot")];
  const status = photoCarousel.querySelector(".photo-status");
  const labels = ["Latest group photo", "Previous group photo"];
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let currentSlide = 0;

  function showPhoto(index) {
    currentSlide = (index + slides.length) % slides.length;
    track.scrollTo({
      left: currentSlide * track.clientWidth,
      behavior: reducedMotion.matches ? "instant" : "smooth",
    });
  }

  // Native scrolling supports touch swipes and remains usable without JavaScript.
  track.addEventListener("scroll", () => {
    const index = Math.round(track.scrollLeft / track.clientWidth);
    currentSlide = index;
    dots.forEach((dot, i) => dot.setAttribute("aria-pressed", String(i === index)));
    const label = `${index + 1} / ${slides.length} · ${labels[index]}`;
    if (status.textContent !== label) status.textContent = label;
  }, { passive: true });

  photoCarousel.querySelector("[data-photo-prev]").addEventListener("click", () => showPhoto(currentSlide - 1));
  photoCarousel.querySelector("[data-photo-next]").addEventListener("click", () => showPhoto(currentSlide + 1));
  dots.forEach((dot, index) => dot.addEventListener("click", () => showPhoto(index)));

  track.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      showPhoto(currentSlide + (event.key === "ArrowRight" ? 1 : -1));
    }
  });

  photoCarousel.querySelector(".photo-controls").hidden = false;
  photoCarousel.classList.add("is-ready");
}
