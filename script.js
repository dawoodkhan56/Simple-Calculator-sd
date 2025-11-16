const display = document.getElementById('display');
const buttons = document.querySelectorAll('.calculator-buttons button');
const historyDisplay = document.getElementById('history-display');
const clearHistoryBtn = document.getElementById('clear-history-btn');

let currentInput = '';
let operator = null;
let firstOperand = null;
let waitingForSecondOperand = false;
let calculationHistory = [];
let memory = 0;

function updateDisplay() {
    display.value = currentInput;
}

function updateHistoryDisplay() {
    historyDisplay.innerHTML = calculationHistory.map(item => `<div class="history-item" data-value="${item.result}">${item.expression} = ${item.result}</div>`).join('');
}

function clearAll() {
    currentInput = '';
    operator = null;
    firstOperand = null;
    waitingForSecondOperand = false;
    updateDisplay();
}

function deleteLast() {
    currentInput = currentInput.slice(0, -1);
    updateDisplay();
}

function inputDigit(digit) {
    if (waitingForSecondOperand) {
        currentInput = digit;
        waitingForSecondOperand = false;
    } else {
        currentInput = currentInput === '0' ? digit : currentInput + digit;
    }
    updateDisplay();
}

function inputDecimal(dot) {
    if (waitingForSecondOperand) {
        currentInput = '0.';
        waitingForSecondOperand = false;
        updateDisplay();
        return;
    }
    if (!currentInput.includes(dot)) {
        currentInput += dot;
    }
    updateDisplay();
}

function handleOperator(nextOperator) {
    const inputValue = parseFloat(currentInput);

    if (operator && waitingForSecondOperand) {
        operator = nextOperator;
        return;
    }

    if (firstOperand === null) {
        firstOperand = inputValue;
    } else if (operator) {
        const result = performCalculation[operator](firstOperand, inputValue);
        const expression = `${firstOperand} ${operator} ${inputValue}`;
        calculationHistory.push({ expression, result });
        updateHistoryDisplay();
        currentInput = String(result);
        firstOperand = result;
    }

    waitingForSecondOperand = true;
    operator = nextOperator;
    updateDisplay();
}

const performCalculation = {
    '/': (firstOperand, secondOperand) => firstOperand / secondOperand,
    '*': (firstOperand, secondOperand) => firstOperand * secondOperand,
    '+': (firstOperand, secondOperand) => firstOperand + secondOperand,
    '-': (firstOperand, secondOperand) => firstOperand - secondOperand,
    '=': (firstOperand, secondOperand) => secondOperand,
    'pow': (firstOperand, secondOperand) => Math.pow(firstOperand, secondOperand)
};

function handleScientificFunction(func) {
    const inputValue = parseFloat(currentInput);
    let result;
    let expression = `${func}(${inputValue})`;

    switch (func) {
        case 'sin':
            result = Math.sin(inputValue * (Math.PI / 180)); // Convert degrees to radians
            break;
        case 'cos':
            result = Math.cos(inputValue * (Math.PI / 180)); // Convert degrees to radians
            break;
        case 'tan':
            result = Math.tan(inputValue * (Math.PI / 180)); // Convert degrees to radians
            break;
        case 'sqrt':
            result = Math.sqrt(inputValue);
            break;
        case 'pow':
            // For x^y, we need to store x and wait for y
            firstOperand = inputValue;
            operator = 'pow';
            waitingForSecondOperand = true;
            currentInput = ''; // Clear display for second operand
            updateDisplay();
            return;
        case 'log':
            result = Math.log10(inputValue);
            break;
        case 'ln':
            result = Math.log(inputValue);
            break;
        case 'pi':
            result = Math.PI;
            expression = 'π';
            break;
        case 'e':
            result = Math.E;
            expression = 'e';
            break;
        case '!':
            result = factorial(inputValue);
            break;
        default:
            return;
    }
    currentInput = String(result);
    calculationHistory.push({ expression, result });
    updateHistoryDisplay();
    updateDisplay();
}

function factorial(n) {
    if (n < 0) return NaN;
    if (n === 0) return 1;
    let res = 1;
    for (let i = 2; i <= n; i++) {
        res *= i;
    }
    return res;
}

function handleMemoryFunction(func) {
    switch (func) {
        case 'mc': // Memory Clear
            memory = 0;
            break;
        case 'm+': // Memory Add
            memory += parseFloat(currentInput);
            break;
        case 'm-': // Memory Subtract
            memory -= parseFloat(currentInput);
            break;
        case 'mr': // Memory Recall
            currentInput = String(memory);
            updateDisplay();
            waitingForSecondOperand = false;
            break;
        default:
            return;
    }
}

buttons.forEach(button => {
    button.addEventListener('click', (event) => {
        const { value } = event.target.dataset;

        if (value === 'C') {
            clearAll();
        } else if (value === 'DEL') {
            deleteLast();
        } else if (['+', '-', '*', '/'].includes(value)) {
            handleOperator(value);
        } else if (value === '=') {
            handleOperator(operator);
            operator = null;
        } else if (value === '.') {
            inputDecimal(value);
        } else if (['sin', 'cos', 'tan', 'sqrt', 'pow', 'log', 'ln', 'pi', 'e', '!'].includes(value)) {
            handleScientificFunction(value);
        } else if (['mc', 'm+', 'm-', 'mr'].includes(value)) {
            handleMemoryFunction(value);
        } else if (value === '(' || value === ')') {
            currentInput += value;
            updateDisplay();
        } else {
            inputDigit(value);
        }
    });
});

clearHistoryBtn.addEventListener('click', () => {
    calculationHistory = [];
    updateHistoryDisplay();
});

historyDisplay.addEventListener('click', (event) => {
    if (event.target.classList.contains('history-item')) {
        currentInput = event.target.dataset.value;
        updateDisplay();
        waitingForSecondOperand = true; // Ready for a new operation with the recalled value
    }
});

// Initial display update
updateDisplay();
updateHistoryDisplay();

const lightModeBtn = document.getElementById('light-mode-btn');
const darkModeBtn = document.getElementById('dark-mode-btn');
const hoverSound = document.getElementById('hover-sound');

lightModeBtn.addEventListener('click', () => {
    document.body.classList.remove('dark-mode');
});

darkModeBtn.addEventListener('click', () => {
    document.body.classList.add('dark-mode');
});

buttons.forEach(button => {
    button.addEventListener('mouseover', () => {
        if (hoverSound) {
            hoverSound.currentTime = 0;
            hoverSound.play().catch(error => {
                console.log("Sound playback failed, user interaction needed.");
            });
        }
    });
});
