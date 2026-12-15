// 商品頁 products ----------------------------------------------------------------
const eachProduct = document.querySelector(".eachProduct");
const productFallback = "./image/origen-L.jpg"; // 課程主機上的商品照片已失效時使用

let product = null;

function nutritionRow(label, perServing, per100, unit, indent) {
  return `<tr>
      <th scope="row"${indent ? ' class="ps-4"' : ""}>${label}</th>
      <td class="text-end">${perServing}${unit}</td>
      <td class="text-end">${per100}${unit}</td>
    </tr>`;
}

function renderProduct(p) {
  document.title = `${p.productName} - 品辰歲月`;
  const options = Array.from({ length: 10 }, (_, i) => `<option value="${i + 1}">${i + 1}</option>`).join("");

  eachProduct.innerHTML = `
    <div class="row g-5 my-4">
        <div class="col-md-6">
            <img src="${url}${p.productImgCover}" class="productDetail-img" alt="${p.productName}" onerror="this.onerror=null;this.src='${productFallback}'">
        </div>

        <div class="col-md-6 d-flex flex-column">
            <h1 class="productDetail-name">${p.productName}</h1>
            <p class="productDetail-price">
                <span class="visually-hidden">特價</span>NT$ ${p.productSpePrice}
                <s class="productDetail-oriPrice"><span class="visually-hidden">原價</span>NT$ ${p.productOriPrice}</s>
            </p>

            <h2 class="h5 mt-4">產品描述</h2>
            <p>${p.productDescription}</p>

            <form class="productDetail-buy mt-auto pt-4" novalidate>
                <label for="productQuantity" class="form-label">數量</label>
                <div class="input-group">
                    <select class="form-select" id="productQuantity">${options}</select>
                    <button class="btn btn-primary addCart" type="submit">加到購物車</button>
                </div>
            </form>
        </div>
    </div>

    <div class="row g-5 my-4">
        <div class="col-md-6">
            <h2 class="h4">產品規格</h2>
            <p class="productDetail-summary">${p.productSummary}</p>
        </div>
        <div class="col-md-6 col-lg-5 ms-auto">
            <table class="table nutritionTable">
                <caption class="caption-top">
                    <strong>營養標示</strong><br>
                    每份 ${p.productServing} 公克，本包裝含 ${p.productIncluding} 份
                </caption>
                <thead>
                    <tr><th scope="col"><span class="visually-hidden">項目</span></th><th scope="col" class="text-end">每份</th><th scope="col" class="text-end">每 100 公克</th></tr>
                </thead>
                <tbody>
                    ${nutritionRow("熱量", p.productSCalories, p.productGCalories, " 大卡")}
                    ${nutritionRow("蛋白質", p.productSProtein, p.productGProtein, " 公克")}
                    ${nutritionRow("脂肪", p.productSFat, p.productGFat, " 公克")}
                    ${nutritionRow("飽和脂肪", p.productSSaturatedFat, p.productGSaturatedFat, " 公克", true)}
                    ${nutritionRow("反式脂肪", p.productSTransFat, p.productGTransFat, " 公克", true)}
                    ${nutritionRow("碳水化合物", p.productSCarbohydrate, p.productGCarbohydrate, " 公克")}
                    ${nutritionRow("糖", p.productSSugar, p.productGSugar, " 公克", true)}
                    ${nutritionRow("鈉", p.productSNa, p.productGNa, " 毫克")}
                </tbody>
            </table>
        </div>
    </div>`;
}

// 加入購物車後的提示
function showToast(message) {
  let toast = document.querySelector(".cartToast");
  if (!toast) {
    toast = document.createElement("div");
    toast.className = "cartToast";
    toast.setAttribute("role", "status");
    document.body.appendChild(toast);
  }
  toast.innerHTML = `<span>${message}</span><a href="shoppingCart.html">查看購物車</a>`;
  toast.classList.add("is-show");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove("is-show"), 4000);
}

eachProduct.addEventListener("submit", function (e) {
  if (!e.target.classList.contains("productDetail-buy") || !product) return;
  e.preventDefault();
  const qty = parseInt(document.getElementById("productQuantity").value, 10) || 1;
  Cart.add(
    { id: product.Id, name: product.productName, price: product.productSpePrice, image: product.productImgCover },
    qty
  );
  showToast(`已加入購物車：${product.productName} × ${qty}`);
});

axios
  .get(`https://tastynuts.rocket-coding.com/api/products/${eachProductId}`)
  .then(function (response) {
    product = response.data.product;
    renderProduct(product);
  })
  .catch(function () {
    eachProduct.innerHTML = `<p class="text-muted my-5">商品資料暫時無法載入，請稍後再試。</p>`;
  });
