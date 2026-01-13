const stage = document.getElementById("page-stage");
const indicator = document.getElementById("page-indicator");

/* FILES */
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
let resizeTimeout;

/* INIT AFTER LOAD */
window.addEventListener("load", () => {
  indicator.textContent = `Page 1 / ${TOTAL_PAGES}`;
  initViewer();
});

/* VIEWER */
function initViewer() {
  resizeViewer();
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimeout);
    resizeTimeout = setTimeout(resizeViewer, 150);
  });
}

/* RESPONSIVE SWITCH */
function resizeViewer() {
  const isMobile = window.innerWidth < 768;

  if (isMobile) {
    if (flip) { flip.destroy(); flip = null; }
    if (!swiper) initSwiper();
  } else {
    if (swiper) { swiper.destroy(true, true); swiper = null; stage.innerHTML = ""; }
    if (!flip) initFlip();
    scaleFlip();
  }
}

/* PAGEFLIP */
function initFlip() {
  flip = new St.PageFlip(stage, {
    width: 1376,
    height: 1689,
    size: "stretch",
    showCover: true,
    useMouseEvents: true,
    useTouchEvents: true
  });

  flip.loadFromImages(allImages);
  flip.on("flip", e => updateIndicator(e.data));
}

function scaleFlip() {
  const wrapper = stage.querySelector(".stf__wrapper");
  if (!wrapper) return;

  const aw = window.innerWidth;
  const ah = window.innerHeight - 120;

  const ow = 1376 * 2;
  const oh = 1689;

  const scale = Math.min(aw / ow, ah / oh, 1);
  wrapper.style.transform = `scale(${scale})`;
  wrapper.style.transformOrigin = "center top";
}

/* SWIPER (NO LAZY) */
function initSwiper() {
  stage.innerHTML = `
    <div class="swiper">
      <div class="swiper-wrapper">
        ${allImages.map(img => `
          <div class="swiper-slide">
            <img src="${img}">
          </div>`).join("")}
      </div>
    </div>
  `;

  swiper = new Swiper(".swiper", {
    slidesPerView: 1,
    on: {
      slideChange: () => updateIndicator(swiper.activeIndex)
    }
  });
}

/* INDICATOR */
function updateIndicator(index) {
  const logical = index - PAGE_OFFSET + 1;
  if (index < PAGE_OFFSET) indicator.textContent = "Front Cover";
  else if (index >= PAGE_OFFSET + TOTAL_PAGES) indicator.textContent = "Back Cover";
  else indicator.textContent = `Page ${logical} / ${TOTAL_PAGES}`;
}

/* PAGE SEARCH */
document.getElementById("goto-page").onclick = () => {
  const n = parseInt(document.getElementById("page-input").value);
  if (!n || n < 1 || n > TOTAL_PAGES) return;
  const target = PAGE_OFFSET + n - 1;
  if (swiper) swiper.slideTo(target);
  if (flip) flip.flip(target);
};

/* FULLSCREEN */
document.getElementById("fullscreen-btn").onclick = () => {
  if (!document.fullscreenElement) document.documentElement.requestFullscreen();
  else document.exitFullscreen();
};