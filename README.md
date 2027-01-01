# 🧮 JavaScript Calculator Website

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat-square&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-ES2020-F7DF1E?style=flat-square&logo=javascript&logoColor=black)
![No eval](https://img.shields.io/badge/eval-not%20used-blueviolet?style=flat-square)
![Dependencies](https://img.shields.io/badge/dependencies-none-lightgrey?style=flat-square)
![License](https://img.shields.io/badge/license-MIT-green?style=flat-square)

**JavaScript Calculator Website** is a basic and **scientific calculator** in plain **HTML, CSS and JavaScript**, styled after the phone calculator everyone knows. On a phone held upright it is a simple four-function calculator. Turn the phone sideways, or open it in a wide desktop window, and 30 scientific keys appear: trigonometry, logarithms, powers, roots, factorial, memory and more. Expressions are read by a small built-in parser, so the app **never uses `eval()`**, and there is no framework, no build step and no dependency.

![Scientific calculator on desktop](./screenshots/desktop-scientific.webp)

## 📑 Table of Contents

- [Features](#-features)
- [Screenshots](#-screenshots)
- [Keys](#-keys)
- [Keyboard Shortcuts](#-keyboard-shortcuts)
- [How the Expression Is Read](#-how-the-expression-is-read)
- [Getting Started](#-getting-started)
- [Project Structure](#-project-structure)
- [Tech Stack](#-tech-stack)
- [Contributing](#-contributing)
- [License](#-license)
- [Connect with Me](#-connect-with-me)

## ✨ Features

- ➕ **Whole expressions**: the display shows what you type (`12×sin(30)+√(16)`) and `=` works it out with the right order of operations.
- 🔬 **Scientific keys**: `sin`, `cos`, `tan`, their hyperbolic versions, `ln`, `log₁₀`, `x²`, `x³`, `xʸ`, `eˣ`, `10ˣ`, `√x`, `∛x`, `|x|`, `x!`, `1/x`, `π`, `e`, `EE` and `Rand`.
- 🔁 **2nd functions**: `2nd` switches to `sin⁻¹`, `cos⁻¹`, `tan⁻¹`, `sinh⁻¹`, `cosh⁻¹`, `tanh⁻¹`, `2ˣ` and `log₂`; the key stays lit while it is on.
- 📐 **Degrees or radians**: the `Rad`/`Deg` key switches the angle unit and the top-left corner of the display shows the current one.
- 💾 **Memory**: `m+` and `m-` add the current value to memory or take it away, `mr` inserts it and `mc` clears it. An `M` appears on the display while the memory is not zero.
- ✖️ **Implicit multiplication**: `2π`, `2(3+4)` and `3sin(30)` work without a `×`. Parentheses you forget to close are closed for you.
- 🔢 **Clean numbers**: results are rounded to 12 significant digits (`sin(30)` is `0.5`, not `0.49999999999999994`), and very large or tiny numbers use E notation (`1.5E20`).
- 🚫 **Friendly errors**: dividing by zero, `√(-1)`, `ln(0)`, `tan(90)` in degrees or `2.5!` show `Error`, and the next key starts fresh.
- 🔄 **Keep going after `=`**: an operator continues from the result, a digit starts a new calculation.
- ⌫ **C and AC**: while you type, the top-left key is `C` and deletes the last character (or a whole `sin(`). After `=` it turns back into `AC`.
- ⌨️ **Keyboard support** for digits, operators, parentheses, `Enter`, `Backspace` and `Esc` (see the [table](#-keyboard-shortcuts)).
- 📱 **Responsive**: full-screen keypad on phones, scientific keypad in landscape and on desktop windows at least 1000 × 600 px, and long expressions shrink to fit.
- 🔒 **No `eval()`**: a tokenizer and a recursive-descent parser accept only calculator input.
- ✅ **Tested**: 14 Node tests cover the parser and the key rules.

## 📸 Screenshots

All screenshots were taken from the running app in a headless Chrome browser.

### 💻 Desktop

| ✏️ Typing an expression | ✅ Result |
| :---: | :---: |
| ![Typing 12×sin(30)+√(16)](./screenshots/desktop-scientific.webp) | ![Result 10](./screenshots/desktop-result.webp) |
| 🔁 **2nd functions, radians and memory** | 🪟 **Narrower window: basic keypad** |
| ![2nd functions on, Rad mode, M indicator](./screenshots/desktop-second-functions.webp) | ![Basic keypad in a 900 px window](./screenshots/desktop-compact.webp) |

### 📱 Mobile

| Portrait: expression | Portrait: result |
| :---: | :---: |
| <img src="./screenshots/mobile-expression.webp" alt="Mobile: 750×15%" width="240"> | <img src="./screenshots/mobile-result.webp" alt="Mobile: result 112.5" width="240"> |

**Landscape: scientific keypad**

![Mobile landscape with the scientific keypad](./screenshots/mobile-landscape.webp)

## 🔘 Keys

| Key | What it does | Example |
| --- | --- | --- |
| `+` `−` `×` `÷` | The four operations; `×` and `÷` go first | `2+3×4` = `14` |
| `%` | Divides the number before it by 100 | `750×15%` = `112.5` |
| `+/-` | Changes the sign of the current value | `9` → `-9` |
| `( )` | Groups part of the expression | `(2+3)×4` = `20` |
| `x²` `x³` `xʸ` | Powers (`^` is right-associative) | `2^3^2` = `512` |
| `eˣ` `10ˣ` (`2ˣ`) | Powers of e, 10 or 2 | `10^2` = `100` |
| `√x` `∛x` | Square and cube roots | `√(16)` = `4` |
| `1/x` | Reciprocal of the current value | `4` → `0.25` |
| `\|x\|` | Absolute value | `abs(-7)` = `7` |
| `ln` `log₁₀` (`log₂`) | Logarithms | `log(1000)` = `3` |
| `x!` | Factorial of a whole number from 0 to 170 | `5!` = `120` |
| `sin` `cos` `tan` | Trigonometry in the current angle unit | `sin(30)` = `0.5` |
| `sinh` `cosh` `tanh` | Hyperbolic functions | `sinh(1)` = `1.17520119364` |
| `2nd` | Swaps in the inverse functions, `2ˣ` and `log₂` | `sin⁻¹(1)` = `90` |
| `Rad` / `Deg` | Switches between radians and degrees | `sin(π÷2)` = `1` in Rad |
| `π` `e` | Constants | `2π` = `6.28318530718` |
| `EE` | Times ten to the power of | `1E3+1` = `1001` |
| `Rand` | Inserts a random whole number from 0 to 999 | |
| `mc` `m+` `m-` `mr` | Memory clear, add, subtract, recall | |
| `C` / `AC` | Delete the last character / clear everything | |

## ⌨️ Keyboard Shortcuts

| Key | Action |
| --- | --- |
| `0`–`9`, `.` or `,` | Digits and decimal point |
| `+` `-` `*` `/` (or `x`) | Operators |
| `^`, `%`, `!` | Power, percent, factorial |
| `(` `)` | Parentheses |
| `e`, `p` | The constants e and π |
| `Enter` or `=` | Calculate |
| `Backspace` | Delete the last character |
| `Esc` or `Delete` | Clear everything |

## 🧠 How the Expression Is Read

`src/js/script.js` turns the display text into tokens (numbers, function names, operators) and evaluates them with a recursive-descent parser. Precedence from lowest to highest:

| Level | Operators |
| :---: | --- |
| 1 | `+` `-` |
| 2 | `×` `÷` and implicit multiplication |
| 3 | unary `-` and `+` |
| 4 | `^` (right-associative, so `2^3^2` = `2^9`) |
| 5 | postfix `!` and `%` |
| 6 | numbers, constants, functions, `( … )` |

Anything the tokenizer does not know is rejected, so the display can never run code.

## 🚀 Getting Started

### 1️⃣ Clone the repository

```bash
git clone https://github.com/Iqbolshoh/javascript-calculator-website.git
cd javascript-calculator-website
```

### 2️⃣ Open it

Open `index.html` in any modern browser, or serve the folder:

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

### 3️⃣ Run the tests (optional)

With Node.js 18 or newer:

```bash
node --test
```

## 📁 Project Structure

```
javascript-calculator-website/
├── index.html                 # Calculator markup: display, scientific and basic keypads
├── favicon.ico
├── src/
│   ├── css/styles.css         # Layout, key colours and responsive breakpoints
│   └── js/script.js           # Tokenizer, parser, calculator state and key/keyboard wiring
├── tests/calculator.test.js   # Node tests for the parser and the key rules
├── screenshots/               # README screenshots (WebP)
├── LICENSE
└── README.md
```

## 🛠 Tech Stack

- **HTML5** for the structure
- **CSS3** (grid, custom properties, media queries) for the layout
- **Vanilla JavaScript** for the parser and the UI
- **Node.js test runner** (`node --test`) for the tests

## 🤝 Contributing

Contributions are welcome. Fork the repository, create a branch, make your change (run `node --test` if you touch `script.js`) and open a pull request.

## 📜 License

This project is released under the [MIT License](./LICENSE).

## 📬 Connect with Me

💬 I love meeting new people and talking about tech, business and creative ideas. You can reach me on any of these platforms:

<div align="center">

[![Website](https://img.shields.io/badge/Website-4285F4?style=for-the-badge&logo=googlechrome&logoColor=white)](https://iqbolshoh.uz)
[![Gmail](https://img.shields.io/badge/Gmail-EA4335?style=for-the-badge&logo=gmail&logoColor=white)](mailto:iilhomjonov777@gmail.com)
[![GitHub](https://img.shields.io/badge/GitHub-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/iqbolshoh)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-0A66C2?style=for-the-badge&logo=linkedin&logoColor=white)](https://linkedin.com/in/iqbolshoh)
[![Telegram](https://img.shields.io/badge/Telegram-26A5E4?style=for-the-badge&logo=telegram&logoColor=white)](https://t.me/+998997799333)
[![WhatsApp](https://img.shields.io/badge/WhatsApp-25D366?style=for-the-badge&logo=whatsapp&logoColor=white)](https://wa.me/998997799333)
[![Instagram](https://img.shields.io/badge/Instagram-E4405F?style=for-the-badge&logo=instagram&logoColor=white)](https://instagram.com/iqbolshoh.dev)
[![X](https://img.shields.io/badge/X-000000?style=for-the-badge&logo=x&logoColor=white)](https://x.com/iqbolshoh_dev)
[![YouTube](https://img.shields.io/badge/YouTube-FF0000?style=for-the-badge&logo=youtube&logoColor=white)](https://www.youtube.com/@iqbolshoh_dev)

</div>
