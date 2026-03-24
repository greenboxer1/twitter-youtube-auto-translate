chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.type === "translate") {
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=ru&dt=t&q=${encodeURIComponent(request.text)}`;

    fetch(url)
      .then(response => response.json())
      .then(data => {
        // Ответ приходит в виде вложенных массивов, собираем их в одну строку
        const translatedText = data[0].map(item => item[0]).join("");
        sendResponse({ success: true, translation: translatedText });
      })
      .catch(error => {
        console.error("Translation error:", error);
        sendResponse({ success: false, error: error.message });
      });

    return true; // Важно для асинхронного ответа
  }
});