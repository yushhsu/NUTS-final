// 商品清單 menu（含分類篩選）----------------------------------------------------

const productList = document.querySelector(".productWrap");
const categoryNav = document.querySelector(".categoryNav");
const categoryTitle = document.querySelector("#categoryTitle");
const resultStatus = document.querySelector("#resultStatus");
const fallbackImg = "./image/origen-L.jpg";

// API 沒有分類欄位，所以用商品名稱判斷分類
const categories = {
  all: { name: "全部商品", match: () => true },
  cashew: { name: "腰果系列", match: (name) => name.includes("腰果") },
  gift: { name: "禮盒系列", match: (name) => name.includes("禮盒") },
  nuts: {
    name: "堅果系列",
    match: (name) => !name.includes("腰果") && !name.includes("禮盒"),
  },
};

let products = [];

function getCategoryFromUrl() {
  const key = new URLSearchParams(location.search).get("category");
  return categories[key] ? key : "all";
}

function renderProducts(categoryKey) {
  const category = categories[categoryKey];
  const filtered = products.filter((item) => category.match(item.productName));

  if (filtered.length === 0) {
    productList.innerHTML = `<li class="col-12 p-2"><p class="text-muted">${category.name}目前沒有商品。</p></li>`;
  } else {
    productList.innerHTML = filtered
      .map(
        (item) => `<li class="col-lg-4 p-2 pt-0" id="${item.Id}">
        <div class="card mb-3">
            <img src="${url}${item.productImgCover}" class="cardImg" alt="${item.productName}" onerror="this.onerror=null;this.src='${fallbackImg}'">
            <div class="card-content d-flex">
                <div class="card-body">
                    <h2 class="card-title h5">${item.productName}</h2>
                    <p class="card-text text-decoration-line-through"><span class="visually-hidden">原價 </span>$${item.productOriPrice}</p>
                    <p class="card-text"><span class="visually-hidden">特價 </span>$${item.productSpePrice}</p>
                </div>
                <a href="product.html?productId=${item.Id}" class="btn btn-primary align-self-center me-2">選購</a>
            </div>
        </div>
    </li>`
      )
      .join("");
  }

  // 側欄目前分類的樣式與 aria-current
  categoryNav.querySelectorAll("a").forEach((link) => {
    const isActive = link.dataset.category === categoryKey;
    link.classList.toggle("active", isActive);
    link.classList.toggle("bg-primary", isActive);
    link.classList.toggle("border-primary", isActive);
    link.classList.toggle("text-primary", !isActive);
    if (isActive) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });

  categoryTitle.textContent = category.name;
  document.title = `${category.name} - 品辰歲月`;
  resultStatus.textContent = `${category.name}，共 ${filtered.length} 項商品`;
}

// 點側欄分類：不重新載入頁面，直接篩選並更新網址
categoryNav.addEventListener("click", (e) => {
  const link = e.target.closest("a[data-category]");
  if (!link) return;
  e.preventDefault();
  history.pushState(null, "", link.getAttribute("href"));
  renderProducts(link.dataset.category);
});

// 瀏覽器上一頁 / 下一頁
window.addEventListener("popstate", () => renderProducts(getCategoryFromUrl()));

axios
  .get("https://tastynuts.rocket-coding.com/api/productlist")
  .then(function (response) {
    products = response.data.productlist.map((item) => ({
      ...item,
      productName: item.productName.trim(),
    }));
    renderProducts(getCategoryFromUrl());
  })
  .catch(function () {
    productList.innerHTML = `<li class="col-12 p-2"><p class="text-muted">商品資料暫時無法載入，請稍後再試。</p></li>`;
  });
