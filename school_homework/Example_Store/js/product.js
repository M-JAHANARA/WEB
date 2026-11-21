/* ============================================
   منطق صفحه جزئیات محصول
   ============================================ */

const params = new URLSearchParams(location.search);
const PRODUCT_ID = Number(params.get("id"));
const product = PRODUCTS.find((p) => p.id === PRODUCT_ID) || PRODUCTS[0];

let qty = 1;
let angle = 0;

const VIEWS = [
  { emoji: "👁️", label: "نمای روبرو" },
  { emoji: "✨", label: "نمای بسته‌بندی" },
  { emoji: "📦", label: "نمای جعبه" },
];

function renderProduct() {
  document.title = `${product.name} | تک‌شاپ`;
  $("#crumbName").textContent = product.name;

  const discount = product.oldPrice
    ? Math.round((1 - product.price / product.oldPrice) * 100)
    : 0;

  $("#pdp").innerHTML = `
    <div class="pdp__gallery">
      <div class="pdp__main" id="pdpMain"
           style="background:linear-gradient(135deg, ${product.grad[0]}, ${product.grad[1]})">${product.emoji}</div>
      <div class="pdp__thumbs" id="thumbs">
        ${VIEWS.map(
          (v, i) => `<button data-view="${i}" class="${i === 0 ? "is-active" : ""}"
            style="background:linear-gradient(135deg, ${product.grad[0]}, ${product.grad[1]})" title="${v.label}">${v.emoji}</button>`
        ).join("")}
      </div>
    </div>

    <div class="pdp__info">
      <span class="card__cat">${(CATEGORIES.find((c) => c.id === product.cat) || {}).name || ""}</span>
      <h1>${product.name}</h1>

      <div class="pdp__meta">
        <span class="stars">${stars(product.rating)}</span>
        <span>${new Intl.NumberFormat("fa-IR").format(product.rating)} از ۵</span>
        <span>${new Intl.NumberFormat("fa-IR").format(product.reviews)} دیدگاه</span>
        <span class="stock">${new Intl.NumberFormat("fa-IR").format(product.stock)} عدد موجود</span>
      </div>

      <div class="pdp__price">
        <strong>${money(product.price)}</strong>
        ${product.oldPrice ? `<del>${money(product.oldPrice)}</del>` : ""}
        ${discount ? `<span class="off">%${new Intl.NumberFormat("fa-IR").format(discount)} تخفیف</span>` : ""}
      </div>

      <p class="muted">${product.desc}</p>

      <div class="row-gap" style="align-items:center;margin-top:18px">
        <div class="qty">
          <button data-qty="-1" aria-label="کاهش">−</button>
          <span id="qtyVal">۱</span>
          <button data-qty="1" aria-label="افزایش">+</button>
        </div>
        <button class="btn btn--primary" id="addBtn">🛒 افزودن به سبد خرید</button>
        <a class="btn btn--ghost" href="cart.html">مشاهده سبد</a>
      </div>

      <div class="row-gap" style="margin-top:16px;font-size:13px;color:var(--muted)">
        <span>🚚 ارسال فوری</span><span>↩️ ۷ روز بازگشت</span><span>🛡️ ضمانت اصالت</span>
      </div>
    </div>`;

  // مشخصات کلی
  $("#spec").innerHTML = [
    { icon: "🏷️", label: "دسته‌بندی", value: (CATEGORIES.find((c) => c.id === product.cat) || {}).name || "—" },
    { icon: "⭐", label: "امتیاز", value: new Intl.NumberFormat("fa-IR").format(product.rating) },
    { icon: "💬", label: "دیدگاه", value: new Intl.NumberFormat("fa-IR").format(product.reviews) },
    { icon: "📦", label: "موجودی", value: new Intl.NumberFormat("fa-IR").format(product.stock) },
  ]
    .map((s) => `<div><span>${s.icon}</span><strong>${s.value}</strong><small>${s.label}</small></div>`)
    .join("");

  $("#descText").textContent = product.desc;
  $("#featList").innerHTML = product.features.map((f) => `<li>${f}</li>`).join("");

  // تعامل‌ها
  $("#pdp").addEventListener("click", (e) => {
    const q = e.target.closest("[data-qty]");
    if (q) {
      qty = Math.max(1, Math.min(product.stock, qty + Number(q.dataset.qty)));
      $("#qtyVal").textContent = new Intl.NumberFormat("fa-IR").format(qty);
      return;
    }
    const v = e.target.closest("[data-view]");
    if (v) {
      angle = Number(v.dataset.view);
      $$("#thumbs button").forEach((b, i) => b.classList.toggle("is-active", i === angle));
      $("#pdpMain").textContent = angle === 0 ? product.emoji : VIEWS[angle].emoji;
      return;
    }
  });

  $("#addBtn").addEventListener("click", () => addToCart(product.id, qty));
}

/* ---------- تب‌ها ---------- */
function initTabs() {
  $("#tabs").addEventListener("click", (e) => {
    const b = e.target.closest("[data-tab]");
    if (!b) return;
    $$("#tabs button").forEach((x) => x.classList.toggle("is-active", x === b));
    $$(".tab-panel").forEach((p) => p.classList.toggle("is-active", p.id === "tab-" + b.dataset.tab));
  });
}

/* ---------- نمونه نظرات (دینامیک) ---------- */
function renderReviews() {
  const samples = [
    { name: "سارا محمدی", rate: 5, text: "کیفیت عالی بود، خیلی زود به دستم رسید. حتماً دوباره خرید می‌کنم." },
    { name: "امیر رضایی", rate: 4, text: "قیمتش نسبت به بقیه جاها مناسب‌تر بود. فقط بسته‌بندی ساده بود." },
    { name: "نگار احمدی", rate: 5, text: "دقیقاً مثل عکس بود. پشتیبانی هم خیلی سریع جواب داد." },
  ];
  $("#reviewList").innerHTML = samples
    .map(
      (r) => `
      <div class="review">
        <div class="review__head"><strong>${r.name}</strong><span class="stars">${"★".repeat(r.rate)}${"☆".repeat(5 - r.rate)}</span></div>
        <p class="muted" style="font-size:14px">${r.text}</p>
      </div>`
    )
    .join("");
}

/* ---------- محصولات مرتبط ---------- */
function renderRelated() {
  const list = PRODUCTS.filter((p) => p.cat === product.cat && p.id !== product.id).slice(0, 4);
  const fallback = PRODUCTS.filter((p) => p.id !== product.id).slice(0, 4);
  $("#relatedGrid").innerHTML = (list.length ? list : fallback).map(productCard).join("");
}

/* ---------- جستجوی سریع از صفحه محصول ---------- */
document.addEventListener("shop:search", (e) => {
  if (e.detail.trim()) location.href = `index.html#${encodeURIComponent(e.detail)}`;
});

document.addEventListener("DOMContentLoaded", () => {
  renderCategories($("#catsNav"));
  renderProduct();
  initTabs();
  renderReviews();
  renderRelated();
});
