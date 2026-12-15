// 付款與運送方式（結帳第 2 步）-------------------------------------------------
// 必填欄位驗證符合 WCAG：
// - 欄位標籤標示必填（* 加上螢幕報讀器才讀得到的「必填」）
// - 錯誤訊息用文字說明怎麼修正，不只靠顏色，並以 aria-describedby 連到欄位
// - 送出時在表單上方列出所有錯誤，焦點移到錯誤摘要，點連結可跳到該欄位
const form = document.getElementById("checkoutForm");
const summary = document.getElementById("errorSummary");
const orderSummary = document.querySelector(".orderSummary");
const sameAsBuyer = document.getElementById("sameAsBuyer");
const addressGroup = document.querySelector(".addressGroup");
const storeGroup = document.querySelector(".storeGroup");

const FREE_SHIPPING = 2000;
const SHIPPING_FEE = 160;

const labels = {
  payment: "付款方式",
  buyerName: "訂購人姓名",
  buyerMobile: "訂購人手機",
  buyerEmail: "訂購人 Email",
  receiverName: "收件人姓名",
  receiverMobile: "收件人手機",
  receiverAddress: "收件地址",
  receiverZip: "郵遞區號",
  pickupStore: "取貨門市",
};

const val = (id) => (document.getElementById(id)?.value || "").trim();
const payment = () => form.querySelector('input[name="payment"]:checked')?.value || "";

// 每個欄位的檢查規則：回傳錯誤訊息，沒問題就回傳空字串
const rules = {
  payment: () => (payment() ? "" : "請選擇付款方式。"),
  buyerName: () => (val("buyerName") ? "" : "請輸入訂購人姓名。"),
  buyerMobile: () => mobileError(val("buyerMobile"), "訂購人"),
  buyerEmail: () => {
    const v = val("buyerEmail");
    if (!v) return "請輸入 Email。";
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? "" : "Email 格式不正確，請確認是否有 @ 和網域，例如 name@example.com。";
  },
  receiverName: () => (val("receiverName") ? "" : "請輸入收件人姓名。"),
  receiverMobile: () => mobileError(val("receiverMobile"), "收件人"),
  receiverAddress: () => (needsAddress() && !val("receiverAddress") ? "請輸入收件地址。" : ""),
  receiverZip: () => {
    if (!needsAddress()) return "";
    const v = val("receiverZip");
    if (!v) return "請輸入郵遞區號。";
    return /^\d{3}(\d{2,3})?$/.test(v) ? "" : "郵遞區號請輸入 3、5 或 6 碼數字。";
  },
  pickupStore: () => (payment() === "pickup" && !val("pickupStore") ? "請輸入取貨門市，例如 7-ELEVEN 鑫高雄門市。" : ""),
};

function mobileError(v, who) {
  if (!v) return `請輸入${who}手機。`;
  return /^09\d{8}$/.test(v) ? "" : "手機號碼請輸入 09 開頭的 10 碼數字，例如 0912345678。";
}

function needsAddress() {
  return payment() !== "pickup";
}

// 顯示或清除單一欄位的錯誤
function setError(name, message) {
  const box = form.querySelector(`[data-field="${name}"]`);
  if (!box) return;
  const error = document.getElementById(`${name}-error`);
  const inputs = box.querySelectorAll("input");
  const hintId = document.getElementById(`${name}-hint`) ? `${name}-hint` : "";
  error.hidden = !message;
  error.innerHTML = message ? `<span class="material-icons" aria-hidden="true">error</span>${message}` : "";
  inputs.forEach((input) => {
    if (message) input.setAttribute("aria-invalid", "true");
    else input.removeAttribute("aria-invalid");
    input.setAttribute("aria-describedby", [hintId, message ? `${name}-error` : ""].filter(Boolean).join(" "));
    if (!input.getAttribute("aria-describedby")) input.removeAttribute("aria-describedby");
  });
  box.classList.toggle("has-error", Boolean(message));
}

function validateField(name) {
  const message = rules[name] ? rules[name]() : "";
  setError(name, message);
  return message;
}

function validateAll() {
  return Object.keys(rules)
    .map((name) => ({ name, message: validateField(name) }))
    .filter((r) => r.message);
}

function showSummary(errors) {
  if (!errors.length) {
    summary.hidden = true;
    return;
  }
  summary.querySelector("ul").innerHTML = errors
    .map((e) => `<li><a href="#${firstInputId(e.name)}">${labels[e.name]}：${e.message}</a></li>`)
    .join("");
  summary.hidden = false;
  summary.focus();
}

function firstInputId(name) {
  const box = form.querySelector(`[data-field="${name}"]`);
  return box.querySelector("input").id;
}

// 錯誤摘要的連結：跳到欄位並把焦點放進去
summary.addEventListener("click", function (e) {
  const link = e.target.closest("a");
  if (!link) return;
  e.preventDefault();
  const input = document.getElementById(link.getAttribute("href").slice(1));
  input.focus();
  input.scrollIntoView({ block: "center" });
});

// 第一次送出之後，離開欄位時即時重新檢查
let submitted = false;
form.addEventListener("focusout", function (e) {
  if (!submitted) return;
  const box = e.target.closest("[data-field]");
  if (box) validateField(box.dataset.field);
});

// 超商取貨付款：改填取貨門市，不需要地址
function syncPaymentFields() {
  const pickup = payment() === "pickup";
  storeGroup.hidden = !pickup;
  addressGroup.hidden = pickup;
  document.getElementById("pickupStore").required = pickup;
  document.getElementById("receiverAddress").required = !pickup;
  document.getElementById("receiverZip").required = !pickup;
  if (submitted) ["receiverAddress", "receiverZip", "pickupStore", "payment"].forEach(validateField);
  renderOrderSummary();
}
form.addEventListener("change", function (e) {
  if (e.target.name === "payment") syncPaymentFields();
});

// 收件人同訂購人
function copyBuyer() {
  if (!sameAsBuyer.checked) return;
  document.getElementById("receiverName").value = val("buyerName");
  document.getElementById("receiverMobile").value = val("buyerMobile");
}
sameAsBuyer.addEventListener("change", function () {
  copyBuyer();
  if (submitted) ["receiverName", "receiverMobile"].forEach(validateField);
});
["buyerName", "buyerMobile"].forEach((id) => document.getElementById(id).addEventListener("input", copyBuyer));

// 訂單金額
function renderOrderSummary() {
  const subtotal = Cart.total();
  const fee = subtotal >= FREE_SHIPPING || subtotal === 0 ? 0 : SHIPPING_FEE;
  const gap = FREE_SHIPPING - subtotal;
  orderSummary.innerHTML = `
    <dl class="orderSummary-list">
        <div><dt>商品件數</dt><dd>${Cart.count()} 件</dd></div>
        <div><dt>商品小計</dt><dd>NT$ ${subtotal.toLocaleString("zh-TW")}</dd></div>
        <div><dt>運費</dt><dd>${fee ? `NT$ ${fee}` : "免運費"}</dd></div>
        <div class="orderSummary-total"><dt>應付金額</dt><dd>NT$ ${(subtotal + fee).toLocaleString("zh-TW")}</dd></div>
    </dl>
    ${fee && gap > 0 ? `<p class="orderSummary-hint">再買 NT$ ${gap.toLocaleString("zh-TW")} 即可免運。</p>` : ""}`;
  return fee;
}

// 送出：全部通過才存資料並前往確認頁
form.addEventListener("submit", function (e) {
  e.preventDefault();
  submitted = true;
  copyBuyer();
  const errors = validateAll();
  showSummary(errors);
  if (errors.length) return;

  const pay = payment();
  const fee = renderOrderSummary();
  const methods = {
    online: { payment: "線上付款（信用卡／轉帳）", delivery: "宅配" },
    pickup: { payment: "超商取貨付款", delivery: "超商取貨" },
    cod: { payment: "宅配貨到付款", delivery: "宅配" },
  };
  const info = {
    // 確認頁沿用的欄位名稱
    memberName: val("receiverName"),
    memberMoblie: val("receiverMobile"),
    memberMail: val("buyerEmail"),
    memberAddress: pay === "pickup" ? val("pickupStore") : `${val("receiverZip")} ${val("receiverAddress")}`,
    paymentLabel: methods[pay].payment,
    deliveryLabel: methods[pay].delivery,
    shippingFee: fee,
    buyer: { name: val("buyerName"), mobile: val("buyerMobile"), tel: val("buyerTel"), email: val("buyerEmail") },
    note: val("orderNote"),
    payment: pay,
    zip: pay === "pickup" ? "" : val("receiverZip"),
    address: pay === "pickup" ? val("pickupStore") : val("receiverAddress"),
    tel: val("buyerTel"),
  };
  try {
    localStorage.setItem("shippingInfo", JSON.stringify(info));
  } catch (err) {
    /* 存不進去仍繼續 */
  }
  window.location.href = "comfirm.html";
});

// 已登入會員：帶入會員資料
if (typeof token !== "undefined" && token) {
  axios
    .get("https://tastynuts.rocket-coding.com/api/membership", { headers: { Authorization: `Bearer ${token}` } })
    .then(function (res) {
      const m = res.data.showmember || {};
      const fill = (id, v) => {
        const el = document.getElementById(id);
        if (el && !el.value && v) el.value = v;
      };
      fill("buyerName", m.memberName);
      fill("buyerMobile", m.memberMobile || m.memberMobilePhone);
      fill("buyerTel", m.memberHomePhone);
      fill("buyerEmail", m.memberMail);
      fill("receiverAddress", m.memberAddress);
      fill("receiverZip", m.memberPostcode);
      copyBuyer();
    })
    .catch(function () {});
}

// 購物車是空的就先回購物車
if (!Cart.count()) {
  orderSummary.innerHTML = `<p class="orderSummary-hint">購物車是空的，<a href="menu.html">先去挑選商品</a>。</p>`;
} else {
  renderOrderSummary();
}
