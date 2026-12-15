// 購物車（存在 localStorage）-------------------------------------------------------
// 所有頁面共用：加入商品、改數量、刪除，並同步更新導覽列購物車 icon 上的數量。
(function () {
  const KEY = "tastyNutsCart";
  const LEGACY_KEY = "productQuantity"; // 2021 版本用的舊格式

  function safeParse(text) {
    try {
      return JSON.parse(text);
    } catch (e) {
      return null;
    }
  }

  // 把舊格式的資料轉成新格式，同一個商品合併數量
  function migrateLegacy() {
    const old = safeParse(localStorage.getItem(LEGACY_KEY));
    localStorage.removeItem(LEGACY_KEY);
    if (!Array.isArray(old)) return [];
    const items = [];
    old.forEach(function (o) {
      const qty = parseInt(o.productQuantity, 10);
      if (!o.Id || !qty) return;
      const found = items.find((i) => i.id === String(o.Id));
      if (found) found.qty += qty;
      else
        items.push({
          id: String(o.Id),
          name: o.productName,
          price: Number(o.productSpePrice) || 0,
          image: o.productImage || "",
          qty: qty,
        });
    });
    return items;
  }

  function read() {
    let items = safeParse(localStorage.getItem(KEY));
    if (!Array.isArray(items)) {
      items = migrateLegacy();
      if (items.length) localStorage.setItem(KEY, JSON.stringify(items));
    }
    return items.filter((i) => i && i.id && i.qty > 0);
  }

  function write(items) {
    try {
      localStorage.setItem(KEY, JSON.stringify(items));
    } catch (e) {
      /* 私密瀏覽等情況存不進去，就只更新畫面 */
    }
    updateBadges(items);
    document.dispatchEvent(new CustomEvent("cart:change", { detail: items }));
  }

  const MAX_QTY = 99;

  const Cart = {
    items: read,
    count: () => read().reduce((sum, i) => sum + i.qty, 0),
    total: () => read().reduce((sum, i) => sum + i.qty * i.price, 0),
    add(product, qty) {
      const items = read();
      const found = items.find((i) => i.id === String(product.id));
      if (found) found.qty = Math.min(MAX_QTY, found.qty + qty);
      else items.push({ id: String(product.id), name: product.name, price: product.price, image: product.image, qty: Math.min(MAX_QTY, qty) });
      write(items);
    },
    setQty(id, qty) {
      const items = read();
      const found = items.find((i) => i.id === String(id));
      if (!found) return;
      found.qty = Math.max(1, Math.min(MAX_QTY, qty));
      write(items);
    },
    remove(id) {
      write(read().filter((i) => i.id !== String(id)));
    },
  };

  // 導覽列購物車 icon 右上角的數量
  function updateBadges(items) {
    const count = (items || read()).reduce((sum, i) => sum + i.qty, 0);
    document.querySelectorAll('a.icon-link[href="shoppingCart.html"]').forEach(function (link) {
      let badge = link.querySelector(".cartBadge");
      if (!badge) {
        badge = document.createElement("span");
        badge.className = "cartBadge";
        badge.setAttribute("aria-hidden", "true");
        link.appendChild(badge);
      }
      badge.textContent = count > 99 ? "99+" : String(count);
      badge.hidden = count === 0;
      link.setAttribute("aria-label", count ? `購物車，${count} 件商品` : "購物車");
    });
  }

  // 其他分頁改了購物車時同步
  window.addEventListener("storage", function (e) {
    if (e.key === KEY) updateBadges();
  });

  window.Cart = Cart;
  updateBadges();
})();
