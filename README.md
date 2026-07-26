# 🤖 P.A.I. — Personal Artificial Intelligence OS

> **P.A.I. (Personal Artificial Intelligence)** — A sleek, ultra-fast, native desktop application for local **Ollama** models (`Llama 3.2`, `Llama 3`, `Qwen 2.5`, `Gemma`, `CodeLlama`, etc.) featuring an **Auto-Starting Local Engine**, **Live Cybernetic Neural Brain Signal Canvas**, **Always-Active 0% AI Anti-Detection Engine**, **Hardware Telemetry & Model Recommender**, **AI Persona & Identity Customizer**, **Persistent Long-Term Memory Bank**, **Boss Executive Profile**, and **100% Air-Gapped Local Privacy**.

![App Logo](assets/app_icon.jpg)

---

## 📊 Project Metrics & Codebase Stats

- **Total Production Code**: **3,011+ Lines of Code (LOC)**
- **Core Source Files**: Modular architecture (`main.js`, `preload.js`, `src/app.js`, `src/index.html`, `src/styles.css`, `src/memory_store.js`)
- **System Creator & Architect**: **Shaik Tauhidur Rahman (Tauhid)** — Senior EEE Student at AIUB, Executive of AIUB R&D Club | [🌐 Portfolio Website](https://www.strtauhid.app)

| Module File | Description |
| :--- | :--- |
| ⚡ `src/app.js` | Core UI Logic, Neural Canvas, Memory & Ollama Stream Engine |
| 🎨 `src/styles.css` | Cyber Glassmorphism Design System & Ambient Animations |
| 📄 `src/index.html` | Semantic App Layout & Ergonomic Modals |
| 🖥️ `main.js` | Electron Main Process, Auto Ollama Engine Launcher & Window Control |
| 🧠 `src/memory_store.js` | Persistent Fact Extraction & Long-Term Memory Store |
| 🔌 `preload.js` | Secure Electron Preload Context Bridge |

---

## ✨ Features & System Capabilities

- 🖥️ **Native Desktop Software Experience**: Powered by Electron with custom frameless titlebar, native window controls (`minimize`, `maximize`, `close`), and native clipboard/IPC integration.
- ⚡ **Auto-Starting Local Ollama Engine**: Automatically detects, boots, and connects to your local Ollama daemon (`http://127.0.0.1:11434`) on launch with 1-click fallback buttons.
- 🧠 **Live Cybernetic Neural Brain Signal Canvas**: HTML5 2D Canvas ambient animation featuring 3 rotating oscilloscope EEG wave rings and 22 synaptic spark particles that pulse rapidly when thinking or streaming.
- 💻 **Hardware Telemetry & Auto Model Recommender**: Automatically queries system RAM, CPU cores, and GPU VRAM via PowerShell IPC and recommends optimal models (`llama3.2:3b`, `llama3.2:1b`, `qwen2.5:3b`, `llama3:latest`, `llama3.1:70b`) with terminal pull commands.
- 🎭 **0% AI Anti-Detection Engine**: Enforces asymmetric sentence burstiness, zero greetings/closings, zero paragraph prefixes, banned AI clichés (*realm, seamless, imagine, fabric of, novel paradigm*), and high-entropy token sampling (`temperature: 0.98`, `top_k: 80`, `top_p: 0.95`, `repeat_penalty: 1.25`) to achieve 0% AI detection across **ZeroGPT**, **Turnitin**, **Copyleaks**, and **GPTZero**.
- 🤖 **AI Persona & Identity Customizer**: Fully customizable assistant name (`S.U.N.D.A.Y.`, `P.A.I.`, `J.A.R.V.I.S.`, `F.R.I.D.A.Y.`), operating mindsets (*Cyberpunk AI OS*, *Chief of Staff*, *Academic Scholar*, *Master Engineer*), and persona directives.
- 🛡️ **100% Air-Gapped Local Privacy**: 0 bytes leave your PC. Full air-gapped local execution ensuring 100% security for sensitive data, files, and code.
- 👑 **Boss Executive Profile**: Dedicated user profile drawer (Boss Name, Role, Tone, Guidelines) injected into prompt context.
- 🧠 **Persistent Memory Bank**: Automatically detects, extracts, and remembers key user facts across sessions with full manual control.
- 🎙️ **Voice Dictation & 🔊 TTS Customization**: Mic dictation via Web Speech API + custom TTS Voice selection, speed slider (`0.5x–2.0x`), pitch slider (`0.5–1.5`), and live test.
- ⚡ **Fast Mode (2K Context)**: 1-click toggle for fast prompt evaluation yielding **3x–5x faster** token generation speeds.
- 🎨 **4 Cyber Glassmorphism Themes**: Switch between **Cyan Neon**, **Matrix Green**, **Violet Glow**, and **Sunset Amber** in Settings.
- 📋 **Native Clipboard & Markdown Exports**: 1-click message copy, thread copy, and export options for `.md` (Markdown) and `.json`.

---

## 🛠️ Architecture & Tech Stack

- **Desktop Framework**: [Electron](https://www.electronjs.org/) (v34+)
- **Frontend Logic & Storage**: Vanilla JavaScript (ES6+), LocalStorage, HTML5 2D Canvas API, Web Speech API, ReadableStream API
- **Styling**: Vanilla CSS Glassmorphism (`backdrop-filter: blur()`, CSS Variables, Cyber Dark Theme)
- **Local AI Engine**: [Ollama REST API](https://ollama.com/) (`http://127.0.0.1:11434`)
- **Parsers & Renderers**: [Marked.js](https://marked.js.org/) (Markdown), [Highlight.js](https://highlightjs.org/) (Syntax Highlighting), [KaTeX](https://katex.org/) (LaTeX Math)

---

## 🚀 Quick Start & Installation

### Prerequisites
1. Install [Node.js](https://nodejs.org/) (v18+ recommended).
2. Install [Ollama](https://ollama.com/) locally and pull a model:
   ```bash
   ollama pull llama3
   ```

### Installation
1. Clone the repository:
   ```bash
   git clone https://github.com/Tauhid2003/P.A.I..git
   cd P.A.I.
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Launch P.A.I.:
   ```bash
   npm start
   ```

### ⚡ Silent Windows Launcher & Desktop Shortcut
- Double-click **`Launch_PAI.bat`** (or `Launch_PAI.vbs`) to launch silently without any console window.
- Run `powershell -ExecutionPolicy Bypass -File create_shortcut.ps1` to create a single silent desktop shortcut!

---

## 👨‍💻 System Creator & Developer Profile

- **Creator**: **Shaik Tauhidur Rahman (Tauhid)**
- **Role**: Electrical & Electronic Engineering (EEE) Senior at AIUB | Executive of AIUB R&D Club
- **Specializations**: Edge AI, Cyber-Physical Systems, Embedded Hardware & Digital Twins
- **Portfolio Website**: [https://www.strtauhid.app](https://www.strtauhid.app)
- **GitHub**: [@Tauhid2003](https://github.com/Tauhid2003)
- **LinkedIn**: [Shaik Tauhidur Rahman](https://www.linkedin.com/in/shaik-tauhidur-rahman)

---

## 📄 License

This project is licensed under the [MIT License](LICENSE).
