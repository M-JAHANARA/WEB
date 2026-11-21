/* ============================================
   منطق صفحه سبد خرید
   ============================================ */

const SHIP_FREE_LIMIT = 5000000; // ارسال رایگان بالای ۵ میلیون
const SHIP_COST = 350000;
const COUPONS = { OFF10: 10, TAK20: 20, VIP30: 30 };

let coupon = null; // درصد تخفیف فعال

const itemsBox = $("#cartItems");
const summaryBox = $("#summary");

/* ---------- رسم سبد ---------- */
function renderCart() {
  const items = cartGet();

  if (!items.length) {
    itemsBox.innerHTML = `
      <div class="cart-empty">
        <span>🛒</span>
        <h3>سبد خرید شما خالی است</h3>
        <p class="muted">هنوز محصولی انتخاب نکرده‌اید.</p>
        <a class="btn btn--primary" href="index.html#products" style="margin-top:14px">شروع خرید</a>
      </div>`;
    summaryBox.style.display = "none";
    $("#cartCountText").textContent = "";
    return;
  }

  summaryBox.style.display = "";
  $("#cartCountText").textContent = `${new Intl.NumberFormat("fa-IR").format(cartCount())} کالا در سبد شما`;

  itemsBox.innerHTML = items
    .map((it) => {
      const p = PRODUCTS.find((x) => x.id === it.id);
      if (!p) return "";
      return `
      <article class="cart-item">
        <a class="cart-item__media" href="product.html?id=${p.id}"
           style="background:linear-gradient(135deg, ${p.grad[0]}, ${p.grad[1]})">${p.emoji}</a>
        <div>
          <h4><a href="product.html?id=${p.id}">${p.name}</a></h4>
          <small>${(CATEGORIES.find((c) => c.id === p.cat) || {}).name || ""} · ${money(p.price)} هر عدد</small>
          <div class="qty" style="margin-top:8px">
            <button data-dec="${p.id}" aria-label="کاهش">−</button>
            <span>${new Intl.NumberFormat("fa-IR").format(it.qty)}</span>
            <button data-inc="${p.id}" aria-label="افزایش">+</button>
          </div>
        </div>
        <div class="cart-item__end">
          <strong style="color:var(--brand)">${money(p.price * it.qty)}</strong>
          <button class="link-danger" data-del="${p.id}">حذف ✕</button>
        </div>
      </article>`;
    })
    .join("");

  renderSummary();
}

/* ---------- جمع کل ---------- */
function renderSummary() {
  const items = cartGet();
  const sub = items.reduce((s, i) => {
    const p = PRODUCTS.find((x) => x.id === i.id);
    return s + (p ? p.price * i.qty : 0);
  }, 0);
  const qty = items.reduce((s, i) => s + i.qty, 0);

  const ship = sub === 0 || sub >= SHIP_FREE_LIMIT ? 0 : SHIP_COST;
  const off = coupon ? Math.round((sub * coupon) / 100) : 0;
  const total = Math.max(0, sub - off) + ship;

  $("#sumQty").textContent = new Intl.NumberFormat("fa-IR").format(qty);
  $("#sumSub").textContent = money(sub);
  $("#sumShip").textContent = ship === 0 ? "رایگان 🎉" : money(ship);
  $("#sumOff").textContent = off ? `− ${money(off)}` : "۰ تومان";
  $("#sumTotal").textContent = money(total);

  if (sub > 0 && sub < SHIP_FREE_LIMIT) {
    const left = SHIP_FREE_LIMIT - sub;
    toastOnce(`برای ارسال رایگان ${money(left)} دیگر خرید کنید 🚚`, "info");
  }
}

/* ---------- اعلان تکراری نده ---------- */
let lastHint = "";
function toastOnce(msg, type) {
  if (lastHint === msg) return;
  lastHint = msg;
  setTimeout(() => (lastHint = ""), 4000);
  toast(msg, type);
}

/* ---------- رویدادها ---------- */
itemsBox.addEventListener("click", (e) => {
  const inc = e.target.closest("[data-inc]");
  const dec = e.target.closest("[data-dec]");
  const del = e.target.closest("[data-del]");

  if (inc) {
    const it = cartGet().find((i) => i.id === Number(inc.dataset.inc));
    setQty(Number(inc.dataset.inc), (it?.qty || 0) + 1);
  } else if (dec) {
    const id = Number(dec.dataset.dec);
    const it = cartGet().find((i) => i.id === id);
    setQty(id, (it?.qty || 0) - 1);
  } else if (del) {
    removeFromCart(Number(del.dataset.del));
  }
});

document.addEventListener("cart:changed", renderCart);

/* ---------- کد تخفیف ---------- */
$("#couponBtn").addEventListener("click", () => {
  const code = $("#couponInput").value.trim().toUpperCase();
  if (COUPONS[code]) {
    coupon = COUPONS[code];
    toast(`کد ${code} اعمال شد: ${new Intl.NumberFormat("fa-IR").format(coupon)}٪ تخفیف 🎉`, "success");
    renderSummary();
  } else {
    toast("کد تخفیف معتبر نیست ⚠️", "error");
  }
});

/* ---------- ثبت سفارش ---------- */
$("#checkoutBtn").addEventListener("click", () => {
  if (!cartGet().length) return toast("سبد خرید خالی است", "error");
  const orderNo = new Intl.NumberFormat("fa-IR").format(Math.floor(Math.random() * 900000) + 100000);
  clearCart();
  coupon = null;
  $("#couponInput").value = "";
  itemsBox.innerHTML = `
    <div class="cart-empty">
      <span>🎉</span>
      <h3>سفارش شما ثبت شد!</h3>
      <p class="muted">شماره پیگیری: <b>${orderNo}</b><br/> کارشناسان ما به‌زودی با شما تماس می‌گیرند.</p>
      <a class="btn btn--primary" href="index.html" style="margin-top:14px">بازگشت به فروشگاه</a>
    </div>`;
  summaryBox.style.display = "none";
  toast("سفارش با موفقیت ثبت شد ✅", "success");
});

/* ---------- جستجو از این صفحه ---------- */
document.addEventListener("shop:search", (e) => {
  if (e.detail.trim()) location.href = "index.html";
});

document.addEventListener("DOMContentLoaded", renderCart);
