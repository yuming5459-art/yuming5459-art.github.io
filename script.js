// 手機版選單切換（頁首的 MENU 按鈕）
const menuToggle = document.querySelector(".menu-toggle");
const siteHeader = document.querySelector(".site-header");
if (menuToggle && siteHeader) {
  menuToggle.addEventListener("click", () => {
    const open = siteHeader.classList.toggle("is-open");
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute("aria-label", open ? "收合選單" : "展開選單");
  });
}

// 作品分享頁：依分類篩選作品（沒有 JS 時會顯示全部作品）
const chips = document.querySelectorAll(".category-strip .chip");
const workItems = document.querySelectorAll(".work-grid > li[data-category]");
if (chips.length && workItems.length) {
  chips.forEach((chip) => {
    chip.addEventListener("click", () => {
      const key = chip.dataset.filter;
      chips.forEach((c) => {
        const on = c === chip;
        c.classList.toggle("is-active", on);
        c.setAttribute("aria-pressed", String(on));
      });
      workItems.forEach((li) => {
        li.hidden = key !== "all" && li.dataset.category !== key;
      });
    });
  });
}

// 首頁標題跟著捲動，不使用自動播放；減少動態效果時靜止。
const scrollCaption = document.querySelector("[data-scroll-caption]");
if (scrollCaption) {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  const small = window.matchMedia("(max-width: 700px)");
  let pending = 0;

  function drawCaption() {
    pending = 0;
    if (reduce.matches) {
      scrollCaption.style.removeProperty("--caption-offset");
      return;
    }
    const { top } = scrollCaption.parentElement.getBoundingClientRect();
    const vh = window.innerHeight;
    const progress = Math.min(1, Math.max(0, (vh * .98 - top) / (vh * .55)));
    const offset = (1 - progress) * (small.matches ? 12 : 26);
    scrollCaption.style.setProperty("--caption-offset", `${offset.toFixed(1)}px`);
  }

  function scheduleCaption() {
    if (!pending) pending = window.requestAnimationFrame(drawCaption);
  }

  window.addEventListener("scroll", scheduleCaption, { passive: true });
  window.addEventListener("resize", scheduleCaption);
  reduce.addEventListener("change", scheduleCaption);
  drawCaption();
}
