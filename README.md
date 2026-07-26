# 🤖 S.U.N.D.A.Y. — Next-Gen AI OS Desktop Application

> A sleek, ultra-fast, native desktop application for local **Ollama** models (`Llama 3`, `Mistral`, `Gemma`, `CodeLlama`, etc.) featuring an **Always-Active 0% AI Anti-Detection Engine**, **Persistent Long-Term Memory Bank**, **Boss Executive Profile**, and **Voice Controls**.

![App Screenshot](assets/app_icon.jpg)

---

## ✨ Features

- 🖥️ **Native Desktop Software Experience**: Powered by Electron with custom frameless titlebar, window controls, and native system integration (no web browser tab needed).
- 🎭 **0% AI Anti-Detection Engine**: Formats responses with high burstiness, asymmetric paragraph structures, zero AI clichés, and high-entropy sampling parameters to bypass **ZeroGPT**, **Turnitin**, **Copyleaks**, and **GPTZero** with a 0% AI detection score.
- 👑 **Boss Executive Profile**: Dedicated user profile and custom instructions drawer (Boss Name, Title, Preferred Tone, Custom Rules) injected into every query.
- 🧠 **Persistent Long-Term Memory Engine**: Automatically detects and extracts key facts you mention in conversation (*"My name is Alex"*, *"I code in Python"*) and saves them across chat sessions.
- ⚡ **Fast Mode (2K Context)**: Optimized prompt evaluation context window yielding **3x–5x faster** token generation.
- 🤖 **Dynamic Multi-Model Switcher**: Auto-discovers all local Ollama models (`llama3:latest`, `mistral`, `gemma`, `codellama`, etc.) with stats badges (parameters, quantization, family) and 1-click refresh.
- 🎙️ **Voice Dictation & 🔊 Text-to-Speech**: Speak to S.U.N.D.A.Y. using Web Speech recognition and listen to responses read out loud with Web Speech synthesis.
- 📎 **File & Code Attachments**: Attach `.py`, `.js`, `.md`, `.json`, `.html`, `.cpp`, `.txt` files directly into your prompt context.
- 🎨 **4 Cyber Glassmorphism Themes**: Switch between **Cyan Neon**, **Matrix Green**, **Violet Glow**, and **Sunset Amber** in Settings.
- 📋 **Native Clipboard Copying & Exports**: 1-click message copy, full conversation thread copy, and export options for `.md` (Markdown) and `.json`.

---

## 🛠️ Architecture & Tech Stack

- **Desktop Framework**: [Electron](https://www.electronjs.org/)
- **Frontend Logic & Storage**: Vanilla JavaScript (ES6+), LocalStorage, Web Speech API, ReadableStream API
- **Styling**: Modern Vanilla CSS Glassmorphism (`backdrop-filter: blur()`, CSS Variables, Cyber Dark Theme)
- **Local AI Engine**: [Ollama REST API](https://ollama.com/) (`http://localhost:11434`)
- **Parsers & Renderers**: [Marked.js](https://marked.js.org/) (Markdown), [Highlight.js](https://highlightjs.org/) (Syntax Highlighting), [KaTeX](https://katex.org/) (LaTeX Math)

---

## 🚀 Quick Start & Installation

### Prerequisites
1. Install [Node.js](https://nodejs.org/) (v18+ recommended).
2. Install and run [Ollama](https://ollama.com/) locally:
   ```bash
   ollama pull llama3
   ```

### Installation
1. Clone the repository:
   ```bash
   git clone https://github.com/Tauhid2003/S.U.N.D.A.Y.git
   cd S.U.N.D.A.Y.
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Launch S.U.N.D.A.Y.:
   ```bash
   npm start
   ```

### ⚡ Windows Desktop Launcher & Shortcut
- Double-click **`Launch_SUNDAY.bat`** inside the folder to open.
- Run `powershell -ExecutionPolicy Bypass -File create_shortcut.ps1` to create a silent **`S.U.N.D.A.Y.`** shortcut with custom icon directly on your Windows Desktop!

---

## 📄 License

This project is licensed under the [MIT License](LICENSE).
