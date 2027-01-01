"use strict";

/*
 * JavaScript Calculator Website
 *
 * The display holds a readable expression such as "2×sin(30)+√(16)".
 * A small tokenizer and recursive-descent parser evaluate it, so the
 * calculator never calls eval() and accepts nothing but calculator input.
 */

// ---------------------------------------------------------------------------
// Expression engine (no DOM, so it can be tested with Node)
// ---------------------------------------------------------------------------

const FUNCTION_NAMES = [
  "sinh⁻¹", "cosh⁻¹", "tanh⁻¹",
  "sin⁻¹", "cos⁻¹", "tan⁻¹",
  "sinh", "cosh", "tanh",
  "sin", "cos", "tan",
  "log₂", "log", "ln", "abs", "√", "∛",
];

const BINARY_OPERATORS = ["+", "-", "×", "÷", "^"];
const MAX_EXPRESSION_LENGTH = 120;
const MAX_FACTORIAL = 170;

function tokenize(expression) {
  const tokens = [];
  let i = 0;

  while (i < expression.length) {
    const rest = expression.slice(i);
    const char = expression[i];

    if (char === " ") {
      i += 1;
      continue;
    }

    const number = /^(\d+\.?\d*|\.\d+)(E[+-]?\d*)?/.exec(rest);
    if (number) {
      if (number[2] !== undefined && !/\d$/.test(number[2])) {
        throw new Error("Incomplete exponent");
      }
      tokens.push({ type: "number", value: Number(number[0].replace("E", "e")) });
      i += number[0].length;
      continue;
    }

    const name = FUNCTION_NAMES.find((fn) => rest.startsWith(fn));
    if (name) {
      tokens.push({ type: "function", value: name });
      i += name.length;
      continue;
    }

    if (char === "π") {
      tokens.push({ type: "number", value: Math.PI });
    } else if (char === "e") {
      tokens.push({ type: "number", value: Math.E });
    } else if ("+-×÷^%!()".includes(char)) {
      tokens.push({ type: char });
    } else {
      throw new Error(`Unexpected character "${char}"`);
    }
    i += 1;
  }

  return tokens;
}

function factorial(n) {
  if (!Number.isInteger(n) || n < 0 || n > MAX_FACTORIAL) {
    throw new Error("Factorial needs a whole number from 0 to 170");
  }
  let result = 1;
  for (let k = 2; k <= n; k += 1) result *= k;
  return result;
}

function applyFunction(name, x, angleMode) {
  const toRadians = angleMode === "deg" ? Math.PI / 180 : 1;
  const fromRadians = angleMode === "deg" ? 180 / Math.PI : 1;
  // Floating-point noise such as sin(180°) = 1.2e-16 is shown as 0.
  const snap = (value) => (Math.abs(value) < 1e-12 ? 0 : value);

  switch (name) {
    case "sin": return snap(Math.sin(x * toRadians));
    case "cos": return snap(Math.cos(x * toRadians));
    case "tan":
      if (Math.abs(Math.cos(x * toRadians)) < 1e-12) throw new Error("tan is undefined here");
      return snap(Math.tan(x * toRadians));
    case "sin⁻¹": return Math.asin(x) * fromRadians;
    case "cos⁻¹": return Math.acos(x) * fromRadians;
    case "tan⁻¹": return Math.atan(x) * fromRadians;
    case "sinh": return Math.sinh(x);
    case "cosh": return Math.cosh(x);
    case "tanh": return Math.tanh(x);
    case "sinh⁻¹": return Math.asinh(x);
    case "cosh⁻¹": return Math.acosh(x);
    case "tanh⁻¹": return Math.atanh(x);
    case "ln": return Math.log(x);
    case "log": return Math.log10(x);
    case "log₂": return Math.log2(x);
    case "abs": return Math.abs(x);
    case "√": return Math.sqrt(x);
    case "∛": return Math.cbrt(x);
    default: throw new Error(`Unknown function ${name}`);
  }
}

/*
 * Grammar (lowest to highest precedence):
 *   sum     = product (("+" | "-") product)*
 *   product = unary (("×" | "÷") unary | implicit-multiplication unary)*
 *   unary   = ("-" | "+") unary | power
 *   power   = postfix ("^" unary)?          (right-associative)
 *   postfix = primary ("!" | "%")*
 *   primary = number | function primary | "(" sum ")"
 * Parentheses still open at the end are closed automatically.
 */
function evaluate(expression, angleMode = "deg") {
  const tokens = tokenize(expression);
  let position = 0;

  const peek = () => tokens[position];
  const next = () => tokens[position++];
  const startsOperand = (token) =>
    token !== undefined && (token.type === "number" || token.type === "function" || token.type === "(");

  function parseSum() {
    let value = parseProduct();
    while (peek() && (peek().type === "+" || peek().type === "-")) {
      const operator = next().type;
      const right = parseProduct();
      value = operator === "+" ? value + right : value - right;
    }
    return value;
  }

  function parseProduct() {
    let value = parseUnary();
    for (;;) {
      const token = peek();
      if (token && (token.type === "×" || token.type === "÷")) {
        next();
        const right = parseUnary();
        if (token.type === "÷" && right === 0) throw new Error("Division by zero");
        value = token.type === "×" ? value * right : value / right;
      } else if (startsOperand(token)) {
        value *= parseUnary();
      } else {
        return value;
      }
    }
  }

  function parseUnary() {
    const token = peek();
    if (token && (token.type === "-" || token.type === "+")) {
      next();
      const value = parseUnary();
      return token.type === "-" ? -value : value;
    }
    return parsePower();
  }

  function parsePower() {
    const base = parsePostfix();
    if (peek() && peek().type === "^") {
      next();
      return base ** parseUnary();
    }
    return base;
  }

  function parsePostfix() {
    let value = parsePrimary();
    while (peek() && (peek().type === "!" || peek().type === "%")) {
      value = next().type === "!" ? factorial(value) : value / 100;
    }
    return value;
  }

  function parsePrimary() {
    const token = next();
    if (!token) throw new Error("Unexpected end of expression");

    if (token.type === "number") return token.value;
    if (token.type === "function") return applyFunction(token.value, parsePrimary(), angleMode);
    if (token.type === "(") {
      const value = parseSum();
      if (peek() && peek().type === ")") {
        next();
      } else if (peek()) {
        throw new Error("Expected )");
      }
      return value;
    }
    throw new Error(`Unexpected ${token.type}`);
  }

  if (tokens.length === 0) throw new Error("Empty expression");
  const result = parseSum();
  if (position < tokens.length) throw new Error(`Unexpected ${peek().type}`);
  if (!Number.isFinite(result)) throw new Error("Result is not a finite number");
  return result;
}

function formatNumber(value) {
  if (!Number.isFinite(value)) throw new Error("Result is not a finite number");
  if (value === 0) return "0";

  const rounded = Number(value.toPrecision(12));
  const size = Math.abs(rounded);
  if (size >= 1e15 || size < 1e-9) {
    // "1.5e+20" becomes "1.5E20" and "2e-10" becomes "2E-10"; the tokenizer reads both back.
    return rounded.toExponential().replace("e+", "E").replace("e", "E");
  }
  return String(rounded);
}

// ---------------------------------------------------------------------------
// Calculator state and input rules (no DOM)
// ---------------------------------------------------------------------------

function createCalculator() {
  const state = {
    expression: "",
    justEvaluated: false,
    error: false,
    memory: 0,
    angleMode: "deg",
    second: false,
  };

  const lastChar = () => state.expression.slice(-1);
  const endsWithOperand = () => /[\d.)πe!%]$/.test(state.expression);
  const endsWithClosedOperand = () => /[)πe!%]$/.test(state.expression);
  const openParentheses = () =>
    (state.expression.match(/\(/g) || []).length - (state.expression.match(/\)/g) || []).length;
  const currentNumber = () => (/(\d*\.?\d*(E[+-]?\d*)?)$/.exec(state.expression) || [""])[0];
  const trimTrailingOperators = (expression) => expression.replace(/[+\-×÷^]+$/, "");

  function startsNewValue(text) {
    return /^[\d.(πe]/.test(text) || FUNCTION_NAMES.some((fn) => text.startsWith(fn));
  }

  function resetIfNeeded(text) {
    if (state.error) {
      state.expression = "";
      state.error = false;
    }
    if (state.justEvaluated && startsNewValue(text)) state.expression = "";
    state.justEvaluated = false;
  }

  function currentValue() {
    if (state.error || state.expression === "") return 0;
    return evaluate(trimTrailingOperators(state.expression), state.angleMode);
  }

  function fail() {
    state.expression = "";
    state.error = true;
    state.justEvaluated = false;
  }

  // Inserts a finished value (memory recall, random number).
  function insertValue(value) {
    resetIfNeeded("0");
    let text = value < 0 ? `(${formatNumber(value)})` : formatNumber(value);
    if (endsWithOperand()) text = `×${text}`;
    if (state.expression.length + text.length > MAX_EXPRESSION_LENGTH) return;
    state.expression += text;
  }

  function insert(text) {
    resetIfNeeded(text);
    if (state.expression.length + text.length > MAX_EXPRESSION_LENGTH) return;

    const last = lastChar();

    if (/^\d$/.test(text)) {
      if (endsWithClosedOperand()) state.expression += "×";
      state.expression += text;
      return;
    }

    if (text === ".") {
      const number = currentNumber();
      if (number.includes(".") || number.includes("E")) return;
      if (endsWithClosedOperand()) state.expression += "×";
      state.expression += /\d$/.test(state.expression) ? "." : "0.";
      return;
    }

    if (text === "E") {
      if (/\d$/.test(state.expression) && !currentNumber().includes("E")) state.expression += "E";
      return;
    }

    if (text === ")") {
      if (openParentheses() > 0 && endsWithOperand()) state.expression += ")";
      return;
    }

    if (text === "!" || text === "%") {
      if (endsWithOperand()) state.expression += text;
      return;
    }

    if (text === "-") {
      // A minus is also a sign: "2×-3", "(-3", "1E-3".
      if (last === "-" || last === "+") state.expression = state.expression.slice(0, -1);
      state.expression += "-";
      return;
    }

    // "+", "×", "÷", "^", "^2", "^3": they need a left operand.
    if (BINARY_OPERATORS.includes(text[0])) {
      if (/[(E]$/.test(state.expression)) return;
      while (BINARY_OPERATORS.includes(lastChar())) {
        state.expression = state.expression.slice(0, -1);
      }
      if (state.expression === "") state.expression = "0";
      state.expression += text;
      return;
    }

    // "(", constants, functions, "e^", "10^" and "2^".
    if (/E$/.test(state.expression)) return;
    if (/^\d/.test(text) && endsWithOperand()) state.expression += "×";
    state.expression += text;
  }

  function clear() {
    state.expression = "";
    state.error = false;
    state.justEvaluated = false;
  }

  function backspace() {
    if (state.error || state.justEvaluated) {
      clear();
      return;
    }
    const name = FUNCTION_NAMES.find((fn) => state.expression.endsWith(`${fn}(`));
    state.expression = state.expression.slice(0, name ? -(name.length + 1) : -1);
  }

  function equals() {
    if (state.error || state.expression === "") return;
    try {
      state.expression = formatNumber(currentValue());
      state.justEvaluated = true;
    } catch {
      fail();
    }
  }

  // +/- and 1/x work on the value of the whole expression, like a pocket calculator.
  function transform(fn) {
    if (state.error) return;
    try {
      state.expression = formatNumber(fn(currentValue()));
      state.justEvaluated = true;
    } catch {
      fail();
    }
  }

  function memoryUpdate(sign) {
    try {
      const value = currentValue();
      state.memory += sign * value;
      if (state.expression !== "") state.expression = formatNumber(value);
      state.justEvaluated = true;
    } catch {
      // An unfinished expression leaves the memory unchanged.
    }
  }

  const actions = {
    clear,
    backspace,
    equals,
    negate: () => transform((x) => -x),
    reciprocal: () => transform((x) => {
      if (x === 0) throw new Error("Division by zero");
      return 1 / x;
    }),
    "memory-clear": () => { state.memory = 0; },
    "memory-add": () => memoryUpdate(1),
    "memory-subtract": () => memoryUpdate(-1),
    "memory-recall": () => insertValue(state.memory),
    random: () => insertValue(Math.floor(Math.random() * 1000)),
    second: () => { state.second = !state.second; },
    angle: () => { state.angleMode = state.angleMode === "deg" ? "rad" : "deg"; },
  };

  return {
    state,
    insert,
    run(action) {
      if (actions[action]) actions[action]();
    },
    displayText() {
      if (state.error) return "Error";
      return state.expression === "" ? "0" : state.expression;
    },
  };
}

// ---------------------------------------------------------------------------
// Browser wiring
// ---------------------------------------------------------------------------

function mountCalculator() {
  const calculator = createCalculator();
  const display = document.getElementById("display");
  const angleIndicator = document.getElementById("angle-indicator");
  const memoryIndicator = document.getElementById("memory-indicator");
  const angleKey = document.getElementById("angle-key");
  const secondKey = document.getElementById("second-key");
  const secondKeys = [...document.querySelectorAll("[data-second]")];
  const clearKey = document.getElementById("clear-key");

  secondKeys.forEach((button) => {
    button.dataset.first = button.dataset.insert;
    button.dataset.firstLabel = button.innerHTML;
  });

  function fitDisplay() {
    display.style.fontSize = "";
    let size = parseFloat(getComputedStyle(display).fontSize);
    const minimum = size * 0.45;
    while (display.scrollWidth > display.clientWidth && size > minimum) {
      size -= 2;
      display.style.fontSize = `${size}px`;
    }
    display.scrollLeft = display.scrollWidth;
  }

  function render() {
    const { state } = calculator;
    display.value = calculator.displayText();
    angleIndicator.textContent = state.angleMode === "deg" ? "Deg" : "Rad";
    angleKey.textContent = state.angleMode === "deg" ? "Rad" : "Deg";
    memoryIndicator.hidden = state.memory === 0;

    const canDelete = state.expression !== "" && !state.justEvaluated;
    clearKey.textContent = canDelete ? "C" : "AC";
    clearKey.setAttribute("aria-label", canDelete ? "Delete last" : "All clear");

    secondKey.classList.toggle("is-active", state.second);
    secondKey.setAttribute("aria-pressed", String(state.second));
    secondKeys.forEach((button) => {
      button.dataset.insert = state.second ? button.dataset.second : button.dataset.first;
      button.innerHTML = state.second ? button.dataset.secondLabel : button.dataset.firstLabel;
    });
    fitDisplay();
  }

  document.querySelector(".keypad").addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button) return;
    if (button === clearKey) {
      calculator.run(clearKey.textContent === "C" ? "backspace" : "clear");
    } else if (button.dataset.action) {
      calculator.run(button.dataset.action);
    } else {
      calculator.insert(button.dataset.insert);
    }
    render();
  });

  const keyMap = { "*": "×", x: "×", "/": "÷", p: "π", ",": "." };
  document.addEventListener("keydown", (event) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const { key } = event;

    if (key === "Enter" || key === "=") {
      calculator.run("equals");
    } else if (key === "Backspace") {
      calculator.run("backspace");
    } else if (key === "Escape" || key === "Delete") {
      calculator.run("clear");
    } else if (/^[\d.+\-^%!()e]$/.test(key)) {
      calculator.insert(key);
    } else if (keyMap[key]) {
      calculator.insert(keyMap[key]);
    } else {
      return;
    }
    event.preventDefault();
    render();
  });

  window.addEventListener("resize", fitDisplay);
  render();
}

if (typeof document !== "undefined") {
  mountCalculator();
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { tokenize, evaluate, formatNumber, factorial, createCalculator };
}
