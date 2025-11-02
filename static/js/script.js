// static/js/script.js

document.addEventListener('DOMContentLoaded', function() {
    console.log('Скрипт загружен');
    initTabs();
    initSliders();
    initModal();
    
    // Генерируем пароль при загрузке страницы
    if (document.getElementById('passwordForm')) {
        generatePassword();
    }
});

// Инициализация вкладок
function initTabs() {
    const tabBtns = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');

    tabBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const tabId = this.getAttribute('data-tab');
            
            // Убираем активные классы
            tabBtns.forEach(b => {
                b.classList.remove('active');
                b.setAttribute('aria-selected', 'false');
            });
            tabContents.forEach(c => c.classList.remove('active'));
            
            // Добавляем активные классы
            this.classList.add('active');
            this.setAttribute('aria-selected', 'true');
            document.getElementById(`${tabId}-tab`).classList.add('active');
            
            // Сбрасываем результаты при переключении вкладок
            if (tabId === 'analyzer') {
                hideResult();
            }
        });
    });
}

// Инициализация слайдеров
function initSliders() {
    // Связывание числовых полей и слайдеров для длины пароля
    const lengthInput = document.getElementById('length');
    const lengthRange = document.getElementById('lengthRange');
    
    if (lengthInput && lengthRange) {
        lengthInput.addEventListener('input', function() {
            lengthRange.value = this.value;
        });
        
        lengthRange.addEventListener('input', function() {
            lengthInput.value = this.value;
        });
    }
    
    // Связывание для количества слов в пасфразе
    const wordCountInput = document.getElementById('word_count');
    const wordCountRange = document.getElementById('wordCountRange');
    
    if (wordCountInput && wordCountRange) {
        wordCountInput.addEventListener('input', function() {
            wordCountRange.value = this.value;
        });
        
        wordCountRange.addEventListener('input', function() {
            wordCountInput.value = this.value;
        });
    }
}

// Инициализация модального окна
function initModal() {
    const modal = document.getElementById('copyModal');
    if (!modal) return;
    
    const closeBtn = modal.querySelector('.close');
    
    if (closeBtn) {
        closeBtn.addEventListener('click', function() {
            modal.style.display = 'none';
        });
    }
    
    window.addEventListener('click', function(event) {
        if (event.target === modal) {
            modal.style.display = 'none';
        }
    });
}

// Генерация пароля
async function generatePassword() {
    console.log('Генерация пароля...');
    const formData = new FormData(document.getElementById('passwordForm'));
    const data = {
        type: 'password',
        length: parseInt(formData.get('length')),
        uppercase: formData.get('uppercase') === 'on',
        lowercase: formData.get('lowercase') === 'on',
        digits: formData.get('digits') === 'on',
        symbols: formData.get('symbols') === 'on',
        exclude_similar: formData.get('exclude_similar') === 'on',
        exclude_ambiguous: formData.get('exclude_ambiguous') === 'on'
    };
    
    await generateAndDisplay(data);
}

// Генерация пасфразы
async function generatePassphrase() {
    console.log('Генерация пасфразы...');
    const formData = new FormData(document.getElementById('passphraseForm'));
    const data = {
        type: 'passphrase',
        word_count: parseInt(formData.get('word_count')),
        separator: formData.get('separator'),
        capitalize: formData.get('capitalize') === 'on',
        include_numbers: formData.get('include_numbers') === 'on'
    };
    
    await generateAndDisplay(data);
}

// Анализ пароля
async function analyzePassword() {
    const password = document.getElementById('passwordToAnalyze').value.trim();
    
    if (!password) {
        alert('Пожалуйста, введите пароль для анализа');
        return;
    }
    
    try {
        const response = await fetch('/analyze', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ password: password })
        });
        
        const result = await response.json();
        
        if (response.ok) {
            displayAnalysisResult(result);
        } else {
            alert('Ошибка: ' + result.error);
        }
    } catch (error) {
        alert('Ошибка при анализе пароля: ' + error.message);
    }
}

// Общая функция генерации и отображения
async function generateAndDisplay(data) {
    try {
        console.log('Отправка запроса на генерацию:', data);
        const response = await fetch('/generate', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(data)
        });
        
        const result = await response.json();
        
        if (response.ok) {
            console.log('Пароль сгенерирован:', result);
            displayPasswordResult(result);
        } else {
            console.error('Ошибка от сервера:', result);
            alert('Ошибка: ' + result.error);
        }
    } catch (error) {
        console.error('Ошибка при генерации:', error);
        alert('Ошибка при генерации: ' + error.message);
    }
}

// Отображение результата генерации
function displayPasswordResult(result) {
    const resultContent = document.getElementById('resultContent');
    const emptyState = document.getElementById('emptyState');
    const passwordDisplay = document.getElementById('passwordDisplay');
    const strengthMeter = document.getElementById('strengthMeter');
    const strengthText = document.getElementById('strengthText');
    const lengthValue = document.getElementById('lengthValue');
    const crackTime = document.getElementById('crackTime');
    
    if (!resultContent || !emptyState || !passwordDisplay) {
        console.error('Не найдены необходимые элементы DOM');
        return;
    }
    
    // Обновляем данные
    passwordDisplay.textContent = result.password;
    lengthValue.textContent = result.length;
    crackTime.textContent = estimateCrackTimeText(result.password);
    
    // Обновляем индикатор сложности
    strengthMeter.className = 'strength-fill strength-' + result.strength;
    strengthText.textContent = getStrengthText(result.strength);
    strengthText.className = 'badge-' + result.strength;
    
    // Показываем результат
    emptyState.style.display = 'none';
    resultContent.style.display = 'block';
}

// Отображение результата анализа
function displayAnalysisResult(result) {
    const analyzerResult = document.getElementById('analyzerResult');
    const analysisDetails = document.getElementById('analysisDetails');
    
    if (!analyzerResult || !analysisDetails) {
        console.error('Не найдены элементы анализатора');
        return;
    }
    
    const detailsHTML = `
        <div class="analysis-item">
            <span>Сложность:</span>
            <span class="badge-${result.strength}">${getStrengthText(result.strength)}</span>
        </div>
        <div class="analysis-item">
            <span>Длина:</span>
            <span>${result.length} символов</span>
        </div>
        <div class="analysis-item">
            <span>Заглавные буквы:</span>
            <span>${result.has_upper ? '✅' : '❌'}</span>
        </div>
        <div class="analysis-item">
            <span>Строчные буквы:</span>
            <span>${result.has_lower ? '✅' : '❌'}</span>
        </div>
        <div class="analysis-item">
            <span>Цифры:</span>
            <span>${result.has_digits ? '✅' : '❌'}</span>
        </div>
        <div class="analysis-item">
            <span>Спецсимволы:</span>
            <span>${result.has_symbols ? '✅' : '❌'}</span>
        </div>
        <div class="analysis-item">
            <span>Время подбора:</span>
            <span>${result.time_to_crack}</span>
        </div>
    `;
    
    analysisDetails.innerHTML = detailsHTML;
    analyzerResult.style.display = 'block';
}

// Вспомогательные функции
function getStrengthText(strength) {
    const texts = {
        'very-weak': 'Очень слабый',
        'weak': 'Слабый',
        'medium': 'Средний',
        'strong': 'Сильный',
        'very-strong': 'Очень сильный'
    };
    return texts[strength] || strength;
}

function estimateCrackTimeText(password) {
    if (!password) return '-';
    
    // Упрощенная оценка времени подбора
    const length = password.length;
    let charset = 0;
    
    if (/[a-z]/.test(password)) charset += 26;
    if (/[A-Z]/.test(password)) charset += 26;
    if (/[0-9]/.test(password)) charset += 10;
    if (/[^a-zA-Z0-9]/.test(password)) charset += 32;
    
    const combinations = Math.pow(charset, length);
    const seconds = combinations / 1e12; // 1 триллион попыток в секунду
    
    if (seconds < 1) return 'мгновенно';
    if (seconds < 60) return Math.ceil(seconds) + ' сек';
    if (seconds < 3600) return Math.ceil(seconds / 60) + ' мин';
    if (seconds < 86400) return Math.ceil(seconds / 3600) + ' ч';
    if (seconds < 31536000) return Math.ceil(seconds / 86400) + ' д';
    return Math.ceil(seconds / 31536000) + ' лет';
}

// Копирование пароля - ИСПРАВЛЕННАЯ ФУНКЦИЯ
function copyPassword() {
    const passwordDisplay = document.getElementById('passwordDisplay');
    if (!passwordDisplay) {
        console.error('Элемент passwordDisplay не найден');
        return;
    }
    
    const password = passwordDisplay.textContent;
    
    if (!password || password === 'undefined') {
        console.error('Нет пароля для копирования');
        alert('Сначала сгенерируйте пароль');
        return;
    }
    
    console.log('Копирование пароля:', password);
    copyTextToClipboard(password);
}

// Универсальная функция копирования текста в буфер обмена
function copyTextToClipboard(text) {
    // Пытаемся использовать современный API
    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(() => {
            console.log('Текст скопирован через Clipboard API');
            showCopyModal();
        }).catch(err => {
            console.error('Ошибка Clipboard API: ', err);
            fallbackCopyTextToClipboard(text);
        });
    } else {
        // Fallback для старых браузеров
        fallbackCopyTextToClipboard(text);
    }
}

// Fallback метод копирования
function fallbackCopyTextToClipboard(text) {
    try {
        const textArea = document.createElement('textarea');
        textArea.value = text;
        textArea.style.position = 'fixed';
        textArea.style.left = '-999999px';
        textArea.style.top = '-999999px';
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        
        const successful = document.execCommand('copy');
        document.body.removeChild(textArea);
        
        if (successful) {
            console.log('Текст скопирован через execCommand');
            showCopyModal();
        } else {
            console.error('Не удалось скопировать текст через execCommand');
            alert('Не удалось скопировать пароль. Скопируйте его вручную: ' + text);
        }
    } catch (err) {
        console.error('Ошибка при копировании: ', err);
        alert('Не удалось скопировать пароль. Скопируйте его вручную: ' + text);
    }
}

// Показать модальное окно копирования
function showCopyModal() {
    const modal = document.getElementById('copyModal');
    if (modal) {
        modal.style.display = 'block';
        
        setTimeout(() => {
            modal.style.display = 'none';
        }, 1500);
    }
}

// Копирование текста из истории
function copyHistoryText(text) {
    console.log('Копирование из истории:', text);
    copyTextToClipboard(text);
}

// Регенерация пароля
function regenerate() {
    const activeTab = document.querySelector('.tab-btn.active');
    if (!activeTab) return;
    
    const tabId = activeTab.getAttribute('data-tab');
    
    if (tabId === 'password') {
        generatePassword();
    } else if (tabId === 'passphrase') {
        generatePassphrase();
    }
}

// Скрыть результат
function hideResult() {
    const resultContent = document.getElementById('resultContent');
    const emptyState = document.getElementById('emptyState');
    
    if (resultContent && emptyState) {
        resultContent.style.display = 'none';
        emptyState.style.display = 'block';
    }
}

// Управление историей
function clearHistory() {
    if (confirm('Вы уверены, что хотите очистить историю?')) {
        fetch('/clear-history', { method: 'POST' })
            .then(response => {
                if (response.ok) {
                    location.reload();
                } else {
                    alert('Ошибка при очистке истории');
                }
            })
            .catch(error => {
                alert('Ошибка при очистке истории: ' + error.message);
            });
    }
}

// Добавляем обработчики событий для кнопок в истории
document.addEventListener('DOMContentLoaded', function() {
    // Обработчики для кнопок копирования в истории
    document.addEventListener('click', function(e) {
        if (e.target.classList.contains('copy-btn') || e.target.closest('.copy-btn')) {
            const btn = e.target.classList.contains('copy-btn') ? e.target : e.target.closest('.copy-btn');
            const historyItem = btn.closest('.history-item');
            if (historyItem) {
                const passwordElement = historyItem.querySelector('code');
                if (passwordElement) {
                    const password = passwordElement.textContent;
                    copyHistoryText(password);
                }
            }
        }
    });
});

// Улучшенная функция для копирования из истории (используется в history.html)
function copyText(text) {
    copyTextToClipboard(text);
}