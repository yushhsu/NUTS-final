// 購物車頁 ------------------------------------------------------------------------
const cartView = document.querySelector(".cartView");
const countingPrice = document.querySelector(".countingPrice");
const cartFallback = "./image/origen-L.jpg";

function money(n) {
  return `NT$ ${Number(n).toLocaleString("zh-TW")}`;
}

let pendingFocus = null; // keep keyboard focus on the same control after re-rendering

function renderCart() {
  const items = Cart.items();

  if (!items.length) {
    cartView.innerHTML = `
      <div class="cartEmpty">
          <p>購物車目前是空的。</p>
          <a class="btn btn-primary" href="menu.html">去逛逛</a>
      </div>`;
    countingPrice.innerHTML = "";
    return;
  }

  cartView.innerHTML = `
    <table class="table cartTable align-middle">
        <caption class="visually-hidden">購物車商品</caption>
        <thead>
            <tr>
                <th scope="col">商品</th>
                <th scope="col" class="text-end">單價</th>
                <th scope="col" class="text-center">數量</th>
                <th scope="col" class="text-end">小計</th>
                <th scope="col"><span class="visually-hidden">刪除</span></th>
            </tr>
        </thead>
        <tbody>
            ${items
              .map(
                (item) => `
            <tr>
                <td>
                    <div class="cartItem">
                        <img src="${item.image ? url + item.image : cartFallback}" alt="" onerror="this.onerror=null;this.src='${cartFallback}'">
                        <a href="product.html?productId=${item.id}">${item.name}</a>
                    </div>
                </td>
                <td class="text-end" data-label="單價">${money(item.price)}</td>
                <td class="text-center" data-label="數量">
                    <div class="qtyStepper">
                        <button type="button" class="btn btn-outline-primary" data-action="dec" data-id="${item.id}" aria-label="${item.name} 減少 1" ${item.qty <= 1 ? "disabled" : ""}>−</button>
                        <span aria-label="數量">${item.qty}</span>
                        <button type="button" class="btn btn-outline-primary" data-action="inc" data-id="${item.id}" aria-label="${item.name} 增加 1">+</button>
                    </div>
                </td>
                <td class="text-end" data-label="小計">${money(item.price * item.qty)}</td>
                <td class="text-end">
                    <button type="button" class="btn btn-link" data-action="remove" data-id="${item.id}">刪除<span class="visually-hidden">${item.name}</span></button>
                </td>
            </tr>`
              )
              .join("")}
        </tbody>
    </table>`;

  countingPrice.innerHTML = `
    <div class="cartSummary">
        <p>共 <strong>${Cart.count()}</strong> 件商品</p>
        <p class="cartSummary-total">訂單金額小計 <strong>${money(Cart.total())}</strong></p>
    </div>
    <div class="btnStep d-grid gap-2 d-md-flex justify-content-md-end my-5">
        <a class="btn btn-outline-primary" href="menu.html">繼續購物</a>
        <a class="btn btn-primary" href="shipping.html">下一步</a>
    </div>`;

  if (pendingFocus) {
    const sel = (a) => cartView.querySelector(`[data-action="${a}"][data-id="${pendingFocus.id}"]`);
    const target = sel(pendingFocus.action);
    (target && !target.disabled ? target : sel(pendingFocus.action === "dec" ? "inc" : "dec"))?.focus();
    pendingFocus = null;
  }
}

cartView.addEventListener("click", function (e) {
  const btn = e.target.closest("[data-action]");
  if (!btn) return;
  const id = btn.dataset.id;
  const item = Cart.items().find((i) => i.id === id);
  if (!item) return;
  if (btn.dataset.action !== "remove") pendingFocus = { action: btn.dataset.action, id };
  if (btn.dataset.action === "inc") Cart.setQty(id, item.qty + 1);
  if (btn.dataset.action === "dec") Cart.setQty(id, item.qty - 1);
  if (btn.dataset.action === "remove") Cart.remove(id);
});

document.addEventListener("cart:change", renderCart);
window.addEventListener("storage", renderCart);
renderCart();
