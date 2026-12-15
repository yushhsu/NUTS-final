// 食譜內頁 --------------------------------------------------------------------
const recipeItem = document.querySelector(".recipeItem");

// 課程主機上的食譜照片已失效，改用 repo 裡的照片
const localRecipeImg = {
  1009: "./image/recipes/recipe-1009.jpg",
  1010: "./image/recipes/recipe-1010.jpg",
  1011: "./image/recipes/recipe-1011.jpg",
};
const recipeFallback = "./image/recipes/recipe-1011.jpg";

// API 的材料是用換行分隔的一段文字，拆成清單
function toList(text) {
  return (text || "")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => `<li>${line}</li>`)
    .join("");
}

function combineRecipeItem(item) {
  const img = localRecipeImg[item.Id] || `${url}/${item.recipeCover}`;
  const steps = [item.recipeStep01, item.recipeStep02, item.recipeStep03].filter(Boolean);
  document.title = `${item.recipeTitle} - 美味堅果`;
  return `
    <article class="recipeDetail">
        <header class="recipeDetail-head">
            <h1 class="recipeDetail-title">${item.recipeTitle}</h1>
            <p class="recipeDetail-summary">${item.recipeSummary}</p>
        </header>

        <div class="row g-4 align-items-start">
            <div class="col-md-7">
                <img src="${img}" class="recipeDetail-img" alt="" onerror="this.onerror=null;this.src='${recipeFallback}'">
            </div>
            <div class="col-md-5">
                <section class="recipeDetail-box" aria-labelledby="ingredients-title">
                    <h2 id="ingredients-title" class="h5">所需材料</h2>
                    <ul class="recipeDetail-ingredients">${toList(item.recipeIngredient)}</ul>
                </section>
            </div>
        </div>

        <section class="recipeDetail-steps" aria-labelledby="steps-title">
            <h2 id="steps-title" class="h4">步驟</h2>
            <ol>
                ${steps.map((s) => `<li>${s}</li>`).join("")}
            </ol>
            <p class="recipeDetail-done">完成！</p>
        </section>

        <a href="recipes.html" class="btn btn-outline-primary">← 回到食譜列表</a>
    </article>`;
}

function getRecipeDetailData() {
  axios
    .get(`https://tastynuts.rocket-coding.com/api/recipes/${eachProductId}`)
    .then(function (res) {
      recipeItem.innerHTML = combineRecipeItem(res.data);
    })
    .catch(function () {
      recipeItem.innerHTML = `<p class="text-muted">食譜暫時無法載入，請稍後再試。</p>`;
    });
}
getRecipeDetailData();
