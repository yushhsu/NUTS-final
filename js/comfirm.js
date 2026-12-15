let cartData = [];
// const token2 = localStorage.getItem("token");
// console.log(typeof token2);
const shippingInfo = JSON.parse(localStorage.getItem("shippingInfo"));
// 購物車改存在 Cart（js/cart.js），轉成這頁原本使用的欄位名稱
const myData = Cart.items().map((i) => ({ productName: i.name, productSpePrice: i.price, productQuantity: i.qty, orderShipping: (shippingInfo && shippingInfo.shippingFee) || 0 }));
const comfirmData = document.querySelector(".comfirmData");
// const buyerInfo = document.querySelector(".buyerInfo");
const countingPrice = document.querySelector(".countingPrice");
// console.log(countingPrice);
cartData = myData;
const btnStep2Pay = document.querySelector(".btnStep2Pay");
const btnStep = document.querySelector(".btnStep");

// console.log(comfirmData);
const shoppingCartList = document.querySelector(".shoppingCartList");
let dataStr = "";
let str = "";

function getListItem(e) {
  cartData.forEach(function (item) {
    str += `
      <div class="shoppingCartList row bg-light mx-auto py-1 ">
      <p class="text-center col-md-5">${item.productName}</p>
      <p class="col-md-3 text-center align-self-center">${
        item.productSpePrice
      }</p>
      <p class="col-md-1 text-center align-self-center" >${
        item.productQuantity
      }</p>
      <p class="col-md-3 text-center align-self-center">${
        item.productQuantity * item.productSpePrice
      }</p>
  </div>`;

    // console.log(item.productName);
  });
  //   console.log(cartData);
  // console.log(str);

  //   console.log(shoppingCartList); //null
  shoppingCartList.innerHTML += str;
}
getListItem();

// 計算產品各項
function countingProduct() {
  myData.forEach(function (item) {
    // console.log(item);
    dataStr += `
        <div class="comfirmData row bg-light mx-auto py-1 ">
            <p class="text-center col-md-5">${item.productName}</p>
            <p class="col-md-3 text-center align-self-center">${
              item.productSpePrice
            }</p>
            <p class="col-md-1 text-center align-self-center" >${
              item.productQuantity
            }</p>
            <p class="col-md-3 text-center align-self-center">${
              item.productSpePrice * item.productQuantity
            }</p>
        </div>`;
    // console.log(item.productSpePrice);

    let totalPrice = 0;
    let totalNum = 0;

    cartData.forEach(function (item) {
      //log 看是不是數字型別
      console.log(item);
      //然後轉型
      let iproductQuantity = parseInt(item.productQuantity);
      let iproductSpePrice = parseInt(item.productSpePrice);
      let price = iproductQuantity * iproductSpePrice;
      let Num = parseInt(item.productQuantity);
      //   console.log(typeof price);
      totalPrice += price;
      totalNum += Num;
      //   console.log(price);

      countingPrice.innerHTML = `<div class="countingPrice">
        <div class="row  pt-3 ">
            <p class="col-md-9 text-end">共</p>
            <p class="col-md-2 text-center">${totalNum}</p>
            <p class="col-md-1 text-center">項</p>
            </div>
            <div class="row  pt-3 bg-warning">
            <p class="col-md-9 text-end">訂單金額小記NT$</p>
            <p class="col-md-2 text-center">${totalPrice}</p>
            <p class="col-md-1 text-center">元</p>
            </div>
         <div class="row border-top pt-3 ">
             <p class="col-md-9 text-end">運費NT$</p>
             <p class="col-md-2 text-center">${item.orderShipping}</p>
             <p class="col-md-1 text-center">元</p>
         </div>
         <div class="row  pt-3 bg-warning">
             <p class="col-md-9 text-end">本訂單需付款金額NT$</p>
             <p class="col-md-2 text-center">${totalPrice + Number(item.orderShipping)}</p>
             <p class="col-md-1 text-center">元</p>
         </div>

         </div>`;
    });
  });
}
countingProduct();
console.log(countingPrice.innerHTML);

//收件人資料
function payAndShip() {
  // const shippingInfo = JSON.parse(localStorage.getItem("shippingInfo"));
  shippingData = shippingInfo;
  // console.log(shippingData);
  const shippingToSomeone = document.querySelector(".shippingToSomeone");

  // shippingData.forEach(function(item){})
  shippingToSomeone.innerHTML = `<div class="row">
<label for="textarea" class="mt-3 ">付款方式與寄送資訊</label>
<div class="row border py-3 rounded pt-4">
    <div class="col-md-3 text-center ">
        <p>配送方式</p>
    </div>
    <div class="col-md-9">
        <p>${(shippingInfo && shippingInfo.deliveryLabel) || '宅配'}</p>
    </div> 
    
    <div class="col-md-3 text-center">
        <p>付款方式</p>
    </div>
    <div class="col-md-9">
        <p>${(shippingInfo && shippingInfo.paymentLabel) || ''}</p>
    </div>

    <div class="col-md-3 text-center">
        <p>收件者</p>
    </div>
    <div class="col-md-9">
        <p>${shippingData.memberName}</p>
    </div>

    <div class="col-md-3 text-center">
        <p>聯絡電話</p>
    </div>
    <div class="col-md-9">
        <p>${shippingData.memberMoblie}</p>
    </div>

    <div class="col-md-3 text-center">
        <p>E-mail</p>
    </div>
    <div class="col-md-9">
        <p>${shippingData.memberMail}</p>
    </div>

    <div class="col-md-3 text-center">
        <p>收件地址</p>
    </div>
    <div class="col-md-9">
        <p>${shippingData.memberAddress}</p>
    </div>
</div>`;

  console.log(shippingToSomeone.innerHTML);
}
if (shippingInfo) payAndShip();
console.log(payAndShip);

// 結帳：送訂單到課程後端，線上付款再轉到藍新金流（NewebPay）測試站
const PostPayBillAPI = "https://tastynuts.rocket-coding.com/api/orderConfirmation";
const NEWEBPAY_GATEWAY = "https://ccore.newebpay.com/MPG/mpg_gateway";
const MERCHANT_ID = "MS125897385";
// 後端的付款方式代碼：1 = 線上付款（原本專案使用的值）；其餘兩種為推測值
const PAYMENT_CODE = { online: "1", pickup: "2", cod: "3" };

const MemberUserPayBtn = document.getElementById("MemberUserPayBtn");
const payStatus = document.getElementById("payStatus");

function showPayStatus(html, type) {
  payStatus.className = "payStatus payStatus--" + type;
  payStatus.innerHTML = html;
}

function setBusy(busy) {
  MemberUserPayBtn.disabled = busy;
  MemberUserPayBtn.setAttribute("aria-busy", busy ? "true" : "false");
  MemberUserPayBtn.textContent = busy ? "送出中…" : "結帳";
}

function buildOrder() {
  const s = shippingInfo || {};
  return {
    order: {
      orderPayment: PAYMENT_CODE[s.payment] || "1",
      orderStatus: "0",
      orderShipping: String(s.shippingFee || 0),
      orderRcName: s.memberName || "",
      orderRcMPhone: s.memberMoblie || "",
      orderRcHPhone: s.tel || "",
      orderRcMail: s.memberMail || "",
      orderRcPostCode: s.zip || "",
      orderRcAddress: s.address || s.memberAddress || "",
    },
    order_info: Cart.items().map((i) => ({
      productId: String(i.id),
      productUnitPrice: String(i.price),
      productAmount: String(i.qty),
    })),
  };
}

function goToNewebpay(data) {
  const form = document.createElement("form");
  form.method = "post";
  form.action = NEWEBPAY_GATEWAY;
  form.name = "Newebpay";
  const fields = {
    MerchantID: MERCHANT_ID,
    TradeInfo: data.TradeInfo,
    TradeSha: data.TradeSha,
    Version: "1.6",
  };
  Object.keys(fields).forEach((k) => {
    const input = document.createElement("input");
    input.type = "hidden";
    input.name = k;
    input.value = fields[k];
    form.appendChild(input);
  });
  const submit = document.createElement("button");
  submit.type = "submit";
  submit.className = "btn btn-lg btn-primary";
  submit.textContent = "前往付款";
  form.appendChild(submit);
  btnStep2Pay.innerHTML = "";
  btnStep2Pay.appendChild(form);
  showPayStatus("訂單已建立，請按「前往付款」到藍新金流測試站完成付款。", "ok");
  submit.focus();
}

function PostToPayBill(e) {
  e.preventDefault();
  const loginToken = localStorage.getItem("token");

  if (!Cart.items().length) {
    showPayStatus('購物車目前是空的。<a href="menu.html">去逛逛</a>', "error");
    return;
  }
  if (!shippingInfo || !shippingInfo.payment) {
    showPayStatus('還沒有填寫收件資料。<a href="shipping.html">回上一步填寫</a>', "error");
    return;
  }
  if (!loginToken) {
    try { sessionStorage.setItem("returnTo", "comfirm.html"); } catch (err) {}
    showPayStatus('結帳前需要先登入會員。<a href="login.html#logIn">前往登入</a>，登入後會回到這一頁。', "error");
    return;
  }

  setBusy(true);
  axios
    .post(PostPayBillAPI, buildOrder(), { headers: { Authorization: `Bearer ${loginToken}` } })
    .then(function (response) {
      const res = response.data || {};
      if (res.Status === false || res.status === false) {
        const msg = res.Message || res.message || "訂單送出失敗。";
        if (/token|登入/i.test(msg)) {
          localStorage.removeItem("token");
          try { sessionStorage.setItem("returnTo", "comfirm.html"); } catch (err) {}
          showPayStatus('登入已過期，請<a href="login.html#logIn">重新登入</a>後再結帳。', "error");
        } else {
          showPayStatus("訂單送出失敗：" + msg, "error");
        }
        return;
      }
      if (shippingInfo.payment === "online") {
        const np = res.return2Newebpay;
        if (!np || !np.TradeInfo) {
          showPayStatus("後端沒有回傳付款資料，暫時無法前往付款。", "error");
          return;
        }
        goToNewebpay(np);
      } else {
        // 取貨付款／貨到付款：不用線上付款，直接完成訂單
        Cart.clear ? Cart.clear() : localStorage.removeItem("tastyNutsCart");
        window.location.href = "sucess.html";
      }
    })
    .catch(function (error) {
      console.error(error);
      showPayStatus("無法連線到訂單伺服器，請稍後再試。", "error");
    })
    .finally(function () {
      setBusy(false);
    });
}

MemberUserPayBtn.addEventListener("click", PostToPayBill);
