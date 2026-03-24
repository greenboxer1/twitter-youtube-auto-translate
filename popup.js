let timeout;

function saveToStorage(data) {
  // Очищаем предыдущий таймер
  clearTimeout(timeout);
  // Устанавливаем новый — запись произойдет только через 300мс после последнего изменения
  timeout = setTimeout(() => {
    chrome.storage.sync.set(data);
  }, 300);
}

document.addEventListener('DOMContentLoaded', () => {
  const elements = {
    enableX: document.getElementById('enableX'),
    enableYT: document.getElementById('enableYT'),
    colorX: document.getElementById('colorX'),
    colorYT: document.getElementById('colorYT')
  };

  // Загрузка
  chrome.storage.sync.get({
    enableX: true,
    enableYT: true,
    colorX: '#808080',
    colorYT: '#aaaaaa'
  }, (items) => {
    elements.enableX.checked = items.enableX;
    elements.enableYT.checked = items.enableYT;
    elements.colorX.value = items.colorX;
    elements.colorYT.value = items.colorYT;
  });

  // Обработка изменений
  document.body.addEventListener('input', (e) => {
    const id = e.target.id;
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    
    // Сохраняем с задержкой, чтобы не блокировать API
    saveToStorage({ [id]: value });
  });
});