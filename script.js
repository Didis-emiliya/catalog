const stage = document.getElementById("page-stage");
const indicator = document.getElementById("page-indicator");

/* ===== FILE STRUCTURE ===== */
const covers = [
  "optimized/Covers_Front.jpg",
  "optimized/Covers_Front_White.jpg"
];

const pages = [];
for (let i = 1; i <= 287; i++) {
  pages.push(`optimized/Page_${String(i).padStart(2, "0")}.jpg`);
}

const backCover = ["optimized/Covers_Back.jpg"];
const allImages = [...covers, ...pages, ...backCover];

const TOTAL_PAGES = pages.length;
const PAGE_OFFSET = covers.length;

let flip, swiper;

/* ===== INIT ===== */
indicator.textContent = `Page 1 / ${TOTAL_PAGES}`;
initViewer();

/* ===== INIT VIEWER ===== */
function initViewer() {
  resizeViewer();
  window.addEventListener("resize", resizeViewer);
}

/* ===== RESIZE & LAYOUT ===== */
function resizeViewer() {
  const width = window.innerWidth;

  if (width < 768) {
    if (flip) flip.destroy();
    if (!swiper) initSwiper();
  } else {
    if (swiper) {
      swiper.destroy(true, true);
      swiper = undefined;
    }
    if (!flip) initFlip();
    scaleFlipToStage();
  }
}

/* ===== PAGEFLIP (Desktop / Tablet) ===== */
function initFlip() {
  flip = new St.PageFlip(stage, {
    width: 1376,
    height: 1689,
    size: "stretch",
    showCover: true,
    spread: true,
    backgroundColor: "transparent"
  });

  flip.loadFromImages(allImages);
  flip.on("flip", e => {
    updateIndicator(e.data);
    highlightThumb(e.data);
  });
}

/* ===== SCALE PAGEFLIP PROPORTIONAL ===== */
function scaleFlipToStage() {
  const wrapper = stage.querySelector(".stf__wrapper");
  if (!wrapper) return;

  const availableWidth = window.innerWidth;
  const availableHeight = window.innerHeight - 120;

  // Две страници в разтвор
  const originalWidth = 1376 * 2;
  const originalHeight = 1689;

  let scaleWidth = availableWidth / originalWidth;
  let scaleHeight = availableHeight / originalHeight;

  // Tablet / средни екрани: ако ширината < реална, намаляме
  const scale = Math.min(scaleWidth, scaleHeight, 1);

  wrapper.style.transform = `scale(${scale})`;
  wrapper.style.transformOrigin = "center top";

  // Коригирана височина на stage
  stage.style.height = `${originalHeight * scale}px`;
}

/* ===== SWIPER (Mobile) ===== */
function initSwiper() {
  stage.innerHTML = `
    <div class="swiper">
      <div class="swiper-wrapper">
        ${allImages.map(img => `
          <div class="swiper-slide">
            <img data-src="${img}" class="swiper-lazy">
            <div class="swiper-lazy-preloader"></div>
          </div>`).join("")}
      </div>
      <div class="swiper-button-next"></div>
      <div class="swiper-button-prev"></div>
    </div>
  `;

  swiper = new Swiper(".swiper", {
    slidesPerView: 1,
    zoom: { maxRatio: 3 },
    lazy: true,
    navigation: {
      nextEl: ".swiper-button-next",
      prevEl: ".swiper-button-prev",
    },
    on: {
      slideChange: () => {
        updateIndicator(swiper.activeIndex);
        highlightThumb(swiper.activeIndex);
      }
    }
  });
}

/* ===== PAGE INDICATOR ===== */
function updateIndicator(index) {
  const logical = index - PAGE_OFFSET + 1;
  if (index < PAGE_OFFSET) indicator.textContent = "Front Cover";
  else if (index >= PAGE_OFFSET + TOTAL_PAGES) indicator.textContent = "Back Cover";
  else indicator.textContent = `Page ${logical} / ${TOTAL_PAGES}`;
}

/* ===== PAGE SEARCH (GO + ENTER) ===== */
function goToPage() {
  const n = parseInt(document.getElementById("page-input").value);
  if (!n || n < 1 || n > TOTAL_PAGES) return;

  const target = PAGE_OFFSET + n - 1;
  if (swiper) swiper.slideTo(target);
  if (flip) flip.flip(target);
}

document.getElementById("goto-page").onclick = goToPage;
document.getElementById("page-input").addEventListener("keydown", e => {
  if (e.key === "Enter") goToPage();
});

/* ===== THUMBNAILS ===== */
const thumbs = document.getElementById("thumbs");
allImages.forEach((img, i) => {
  const t = document.createElement("img");
  t.src = img;
  t.onclick = () => {
    if (swiper) swiper.slideTo(i);
    if (flip) flip.flip(i);
  };
  thumbs.appendChild(t);
});

/* ===== HIGHLIGHT CURRENT THUMB + плавен скрол ===== */
function highlightThumb(index) {
  thumbs.querySelectorAll("img").forEach(img => img.classList.remove("active"));
  const activeIndex = Math.min(index, thumbs.children.length - 1);
  thumbs.children[activeIndex].classList.add("active");

  const thumb = thumbs.children[activeIndex];
  const containerWidth = thumbs.offsetWidth;
  const thumbCenter = thumb.offsetLeft + thumb.offsetWidth / 2;
  thumbs.scrollTo({
    left: thumbCenter - containerWidth / 2,
    behavior: "smooth"
  });
}

/* ===== KEYBOARD ===== */
document.addEventListener("keydown", e => {
  if (e.key === "ArrowRight") {
    if (swiper) swiper.slideNext();
    if (flip) flip.flipNext();
  }
  if (e.key === "ArrowLeft") {
    if (swiper) swiper.slidePrev();
    if (flip) flip.flipPrev();
  }
});

/* ===== DOUBLE CLICK / TAP ZOOM ===== */
let lastTap = 0;
document.addEventListener("click", e => {
  const img = e.target.closest("img");
  if (!img) return;
  const now = Date.now();
  if (now - lastTap < 300) img.classList.toggle("zoomed");
  lastTap = now;
});

/* ===== FULLSCREEN ===== */
document.getElementById("fullscreen-btn").onclick = () => {
  if (!document.fullscreenElement) document.documentElement.requestFullscreen();
  else document.exitFullscreen();
};