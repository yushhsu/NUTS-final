// 會員註冊與登入（課程後端 tastynuts.rocket-coding.com）
const API = "https://tastynuts.rocket-coding.com/api";
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function setError(form, name, message) {
  const box = form.querySelector(`[data-field="${name}"]`);
  const input = document.getElementById(name);
  const error = document.getElementById(`${name}-error`);
  const hintId = document.getElementById(`${name}-hint`) ? `${name}-hint` : "";
  error.hidden = !message;
  error.innerHTML = message ? `<span class="material-icons" aria-hidden="true">error</span>${message}` : "";
  if (message) input.setAttribute("aria-invalid", "true");
  else input.removeAttribute("aria-invalid");
  const described = [hintId, message ? `${name}-error` : ""].filter(Boolean).join(" ");
  if (described) input.setAttribute("aria-describedby", described);
  else input.removeAttribute("aria-describedby");
  box.classList.toggle("has-error", Boolean(message));
}

function showStatus(el, html, type) {
  el.className = "payStatus payStatus--" + type;
  el.innerHTML = html;
}

function setupForm(form, rules, onValid) {
  let submitted = false;
  const status = form.querySelector(".payStatus");
  const button = form.querySelector('button[type="submit"]');
  const label = button.textContent;

  function validate(name) {
    const message = rules[name]();
    setError(form, name, message);
    return message;
  }

  Object.keys(rules).forEach((name) => {
    document.getElementById(name).addEventListener("focusout", () => {
      if (submitted) validate(name);
    });
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    submitted = true;
    const failed = Object.keys(rules).filter((name) => validate(name));
    if (failed.length) {
      showStatus(status, `有 ${failed.length} 個欄位需要修正。`, "error");
      document.getElementById(failed[0]).focus();
      return;
    }
    status.innerHTML = "";
    button.disabled = true;
    button.setAttribute("aria-busy", "true");
    button.textContent = "送出中…";
    onValid(status).finally(() => {
      button.disabled = false;
      button.removeAttribute("aria-busy");
      button.textContent = label;
    });
  });
}

const val = (id) => document.getElementById(id).value.trim();

// 註冊 -----------------------------------------------------------------------
const signupForm = document.getElementById("signupForm");
setupForm(
  signupForm,
  {
    signupName: () => (val("signupName") ? "" : "請輸入會員姓名。"),
    signupEmail: () =>
      !val("signupEmail") ? "請輸入電子郵件。" : EMAIL_RE.test(val("signupEmail")) ? "" : "電子郵件格式不正確，例如 name@example.com。",
    signupPassword: () =>
      !document.getElementById("signupPassword").value
        ? "請輸入密碼。"
        : document.getElementById("signupPassword").value.length < 8
        ? "密碼至少需要 8 個字元。"
        : "",
  },
  (status) =>
    axios
      .post(`${API}/addmembers`, {
        memberName: val("signupName"),
        memberPassword: document.getElementById("signupPassword").value,
        memberMail: val("signupEmail"),
        memberIsVerfied: false,
        memberIsSNS: false,
      })
      .then((res) => {
        const data = res.data || {};
        if (data.status === false || data.Status === false) {
          showStatus(status, "註冊失敗：" + (data.message || data.Message || "請稍後再試。"), "error");
          return;
        }
        document.getElementById("loginEmail").value = val("signupEmail");
        document.getElementById("logIn-tab").click();
        showStatus(document.getElementById("loginStatus"), "註冊完成，請輸入密碼登入。", "ok");
        // 等分頁切換動畫結束再移焦點
        setTimeout(() => document.getElementById("loginPassword").focus(), 250);
      })
      .catch(() => showStatus(status, "無法連線到會員伺服器，請稍後再試。", "error"))
);

// 登入 -----------------------------------------------------------------------
const loginForm = document.getElementById("loginForm");
setupForm(
  loginForm,
  {
    loginEmail: () =>
      !val("loginEmail") ? "請輸入電子郵件。" : EMAIL_RE.test(val("loginEmail")) ? "" : "電子郵件格式不正確，例如 name@example.com。",
    loginPassword: () => (document.getElementById("loginPassword").value ? "" : "請輸入密碼。"),
  },
  (status) =>
    axios
      .post(`${API}/login`, {
        memberMail: val("loginEmail"),
        memberPassword: document.getElementById("loginPassword").value,
      })
      .then((res) => {
        const data = res.data || {};
        if (data.status && data.token) {
          localStorage.setItem("token", data.token);
          let back = "";
          try {
            back = sessionStorage.getItem("returnTo") || "";
            sessionStorage.removeItem("returnTo");
          } catch (err) {}
          showStatus(status, "登入成功，正在前往下一頁…", "ok");
          window.location.href = back === "comfirm.html" ? "comfirm.html" : "ordercheck.html";
        } else {
          showStatus(status, "電子郵件或密碼不正確，請再試一次。還沒有帳號？請切換到「註冊會員」。", "error");
          document.getElementById("loginPassword").focus();
        }
      })
      .catch(() => showStatus(status, "無法連線到會員伺服器，請稍後再試。", "error"))
);

// 從結帳頁過來，或網址帶 #logIn 時，直接打開登入分頁
(function openLoginTab() {
  let fromCheckout = false;
  try {
    fromCheckout = sessionStorage.getItem("returnTo") === "comfirm.html";
  } catch (err) {}
  if (fromCheckout || location.hash === "#logIn") {
    document.getElementById("logIn-tab").click();
    if (fromCheckout) showStatus(document.getElementById("loginStatus"), "登入後會回到結帳頁。", "ok");
  }
})();
