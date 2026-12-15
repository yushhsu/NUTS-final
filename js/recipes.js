// 食譜列表 recipes ------------------------------------------------------------

const recipelist = document.querySelector(".recipelist");

// 課程主機上的食譜照片已失效，改用 repo 裡的照片
const localRecipeImg = {
  1009: "./image/recipes/recipe-1009.jpg",
  1010: "./image/recipes/recipe-1010.jpg",
  1011: "./image/recipes/recipe-1011.jpg",
};
const recipeFallback = "./image/recipes/recipe-1011.jpg";

function recipeImg(item) {
  return localRecipeImg[item.Id] || `${url}/${item.recipeCover}`;
}

function getRecipeData() {
  axios
    .get("https://tastynuts.rocket-coding.com/api/recipeslist")
    .then(function (res) {
      const data = res.data.recipelist;
      recipelist.innerHTML = data
        .map(
          (item) => `
        <article class="card listCard mb-4">
            <div class="row g-0">
                <div class="col-md-4">
                    <img src="${recipeImg(item)}" class="listCard-img" alt="" onerror="this.onerror=null;this.src='${recipeFallback}'">
                </div>
                <div class="col-md-8 listCard-body">
                    <h2 class="listCard-title">${item.recipeTitle}</h2>
                    <p class="listCard-text">${item.recipeSummary}</p>
                    <a href="recipesPage.html?recipesId=${item.Id}" class="btn btn-primary listCard-btn">繼續閱讀<span class="visually-hidden">：${item.recipeTitle}</span></a>
                </div>
            </div>
        </article>`
        )
        .join("");
    })
    .catch(function () {
      recipelist.innerHTML = `<p class="text-muted">食譜暫時無法載入，請稍後再試。</p>`;
    });
}
getRecipeData();
