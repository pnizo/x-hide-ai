// X Hide AI - AI生成コンテンツの非表示・ぼかし処理

(function () {
  "use strict";

  const CONFIG = {
    selectors: {
      tweet: 'article[data-testid="tweet"]',
      tweetText: '[data-testid="tweetText"]',
    },
    aiLabelPatterns: [
      "Created with Grok",
      "Grok ⧄",
      "Made with AI",
      "AI generated",
      "AI生成",
      "Grokで作成",
      "AIで生成",
    ],
    cssClasses: {
      hidden: "x-hide-ai-hidden",
      blurred: "x-hide-ai-blurred",
      blurWrapper: "x-hide-ai-blur-wrapper",
      overlay: "x-hide-ai-overlay",
      overlayLabel: "x-hide-ai-overlay-label",
    },
    dataAttr: "xHideAiProcessed",
    defaultMode: "blur",
  };

  let currentMode = CONFIG.defaultMode;

  // --- AIラベル検出 ---

  function hasAiLabel(tweetEl) {
    const fullText = tweetEl.textContent;

    // 第1段階: 高速テキストチェック
    const hasCandidate = CONFIG.aiLabelPatterns.some((pattern) =>
      fullText.includes(pattern)
    );
    if (!hasCandidate) return false;

    // 第2段階: tweetText（ユーザー投稿本文）を除外して検証
    const tweetTextEls = tweetEl.querySelectorAll(
      CONFIG.selectors.tweetText
    );
    const excludeNodes = new Set();
    tweetTextEls.forEach((el) => excludeNodes.add(el));

    const walker = document.createTreeWalker(
      tweetEl,
      NodeFilter.SHOW_TEXT,
      {
        acceptNode(node) {
          let parent = node.parentElement;
          while (parent && parent !== tweetEl) {
            if (excludeNodes.has(parent)) return NodeFilter.FILTER_REJECT;
            parent = parent.parentElement;
          }
          return NodeFilter.FILTER_ACCEPT;
        },
      }
    );

    let textNode;
    while ((textNode = walker.nextNode())) {
      const text = textNode.textContent.trim();
      if (!text) continue;
      for (const pattern of CONFIG.aiLabelPatterns) {
        if (text.includes(pattern)) return true;
      }
    }

    return false;
  }

  // --- モード適用 ---

  function clearTweetState(tweetEl) {
    tweetEl.classList.remove(
      CONFIG.cssClasses.hidden,
      CONFIG.cssClasses.blurWrapper
    );

    const content = tweetEl.firstElementChild;
    if (content) {
      content.classList.remove(CONFIG.cssClasses.blurred);
    }

    const overlay = tweetEl.querySelector(`.${CONFIG.cssClasses.overlay}`);
    if (overlay) overlay.remove();
  }

  function applyMode(tweetEl, mode) {
    clearTweetState(tweetEl);

    if (mode === "hide") {
      tweetEl.classList.add(CONFIG.cssClasses.hidden);
    } else if (mode === "blur") {
      tweetEl.classList.add(CONFIG.cssClasses.blurWrapper);

      const content = tweetEl.firstElementChild;
      if (content) {
        content.classList.add(CONFIG.cssClasses.blurred);
      }

      const overlay = document.createElement("div");
      overlay.className = CONFIG.cssClasses.overlay;

      const label = document.createElement("span");
      label.className = CONFIG.cssClasses.overlayLabel;
      label.textContent = "AI生成コンテンツ（クリックで表示）";
      overlay.appendChild(label);

      overlay.addEventListener("click", () => {
        clearTweetState(tweetEl);
        tweetEl.dataset[CONFIG.dataAttr] = "revealed";
      });

      tweetEl.appendChild(overlay);
    }

    tweetEl.dataset[CONFIG.dataAttr] = mode;
  }

  // --- ツイートスキャン ---

  function scanTweets() {
    const tweets = document.querySelectorAll(CONFIG.selectors.tweet);

    tweets.forEach((tweet) => {
      const processed = tweet.dataset[CONFIG.dataAttr];

      // 手動で表示されたツイートはスキップ
      if (processed === "revealed") return;

      // 現在のモードで処理済みならスキップ
      if (processed === currentMode) return;

      if (hasAiLabel(tweet)) {
        applyMode(tweet, currentMode);
      } else {
        tweet.dataset[CONFIG.dataAttr] = "clean";
      }
    });
  }

  // --- モード変更時の再処理 ---

  function reprocessAllTweets() {
    const tweets = document.querySelectorAll(CONFIG.selectors.tweet);
    tweets.forEach((tweet) => {
      const processed = tweet.dataset[CONFIG.dataAttr];
      if (processed && processed !== "clean") {
        clearTweetState(tweet);
        delete tweet.dataset[CONFIG.dataAttr];
      }
    });
    scanTweets();
  }

  // --- MutationObserver ---

  function startObserver() {
    const observer = new MutationObserver((mutations) => {
      let shouldScan = false;

      for (const mutation of mutations) {
        if (mutation.addedNodes.length > 0) {
          shouldScan = true;
          break;
        }
      }

      if (shouldScan) {
        scanTweets();
      }
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true,
    });
  }

  // --- 設定同期 ---

  function loadSettings() {
    try {
      chrome.storage.sync.get({ mode: CONFIG.defaultMode }, (result) => {
        if (chrome.runtime.lastError) {
          console.warn("[X Hide AI] storage read error:", chrome.runtime.lastError);
          return;
        }
        currentMode = result.mode;
        scanTweets();
      });
    } catch (e) {
      console.warn("[X Hide AI] extension context invalidated");
    }
  }

  function listenForChanges() {
    try {
      chrome.storage.onChanged.addListener((changes, area) => {
        if (area === "sync" && changes.mode) {
          currentMode = changes.mode.newValue;
          reprocessAllTweets();
        }
      });
    } catch (e) {
      console.warn("[X Hide AI] extension context invalidated");
    }
  }

  // --- 初期化 ---

  loadSettings();
  listenForChanges();
  startObserver();

  console.log("[X Hide AI] 有効になりました");
})();
