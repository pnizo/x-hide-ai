// X Hide AI - ポップアップ設定UI

(function () {
  "use strict";

  const DEFAULT_MODE = "blur";
  const radios = document.querySelectorAll('input[name="mode"]');

  // 設定を読み込んでUIに反映
  chrome.storage.sync.get({ mode: DEFAULT_MODE }, (result) => {
    const radio = document.querySelector(
      `input[name="mode"][value="${result.mode}"]`
    );
    if (radio) radio.checked = true;
  });

  // ラジオボタン変更時に保存
  radios.forEach((radio) => {
    radio.addEventListener("change", (e) => {
      chrome.storage.sync.set({ mode: e.target.value });
    });
  });
})();
