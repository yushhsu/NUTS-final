// 捲動超過 header（含 banner）後，把導覽列固定在畫面最上方
(function () {
  const header = document.querySelector("header.bg-light");
  const bar = header && header.querySelector(":scope > .container");
  if (!bar) return;

  let fixed = false;
  function update() {
    const limit = header.offsetTop + header.offsetHeight;
    const shouldFix = window.scrollY > limit;
    if (shouldFix === fixed) return;
    fixed = shouldFix;
    // 先保留導覽列原本的高度，避免內容往上跳
    header.style.paddingTop = fixed ? bar.offsetHeight + "px" : "";
    bar.classList.toggle("navFixed", fixed);
  }

  let queued = false;
  window.addEventListener(
    "scroll",
    function () {
      if (!queued) {
        queued = true;
        requestAnimationFrame(function () {
          queued = false;
          update();
        });
      }
    },
    { passive: true }
  );
  window.addEventListener("resize", update);
  update();
})();
