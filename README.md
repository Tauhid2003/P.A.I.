# P.A.I. — Personal Artificial Intelligence

A clean, modular desktop application for running local [Ollama](https://ollama.com/) models (`Llama 3.2`, `Qwen 2.5`, `Gemma`, `CodeLlama`, etc.) with zero telemetry and 100% local data privacy.

![App Icon](assets/app_icon.jpg)

---

## Key Features

- **Local Ollama Integration**: Connects directly to local Ollama engines (`127.0.0.1:11434`) with automatic engine startup detection and model listing.
- **IndexedDB Storage**: Built on native browser `IndexedDB` for fast, asynchronous, and scalable storage of chats, message history, memory bank, and app settings (replacing synchronous LocalStorage limits).
- **AI Director Model**: Uses a lightweight background Ollama model (Director Model) for dynamic memory and context extraction, eliminating fragile regex rules.
- **Modular Component Architecture**: Decoupled, single-responsibility ES modules (`chat`, `memory`, `ollama`, `director`, `db`, `theme`, `canvas`).
- **Clean Typography & Reading Experience**: High-legibility standard typography (`Inter`, system UI font stack) tailored for long reading sessions and code blocks.
- **Persistent Long-Term Memory**: Automatic context extraction and persistent fact storage across sessions.
- **Air-Gapped Privacy**: Runs 100% locally on your hardware. Zero external network tracking or telemetry.
- **Voice & Accessibility**: Web Speech API dictation and customizable local Text-to-Speech playback.

---

## Codebase Architecture

```
src/
├── index.html        # App layout and entry markup
├── styles.css        # Responsive glassmorphism design system & standard typography
└── modules/
    ├── app.js        # Main initialization & DOM event binding
    ├── db.js         # Native IndexedDB database manager & legacy data migration
    ├── chat.js       # Chat sessions, streaming buffer & Markdown/KaTeX renderer
    ├── director.js   # AI Director micro-model context extraction engine
    ├── memory.js     # Memory bank UI & prompt context builder
    ├── ollama.js     # Ollama API client & model management
    ├── theme.js      # Theme switcher (Cyan, Matrix, Violet, Amber)
    └── canvas.js     # 2D Canvas neural brain signal visualizer
```

---

## Getting Started

### Prerequisites

1. Install [Node.js](https://nodejs.org/) (v18 or newer).
2. Install [Ollama](https://ollama.com/) locally and pull a model of your choice:
   ```bash
   ollama pull llama3.2
   ```

### Quick Setup

1. Clone the repository:
   ```bash
   git clone https://github.com/Tauhid2003/P.A.I..git
   cd P.A.I.
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Launch the application:
   ```bash
   npm start
   ```

---

## Community & Acknowledgments

Special thanks to [RaSan147](https://github.com/RaSan147) and the [VoiceAI-Asuna](https://github.com/RaSan147/VoiceAI-Asuna) project for feedback and recommendations on migrating context extraction from regex matching to a dedicated AI Director model architecture.

---

## License

Distributed under the [MIT License](LICENSE).
