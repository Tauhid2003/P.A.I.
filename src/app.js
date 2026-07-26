/**
 * S.U.N.D.A.Y. - Next-Gen AI OS Desktop Controller
 * Features: Boss Profile & Instructions, Voice STT/TTS, File Attachment, Speed Benchmarking, Markdown Export & Theme Switcher
 */

document.addEventListener('DOMContentLoaded', () => {
  const memoryStore = new window.MemoryStore();

  // Application State
  const state = {
    ollamaHost: (localStorage.getItem('ollama_host') || 'http://127.0.0.1:11434').replace('localhost', '127.0.0.1'),
    models: [],
    activeModel: localStorage.getItem('active_model') || '',
    chats: JSON.parse(localStorage.getItem('ollama_chats') || '[]'),
    activeChatId: null,
    temperature: parseFloat(localStorage.getItem('temperature') || '0.7'),
    systemPrompt: localStorage.getItem('system_prompt') || 'You are S.U.N.D.A.Y., a highly intelligent, fast, and helpful AI assistant.',
    fastMode: localStorage.getItem('fast_mode') !== 'false',
    humanizeMode: localStorage.getItem('humanize_mode') !== 'false',
    offlineMode: localStorage.getItem('offline_mode') !== 'false', // Default true for 100% security
    theme: localStorage.getItem('app_theme') || 'cyan',
    assistantName: localStorage.getItem('assistant_name') || 'S.U.N.D.A.Y.',
    assistantArchetype: localStorage.getItem('assistant_archetype') || 'Cyberpunk AI OS (High-tech, sharp, executive)',
    assistantPersonaPrompt: localStorage.getItem('assistant_persona_prompt') || 'You are S.U.N.D.A.Y., an advanced, highly capable AI assistant built with high precision, high efficiency, and seamless execution.',

    // TTS Voice State
    voiceURI: localStorage.getItem('tts_voice_uri') || '',
    voiceRate: parseFloat(localStorage.getItem('tts_voice_rate') || '1.0'),
    voicePitch: parseFloat(localStorage.getItem('tts_voice_pitch') || '1.0'),
    availableVoices: [],
    
    // Boss Profile & Custom Instructions State
    bossProfile: JSON.parse(localStorage.getItem('boss_profile') || JSON.stringify({
      name: 'Shaik Tauhidur Rahman (Tauhid)',
      role: 'Lead Architect & Executive',
      style: 'Executive & Direct (Concise, zero fluff)',
      instructions: 'Provide clean, direct executive answers without fluff.'
    })),

    attachedFiles: [],
    isGenerating: false,
    isListening: false,
    abortController: null,
    speechRecognition: null
  };

  // DOM Elements
  const el = {
    btnWinMin: document.getElementById('btn-win-min'),
    btnWinMax: document.getElementById('btn-win-max'),
    btnWinClose: document.getElementById('btn-win-close'),
    
    ollamaStatusDot: document.getElementById('ollama-status-dot'),
    modelDropdown: document.getElementById('model-select-dropdown'),
    btnRefreshModels: document.getElementById('btn-refresh-models'),
    modelInfoBadge: document.getElementById('model-info-badge'),
    btnSpeedToggle: document.getElementById('btn-speed-toggle'),
    btnHumanizeToggle: document.getElementById('btn-humanize-toggle'),
    currentModelIndicator: document.getElementById('current-model-indicator'),

    btnNewChat: document.getElementById('btn-new-chat'),
    chatHistoryList: document.getElementById('chat-history-list'),
    historySearchInput: document.getElementById('history-search-input'),

    activeChatTitle: document.getElementById('active-chat-title'),
    messagesViewport: document.getElementById('messages-viewport'),
    emptyState: document.getElementById('empty-state'),
    tokensSpeedBadge: document.getElementById('tokens-speed-badge'),
    
    chatTextarea: document.getElementById('chat-textarea'),
    btnSendMsg: document.getElementById('btn-send-msg'),
    btnStopStream: document.getElementById('btn-stop-stream'),

    btnAttachFile: document.getElementById('btn-attach-file'),
    fileInputHidden: document.getElementById('file-input-hidden'),
    attachedFilesContainer: document.getElementById('attached-files-container'),
    btnVoiceInput: document.getElementById('btn-voice-input'),

    btnCopyAll: document.getElementById('btn-copy-all'),
    btnSystemPrompt: document.getElementById('btn-system-prompt'),
    btnExportMd: document.getElementById('btn-export-md'),
    btnExportChat: document.getElementById('btn-export-chat'),
    btnClearChat: document.getElementById('btn-clear-chat'),

    // Boss Profile Modal
    btnOpenBossModal: document.getElementById('btn-open-boss-modal'),
    btnOpenBossHeader: document.getElementById('btn-open-boss-header'),
    btnCloseBossModal: document.getElementById('btn-close-boss-modal'),
    bossModal: document.getElementById('boss-modal'),
    bossNameBadge: document.getElementById('boss-name-badge'),
    bossInputName: document.getElementById('boss-input-name'),
    bossInputRole: document.getElementById('boss-input-role'),
    bossSelectStyle: document.getElementById('boss-select-style'),
    bossTextareaInstructions: document.getElementById('boss-textarea-instructions'),
    btnSaveBossProfile: document.getElementById('btn-save-boss-profile'),

    // Memory Modal
    btnOpenMemoryModal: document.getElementById('btn-open-memory-modal'),
    btnCloseMemoryModal: document.getElementById('btn-close-memory-modal'),
    memoryModal: document.getElementById('memory-modal'),
    memoryListContainer: document.getElementById('memory-list-container'),
    memoryCountBadge: document.getElementById('memory-count-badge'),
    inputNewMemory: document.getElementById('input-new-memory'),
    btnAddMemoryManual: document.getElementById('btn-add-memory-manual'),
    btnClearAllMemories: document.getElementById('btn-clear-all-memories'),

    // Settings Modal
    btnOpenSettingsModal: document.getElementById('btn-open-settings-modal'),
    btnCloseSettingsModal: document.getElementById('btn-close-settings-modal'),
    settingsModal: document.getElementById('settings-modal'),
    settingOllamaHost: document.getElementById('setting-ollama-host'),
    settingTemperature: document.getElementById('setting-temperature'),
    settingSystemPrompt: document.getElementById('setting-system-prompt'),
    tempValDisplay: document.getElementById('temp-val-display')
  };

  // Setup Marked Markdown Options with Highlight.js
  if (window.marked) {
    marked.setOptions({
      highlight: function(code, lang) {
        if (window.hljs) {
          const validLang = hljs.getLanguage(lang) ? lang : 'plaintext';
          return hljs.highlight(code, { language: validLang }).value;
        }
        return code;
      },
      breaks: true
    });
  }

  // Window Controls Integration
  if (window.electronAPI) {
    el.btnWinMin?.addEventListener('click', () => window.electronAPI.minimizeWindow());
    el.btnWinMax?.addEventListener('click', () => window.electronAPI.maximizeWindow());
    el.btnWinClose?.addEventListener('click', () => window.electronAPI.closeWindow());
  }

  // --- INITIALIZATION ---
  init();

  async function init() {
    try { applyTheme(state.theme); } catch (e) { console.warn('applyTheme error:', e); }
    try { setupEventListeners(); } catch (e) { console.warn('setupEventListeners error:', e); }
    try { setupSpeechRecognition(); } catch (e) { console.warn('setupSpeechRecognition error:', e); }
    try { updateBossProfileUI(); } catch (e) { console.warn('updateBossProfileUI error:', e); }
    try { updateAssistantNameUI(); } catch (e) { console.warn('updateAssistantNameUI error:', e); }
    try { updateSpeedToggleUI(); } catch (e) { console.warn('updateSpeedToggleUI error:', e); }
    try { updateHumanizeToggleUI(); } catch (e) { console.warn('updateHumanizeToggleUI error:', e); }
    try { updateSecurityModeUI(); } catch (e) { console.warn('updateSecurityModeUI error:', e); }
    try { updateMemoryUI(); } catch (e) { console.warn('updateMemoryUI error:', e); }
    try { initNeuralSignalCanvas(); } catch (e) { console.warn('initNeuralSignalCanvas error:', e); }

    // Remove empty un-messaged chats on startup
    state.chats = state.chats.filter(c => c.messages && c.messages.length > 0);
    saveChats();

    try { renderChatHistory(); } catch (e) { console.warn('renderChatHistory error:', e); }
    await fetchOllamaModels();

    // Always start with a fresh New Chat on launch!
    try { createNewChat(); } catch (e) { console.warn('createNewChat error:', e); }
  }

  function updateSecurityModeUI() {
    // Offline mode badge / security UI toggle state
    const pill = document.getElementById('security-active-pill');
    if (pill) {
      pill.style.display = state.offlineMode ? 'inline-flex' : 'none';
    }
  }

  function applyTheme(themeName) {
    state.theme = themeName;
    document.body.setAttribute('data-theme', themeName);
    localStorage.setItem('app_theme', themeName);

    document.querySelectorAll('.theme-option-btn').forEach(btn => {
      if (btn.dataset.theme === themeName) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    });
  }

  function updateAssistantNameUI() {
    const titlebarBrandSpan = document.querySelector('#titlebar-brand-logo span');
    if (titlebarBrandSpan) {
      titlebarBrandSpan.textContent = `P.A.I. | ${state.assistantName || 'S.U.N.D.A.Y.'}`;
    }

    const emptyStateHeading = document.querySelector('#empty-state h2');
    if (emptyStateHeading) {
      emptyStateHeading.textContent = `I am ${state.assistantName || 'S.U.N.D.A.Y.'}. How can I assist you?`;
    }

    const settingInput = document.getElementById('setting-assistant-name');
    if (settingInput) {
      settingInput.value = state.assistantName || 'S.U.N.D.A.Y.';
    }
  }

  function updateSpeedToggleUI() {
    if (state.fastMode) {
      el.btnSpeedToggle.classList.add('active');
      el.btnSpeedToggle.innerHTML = '⚡ 2K Fast';
    } else {
      el.btnSpeedToggle.classList.remove('active');
      el.btnSpeedToggle.innerHTML = '🧠 4K Deep';
    }
  }

  // --- LIVE NEURAL BRAIN SIGNAL ANIMATION ENGINE ---
  function initNeuralSignalCanvas() {
    const canvas = document.getElementById('neural-signal-canvas');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    let width = canvas.width = 280;
    let height = canvas.height = 280;
    const centerX = width / 2;
    const centerY = height / 2;

    // Synaptic Particles
    const numParticles = 22;
    const particles = [];
    for (let i = 0; i < numParticles; i++) {
      const angle = (Math.PI * 2 * i) / numParticles;
      const radius = 62 + Math.random() * 45;
      particles.push({
        angle: angle,
        baseRadius: radius,
        speed: 0.008 + Math.random() * 0.012,
        size: 1.5 + Math.random() * 2.2,
        pulseOffset: Math.random() * Math.PI * 2
      });
    }

    let frame = 0;

    function renderNeuralSignal() {
      ctx.clearRect(0, 0, width, height);

      frame += 1;
      const time = frame * 0.035;
      const isGenerating = state.isGenerating;
      const speedMult = isGenerating ? 2.5 : 1.0;

      // 1. Draw Outer Wave Oscilloscope Rings (EEG / Signal Frequencies)
      ctx.save();
      const numWaves = 3;
      for (let w = 0; w < numWaves; w++) {
        const waveRadius = 68 + w * 22;
        ctx.beginPath();
        
        const strokeGrad = ctx.createRadialGradient(centerX, centerY, waveRadius - 10, centerX, centerY, waveRadius + 10);
        if (w % 2 === 0) {
          strokeGrad.addColorStop(0, 'rgba(0, 242, 254, 0.7)');
          strokeGrad.addColorStop(1, 'rgba(192, 132, 252, 0.15)');
        } else {
          strokeGrad.addColorStop(0, 'rgba(255, 0, 127, 0.6)');
          strokeGrad.addColorStop(1, 'rgba(0, 242, 254, 0.15)');
        }
        ctx.strokeStyle = strokeGrad;
        ctx.lineWidth = isGenerating ? 2.2 : 1.2;

        for (let a = 0; a <= Math.PI * 2; a += 0.06) {
          const freq = 6 + w * 2;
          const amp = isGenerating ? (7 + Math.sin(time * 3 + a * freq) * 6) : (3 + Math.sin(time + a * freq) * 2);
          const r = waveRadius + Math.sin(a * freq + time * speedMult * (w % 2 === 0 ? 1 : -1)) * amp;
          const x = centerX + Math.cos(a) * r;
          const y = centerY + Math.sin(a) * r;

          if (a === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.stroke();
      }
      ctx.restore();

      // 2. Draw Synaptic Particle Neural Network & Connecting Sparks
      ctx.save();
      for (let i = 0; i < numParticles; i++) {
        const p1 = particles[i];
        p1.angle += p1.speed * speedMult;

        const currentRadius = p1.baseRadius + Math.sin(time * 2 + p1.pulseOffset) * (isGenerating ? 12 : 5);
        const x1 = centerX + Math.cos(p1.angle) * currentRadius;
        const y1 = centerY + Math.sin(p1.angle) * currentRadius;

        // Draw connections to nearby particles (Synapses)
        for (let j = i + 1; j < numParticles; j++) {
          const p2 = particles[j];
          const r2 = p2.baseRadius + Math.sin(time * 2 + p2.pulseOffset) * (isGenerating ? 12 : 5);
          const x2 = centerX + Math.cos(p2.angle) * r2;
          const y2 = centerY + Math.sin(p2.angle) * r2;

          const dist = Math.hypot(x2 - x1, y2 - y1);
          if (dist < 55) {
            ctx.beginPath();
            ctx.moveTo(x1, y1);
            ctx.lineTo(x2, y2);
            ctx.strokeStyle = `rgba(0, 242, 254, ${((1 - dist / 55) * (isGenerating ? 0.65 : 0.35)).toFixed(2)})`;
            ctx.lineWidth = 0.8;
            ctx.stroke();
          }
        }

        // Draw Particle Core Glow
        ctx.beginPath();
        ctx.arc(x1, y1, p1.size * (isGenerating ? 1.4 : 1.0), 0, Math.PI * 2);
        ctx.fillStyle = i % 3 === 0 ? '#ff007f' : (i % 2 === 0 ? '#69f0ae' : '#00f2fe');
        ctx.shadowColor = ctx.fillStyle;
        ctx.shadowBlur = isGenerating ? 12 : 6;
        ctx.fill();
      }
      ctx.restore();

      requestAnimationFrame(renderNeuralSignal);
    }

    renderNeuralSignal();
  }

  function updateHumanizeToggleUI() {
    const pill = document.getElementById('humanize-active-pill');
    const settingToggle = document.getElementById('setting-humanize-toggle');

    if (settingToggle) {
      settingToggle.checked = state.humanizeMode;
    }

    if (pill) {
      if (state.humanizeMode) {
        pill.style.display = 'inline-flex';
      } else {
        pill.style.display = 'none';
      }
    }
  }

  function getHumanizerPrompt() {
    if (!state.humanizeMode) return '';
    return `[MASTER 0% AI HUMANIZER OVERRIDE - BYPASS GPTZERO, ZEROGPT & TURNITIN]
CRITICAL MANDATE: You MUST write like an authentic human author with high perplexity and extreme burstiness.

1. ZERO INTROS / OUTROS & NO PARAGRAPH PREFIXES:
   - DO NOT prefix paragraphs with "Boss," or greetings like "Boss, Neomorphic Computing...", "Hi!", "Sure!", "Certainly!".
   - DO NOT end with "I'll keep you updated, Boss" or "Hope this helps!".
   - Begin IMMEDIATELY with the answer.

2. STRICT BANNED AI ACADEMIC VOCABULARY & TRANSITIONS:
   - DO NOT USE: "realm", "seamless", "imagine", "fabric of", "novel paradigm", "connectionist", "sub-symbolic", "implications are profound", "blurs boundaries", "synergy", "formalisms", "game-changer", "pivotal", "paramount", "testament", "tapestry", "delve", "moreover", "furthermore", "in conclusion", "it's worth noting", "the potential benefits are substantial".

3. EXTREME BURSTINESS & SENTENCE FRAGMENTS:
   - Mix ultra-short 2-5 word sentences and fragments ("Here's why.", "Simple enough.", "That's the trick.", "No doubt.") with medium sentences.
   - NEVER write equal-length sentences or symmetrical 3-sentence blocks.

4. CASUAL INFORMAL HUMAN VOICE:
   - Use contractions everywhere (it's, don't, can't, here's, we've, isn't, didn't).
   - Use conversational hooks ("Think of it like...", "Truth is,", "Look,").
[END HUMANIZER OVERRIDE]\n\n`;
  }

  // --- BOSS PROFILE MANAGER ---
  function updateBossProfileUI() {
    const profile = state.bossProfile;
    el.bossNameBadge.textContent = profile.name || 'Boss';
    el.bossInputName.value = profile.name || '';
    el.bossInputRole.value = profile.role || '';
    el.bossSelectStyle.value = profile.style || 'Executive & Direct (Concise, zero fluff)';
    el.bossTextareaInstructions.value = profile.instructions || '';
  }

  function saveBossProfile() {
    state.bossProfile = {
      name: el.bossInputName.value.trim() || 'Boss',
      role: el.bossInputRole.value.trim(),
      style: el.bossSelectStyle.value,
      instructions: el.bossTextareaInstructions.value.trim()
    };
    localStorage.setItem('boss_profile', JSON.stringify(state.bossProfile));
    updateBossProfileUI();
    el.bossModal.classList.remove('active');

    // Also save boss name as a memory fact if not already there
    if (state.bossProfile.name) {
      memoryStore.addMemory(`User's Name/Title is ${state.bossProfile.name}`, 'Boss Profile');
      updateMemoryUI();
    }
  }

  function getFormattedBossPrompt() {
    const p = state.bossProfile;
    if (!p.name && !p.instructions) return '';

    let text = `\n\n[USER / BOSS EXECUTIVE PROFILE]\n`;
    text += `- Name/Title: ${p.name || 'Boss'}\n`;
    if (p.role) text += `- Role/Profession: ${p.role}\n`;
    text += `- Communication Style Preference: ${p.style}\n`;
    if (p.instructions) text += `- Executive Instructions & Rules: ${p.instructions}\n`;
    text += `[END BOSS PROFILE]\n`;
    return text;
  }

  // --- OLLAMA MODEL MANAGEMENT ---
  async function fetchOllamaModels(allowAutoLaunch = true) {
    try {
      el.ollamaStatusDot.className = 'status-dot';
      el.ollamaStatusDot.title = 'Connecting to Ollama...';
      el.modelDropdown.innerHTML = '<option value="">Loading models...</option>';

      let modelsList = [];
      if (window.electronAPI && window.electronAPI.fetchOllamaModels) {
        const res = await window.electronAPI.fetchOllamaModels(state.ollamaHost);
        if (res.success) {
          modelsList = res.models || [];
        } else {
          throw new Error(res.error || 'Native IPC fetch failed');
        }
      } else {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 3500);
        const res = await fetch(`${state.ollamaHost}/api/tags`, { signal: controller.signal });
        clearTimeout(timeoutId);
        if (!res.ok) throw new Error('Ollama server returned error status');
        const data = await res.json();
        modelsList = data.models || [];
      }

      state.models = modelsList;

      if (state.models.length > 0) {
        el.ollamaStatusDot.className = 'status-dot online';
        el.ollamaStatusDot.title = 'S.U.N.D.A.Y. Online (Ollama Engine Connected)';
        renderModelDropdown();
      } else {
        el.ollamaStatusDot.className = 'status-dot';
        el.ollamaStatusDot.title = 'No models found in Ollama';
        el.modelDropdown.innerHTML = '<option value="">No models installed</option>';
        el.modelInfoBadge.innerHTML = '<span>No models</span>';
      }
    } catch (err) {
      console.warn('Ollama connection issue:', err);

      // Attempt auto-launching Ollama server once if disconnected
      if (allowAutoLaunch && window.electronAPI && window.electronAPI.startOllamaServer) {
        el.modelDropdown.innerHTML = '<option value="">Starting Ollama Service...</option>';
        el.ollamaStatusDot.title = 'Auto-starting Ollama...';
        await window.electronAPI.startOllamaServer();
        await new Promise(r => setTimeout(r, 1500));
        return await fetchOllamaModels(false);
      }

      el.ollamaStatusDot.className = 'status-dot';
      el.ollamaStatusDot.title = 'Disconnected (Click 🔄 to Launch Ollama)';

      el.modelDropdown.innerHTML = '<option value="">⚠️ Ollama Offline (Click 🔄 to Start)</option>';
      el.modelInfoBadge.innerHTML = `<span>Server Offline</span> <button id="btn-start-ollama-inline" style="background: rgba(0, 242, 254, 0.15); border: 1px solid var(--accent-cyan); color: var(--accent-cyan); border-radius: 4px; font-size: 10px; padding: 2px 6px; cursor: pointer; margin-left: 4px;" title="Start Ollama Engine">⚡ Launch</button>`;

      const btnInline = document.getElementById('btn-start-ollama-inline');
      if (btnInline) {
        btnInline.onclick = async () => {
          btnInline.textContent = '⏳ Launching...';
          if (window.electronAPI && window.electronAPI.startOllamaServer) {
            await window.electronAPI.startOllamaServer();
            setTimeout(() => fetchOllamaModels(false), 1500);
          }
        };
      }
    }
  }

  async function detectHardwareAndRecommendModels() {
    const ramEl = document.getElementById('telemetry-ram');
    const cpuEl = document.getElementById('telemetry-cpu');
    const gpuEl = document.getElementById('telemetry-gpu');
    const badgeEl = document.getElementById('hardware-tier-badge');
    const listEl = document.getElementById('recommended-models-list');

    if (!ramEl || !listEl) return;

    let specs = { totalRamGB: '8.0', freeRamGB: '4.0', cpuModel: 'System CPU', cpuCores: 8, gpus: [] };

    if (window.electronAPI && window.electronAPI.getSystemSpecs) {
      try {
        specs = await window.electronAPI.getSystemSpecs();
      } catch (err) {
        console.warn('System specs retrieval error:', err);
      }
    }

    const ramGB = parseFloat(specs.totalRamGB) || 8.0;
    ramEl.textContent = `${specs.totalRamGB} GB System RAM`;
    cpuEl.textContent = `${specs.cpuCores} Cores (${specs.cpuModel.split('@')[0]})`;
    
    let gpuStr = 'Integrated Graphics / CPU Execution';
    let maxVramMB = 0;
    if (specs.gpus && specs.gpus.length > 0) {
      gpuStr = specs.gpus.map(g => `${g.name} (${g.vramMB ? Math.round(g.vramMB / 1024) + 'GB' : 'Shared'})`).join(', ');
      maxVramMB = Math.max(...specs.gpus.map(g => g.vramMB || 0));
    }
    gpuEl.textContent = gpuStr;

    // Categorize Hardware Tier & Recommendations
    let recs = [];

    if (ramGB < 12 && maxVramMB < 4000) {
      badgeEl.style.color = '#fbbf24';
      badgeEl.style.borderColor = 'rgba(251, 191, 36, 0.4)';
      badgeEl.textContent = '⚡ Entry Tier';

      recs = [
        { model: 'llama3.2:3b', name: 'Llama 3.2 (3B)', desc: '⭐ RECOMMENDED BASE MODEL: Blazing fast, low RAM (~2.2GB), sharp logic.', pullCmd: 'ollama pull llama3.2:3b' },
        { model: 'llama3.2:1b', name: 'Llama 3.2 (1B)', desc: '🚀 ULTRA SPEED: Instant response, uses under 1.2GB RAM.', pullCmd: 'ollama pull llama3.2:1b' },
        { model: 'qwen2.5:3b', name: 'Qwen 2.5 (3B)', desc: '💻 FAST CODING & MATH: High-precision compact 3B model.', pullCmd: 'ollama pull qwen2.5:3b' },
        { model: 'llama3:latest', name: 'Llama 3 (8B)', desc: '🎯 STANDARD 8B: Higher intelligence (~5.5GB RAM).', pullCmd: 'ollama pull llama3' }
      ];
    } else if (ramGB >= 12 && ramGB <= 24) {
      badgeEl.style.color = '#69f0ae';
      badgeEl.style.borderColor = 'rgba(105, 240, 174, 0.4)';
      badgeEl.textContent = '🚀 Mid-Tier Workstation';

      recs = [
        { model: 'llama3.2:3b', name: 'Llama 3.2 (3B)', desc: '⚡ FAST BASE MODEL: Instant responses for quick queries.', pullCmd: 'ollama pull llama3.2:3b' },
        { model: 'llama3:latest', name: 'Llama 3 (8B)', desc: '⭐ BEST ALL-ROUNDER: Meta 8B model (~5.5GB RAM/VRAM).', pullCmd: 'ollama pull llama3' },
        { model: 'mistral:latest', name: 'Mistral (7B)', desc: '🎯 GREAT REASONER: Excellent general purpose reasoning.', pullCmd: 'ollama pull mistral' },
        { model: 'gemma2:9b', name: 'Gemma 2 (9B)', desc: '🧠 HIGH ACCURACY: Google 9B model for complex tasks.', pullCmd: 'ollama pull gemma2:9b' }
      ];
    } else {
      badgeEl.style.color = '#00f2fe';
      badgeEl.style.borderColor = 'rgba(0, 242, 254, 0.4)';
      badgeEl.textContent = '🔥 High-End Workstation';

      recs = [
        { model: 'llama3:latest', name: 'Llama 3 (8B)', desc: '⚡ LIGHTNING SPEED: Instant generation on high-end hardware.', pullCmd: 'ollama pull llama3' },
        { model: 'qwen2.5:14b', name: 'Qwen 2.5 (14B)', desc: '⭐ HIGH CAPACITY: 14B coding & technical expert.', pullCmd: 'ollama pull qwen2.5:14b' },
        { model: 'gemma2:27b', name: 'Gemma 2 (27B)', desc: '🧠 DEEP REASONING: Google 27B model for complex problems.', pullCmd: 'ollama pull gemma2:27b' },
        { model: 'llama3.1:70b', name: 'Llama 3.1 (70B)', desc: '👑 FRONTIER POWER: Meta 70B flagship model.', pullCmd: 'ollama pull llama3.1:70b' }
      ];
    }

    // Render Recommendations
    listEl.innerHTML = recs.map(r => {
      const isInstalled = state.models.some(m => m.name.startsWith(r.model) || r.model.startsWith(m.name.split(':')[0]));
      return `
        <div style="background: rgba(255, 255, 255, 0.03); border: 1px solid var(--border-color); border-radius: 6px; padding: 8px; display: flex; align-items: center; justify-content: space-between;">
          <div style="flex: 1;">
            <div style="font-weight: 700; color: var(--text-main); font-size: 12px; display: flex; align-items: center; gap: 6px;">
              <span>${r.name}</span>
              ${isInstalled ? '<span style="color: #69f0ae; font-size: 10px; background: rgba(105, 240, 174, 0.15); padding: 1px 6px; border-radius: 8px;">✓ Installed</span>' : ''}
            </div>
            <div style="color: var(--text-muted); font-size: 10px; margin-top: 2px;">${r.desc}</div>
          </div>
          <button class="icon-btn btn-copy-pull-cmd" data-cmd="${r.pullCmd}" style="font-size: 10px; padding: 3px 8px; margin-left: 8px;" title="Copy terminal pull command">
            📋 ${r.pullCmd}
          </button>
        </div>
      `;
    }).join('');

    // Attach copy pull command listeners
    listEl.querySelectorAll('.btn-copy-pull-cmd').forEach(btn => {
      btn.onclick = () => {
        const cmd = btn.dataset.cmd;
        copyToClipboard(cmd);
        btn.textContent = '✓ Copied!';
        setTimeout(() => btn.textContent = `📋 ${cmd}`, 2000);
      };
    });
  }

  function renderModelDropdown() {
    if (state.models.length === 0) {
      el.modelDropdown.innerHTML = '<option value="">No models installed</option>';
      return;
    }

    el.modelDropdown.innerHTML = state.models.map(m => `
      <option value="${m.name}" ${m.name === state.activeModel ? 'selected' : ''}>
        ${m.name}
      </option>
    `).join('');

    if (!state.activeModel || !state.models.some(m => m.name === state.activeModel)) {
      state.activeModel = state.models[0].name;
      localStorage.setItem('active_model', state.activeModel);
    }

    updateModelDetails();
  }

  function updateModelDetails() {
    const model = state.models.find(m => m.name === state.activeModel);
    if (model) {
      const paramSize = model.details?.parameter_size || 'N/A';
      const quant = model.details?.quantization_level || '';
      el.modelInfoBadge.innerHTML = `
        <span>Params: <strong>${paramSize}</strong></span>
        <span>${quant}</span>
      `;
      el.currentModelIndicator.textContent = `Model: ${state.activeModel}`;
    }
  }

  // --- CHAT SESSION MANAGEMENT ---
  function createNewChat() {
    // If active chat is already empty, just load it
    const activeChat = state.chats.find(c => c.id === state.activeChatId);
    if (activeChat && activeChat.messages.length === 0) {
      renderMessages([]);
      return;
    }

    const newChat = {
      id: 'chat_' + Date.now(),
      title: 'New Conversation',
      messages: [],
      createdAt: new Date().toISOString()
    };
    state.chats.unshift(newChat);
    saveChats();
    loadChat(newChat.id);
    renderChatHistory();
  }

  function loadChat(chatId) {
    state.activeChatId = chatId;
    const chat = state.chats.find(c => c.id === chatId);
    if (!chat) return;

    el.activeChatTitle.textContent = chat.title || 'New Conversation';
    renderMessages(chat.messages);
    renderChatHistory();
  }

  function saveChats() {
    localStorage.setItem('ollama_chats', JSON.stringify(state.chats));
  }

  function deleteChat(chatId, e) {
    if (e) e.stopPropagation();
    state.chats = state.chats.filter(c => c.id !== chatId);
    saveChats();

    if (state.activeChatId === chatId) {
      if (state.chats.length > 0) {
        loadChat(state.chats[0].id);
      } else {
        createNewChat();
      }
    } else {
      renderChatHistory();
    }
  }

  function renderChatHistory() {
    const filter = el.historySearchInput.value.toLowerCase().trim();
    const filtered = state.chats.filter(c => c.title.toLowerCase().includes(filter));

    el.chatHistoryList.innerHTML = filtered.map(c => `
      <div class="history-item ${c.id === state.activeChatId ? 'active' : ''}" data-id="${c.id}">
        <span style="overflow: hidden; text-overflow: ellipsis;">💬 ${escapeHtml(c.title)}</span>
        <div class="history-actions">
          <button class="hist-action-btn btn-del-chat" data-id="${c.id}" title="Delete Chat">🗑️</button>
        </div>
      </div>
    `).join('');

    el.chatHistoryList.querySelectorAll('.history-item').forEach(item => {
      item.addEventListener('click', () => loadChat(item.dataset.id));
    });

    el.chatHistoryList.querySelectorAll('.btn-del-chat').forEach(btn => {
      btn.addEventListener('click', (e) => deleteChat(btn.dataset.id, e));
    });
  }

  // --- MESSAGE RENDERING & TTS READ ALOUD ---
  function renderMessages(messages) {
    el.messagesViewport.innerHTML = '';

    if (!messages || messages.length === 0) {
      el.emptyState.style.display = 'block';
      el.messagesViewport.appendChild(el.emptyState);
      return;
    }

    el.emptyState.style.display = 'none';

    messages.forEach(msg => {
      appendMessageToUI(msg.role, msg.content, false);
    });

    scrollToBottom();
  }

  function appendMessageToUI(role, content, isStreaming = false) {
    const isUser = role === 'user';
    const row = document.createElement('div');
    row.className = `msg-row ${role}`;

    const avatarHTML = isUser
      ? `<div class="msg-avatar" title="Admin / Boss: ${state.bossProfile.name || 'You'}">👑</div>`
      : `<div class="msg-avatar" title="AI Model: ${state.activeModel}"><img src="../assets/app_icon.jpg" alt="AI"></div>`;

    const nameBadgeHTML = isUser
      ? `<span style="color: #fbbf24; font-weight: 700;">${state.bossProfile.name || 'You'}</span> <span class="file-chip" style="font-size: 9px; padding: 1px 6px; background: rgba(251,191,36,0.15); border-color: rgba(251,191,36,0.4); color: #fbbf24;">👑 ADMIN</span>`
      : `<span style="color: var(--accent-cyan); font-weight: 700;">${state.assistantName || 'S.U.N.D.A.Y.'}</span> <span class="file-chip" style="font-size: 9px; padding: 1px 6px; background: rgba(0,242,254,0.15); border-color: rgba(0,242,254,0.4); color: var(--accent-cyan);">🤖 ${state.activeModel || 'Ollama Local'}</span>`;

    const parsedHTML = formatMarkdown(content);

    row.innerHTML = `
      ${avatarHTML}
      <div class="msg-content-wrapper">
        <div class="msg-header-name">
          ${nameBadgeHTML}
          ${!isUser ? `<button class="copy-code-btn btn-read-aloud" style="margin-left: 6px;" title="Read Aloud">🔊 Listen</button>` : ''}
          <button class="copy-code-btn btn-copy-msg" style="margin-left: 4px;" title="Copy Message">📋 Copy</button>
        </div>
        <div class="msg-bubble">${parsedHTML}</div>
      </div>
    `;

    el.messagesViewport.appendChild(row);

    const ttsBtn = row.querySelector('.btn-read-aloud');
    if (ttsBtn) {
      ttsBtn.addEventListener('click', () => {
        const textToRead = row.querySelector('.msg-bubble').innerText;
        speakText(textToRead, ttsBtn);
      });
    }

    // Dynamic Copy Message (extracts current live bubble text)
    const copyMsgBtn = row.querySelector('.btn-copy-msg');
    if (copyMsgBtn) {
      copyMsgBtn.addEventListener('click', () => {
        const bubble = row.querySelector('.msg-bubble');
        const textToCopy = bubble ? bubble.innerText : content;
        copyToClipboard(textToCopy);
        copyMsgBtn.textContent = '✓ Copied!';
        setTimeout(() => copyMsgBtn.textContent = '📋 Copy', 2000);
      });
    }

    // Dynamic Code Block Copy listeners
    attachCodeCopyListeners(row);

    scrollToBottom();
    return row;
  }

  function attachCodeCopyListeners(container) {
    container.querySelectorAll('.code-block-container').forEach(block => {
      const btn = block.querySelector('.btn-copy-code');
      const pre = block.querySelector('pre');
      if (btn && pre) {
        btn.onclick = (e) => {
          e.stopPropagation();
          copyToClipboard(pre.innerText);
          btn.textContent = '✓ Copied!';
          setTimeout(() => btn.textContent = '📋 Copy Code', 2000);
        };
      }
    });
  }

  function loadTTSVoices() {
    if (!('speechSynthesis' in window)) return;
    
    const voices = window.speechSynthesis.getVoices();
    if (!voices || voices.length === 0) return;

    state.availableVoices = voices;
    
    const voiceSelect = document.getElementById('setting-voice-select');
    if (voiceSelect) {
      voiceSelect.innerHTML = voices.map(v => `
        <option value="${v.voiceURI}" ${v.voiceURI === state.voiceURI ? 'selected' : ''}>
          ${v.name} (${v.lang}) ${v.default ? '— Default' : ''}
        </option>
      `).join('');

      if (!state.voiceURI && voices.length > 0) {
        state.voiceURI = voices[0].voiceURI;
        localStorage.setItem('tts_voice_uri', state.voiceURI);
      }
    }
  }

  function speakText(text, btnEl) {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();

      if (btnEl && btnEl.dataset.speaking === 'true') {
        btnEl.dataset.speaking = 'false';
        btnEl.textContent = '🔊 Listen';
        return;
      }

      const cleanText = text.replace(/```[\s\S]*?```/g, 'Code block omitted.')
                            .replace(/[*_#`[\]()]/g, '');

      const utterance = new SpeechSynthesisUtterance(cleanText);
      utterance.rate = state.voiceRate || 1.0;
      utterance.pitch = state.voicePitch || 1.0;

      if (state.voiceURI && state.availableVoices.length > 0) {
        const selectedVoice = state.availableVoices.find(v => v.voiceURI === state.voiceURI);
        if (selectedVoice) utterance.voice = selectedVoice;
      }

      if (btnEl) {
        btnEl.dataset.speaking = 'true';
        btnEl.textContent = '⏹ Stop Voice';

        utterance.onend = () => {
          btnEl.dataset.speaking = 'false';
          btnEl.textContent = '🔊 Listen';
        };
      }

      window.speechSynthesis.speak(utterance);
    } else {
      alert('Speech synthesis is not supported in this browser environment.');
    }
  }

  function formatMarkdown(text) {
    if (!text) return '';

    let html = window.marked ? marked.parse(text) : escapeHtml(text);
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = html;

    tempDiv.querySelectorAll('pre code').forEach((codeEl) => {
      const pre = codeEl.parentElement;
      const langClass = Array.from(codeEl.classList).find(c => c.startsWith('language-'));
      const lang = langClass ? langClass.replace('language-', '') : 'code';

      const container = document.createElement('div');
      container.className = 'code-block-container';
      container.innerHTML = `
        <div class="code-header">
          <span>${lang}</span>
          <button class="copy-code-btn btn-copy-code">📋 Copy Code</button>
        </div>
        <pre>${codeEl.innerHTML}</pre>
      `;

      pre.replaceWith(container);
    });

    return tempDiv.innerHTML;
  }

  function scrollToBottom() {
    el.messagesViewport.scrollTop = el.messagesViewport.scrollHeight;
  }

  // --- FILE ATTACHMENTS & VOICE SPEECH TO TEXT ---
  function setupSpeechRecognition() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      state.speechRecognition = new SpeechRecognition();
      state.speechRecognition.continuous = false;
      state.speechRecognition.interimResults = false;
      state.speechRecognition.lang = 'en-US';

      state.speechRecognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        if (transcript) {
          el.chatTextarea.value += (el.chatTextarea.value ? ' ' : '') + transcript;
          el.chatTextarea.style.height = 'auto';
          el.chatTextarea.style.height = Math.min(el.chatTextarea.scrollHeight, 160) + 'px';
        }
      };

      state.speechRecognition.onerror = (event) => {
        console.warn('Speech recognition error:', event.error);
        state.isListening = false;
        if (el.btnVoiceInput) {
          el.btnVoiceInput.classList.remove('listening');
          el.btnVoiceInput.innerHTML = '🎙️ Speak';
        }
      };

      state.speechRecognition.onend = () => {
        state.isListening = false;
        if (el.btnVoiceInput) {
          el.btnVoiceInput.classList.remove('listening');
          el.btnVoiceInput.innerHTML = '🎙️ Speak';
        }
      };
    }
  }

  function toggleVoiceInput() {
    if (!state.speechRecognition) {
      setupSpeechRecognition();
    }

    if (!state.speechRecognition) {
      alert('Speech recognition API is unavailable in this environment.');
      return;
    }

    try {
      if (state.isListening) {
        state.speechRecognition.stop();
        state.isListening = false;
        el.btnVoiceInput.classList.remove('listening');
        el.btnVoiceInput.innerHTML = '🎙️ Speak';
      } else {
        state.speechRecognition.start();
        state.isListening = true;
        el.btnVoiceInput.classList.add('listening');
        el.btnVoiceInput.innerHTML = '🎙️ Listening...';
      }
    } catch (err) {
      console.warn('Toggle voice error:', err);
      state.isListening = false;
      el.btnVoiceInput.classList.remove('listening');
      el.btnVoiceInput.innerHTML = '🎙️ Speak';
    }
  }

  function renderAttachedFilesUI() {
    if (state.attachedFiles.length === 0) {
      el.attachedFilesContainer.style.display = 'none';
      return;
    }

    el.attachedFilesContainer.style.display = 'flex';
    el.attachedFilesContainer.innerHTML = state.attachedFiles.map((f, idx) => `
      <div class="file-chip">
        <span>📄 ${escapeHtml(f.name)}</span>
        <span class="remove-file-btn" data-idx="${idx}">✕</span>
      </div>
    `).join('');

    el.attachedFilesContainer.querySelectorAll('.remove-file-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.dataset.idx);
        state.attachedFiles.splice(idx, 1);
        renderAttachedFilesUI();
      });
    });
  }

  // --- SENDING MESSAGES & STREAMING ---
  async function sendMessage() {
    let userText = el.chatTextarea.value.trim();
    if ((!userText && state.attachedFiles.length === 0) || state.isGenerating) return;

    if (!state.activeModel) {
      alert('Please select an installed Ollama model first.');
      return;
    }

    if (state.attachedFiles.length > 0) {
      let fileContext = '\n\n[ATTACHED FILES]:\n';
      state.attachedFiles.forEach(f => {
        fileContext += `--- FILE: ${f.name} ---\n${f.content}\n--- END FILE ---\n`;
      });
      userText = (userText ? userText + '\n' : '') + fileContext;
      state.attachedFiles = [];
      renderAttachedFilesUI();
    }

    const extracted = memoryStore.autoExtractMemory(userText);
    if (extracted.length > 0) {
      updateMemoryUI();
    }

    const chat = state.chats.find(c => c.id === state.activeChatId);
    if (!chat) return;

    if (chat.messages.length === 0) {
      chat.title = userText.slice(0, 30) + (userText.length > 30 ? '...' : '');
      el.activeChatTitle.textContent = chat.title;
      renderChatHistory();
    }

    chat.messages.push({ role: 'user', content: userText });
    saveChats();

    el.emptyState.style.display = 'none';
    appendMessageToUI('user', userText);

    el.chatTextarea.value = '';
    el.chatTextarea.style.height = 'auto';

    // Combine Anti-AI Humanizer (Top Priority) + Assistant Persona Script + Base System Prompt + Boss Profile + Memory
    const bossPromptText = getFormattedBossPrompt();
    const humanizerPromptText = getHumanizerPrompt();
    const memoryPromptText = memoryStore.getSystemMemoryPrompt();
    const personaPromptText = `\n\n[AI ASSISTANT IDENTITY DIRECTIVE]\nYour official name is ${state.assistantName || 'S.U.N.D.A.Y.'}.\nYour operating archetype is: ${state.assistantArchetype || 'Cyberpunk AI OS'}.\nYour character directive: ${state.assistantPersonaPrompt || 'You are an advanced, hyper-intelligent AI assistant.'}\n`;

    const combinedSystemPrompt = `${humanizerPromptText}${personaPromptText}${state.systemPrompt}${bossPromptText}${memoryPromptText}`;

    const messagesPayload = [
      { role: 'system', content: combinedSystemPrompt },
      ...chat.messages.map(m => ({ role: m.role, content: m.content }))
    ];

    setGeneratingState(true);

    const assistantRow = appendMessageToUI('assistant', '...', true);
    const bubbleEl = assistantRow.querySelector('.msg-bubble');
    let fullResponse = '';

    state.abortController = new AbortController();

    const speedOptions = {
      temperature: state.humanizeMode ? 0.98 : state.temperature, // Higher temperature variance for 0% AI detection
      num_ctx: state.fastMode ? 2048 : 4096,
      top_k: state.humanizeMode ? 80 : 40,
      top_p: state.humanizeMode ? 0.95 : 0.9,
      repeat_penalty: state.humanizeMode ? 1.25 : 1.1
    };

    let renderScheduled = false;
    let startTime = Date.now();
    let tokenCount = 0;
    el.tokensSpeedBadge.style.display = 'inline-flex';
    el.tokensSpeedBadge.textContent = '⚡ 0.0 t/s';

    try {
      const response = await fetch(`${state.ollamaHost}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: state.abortController.signal,
        body: JSON.stringify({
          model: state.activeModel,
          messages: messagesPayload,
          stream: true,
          options: speedOptions
        })
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: Failed to communicate with Ollama.`);
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split('\n').filter(l => l.trim());

        for (const line of lines) {
          try {
            const json = JSON.parse(line);
            if (json.message?.content) {
              fullResponse += json.message.content;
              tokenCount++;

              const elapsedSec = (Date.now() - startTime) / 1000;
              if (elapsedSec > 0) {
                const tps = (tokenCount / elapsedSec).toFixed(1);
                el.tokensSpeedBadge.textContent = `⚡ ${tps} t/s`;
              }

              if (!renderScheduled) {
                renderScheduled = true;
                requestAnimationFrame(() => {
                  bubbleEl.innerHTML = formatMarkdown(fullResponse);
                  scrollToBottom();
                  renderScheduled = false;
                });
              }
            }
          } catch (e) {
            // Ignore partial lines
          }
        }
      }

      bubbleEl.innerHTML = formatMarkdown(fullResponse);
      attachCodeCopyListeners(assistantRow);
      scrollToBottom();

      memoryStore.autoExtractMemory(fullResponse);
      chat.messages.push({ role: 'assistant', content: fullResponse });
      saveChats();

    } catch (err) {
      if (err.name === 'AbortError') {
        fullResponse += ' *(Generation stopped by user)*';
      } else {
        console.error('Streaming error:', err);
        fullResponse = `⚠️ **Error**: Unable to reach Ollama model \`${state.activeModel}\`. Please ensure Ollama service is running locally on \`${state.ollamaHost}\`.`;
      }
      bubbleEl.innerHTML = formatMarkdown(fullResponse);
      chat.messages.push({ role: 'assistant', content: fullResponse });
      saveChats();
    } finally {
      setGeneratingState(false);
    }
  }

  function setGeneratingState(isGen) {
    state.isGenerating = isGen;
    if (isGen) {
      el.btnSendMsg.style.display = 'none';
      el.btnStopStream.style.display = 'flex';
    } else {
      el.btnSendMsg.style.display = 'flex';
      el.btnStopStream.style.display = 'none';
      state.abortController = null;
    }
  }

  // --- MEMORY BANK UI CONTROLLER ---
  function updateMemoryUI() {
    const memories = memoryStore.getMemories();
    el.memoryCountBadge.textContent = memories.length;

    if (memories.length === 0) {
      el.memoryListContainer.innerHTML = '<div style="font-size: 13px; color: var(--text-muted); text-align: center; padding: 20px;">No stored memories yet. Tell S.U.N.D.A.Y. facts about yourself!</div>';
      return;
    }

    el.memoryListContainer.innerHTML = memories.map(m => `
      <div class="mem-item">
        <div class="mem-item-text">
          <span class="mem-tag">${escapeHtml(m.category)}</span>
          <span>${escapeHtml(m.fact)}</span>
        </div>
        <button class="hist-action-btn btn-del-mem" data-id="${m.id}" title="Forget Fact">✕</button>
      </div>
    `).join('');

    el.memoryListContainer.querySelectorAll('.btn-del-mem').forEach(btn => {
      btn.addEventListener('click', () => {
        memoryStore.deleteMemory(btn.dataset.id);
        updateMemoryUI();
      });
    });
  }

  // --- EVENT LISTENERS SETUP ---
  function setupEventListeners() {
    // Model Select
    el.modelDropdown.addEventListener('change', (e) => {
      state.activeModel = e.target.value;
      localStorage.setItem('active_model', state.activeModel);
      updateModelDetails();
    });

    el.btnRefreshModels.addEventListener('click', () => fetchOllamaModels());

    // Speed Toggle
    el.btnSpeedToggle.addEventListener('click', () => {
      state.fastMode = !state.fastMode;
      localStorage.setItem('fast_mode', state.fastMode);
      updateSpeedToggleUI();
    });

    // Humanize Mode Toggle
    el.btnHumanizeToggle?.addEventListener('click', () => {
      state.humanizeMode = !state.humanizeMode;
      localStorage.setItem('humanize_mode', state.humanizeMode);
      updateHumanizeToggleUI();
    });

    // Theme Switchers
    document.querySelectorAll('.theme-option-btn').forEach(btn => {
      btn.addEventListener('click', () => applyTheme(btn.dataset.theme));
    });

    // Boss Profile Modal
    el.btnOpenBossModal.addEventListener('click', () => {
      updateBossProfileUI();
      el.bossModal.classList.add('active');
    });
    el.btnOpenBossHeader.addEventListener('click', () => {
      updateBossProfileUI();
      el.bossModal.classList.add('active');
    });
    el.btnCloseBossModal.addEventListener('click', () => el.bossModal.classList.remove('active'));
    el.btnSaveBossProfile.addEventListener('click', saveBossProfile);

    // File Attachment
    el.btnAttachFile.addEventListener('click', () => el.fileInputHidden.click());
    el.fileInputHidden.addEventListener('change', (e) => {
      const files = Array.from(e.target.files);
      files.forEach(file => {
        const reader = new FileReader();
        reader.onload = (evt) => {
          state.attachedFiles.push({ name: file.name, content: evt.target.result });
          renderAttachedFilesUI();
        };
        reader.readAsText(file);
      });
      el.fileInputHidden.value = '';
    });

    // Voice Input
    el.btnVoiceInput.addEventListener('click', toggleVoiceInput);

    // New Chat
    el.btnNewChat.addEventListener('click', () => createNewChat());

    // Send Message
    el.btnSendMsg.addEventListener('click', sendMessage);
    el.chatTextarea.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        sendMessage();
      }
    });

    // Auto-growing Textarea
    el.chatTextarea.addEventListener('input', () => {
      el.chatTextarea.style.height = 'auto';
      el.chatTextarea.style.height = Math.min(el.chatTextarea.scrollHeight, 160) + 'px';
    });

    // Stop Stream
    el.btnStopStream.addEventListener('click', () => {
      if (state.abortController) {
        state.abortController.abort();
      }
    });

    // Preset Prompt Cards
    document.querySelectorAll('.preset-card').forEach(card => {
      card.addEventListener('click', () => {
        const prompt = card.dataset.prompt;
        if (prompt) {
          el.chatTextarea.value = prompt;
          sendMessage();
        }
      });
    });

    // Search History
    el.historySearchInput.addEventListener('input', () => renderChatHistory());

    // Clear Chat
    el.btnClearChat.addEventListener('click', () => {
      const chat = state.chats.find(c => c.id === state.activeChatId);
      if (chat) {
        chat.messages = [];
        saveChats();
        renderMessages([]);
      }
    });

    // Copy All Conversation
    el.btnCopyAll?.addEventListener('click', () => {
      const chat = state.chats.find(c => c.id === state.activeChatId);
      if (!chat || chat.messages.length === 0) return;

      let fullText = ``;
      chat.messages.forEach(m => {
        const sender = m.role === 'user' ? `[${state.bossProfile.name || 'You'}]` : `[S.U.N.D.A.Y.]`;
        fullText += `${sender}:\n${m.content}\n\n`;
      });

      copyToClipboard(fullText.trim());
      el.btnCopyAll.textContent = '✓ All Copied!';
      setTimeout(() => el.btnCopyAll.textContent = '📋 Copy All', 2000);
    });

    // Export Markdown (.MD)
    el.btnExportMd.addEventListener('click', () => {
      const chat = state.chats.find(c => c.id === state.activeChatId);
      if (!chat || chat.messages.length === 0) return;

      let md = `# ${chat.title}\n*Exported from S.U.N.D.A.Y. AI OS - ${new Date().toLocaleDateString()}*\n\n---\n\n`;
      chat.messages.forEach(m => {
        const sender = m.role === 'user' ? `### 👤 ${state.bossProfile.name || 'You'}` : '### 🤖 S.U.N.D.A.Y.';
        md += `${sender}\n${m.content}\n\n`;
      });

      const blob = new Blob([md], { type: 'text/markdown' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${chat.title.replace(/[^a-z0-9]/gi, '_')}.md`;
      a.click();
      URL.revokeObjectURL(url);
    });

    // Export JSON (.JSON)
    el.btnExportChat.addEventListener('click', () => {
      const chat = state.chats.find(c => c.id === state.activeChatId);
      if (!chat || chat.messages.length === 0) return;

      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(chat, null, 2));
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute("href", dataStr);
      downloadAnchor.setAttribute("download", `${chat.title.replace(/[^a-z0-9]/gi, '_')}.json`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
    });

    // Memory Modal
    el.btnOpenMemoryModal.addEventListener('click', () => {
      updateMemoryUI();
      el.memoryModal.classList.add('active');
    });
    el.btnCloseMemoryModal.addEventListener('click', () => el.memoryModal.classList.remove('active'));

    el.btnAddMemoryManual.addEventListener('click', () => {
      const val = el.inputNewMemory.value;
      if (val) {
        memoryStore.addMemory(val, 'User Custom');
        el.inputNewMemory.value = '';
        updateMemoryUI();
      }
    });

    el.btnClearAllMemories.addEventListener('click', () => {
      if (confirm('Are you sure you want to clear all stored memories?')) {
        memoryStore.clearAllMemories();
        updateMemoryUI();
      }
    });

    // Export Dropdown Toggle
    const exportBtn = document.getElementById('btn-export-dropdown');
    const exportWrapper = exportBtn?.parentElement;
    if (exportBtn && exportWrapper) {
      exportBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        exportWrapper.classList.toggle('active');
      });
      document.addEventListener('click', () => {
        exportWrapper.classList.remove('active');
      });
    }

    // Hardware Recommender & Settings Modal
    const btnHardwareRecommender = document.getElementById('btn-open-hardware-recommender');
    if (btnHardwareRecommender) {
      btnHardwareRecommender.addEventListener('click', () => {
        detectHardwareAndRecommendModels();
        el.settingsModal.classList.add('active');
      });
    }

    el.btnOpenSettingsModal.addEventListener('click', () => {
      loadTTSVoices();
      detectHardwareAndRecommendModels();
      el.settingsModal.classList.add('active');
    });

    // Universal Modal Back & Close Button Handlers
    document.querySelectorAll('.btn-close-modal').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.modal-overlay.active').forEach(m => m.classList.remove('active'));
      });
    });

    // Close Modal on Backdrop Click
    document.querySelectorAll('.modal-overlay').forEach(modal => {
      modal.addEventListener('click', (e) => {
        if (e.target === modal) {
          modal.classList.remove('active');
        }
      });
    });

    // Close Modal on Escape Key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        document.querySelectorAll('.modal-overlay.active').forEach(m => m.classList.remove('active'));
      }
    });

    // Voice Settings Listeners
    const voiceSelect = document.getElementById('setting-voice-select');
    const voiceRateInput = document.getElementById('setting-voice-rate');
    const voicePitchInput = document.getElementById('setting-voice-pitch');
    const voiceRateDisplay = document.getElementById('voice-rate-display');
    const voicePitchDisplay = document.getElementById('voice-pitch-display');
    const btnTestVoice = document.getElementById('btn-test-voice');

    if (voiceSelect) {
      voiceSelect.addEventListener('change', (e) => {
        state.voiceURI = e.target.value;
        localStorage.setItem('tts_voice_uri', state.voiceURI);
      });
    }

    if (voiceRateInput) {
      voiceRateInput.value = state.voiceRate;
      if (voiceRateDisplay) voiceRateDisplay.textContent = `${state.voiceRate}x`;
      voiceRateInput.addEventListener('input', (e) => {
        state.voiceRate = parseFloat(e.target.value);
        if (voiceRateDisplay) voiceRateDisplay.textContent = `${state.voiceRate}x`;
        localStorage.setItem('tts_voice_rate', state.voiceRate);
      });
    }

    if (voicePitchInput) {
      voicePitchInput.value = state.voicePitch;
      if (voicePitchDisplay) voicePitchDisplay.textContent = state.voicePitch;
      voicePitchInput.addEventListener('input', (e) => {
        state.voicePitch = parseFloat(e.target.value);
        if (voicePitchDisplay) voicePitchDisplay.textContent = state.voicePitch;
        localStorage.setItem('tts_voice_pitch', state.voicePitch);
      });
    }

    if (btnTestVoice) {
      btnTestVoice.addEventListener('click', () => {
        speakText(`Greetings Boss. I am ${state.assistantName}, your personal AI assistant.`, btnTestVoice);
      });
    }

    const settingAssistantName = document.getElementById('setting-assistant-name');
    if (settingAssistantName) {
      settingAssistantName.value = state.assistantName || 'S.U.N.D.A.Y.';
      settingAssistantName.addEventListener('input', (e) => {
        state.assistantName = e.target.value.trim() || 'S.U.N.D.A.Y.';
        localStorage.setItem('assistant_name', state.assistantName);
        updateAssistantNameUI();
      });
    }

    const settingAssistantArchetype = document.getElementById('setting-assistant-archetype');
    if (settingAssistantArchetype) {
      settingAssistantArchetype.value = state.assistantArchetype;
      settingAssistantArchetype.addEventListener('change', (e) => {
        state.assistantArchetype = e.target.value;
        localStorage.setItem('assistant_archetype', state.assistantArchetype);
      });
    }

    const settingAssistantPersonaPrompt = document.getElementById('setting-assistant-persona-prompt');
    if (settingAssistantPersonaPrompt) {
      settingAssistantPersonaPrompt.value = state.assistantPersonaPrompt;
      settingAssistantPersonaPrompt.addEventListener('input', (e) => {
        state.assistantPersonaPrompt = e.target.value;
        localStorage.setItem('assistant_persona_prompt', state.assistantPersonaPrompt);
      });
    }

    if ('speechSynthesis' in window) {
      window.speechSynthesis.onvoiceschanged = loadTTSVoices;
      loadTTSVoices();
    }

    // Creator Easter Egg Modal
    const creatorModal = document.getElementById('creator-modal');
    const brandLogo = document.getElementById('titlebar-brand-logo');
    const closeCreatorBtn = document.getElementById('btn-close-creator-modal');

    if (brandLogo && creatorModal) {
      brandLogo.addEventListener('click', () => creatorModal.classList.add('active'));
    }
    if (closeCreatorBtn && creatorModal) {
      closeCreatorBtn.addEventListener('click', () => creatorModal.classList.remove('active'));
    }

    document.addEventListener('keydown', (e) => {
      if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 's') {
        e.preventDefault();
        creatorModal?.classList.toggle('active');
      }
    });

    const settingHumanizeToggle = document.getElementById('setting-humanize-toggle');
    if (settingHumanizeToggle) {
      settingHumanizeToggle.addEventListener('change', (e) => {
        state.humanizeMode = e.target.checked;
        localStorage.setItem('humanize_mode', state.humanizeMode);
        updateHumanizeToggleUI();
      });
    }

    el.settingTemperature.addEventListener('input', (e) => {
      state.temperature = parseFloat(e.target.value);
      el.tempValDisplay.textContent = state.temperature;
      localStorage.setItem('temperature', state.temperature);
    });

    el.settingOllamaHost.addEventListener('change', (e) => {
      state.ollamaHost = e.target.value.trim();
      localStorage.setItem('ollama_host', state.ollamaHost);
      fetchOllamaModels();
    });

    el.settingSystemPrompt.addEventListener('change', (e) => {
      state.systemPrompt = e.target.value.trim();
      localStorage.setItem('system_prompt', state.systemPrompt);
    });
  }

  function copyToClipboard(text) {
    if (!text) return false;

    // 1. Native Electron IPC API (100% guaranteed on Desktop app)
    if (window.electronAPI && window.electronAPI.copyText) {
      window.electronAPI.copyText(text);
      return true;
    }

    // 2. Web Clipboard API
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).catch(err => {
        console.warn('Clipboard write failed, attempting fallback:', err);
        fallbackCopyText(text);
      });
      return true;
    }

    // 3. Document execCommand fallback
    return fallbackCopyText(text);
  }

  function fallbackCopyText(text) {
    const textArea = document.createElement('textarea');
    textArea.value = text;
    textArea.style.position = 'fixed';
    textArea.style.left = '-999999px';
    textArea.style.top = '-999999px';
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();
    try {
      document.execCommand('copy');
      textArea.remove();
      return true;
    } catch (err) {
      console.error('ExecCommand copy failed:', err);
      textArea.remove();
      return false;
    }
  }

  function escapeHtml(str) {
    return str.replace(/&/g, "&amp;")
              .replace(/</g, "&lt;")
              .replace(/>/g, "&gt;")
              .replace(/"/g, "&quot;")
              .replace(/'/g, "&#039;");
  }
});
