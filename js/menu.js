// 商品清單 menu（含分類篩選）----------------------------------------------------

const productList = document.querySelector(".productWrap");
const categoryNav = document.querySelector(".categoryNav");
const categoryTitle = document.querySelector("#categoryTitle");
const resultStatus = document.querySelector("#resultStatus");
const fallbackImg = "./image/origen-L.jpg";
const pagination = document.querySelector("#pagination");
const pageSize = 6; // 每頁顯示幾項商品

// API 沒有分類欄位，所以用商品名稱判斷分類
const isGift = (name) => name.includes("禮盒") || name.includes("隨身包");
const isCashew = (name) => name.includes("腰果") && !isGift(name);
const categories = {
  all: { name: "全部商品", match: () => true },
  cashew: { name: "腰果系列", match: isCashew },
  gift: { name: "禮盒系列", match: isGift },
  nuts: { name: "堅果系列", match: (name) => !isCashew(name) && !isGift(name) },
};

let products = [];
let currentCategory = "all";

function getStateFromUrl() {
  const params = new URLSearchParams(location.search);
  const key = params.get("category");
  const page = parseInt(params.get("page"), 10);
  return { categoryKey: categories[key] ? key : "all", page: page > 0 ? page : 1 };
}

function buildUrl(categoryKey, page) {
  const params = new URLSearchParams();
  if (categoryKey !== "all") params.set("category", categoryKey);
  if (page > 1) params.set("page", page);
  const query = params.toString();
  return query ? `menu.html?${query}` : "menu.html";
}

function renderPagination(categoryKey, page, totalPages) {
  if (totalPages <= 1) {
    pagination.innerHTML = "";
    return;
  }
  const item = (label, target, { disabled = false, current = false, ariaLabel = "" } = {}) =>
    `<li class="page-item${disabled ? " disabled" : ""}${current ? " active" : ""}">
      <a class="page-link" href="${buildUrl(categoryKey, target)}" data-page="${target}"
        ${ariaLabel ? `aria-label="${ariaLabel}"` : ""}
        ${current ? 'aria-current="page"' : ""}
        ${disabled ? 'aria-disabled="true" tabindex="-1"' : ""}>${label}</a>
    </li>`;

  let html = item("&lt;", page - 1, { disabled: page === 1, ariaLabel: "上一頁" });
  for (let n = 1; n <= totalPages; n++) {
    html += item(n, n, { current: n === page, ariaLabel: `第 ${n} 頁` });
  }
  html += item("&gt;", page + 1, { disabled: page === totalPages, ariaLabel: "下一頁" });
  pagination.innerHTML = html;
}

function renderProducts(categoryKey, page = 1) {
  const category = categories[categoryKey];
  const filtered = products.filter((item) => category.match(item.productName));
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  page = Math.min(page, totalPages);
  const pageItems = filtered.slice((page - 1) * pageSize, page * pageSize);

  if (filtered.length === 0) {
    productList.innerHTML = `<li class="col-12 p-2"><p class="text-muted">${category.name}目前沒有商品。</p></li>`;
  } else {
    productList.innerHTML = pageItems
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
                <a href="product.html?productId=${item.Id}" class="btn btn-primary align-self-center me-2 text-nowrap flex-shrink-0">選購</a>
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

  renderPagination(categoryKey, page, totalPages);

  categoryTitle.textContent = category.name;
  document.title = `${category.name} - 品辰歲月`;
  resultStatus.textContent =
    totalPages > 1
      ? `${category.name}，共 ${filtered.length} 項商品，第 ${page} / ${totalPages} 頁`
      : `${category.name}，共 ${filtered.length} 項商品`;
  currentCategory = categoryKey;
}

// 點側欄分類：不重新載入頁面，直接篩選並更新網址
categoryNav.addEventListener("click", (e) => {
  const link = e.target.closest("a[data-category]");
  if (!link) return;
  e.preventDefault();
  history.pushState(null, "", buildUrl(link.dataset.category, 1));
  renderProducts(link.dataset.category, 1);
});

// 點分頁：不重新載入頁面，切換後捲回商品區頂端
pagination.addEventListener("click", (e) => {
  const link = e.target.closest("a[data-page]");
  if (!link) return;
  e.preventDefault();
  if (link.closest(".page-item").matches(".disabled, .active")) return;
  const page = Number(link.dataset.page);
  history.pushState(null, "", buildUrl(currentCategory, page));
  renderProducts(currentCategory, page);
  productList.scrollIntoView({ behavior: "smooth", block: "start" });
});

// 瀏覽器上一頁 / 下一頁
window.addEventListener("popstate", () => {
  const { categoryKey, page } = getStateFromUrl();
  renderProducts(categoryKey, page);
});

axios
  .get("https://tastynuts.rocket-coding.com/api/productlist")
  .then(function (response) {
    products = response.data.productlist.map((item) => ({
      ...item,
      productName: item.productName.trim(),
    }));
    const { categoryKey, page } = getStateFromUrl();
    renderProducts(categoryKey, page);
  })
  .catch(function () {
    productList.innerHTML = `<li class="col-12 p-2"><p class="text-muted">商品資料暫時無法載入，請稍後再試。</p></li>`;
  });
