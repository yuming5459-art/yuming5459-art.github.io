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

// 作品集：保留所有原始連結，啟用分類及逐批顯示；沒有 JS 時仍能瀏覽全部作品。
const catalog = document.querySelector(".wood-catalog");
if (catalog) {
  const controls = catalog.querySelector(".category-strip");
  const chips = Array.from(controls.querySelectorAll(".chip"));
  const items = Array.from(catalog.querySelectorAll(".work-grid > li[data-category]"));
  // 三件代表作已在上方展示，完整列表仍保留，放在後段避免首批重複。
  const orderedItems = items.filter((item) => !item.hasAttribute("data-featured"))
    .concat(items.filter((item) => item.hasAttribute("data-featured")));
  if (items.length) items[0].parentElement.append(...orderedItems);
  const count = catalog.querySelector(".catalog-count");
  const more = catalog.querySelector(".catalog-more");
  const moreButton = more.querySelector("button");
  const params = new URLSearchParams(location.search);
  const pageSize = 9;
  let selected = chips.some((chip) => chip.dataset.filter === params.get("category")) ? params.get("category") : "all";
  let limit = Math.max(pageSize, Number(history.state?.catalogLimit) || 0);

  function renderCatalog() {
    const matching = orderedItems.filter((item) => selected === "all" || item.dataset.category === selected);
    const visible = new Set(matching.slice(0, limit));
    items.forEach((item) => { item.hidden = !visible.has(item); });
    chips.forEach((chip) => {
      const active = chip.dataset.filter === selected;
      chip.classList.toggle("is-active", active);
      chip.setAttribute("aria-pressed", String(active));
    });
    count.textContent = `已顯示 ${visible.size}／${matching.length} 件`;
    more.hidden = visible.size >= matching.length;
    if (!more.hidden) moreButton.textContent = `再顯示 ${Math.min(pageSize, matching.length - visible.size)} 件作品`;
    return matching;
  }

  function saveCatalogState() {
    const url = new URL(location.href);
    if (selected === "all") url.searchParams.delete("category");
    else url.searchParams.set("category", selected);
    history.replaceState({ ...history.state, catalogLimit: limit }, "", url);
  }

  chips.forEach((chip) => chip.addEventListener("click", () => {
    selected = chip.dataset.filter;
    limit = pageSize;
    renderCatalog();
    saveCatalogState();
  }));
  moreButton.addEventListener("click", () => {
    const previous = limit;
    limit += pageSize;
    saveCatalogState();
    const matching = renderCatalog();
    // 將鍵盤焦點交給第一件新顯示的作品。
    matching[previous]?.querySelector("a")?.focus();
  });
  renderCatalog();
  controls.hidden = false;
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
