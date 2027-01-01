"use strict";

// Run with: node --test
const test = require("node:test");
const assert = require("node:assert/strict");
const { evaluate, formatNumber, createCalculator } = require("../src/js/script.js");

const calc = (expression, angleMode) => formatNumber(evaluate(expression, angleMode));

function press(...keys) {
  const calculator = createCalculator();
  for (const key of keys) {
    if (key.startsWith("@")) calculator.run(key.slice(1));
    else calculator.insert(key);
  }
  return calculator;
}

test("basic arithmetic follows the order of operations", () => {
  assert.equal(calc("2+3×4"), "14");
  assert.equal(calc("(2+3)×4"), "20");
  assert.equal(calc("10÷4"), "2.5");
  assert.equal(calc("0.1+0.2"), "0.3");
  assert.equal(calc("2-3-4"), "-5");
});

test("powers, roots and postfix operators", () => {
  assert.equal(calc("2^3^2"), "512");
  assert.equal(calc("-2^2"), "-4");
  assert.equal(calc("2^-1"), "0.5");
  assert.equal(calc("√(16)"), "4");
  assert.equal(calc("∛(27)"), "3");
  assert.equal(calc("5!"), "120");
  assert.equal(calc("50%"), "0.5");
  assert.equal(calc("200+10%"), "200.1");
  assert.equal(calc("abs(-7)"), "7");
});

test("trigonometry in degrees and radians", () => {
  assert.equal(calc("sin(30)"), "0.5");
  assert.equal(calc("cos(90)"), "0");
  assert.equal(calc("sin(180)"), "0");
  assert.equal(calc("tan(45)"), "1");
  assert.throws(() => evaluate("tan(90)"));
  assert.equal(calc("sin(π÷2)", "rad"), "1");
  assert.equal(calc("sin⁻¹(1)"), "90");
  assert.equal(calc("sinh(1)"), "1.17520119364");
  assert.equal(calc("tanh⁻¹(0)"), "0");
});

test("logarithms, constants, implicit multiplication and EE", () => {
  assert.equal(calc("ln(e)"), "1");
  assert.equal(calc("log(1000)"), "3");
  assert.equal(calc("log₂(8)"), "3");
  assert.equal(calc("2π"), "6.28318530718");
  assert.equal(calc("2(3+4)"), "14");
  assert.equal(calc("1E3+1"), "1001");
  assert.equal(calc("2.5E-3"), "0.0025");
  assert.equal(calc("e^0"), "1");
  assert.equal(calc("10^2"), "100");
  assert.equal(calc("(2+3"), "5");
});

test("invalid input is an error, never code", () => {
  for (const bad of ["1÷0", "√(-1)", "ln(0)", "2.5!", "(-3)!", "171!", "1E", "alert(1)", "2+", "()", ""]) {
    assert.throws(() => evaluate(bad), bad);
  }
});

test("large and tiny results use E notation that can be read back", () => {
  assert.equal(formatNumber(1.5e20), "1.5E20");
  assert.equal(formatNumber(2e-10), "2E-10");
  assert.equal(calc("1.5E20×2"), "3E20");
});

test("typing a digit after = starts a new calculation", () => {
  const c = press("2", "+", "3", "@equals", "4");
  assert.equal(c.displayText(), "4");
});

test("an operator after = continues from the result", () => {
  const c = press("2", "+", "3", "@equals", "×", "2", "@equals");
  assert.equal(c.displayText(), "10");
});

test("operators replace each other and decimals stay valid", () => {
  assert.equal(press("5", "+", "×", "2").displayText(), "5×2");
  assert.equal(press("1", ".", "5", ".", "2").displayText(), "1.52");
  assert.equal(press(".", "5").displayText(), "0.5");
  assert.equal(press("2", "×", "-", "3", "@equals").displayText(), "-6");
});

test("+/- and 1/x act on the current value", () => {
  assert.equal(press("9", "@negate").displayText(), "-9");
  assert.equal(press("4", "@reciprocal").displayText(), "0.25");
  assert.equal(press("0", "@reciprocal").displayText(), "Error");
});

test("memory keys", () => {
  const c = press("5", "@memory-add", "3", "@memory-add", "1", "@memory-subtract", "@clear", "@memory-recall");
  assert.equal(c.displayText(), "7");
  c.run("memory-clear");
  assert.equal(c.state.memory, 0);
  const negative = press("4", "@memory-subtract", "@clear", "2", "+", "@memory-recall", "@equals");
  assert.equal(negative.displayText(), "-2");
});

test("angle mode switch", () => {
  const c = press("@angle", "sin(", "π", "÷", "2", ")", "@equals");
  assert.equal(c.state.angleMode, "rad");
  assert.equal(c.displayText(), "1");
});

test("errors clear on the next key", () => {
  const c = press("1", "÷", "0", "@equals");
  assert.equal(c.displayText(), "Error");
  c.insert("7");
  assert.equal(c.displayText(), "7");
});

test("backspace removes a whole function name", () => {
  const c = press("2", "+", "sin(", "@backspace");
  assert.equal(c.displayText(), "2+");
});
