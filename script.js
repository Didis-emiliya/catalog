/* ===============================
   GLOBAL ELEMENTS
   =============================== */
const desktopViewer = document.getElementById("desktop-viewer");
const mobileViewer = document.getElementById("mobile-viewer");

const desktopStage = document.getElementById("desktop-stage");
const desktopIndicator = document.getElementById("page-indicator-desktop");
const desktopThumbs = document.getElementById("desktop-thumbs");

const mobileStage = document.getElementById("mobile-stage");
const mobileIndicator = document.getElementById("page-indicator-mobile");
const mobileThumbs = document.getElementById("mobile-thumbs");

/* ===============================
   FILE STRUCTURE
   =============================== */
const covers = [
  "optimized/Covers_Front.jpg",
  "optimized/Covers_Front_White.jpg"
];

const pages = [];
for (let i = 1; i <= 287; i++) {
  pages.push(`optimized/Page_${String(i).padStart(2,"0")}.jpg`);
}

const backCover = ["optimized/Covers_Back.jpg"];
const allImages = [...covers, ...pages, ...backCover];

const TOTAL_PAGES = pages.length;
const PAGE_OFFSET = covers.length;

let flip, swiper;

/* ===============================
   INIT
   =============================== */
initViewer();
initThumbnails();

/* ===============================
   INIT VIEWER
   =============================== */
function initViewer() {
  resizeViewer();
  window.addEventListener("resize", resizeViewer);
}

/* ===============================
   RESIZE & DEVICE SWITCH
   =============================== */
function resizeViewer() {
  if(window.innerWidth < 768){
    desktopViewer.style.display="none";
    mobileViewer.style.display="flex";
    if(flip){ flip.destroy(); flip=null; }
    if(!swiper) initSwiper();
    adjustMobileStageHeight();
  } else {
    desktopViewer.style.display="flex";
    mobileViewer.style.display="none";
    if(swiper){ swiper.destroy(true,true); swiper=null; mobileStage.innerHTML=""; }
    if(!flip) initFlip();
    adjustDesktopStageHeight();
    scaleFlipToStage();
  }
}

/* ===============================
   STAGE HEIGHT ADJUSTMENT
   =============================== */
function adjustDesktopStageHeight(){
  const searchHeight = document.getElementById("page-search-desktop").offsetHeight;
  const bottomHeight = document.getElementById("desktop-bottom").offsetHeight;
  const availableHeight = window.innerHeight - searchHeight - bottomHeight;
  desktopStage.style.height = `${availableHeight}px`;
}

function adjustMobileStageHeight(){
  const searchHeight = document.getElementById("page-search-mobile").offsetHeight;
  const bottomHeight = document.getElementById("mobile-bottom").offsetHeight;
  const availableHeight = window.innerHeight - searchHeight - bottomHeight;
  mobileStage.style.height = `${availableHeight}px`;
}

/* ===============================
   DESKTOP PAGEFLIP
   =============================== */
function initFlip() {
  flip = new St.PageFlip(desktopStage, {
    width:1376,
    height:1689,
    size:"stretch",
    showCover:true,
    spread:true,
    backgroundColor:"transparent"
  });

  flip.loadFromImages(allImages);

  flip.on("flip", e=>{
    updateIndicatorDesktop(e.data);
    highlightThumbDesktop(e.data);
  });
}

/* SCALE FLIP TO STAGE */
function scaleFlipToStage(){
  if(!flip) return;
  const wrapper = desktopStage.querySelector(".stf__wrapper");
  if(!wrapper) return;

  const availableWidth = desktopStage.clientWidth;
  const availableHeight = desktopStage.clientHeight;

  const originalWidth = 1376*2;
  const originalHeight = 1689;

  const scale = Math.min(availableWidth/originalWidth, availableHeight/originalHeight,1);
  wrapper.style.transform = `scale(${scale})`;
  wrapper.style.transformOrigin = "center top";
}

/* ===============================
   MOBILE SWIPER
   =============================== */
function initSwiper(){
  mobileStage.innerHTML=`
  <div class="swiper">
    <div class="swiper-wrapper">
      ${allImages.map(img=>`
        <div class="swiper-slide">
          <img data-src="${img}" class="swiper-lazy">
          <div class="swiper-lazy-preloader"></div>
        </div>`).join("")}
    </div>
    <div class="swiper-button-next"></div>
    <div class="swiper-button-prev"></div>
  </div>`;

  swiper = new Swiper(".swiper", {
    slidesPerView:1,
    zoom:{maxRatio:3},
    lazy:true,
    navigation:{
      nextEl:".swiper-button-next",
      prevEl:".swiper-button-prev"
    },
    on:{slideChange:()=>{ updateIndicatorMobile(swiper.activeIndex); highlightThumbMobile(swiper.activeIndex); }}
  });
}

/* ===============================
   PAGE INDICATORS
   =============================== */
function updateIndicatorDesktop(index){
  const logical=index-PAGE_OFFSET+1;
  if(index<PAGE_OFFSET) desktopIndicator.textContent="Front Cover";
  else if(index>=PAGE_OFFSET+TOTAL_PAGES) desktopIndicator.textContent="Back Cover";
  else desktopIndicator.textContent=`Page ${logical} / ${TOTAL_PAGES}`;
}

function updateIndicatorMobile(index){
  const logical=index-PAGE_OFFSET+1;
  if(index<PAGE_OFFSET) mobileIndicator.textContent="Front Cover";
  else if(index>=PAGE_OFFSET+TOTAL_PAGES) mobileIndicator.textContent="Back Cover";
  else mobileIndicator.textContent=`Page ${logical} / ${TOTAL_PAGES}`;
}

/* ===============================
   PAGE SEARCH
   =============================== */
document.getElementById("goto-page").onclick = ()=>{
  const n=parseInt(document.getElementById("page-input").value);
  if(!n || n<1 || n>TOTAL_PAGES) return;
  if(flip) flip.flip(PAGE_OFFSET+n-1);
};
document.getElementById("page-input").addEventListener("keydown",e=>{ if(e.key==="Enter") document.getElementById("goto-page").click(); });

document.getElementById("goto-page-mobile").onclick = ()=>{
  const n=parseInt(document.getElementById("page-input-mobile").value);
  if(!n || n<1 || n>TOTAL_PAGES) return;
  if(swiper) swiper.slideTo(PAGE_OFFSET+n-1);
};
document.getElementById("page-input-mobile").addEventListener("keydown",e=>{ if(e.key==="Enter") document.getElementById("goto-page-mobile").click(); });

/* ===============================
   THUMBNAILS
   =============================== */
function initThumbnails(){
  allImages.forEach((img,i)=>{
    const t=document.createElement("img"); t.src=img;
    t.onclick=()=>{ if(flip) flip.flip(i); if(swiper) swiper.slideTo(i); };
    desktopThumbs.appendChild(t);
  });
  allImages.forEach((img,i)=>{
    const t=document.createElement("img"); t.src=img;
    t.onclick=()=>{ if(swiper) swiper.slideTo(i); if(flip) flip.flip(i); };
    mobileThumbs.appendChild(t);
  });
}

function highlightThumbDesktop(index){
  desktopThumbs.querySelectorAll("img").forEach(img=>img.classList.remove("active"));
  const activeIndex=Math.min(index, desktopThumbs.children.length-1);
  desktopThumbs.children[activeIndex].classList.add("active");
  const thumb=desktopThumbs.children[activeIndex];
  const containerWidth=desktopThumbs.offsetWidth;
  const thumbCenter=thumb.offsetLeft + thumb.offsetWidth/2;
  desktopThumbs.scrollTo({left:thumbCenter-containerWidth/2, behavior:"smooth"});
}

function highlightThumbMobile(index){
  mobileThumbs.querySelectorAll("img").forEach(img=>img.classList.remove("active"));
  const activeIndex=Math.min(index, mobileThumbs.children.length-1);
  mobileThumbs.children[activeIndex].classList.add("active");
  const thumb=mobileThumbs.children[activeIndex];
  const containerWidth=mobileThumbs.offsetWidth;
  const thumbCenter=thumb.offsetLeft + thumb.offsetWidth/2;
  mobileThumbs.scrollTo({left:thumbCenter-containerWidth/2, behavior:"smooth"});
}

/* ===============================
   KEYBOARD NAVIGATION
   =============================== */
document.addEventListener("keydown", e=>{
  if(e.key==="ArrowRight"){ if(swiper) swiper.slideNext(); if(flip) flip.flipNext(); }
  if(e.key==="ArrowLeft"){ if(swiper) swiper.slidePrev(); if(flip) flip.flipPrev(); }
});

/* ===============================
   DOUBLE CLICK / TAP ZOOM
   =============================== */
let lastTap=0;
document.addEventListener("click", e=>{
  const img=e.target.closest("img"); if(!img) return;
  const now=Date.now();
  if(now-lastTap<300) img.classList.toggle("zoomed");
  lastTap=now;
});

/* ===============================
   FULLSCREEN
   =============================== */
document.getElementById("fullscreen-btn").onclick = ()=>{
  if(!document.fullscreenElement) document.documentElement.requestFullscreen();
  else document.exitFullscreen();
};
document.getElementById("fullscreen-btn-mobile").onclick = ()=>{
  if(!document.fullscreenElement) document.documentElement.requestFullscreen();
  else document.exitFullscreen();
};