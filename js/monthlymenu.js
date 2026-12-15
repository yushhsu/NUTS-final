// 月配送方案 ------------------------------------------------------------------
const monthlyItem = document.querySelector(".monthlyItem");
const subscriptionFallback = "./image/monthly/subscription.jpg";

function renderSubscription(item) {
  monthlyItem.innerHTML = `
    <article class="card listCard">
        <div class="row g-0">
            <div class="col-md-4">
                <img src="${item.img}" class="listCard-img" alt="" onerror="this.onerror=null;this.src='${subscriptionFallback}'">
            </div>
            <div class="col-md-8 listCard-body">
                <h2 class="listCard-title">${item.name}</h2>
                <p class="listCard-text">${item.summary}</p>
                <a href="monthly.html" class="btn btn-primary listCard-btn">檢視詳情<span class="visually-hidden">：${item.name}</span></a>
            </div>
        </div>
    </article>`;
}

axios
  .get("https://tastynuts.rocket-coding.com/api/subscriptionlist")
  .then(function (res) {
    const sub = res.data[0];
    renderSubscription({
      name: sub.subscriptionName,
      summary: sub.subscriptionSummary,
      img: `${url}${sub.subscriptionImgCover}`,
    });
  })
  .catch(function () {
    renderSubscription({
      name: "裸包腰果 - 配送方案",
      summary: "裸包裝，講求保鮮、保脆真空袋，原味腰果季配送。",
      img: subscriptionFallback,
    });
  });
