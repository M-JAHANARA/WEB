/* ============================================
   هسته اصلی فروشگاه
   (سبد خرید، جستجو، تم، اعلان‌ها)
   ============================================ */

const $ = (sel, el = document) => el.querySelector(sel);
const $$ = (sel, el = document) => Array.from(el.querySelectorAll(sel));

/* ---------- ابزار کمکی ---------- */
function money(n) {
  return new Intl.NumberFormat("fa-IR").format(n) + " تومان";
}

function cartGet() {
  try {
    return JSON.parse(localStorage.getItem("shop_cart")) || [];
  } catch {
    return [];
  }
}

function cartSave(items) {
  localStorage.setItem("shop_cart", JSON.stringify(items));
  updateCartBadge();
  document.dispatchEvent(new CustomEvent("cart:changed"));
}

function cartCount() {
  return cartGet().reduce((sum, i) => sum + i.qty, 0);
}

function cartTotal() {
  return cartGet().reduce((sum, i) => {
    const p = PRODUCTS.find((p) => p.id === i.id);
    return sum + (p ? p.price * i.qty : 0);
  }, 0);
}

function addToCart(id, qty = 1) {
  const items = cartGet();
  const found = items.find((i) => i.id === id);
  if (found) found.qty += qty;
  else items.push({ id, qty });
  cartSave(items);
  const p = PRODUCTS.find((p) => p.id === id);
  toast(`«${p ? p.name : "محصول"}» به سبد اضافه شد ✅`, "success");
}

function setQty(id, qty) {
  let items = cartGet();
  if (qty <= 0) items = items.filter((i) => i.id !== id);
  else {
    const it = items.find((i) => i.id === id);
    if (it) it.qty = qty;
  }
  cartSave(items);
}

function removeFromCart(id) {
  cartSave(cartGet().filter((i) => i.id !== id));
  toast("محصول از سبد حذف شد 🗑️", "info");
}

function clearCart() {
  cartSave([]);
  toast("سبد خرید خالی شد", "info");
}

function updateCartBadge() {
  const n = cartCount();
  $$("[data-cart-count]").forEach((el) => {
    el.textContent = new Intl.NumberFormat("fa-IR").format(n);
    el.classList.toggle("hide", n === 0);
  });
}

/* ---------- اعلان (Toast) ---------- */
function toast(message, type = "info") {
  let box = $("#toastBox");
  if (!box) {
    box = document.createElement("div");
    box.id = "toastBox";
    document.body.appendChild(box);
  }
  const el = document.createElement("div");
  el.className = `toast toast--${type}`;
  el.innerHTML = `<span class="toast__icon">${type === "success" ? "✅" : type === "error" ? "⚠️" : "ℹ️"}</span><span>${message}</span>`;
  box.appendChild(el);
  setTimeout(() => {
    el.classList.add("out");
    setTimeout(() => el.remove(), 400);
  }, 2600);
}

/* ---------- تم روشن/تاریک ---------- */
function initTheme() {
  const saved = localStorage.getItem("shop_theme");
  if (saved === "dark") document.documentElement.setAttribute("data-theme", "dark");
  const btn = $("[data-theme-toggle]");
  const sync = () => {
    const dark = document.documentElement.getAttribute("data-theme") === "dark";
    if (btn) btn.textContent = dark ? "☀️" : "🌙";
  };
  sync();
  btn?.addEventListener("click", () => {
    const dark = document.documentElement.getAttribute("data-theme") === "dark";
    if (dark) document.documentElement.removeAttribute("data-theme");
    else document.documentElement.setAttribute("data-theme", "dark");
    localStorage.setItem("shop_theme", dark ? "light" : "dark");
    sync();
  });
}

/* ---------- سربرگ: جستجوی سریع ---------- */
function initSearch() {
  const input = $("[data-search]");
  if (!input) return;
  input.addEventListener("input", () => {
    document.dispatchEvent(
      new CustomEvent("shop:search", { detail: input.value.trim() })
    );
  });
}

/* ---------- محصول (کارت محصول) ---------- */
function stars(rating) {
  const full = Math.round(rating);
  return "★".repeat(full) + "☆".repeat(5 - full);
}

function productCard(p) {
  const discount = p.oldPrice ? Math.round((1 - p.price / p.oldPrice) * 100) : 0;
  return `
  <article class="card" data-id="${p.id}">
    <div class="card__media" style="background:linear-gradient(135deg, ${p.grad[0]}, ${p.grad[1]})">
      ${p.badge ? `<span class="card__badge">${p.badge}</span>` : ""}
      ${discount ? `<span class="card__discount">%${new Intl.NumberFormat("fa-IR").format(discount)}</span>` : ""}
      <span class="card__emoji">${p.emoji}</span>
      <button class="card__quick" data-quickview="${p.id}" title="نمایش سریع">👁️</button>
    </div>
    <div class="card__body">
      <span class="card__cat">${(CATEGORIES.find((c) => c.id === p.cat) || {}).name || ""}</span>
      <h3 class="card__title"><a href="product.html?id=${p.id}">${p.name}</a></h3>
      <div class="card__rating"><span class="stars">${stars(p.rating)}</span><small>${new Intl.NumberFormat("fa-IR").format(p.reviews)} نظر</small></div>
      <div class="card__price">
        <strong>${money(p.price)}</strong>
        ${p.oldPrice ? `<del>${money(p.oldPrice)}</del>` : ""}
      </div>
      <div class="card__actions">
        <button class="btn btn--primary btn--sm" data-add="${p.id}">افزودن به سبد</button>
        <a class="btn btn--ghost btn--sm" href="product.html?id=${p.id}">جزئیات</a>
      </div>
    </div>
  </article>`;
}

/* ---------- دسته‌بندی‌ها (دینامیک) ---------- */
function renderCategories(container, active = "all") {
  if (!container) return;
  container.innerHTML = CATEGORIES.map(
    (c) => `<button class="chip ${c.id === active ? "is-active" : ""}" data-cat="${c.id}">
      <span>${c.emoji}</span> ${c.name}</button>`
  ).join("");
}

/* ---------- رویدادهای سراسری (افزودن به سبد / نمایش سریع) ---------- */
function initGlobalActions() {
  document.addEventListener("click", (e) => {
    const add = e.target.closest("[data-add]");
    if (add) {
      addToCart(Number(add.dataset.add));
      add.classList.add("is-done");
      setTimeout(() => add.classList.remove("is-done"), 600);
      return;
    }
    const qv = e.target.closest("[data-quickview]");
    if (qv) openQuickView(Number(qv.dataset.quickview));
  });
}

/* ---------- نمایش سریع محصول ---------- */
function openQuickView(id) {
  const p = PRODUCTS.find((x) => x.id === id);
  if (!p) return;
  let modal = $("#quickView");
  if (!modal) {
    modal = document.createElement("div");
    modal.id = "quickView";
    modal.className = "modal";
    document.body.appendChild(modal);
  }
  modal.innerHTML = `
    <div class="modal__backdrop" data-close></div>
    <div class="modal__box" role="dialog" aria-modal="true">
      <button class="modal__close" data-close aria-label="بستن">✕</button>
      <div class="qv">
        <div class="qv__media" style="background:linear-gradient(135deg, ${p.grad[0]}, ${p.grad[1]})">
          <span>${p.emoji}</span>
        </div>
        <div class="qv__info">
          <span class="card__cat">${(CATEGORIES.find((c) => c.id === p.cat) || {}).name || ""}</span>
          <h3>${p.name}</h3>
          <div class="card__rating"><span class="stars">${stars(p.rating)}</span><small>${new Intl.NumberFormat("fa-IR").format(p.reviews)} نظر</small></div>
          <p class="muted">${p.desc}</p>
          <ul class="ticks">${p.features.map((f) => `<li>${f}</li>`).join("")}</ul>
          <div class="card__price"><strong>${money(p.price)}</strong>${p.oldPrice ? `<del>${money(p.oldPrice)}</del>` : ""}</div>
          <div class="row-gap">
            <button class="btn btn--primary" data-add="${p.id}">افزودن به سبد خرید</button>
            <a class="btn btn--ghost" href="product.html?id=${p.id}">صفحه محصول</a>
          </div>
        </div>
      </div>
    </div>`;
  modal.classList.add("open");
  document.body.style.overflow = "hidden";
  modal.querySelectorAll("[data-close]").forEach((b) =>
    b.addEventListener("click", closeQuickView)
  );
}

function closeQuickView() {
  const m = $("#quickView");
  if (m) {
    m.classList.remove("open");
    document.body.style.overflow = "";
  }
}

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeQuickView();
});

/* ---------- راه‌اندازی عمومی ---------- */
document.addEventListener("DOMContentLoaded", () => {
  updateCartBadge();
  initTheme();
  initSearch();
  initGlobalActions();
  $$("[data-year]").forEach((el) => (el.textContent = new Intl.NumberFormat("fa-IR").format(new Date().getFullYear())));
  $$("[data-clear-cart]").forEach((b) => b.addEventListener("click", clearCart));
});
