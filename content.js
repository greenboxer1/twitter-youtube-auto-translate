let settings = {};

const styleTag = document.createElement('style');
document.head.appendChild(styleTag);

function updateGlobalStyles() {
  const isX = window.location.hostname.includes('x.com');
  const color = isX ? settings.colorX : settings.colorYT;
  
  styleTag.textContent = `
    .custom-translation-block {
      margin-top: 6px !important;
      padding-top: 6px !important;
      border-top: 1px solid rgba(128, 128, 128, 0.15) !important;
      color: ${color} !important;
      font-size: inherit !important;
      line-height: inherit !important;
      display: block !important;
      opacity: 0.9;
    }
  `;
}

chrome.storage.sync.get({
  enableX: true, enableYT: true,
  colorX: '#808080', colorYT: '#aaaaaa',
  targetLang: 'en'
}, (items) => {
  settings = items;
  updateGlobalStyles();
  findAndTranslate();
});

chrome.storage.onChanged.addListener((changes) => {
  for (let key in changes) {
    settings[key] = changes[key].newValue;
  }
  updateGlobalStyles();
  // If target language changed, we might want to re-translate
  // For now, it will apply to all newly loaded/detected posts
  findAndTranslate();
});

function isValidText(text) {
  if (!text) return false;
  const clean = text.replace(/[\p{Emoji_Presentation}\p{Extended_Pictographic}]/gu, '').trim();
  return clean.length > 0;
}

function injectTranslation(element) {
  const isX = window.location.hostname.includes('x.com');
  const isYT = window.location.hostname.includes('youtube.com');

  if ((isX && !settings.enableX) || (isYT && !settings.enableYT)) return;
  if (element.hasAttribute('data-translated')) return;

  const originalText = isYT ? element.textContent : element.innerText;
  if (!isValidText(originalText)) {
    element.setAttribute('data-translated', 'skipped');
    return;
  }

  element.setAttribute('data-translated', 'processing');

  chrome.runtime.sendMessage({ 
    type: "translate", 
    text: originalText,
    targetLang: settings.targetLang 
  }, (response) => {
    if (response && response.success) {
      const translationDiv = document.createElement('div');
      translationDiv.className = 'custom-translation-block';
      translationDiv.innerText = response.translation;
      element.appendChild(translationDiv);
      element.setAttribute('data-translated', 'true');
    } else {
      element.removeAttribute('data-translated');
    }
  });
}

const findAndTranslate = () => {
  const isX = window.location.hostname.includes('x.com');
  const isYT = window.location.hostname.includes('youtube.com');
  let selectors = [];
  if (isX && settings.enableX) selectors.push('[data-testid="tweetText"]:not([data-translated])');
  if (isYT && settings.enableYT) selectors.push('#content-text:not([data-translated])');
  if (selectors.length) document.querySelectorAll(selectors.join(', ')).forEach(injectTranslation);
};

const observer = new MutationObserver(() => {
  if (window.t_out) clearTimeout(window.t_out);
  window.t_out = setTimeout(findAndTranslate, 600);
});

observer.observe(document.body, { childList: true, subtree: true });