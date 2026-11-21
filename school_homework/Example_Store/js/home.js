/* ============================================
   منطق صفحه اصلی
   ============================================ */

const state = { cat: "all", sort: "default", q: "" };

const grid = $("#productGrid");
const emptyState = $("#emptyState");
const resultsCount = $("#resultsCount");

/* ---------- فیلتر و مرتب‌سازی ---------- */
function getFiltered() {
  let list = PRODUCTS.filter((p) => state.cat === "all" || p.cat === state.cat);

  if (state.q) {
    const q = state.q.toLowerCase();
    list = list.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.desc.toLowerCase().includes(q) ||
        (CATEGORIES.find((c) => c.id === p.cat) || {}).name.includes(q)
    );
  }

  switch (state.sort) {
    case "cheap": list.sort((a, b) => a.price - b.price); break;
    case "expensive": list.sort((a, b) => b.price - a.price); break;
    case "rating": list.sort((a, b) => b.rating - a.rating); break;
    case "new": list.sort((a, b) => b.id - a.id); break;
  }
  return list;
}

function render() {
  const list = getFiltered();
  grid.innerHTML = list.map(productCard).join("");
  emptyState.hidden = list.length > 0;
  grid.hidden = list.length === 0;
  resultsCount.textContent = `${new Intl.NumberFormat("fa-IR").format(list.length)} محصول نمایش داده شد`;
}

/* ---------- دکمه‌های دسته‌بندی ---------- */
function bindChips(container) {
  container.addEventListener("click", (e) => {
    const chip = e.target.closest("[data-cat]");
    if (!chip) return;
    state.cat = chip.dataset.cat;
    $$(".chip", $("#catsFilter")).forEach((c) => c.classList.toggle("is-active", c.dataset.cat === state.cat));
    $$(".chip", $("#catsNav")).forEach((c) => c.classList.toggle("is-active", c.dataset.cat === state.cat));
    render();
  });
}

/* ---------- اسلایدر هیرو ---------- */
function initSlider() {
  const slides = $$("#heroSlides .slide");
  const dotsBox = $("#heroDots");
  if (!slides.length) return;
  let idx = 0;

  dotsBox.innerHTML = slides
    .map((_, i) => `<button class="${i === 0 ? "is-active" : ""}" data-i="${i}" aria="اسلاید ${i + 1}"></button>`)
    .join("");

  const go = (i) => {
    idx = (i + slides.length) % slides.length;
    slides.forEach((s, k) => s.classList.toggle("is-active", k === idx));
    $$("#heroDots button").forEach((d, k) => d.classList.toggle("is-active", k === idx));
  };

  dotsBox.addEventListener("click", (e) => {
    const b = e.target.closest("[data-i]");
    if (b) go(Number(b.dataset.i));
  });

  setInterval(() => go(idx + 1), 5000);
}

/* ---------- جستجوی زنده ---------- */
document.addEventListener("shop:search", (e) => {
  state.q = e.detail;
  render();
});

/* ---------- راه‌اندازی ---------- */
document.addEventListener("DOMContentLoaded", () => {
  // دسته‌بندی‌ها (دینامیک)
  renderCategories($("#catsNav"));
  renderCategories($("#catsFilter"));
  bindChips($("#catsFilter"));

  // اسکلتون کوتاه برای حس «لود شدن»
  grid.innerHTML = `<div class="skeleton"></div><div class="skeleton"></div><div class="skeleton"></div><div class="skeleton"></div>`;
  setTimeout(render, 350);

  // جستجو از طریق لینک (product.html → index.html#عبارت)
  const hashQ = decodeURIComponent(location.hash.replace(/^#/, "")).trim();
  if (hashQ) {
    state.q = hashQ;
    const s = $("[data-search]");
    if (s) s.value = hashQ;
    render();
  }

  // مرتب‌سازی
  $("#sortSel").addEventListener("change", (e) => {
    state.sort = e.target.value;
    render();
  });

  // ریست فیلترها
  $("#resetFilters").addEventListener("click", () => {
    state.cat = "all";
    state.q = "";
    state.sort = "default";
    const s = $("[data-search]");
    if (s) s.value = "";
    $("#sortSel").value = "default";
    renderCategories($("#catsFilter"), "all");
    renderCategories($("#catsNav"), "all");
    render();
  });

  // خبرنامه
  $("#newsForm").addEventListener("submit", (e) => {
    e.preventDefault();
    e.target.reset();
    toast("عضویت شما با موفقیت انجام شد 🎉", "success");
  });

  initSlider();
});
