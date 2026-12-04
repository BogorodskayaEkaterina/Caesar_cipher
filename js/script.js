// Русский алфавит (33 буквы)
const RUSSIAN_ALPHABET = 'абвгдеёжзийклмнопрстуфхцчшщъыьэюя';
const ALPHABET_LENGTH = RUSSIAN_ALPHABET.length;

// Элементы DOM
const inputText = document.getElementById('inputText');
const shiftValue = document.getElementById('shiftValue');
const shiftDisplay = document.getElementById('shiftDisplay');
const outputText = document.getElementById('outputText');
const encryptBtn = document.getElementById('encryptBtn');
const decryptBtn = document.getElementById('decryptBtn');
const clearBtn = document.getElementById('clearBtn');
const revealBtn = document.getElementById('revealBtn');
const resultBlock = document.getElementById('resultBlock');
const compareBlock = document.getElementById('compareBlock');
const statusMessage = document.getElementById('statusMessage');
const decreaseShift = document.getElementById('decreaseShift');
const increaseShift = document.getElementById('increaseShift');
const workingAlphabet = document.getElementById('workingAlphabet');
const cipherAlphabet = document.getElementById('cipherAlphabet');
const myAnswer = document.getElementById('myAnswer');

// Хранилище результата
let currentResult = '';
let currentMode = ''; // 'encrypt' или 'decrypt'

// Инициализация
document.addEventListener('DOMContentLoaded', () => {
    buildWorkingAlphabet();
    updateShiftDisplay();
});

// Построение обычного алфавита с номерами
function buildWorkingAlphabet() {
    workingAlphabet.innerHTML = '';

    for (let i = 0; i < ALPHABET_LENGTH; i++) {
        const cell = document.createElement('div');
        cell.className = 'alpha-cell';

        const number = document.createElement('span');
        number.className = 'alpha-number';
        number.textContent = i + 1;

        const upper = document.createElement('span');
        upper.className = 'alpha-upper';
        upper.textContent = RUSSIAN_ALPHABET[i].toUpperCase();

        const lower = document.createElement('span');
        lower.className = 'alpha-lower';
        lower.textContent = RUSSIAN_ALPHABET[i];

        cell.appendChild(number);
        cell.appendChild(upper);
        cell.appendChild(lower);

        workingAlphabet.appendChild(cell);
    }
}

// Обновление отображения сдвига
function updateShiftDisplay() {
    shiftDisplay.textContent = shiftValue.value;
}

// Шифр Цезаря (ИСПРАВЛЕНО — убрана мусорная строка с опечаткой)
function caesarCipher(text, shift, decrypt = false) {
    let effectiveShift = shift % ALPHABET_LENGTH;
    if (decrypt) {
        effectiveShift = ALPHABET_LENGTH - effectiveShift;
    }

    let result = '';

    for (let i = 0; i < text.length; i++) {
        const char = text[i];
        const lowerChar = char.toLowerCase();
        const charIndex = RUSSIAN_ALPHABET.indexOf(lowerChar);

        if (charIndex === -1) {
            // Символ не из русского алфавита — оставляем как есть
            result += char;
        } else {
            const newIndex = (charIndex + effectiveShift) % ALPHABET_LENGTH;
            const newChar = RUSSIAN_ALPHABET[newIndex];
            // Сохраняем регистр исходной буквы
            result += char === char.toUpperCase() ?
                newChar.toUpperCase() :
                newChar;
        }
    }

    return result;
}

// Построение шикарного алфавита шифра
function buildCipherAlphabet(shift) {
    cipherAlphabet.innerHTML = '';
    const effectiveShift = shift % ALPHABET_LENGTH;

    for (let i = 0; i < ALPHABET_LENGTH; i++) {
        const pair = document.createElement('div');
        pair.className = 'cipher-pair';

        const original = document.createElement('span');
        original.className = 'cipher-original';
        original.textContent = RUSSIAN_ALPHABET[i].toUpperCase();

        const arrow = document.createElement('span');
        arrow.className = 'cipher-arrow';
        arrow.textContent = '\u2193';

        const shiftedIndex = (i + effectiveShift) % ALPHABET_LENGTH;
        const shifted = document.createElement('span');
        shifted.className = 'cipher-shifted';
        shifted.textContent = RUSSIAN_ALPHABET[shiftedIndex].toUpperCase();

        pair.appendChild(original);
        pair.appendChild(arrow);
        pair.appendChild(shifted);

        cipherAlphabet.appendChild(pair);
    }
}

// Анимация вывода текста
function animateOutput(text) {
    outputText.innerHTML = '';
    let index = 0;

    const interval = setInterval(() => {
        if (index < text.length) {
            const char = text[index];
            outputText.innerHTML += char === ' ' ? '&nbsp;' : escapeHtml(char);
            index++;
        } else {
            clearInterval(interval);
            outputText.innerHTML += '<span class="cursor">_</span>';
        }
    }, 30);
}

// Экранирование HTML
function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}

// Сравнение ответа ученика с правильным
function compareAnswers(userAnswer, correctAnswer) {
    const normalize = (s) => s.trim();

    const userNorm = normalize(userAnswer);
    const correctNorm = normalize(correctAnswer);

    if (userNorm === '') {
        return { status: 'empty' };
    }

    // Точное совпадение
    if (userNorm === correctNorm) {
        return { status: 'success' };
    }

    // Совпадение без учёта регистра
    if (userNorm.toLowerCase() === correctNorm.toLowerCase()) {
        return { status: 'success', note: 'Регистр не совпал, но по смыслу верно' };
    }

    return { status: 'failure' };
}

// Отображение блока сравнения
function renderCompareBlock(userAnswer, correctAnswer) {
    const comparison = compareAnswers(userAnswer, correctAnswer);

    compareBlock.className = 'compare-block';
    compareBlock.innerHTML = '';

    if (comparison.status === 'empty') {
        compareBlock.classList.add('empty');
        compareBlock.innerHTML = `
            <div class="compare-title">// Ты не вписал ответ</div>
            <div class="compare-message">
                Заполни поле "Мой ответ" в шаге 04, чтобы система смогла проверить твой результат.
                А пока — смотри правильный ответ ниже.
            </div>
        `;
        return;
    }

    if (comparison.status === 'success') {
        compareBlock.classList.add('success');
        const note = comparison.note ? `<br><br>${comparison.note}` : '';
        compareBlock.innerHTML = `
            <div class="compare-title">// ВЕРНО! Отличная работа</div>
            <div class="compare-message">
                Ты правильно расшифровал послание. Настоящий криптограф!${note}
            </div>
        `;
        return;
    }

    // failure
    compareBlock.classList.add('failure');
    compareBlock.innerHTML = `
        <div class="compare-title">// Есть ошибка — попробуй ещё раз</div>
        <div class="compare-message">
            Твой ответ не совпал с правильным. Проверь, не пропустил ли букву, 
            не перепутал ли порядок, и посчитай ещё раз по алфавиту из шага 04.
        </div>
        <div class="compare-diff">
            <div class="diff-row">
                <div class="diff-label">Твой ответ:</div>
                <div class="diff-value user">${escapeHtml(userAnswer) || '<i style="color: var(--text-secondary);">пусто</i>'}</div>
            </div>
            <div class="diff-row">
                <div class="diff-label">Правильный:</div>
                <div class="diff-value correct">${escapeHtml(correctAnswer)}</div>
            </div>
        </div>
    `;
}

// Показ статуса
function showStatus(message, isError = false) {
    statusMessage.textContent = '> ' + message;
    statusMessage.classList.add('active');
    if (isError) {
        statusMessage.classList.add('error');
    } else {
        statusMessage.classList.remove('error');
    }
}

function hideStatus() {
    statusMessage.classList.remove('active', 'error');
}

// Обработка шифрования
function processCipher(decrypt = false) {
    const text = inputText.value;
    const shift = parseInt(shiftValue.value);

    if (!text.trim()) {
        showStatus('Ошибка: введи текст для обработки', true);
        return;
    }

    currentMode = decrypt ? 'decrypt' : 'encrypt';
    currentResult = caesarCipher(text, shift, decrypt);

    // Скрываем результат — пусть считают сами
    resultBlock.classList.add('hidden');
    revealBtn.disabled = false;

    const modeText = decrypt ? 'расшифрован' : 'зашифрован';
    showStatus(`Текст ${modeText}. Посчитай вручную, впиши ответ в поле ниже и нажми "Проверить"`);

    // Готовим таблицу шифра (но не показываем)
    buildCipherAlphabet(shift);
}

// Обработчики кнопок
encryptBtn.addEventListener('click', () => {
    processCipher(false);
});

decryptBtn.addEventListener('click', () => {
    processCipher(true);
});

clearBtn.addEventListener('click', () => {
    inputText.value = '';
    myAnswer.value = '';
    outputText.innerHTML = '<span class="cursor">_</span>';
    shiftValue.value = 3;
    currentResult = '';
    currentMode = '';
    resultBlock.classList.add('hidden');
    revealBtn.disabled = true;
    hideStatus();
    updateShiftDisplay();
});

revealBtn.addEventListener('click', () => {
    if (!currentResult) {
        showStatus('Сначала зашифруй или расшифруй текст', true);
        return;
    }

    // Показываем блок результата
    resultBlock.classList.remove('hidden');

    // Сравниваем ответ ученика с правильным
    const userAnswerText = myAnswer.value;
    renderCompareBlock(userAnswerText, currentResult);

    // Запускаем анимацию правильного ответа
    animateOutput(currentResult);

    revealBtn.disabled = true;
    showStatus('Сравнение выполнено. Смотри результат выше.');

    // Прокрутка к блоку сравнения
    setTimeout(() => {
        compareBlock.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 100);
});

// Если ученик меняет ответ после проверки — пересчитываем сравнение
myAnswer.addEventListener('input', () => {
    if (currentResult && !resultBlock.classList.contains('hidden')) {
        renderCompareBlock(myAnswer.value, currentResult);
    }
});

shiftValue.addEventListener('input', () => {
    updateShiftDisplay();
    if (inputText.value.trim() && currentMode) {
        const shift = parseInt(shiftValue.value);
        currentResult = caesarCipher(inputText.value, shift, currentMode === 'decrypt');
        buildCipherAlphabet(shift);
        resultBlock.classList.add('hidden');
        revealBtn.disabled = false;
    }
});

decreaseShift.addEventListener('click', () => {
    let currentValue = parseInt(shiftValue.value);
    if (currentValue > 0) {
        shiftValue.value = currentValue - 1;
        shiftValue.dispatchEvent(new Event('input'));
    }
});

increaseShift.addEventListener('click', () => {
    let currentValue = parseInt(shiftValue.value);
    if (currentValue < ALPHABET_LENGTH - 1) {
        shiftValue.value = currentValue + 1;
        shiftValue.dispatchEvent(new Event('input'));
    }
});

// Ctrl+Enter = быстрое шифрование
inputText.addEventListener('keydown', (e) => {
    if (e.ctrlKey && e.key === 'Enter') {
        encryptBtn.click();
    }
});

// Эффект печатной машинки для заголовка
const title = document.querySelector('.title');
const originalTitle = title.textContent;
title.textContent = '';

let titleIndex = 0;
const titleInterval = setInterval(() => {
    if (titleIndex < originalTitle.length) {
        title.textContent += originalTitle[titleIndex];
        titleIndex++;
    } else {
        clearInterval(titleInterval);
    }
}, 100);

// Консольное сообщение
console.log('%cШифр Цезаря | Мастер-класс', 'color: #00ff41; font-size: 20px; font-weight: bold;');
console.log('%cСоздано для будущих программистов', 'color: #00d9ff; font-size: 14px;');