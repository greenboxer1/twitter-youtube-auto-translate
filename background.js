chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.type === "translate") {
    // sl=auto detects original, tl=targetLang defines result
    const lang = request.targetLang || 'en';
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=${lang}&dt=t&q=${encodeURIComponent(request.text)}`;

    fetch(url)
      .then(response => response.json())
      .then(data => {
        const translatedText = data[0].map(item => item[0]).join("");
        sendResponse({ success: true, translation: translatedText });
      })
      .catch(error => {
        console.error("Translation error:", error);
        sendResponse({ success: false, error: error.message });
      });

    return true; 
  }
});