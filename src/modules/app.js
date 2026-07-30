/**
 * P.A.I. Main Modular Application Controller
 */
import { PAIDatabase } from './db.js';
import { ThemeManager } from './theme.js';
import { OllamaClient } from './ollama.js';
import { DirectorModel } from './director.js';
import { MemoryManager } from './memory.js';
import { ChatManager } from './chat.js';
import { CanvasNeuralVisualizer } from './canvas.js';

document.addEventListener('DOMContentLoaded', async () => {
  // Initialize Core Services
  const db = new PAIDatabase();
  await db.init();

  const themeManager = new ThemeManager(db);
  await themeManager.init();

  const ollamaClient = new OllamaClient(db);
  await ollamaClient.init();

  const directorModel = new DirectorModel(ollamaClient, db);
  const memoryManager = new MemoryManager(db);
  const chatManager = new ChatManager(db);
  await chatManager.init();

  const canvasVisualizer = new CanvasNeuralVisualizer();
  canvasVisualizer.init();

  // App UI State
  const state = {
    isGenerating: false,
    abortController: null,
    fastMode: await db.getSetting('fast_mode', true),
    humanizeMode: await db.getSetting('humanize_mode', true),
    assistantName: await db.getSetting('assistant_name', 'P.A.I.'),
    bossProfile: await db.getSetting('boss_profile', {
      name: 'Boss',
      role: 'Executive',
      style: 'Executive & Direct (Concise, zero fluff)',
      instructions: 'Provide clean, direct executive answers without fluff.'
    }),
    attachedFiles: []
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

    btnNewChat: document.getElementById('btn-new-chat'),
    chatHistoryList: document.getElementById('chat-history-list'),
    historySearchInput: document.getElementById('history-search-input'),

    messagesViewport: document.getElementById('messages-viewport'),
    emptyState: document.getElementById('empty-state'),
    chatTextarea: document.getElementById('chat-textarea'),
    btnSendMsg: document.getElementById('btn-send-msg'),
    btnStopStream: document.getElementById('btn-stop-stream'),

    btnAttachFile: document.getElementById('btn-attach-file'),
    fileInputHidden: document.getElementById('file-input-hidden'),
    attachedFilesContainer: document.getElementById('attached-files-container'),
    btnVoiceInput: document.getElementById('btn-voice-input'),

    btnCopyAll: document.getElementById('btn-copy-all'),
    btnExportMd: document.getElementById('btn-export-md'),
    btnExportChat: document.getElementById('btn-export-chat'),
    btnClearChat: document.getElementById('btn-clear-chat'),

    // Modals
    btnOpenBossModal: document.getElementById('btn-open-boss-modal'),
    btnOpenBossHeader: document.getElementById('btn-open-boss-header'),
    btnCloseBossModal: document.getElementById('btn-close-boss-modal'),
    bossModal: document.getElementById('boss-modal'),
    bossInputName: document.getElementById('boss-input-name'),
    bossInputRole: document.getElementById('boss-input-role'),
    bossSelectStyle: document.getElementById('boss-select-style'),
    bossTextareaInstructions: document.getElementById('boss-textarea-instructions'),
    btnSaveBossProfile: document.getElementById('btn-save-boss-profile'),

    btnOpenMemoryModal: document.getElementById('btn-open-memory-modal'),
    btnCloseMemoryModal: document.getElementById('btn-close-memory-modal'),
    memoryModal: document.getElementById('memory-modal'),
    memoryListContainer: document.getElementById('memory-list-container'),
    memoryCountBadge: document.getElementById('memory-count-badge'),
    inputNewMemory: document.getElementById('input-new-memory'),
    btnAddMemoryManual: document.getElementById('btn-add-memory-manual'),
    btnClearAllMemories: document.getElementById('btn-clear-all-memories'),

    btnOpenSettingsModal: document.getElementById('btn-open-settings-modal'),
    btnCloseSettingsModal: document.getElementById('btn-close-settings-modal'),
    settingsModal: document.getElementById('settings-modal'),
    settingOllamaHost: document.getElementById('setting-ollama-host'),
    settingTemperature: document.getElementById('setting-temperature'),
    tempValDisplay: document.getElementById('temp-val-display')
  };

  // --- INITIAL RENDER ---
  refreshUI();

  // --- OLLAMA STATUS & MODELS ---
  async function checkOllama() {
    if (el.ollamaStatusDot) el.ollamaStatusDot.className = 'status-dot checking';
    const status = await ollamaClient.checkStatus();

    if (status.online) {
      if (el.ollamaStatusDot) el.ollamaStatusDot.className = 'status-dot online';
      populateModelDropdown(status.models);
    } else {
      if (el.ollamaStatusDot) el.ollamaStatusDot.className = 'status-dot offline';
      if (el.modelDropdown) el.modelDropdown.innerHTML = '<option value="">No local models found</option>';
    }
  }

  function populateModelDropdown(models) {
    if (!el.modelDropdown) return;
    el.modelDropdown.innerHTML = models.map(m => `
      <option value="${m.name}" ${m.name === ollamaClient.activeModel ? 'selected' : ''}>${m.name}</option>
    `).join('');
  }

  checkOllama();

  // --- UI RENDER HELPERS ---
  function refreshUI() {
    chatManager.renderHistoryUI(el.chatHistoryList, el.historySearchInput ? el.historySearchInput.value : '');
    chatManager.renderMessagesUI(el.messagesViewport, el.emptyState, state.assistantName);
    memoryManager.renderMemoryUI(el.memoryListContainer, el.memoryCountBadge);

    if (el.btnSpeedToggle) {
      el.btnSpeedToggle.classList.toggle('active', state.fastMode);
      el.btnSpeedToggle.innerHTML = state.fastMode ? '⚡ 2K Fast' : '🧠 4K Deep';
    }

    if (el.btnHumanizeToggle) {
      el.btnHumanizeToggle.classList.toggle('active', state.humanizeMode);
    }
  }

  // --- EVENT LISTENERS ---

  // Window controls (Electron bridge)
  if (window.electronAPI) {
    el.btnWinMin?.addEventListener('click', () => window.electronAPI.minimizeWindow());
    el.btnWinMax?.addEventListener('click', () => window.electronAPI.maximizeWindow());
    el.btnWinClose?.addEventListener('click', () => window.electronAPI.closeWindow());
  }

  // Refresh Models
  el.btnRefreshModels?.addEventListener('click', () => checkOllama());

  // Select Model
  el.modelDropdown?.addEventListener('change', (e) => {
    ollamaClient.setActiveModel(e.target.value);
  });

  // Speed Mode Toggle
  el.btnSpeedToggle?.addEventListener('click', async () => {
    state.fastMode = !state.fastMode;
    await db.setSetting('fast_mode', state.fastMode);
    refreshUI();
  });

  // Humanize Mode Toggle
  el.btnHumanizeToggle?.addEventListener('click', async () => {
    state.humanizeMode = !state.humanizeMode;
    await db.setSetting('humanize_mode', state.humanizeMode);
    refreshUI();
  });

  // New Chat
  el.btnNewChat?.addEventListener('click', async () => {
    await chatManager.createNewChat();
    refreshUI();
  });

  // Select or Delete Chat from History
  el.chatHistoryList?.addEventListener('click', async (e) => {
    const deleteBtn = e.target.closest('.btn-delete-chat');
    if (deleteBtn) {
      const chatId = deleteBtn.getAttribute('data-chat-id');
      await db.deleteChat(chatId);
      chatManager.chats = await db.getAllChats();
      if (chatManager.activeChatId === chatId) {
        if (chatManager.chats.length > 0) {
          await chatManager.setActiveChat(chatManager.chats[0].id);
        } else {
          await chatManager.createNewChat();
        }
      }
      refreshUI();
      return;
    }

    const historyItem = e.target.closest('.history-item');
    if (historyItem) {
      const chatId = historyItem.getAttribute('data-chat-id');
      await chatManager.setActiveChat(chatId);
      refreshUI();
    }
  });

  // Search History Filter
  el.historySearchInput?.addEventListener('input', () => {
    chatManager.renderHistoryUI(el.chatHistoryList, el.historySearchInput.value);
  });

  // Preset Cards click on empty state
  document.querySelectorAll('.preset-card').forEach(card => {
    card.addEventListener('click', () => {
      const text = card.getAttribute('data-prompt') || card.innerText;
      if (el.chatTextarea) {
        el.chatTextarea.value = text;
        handleSendMessage();
      }
    });
  });

  // Textarea Auto-expand & Enter Key Send
  if (el.chatTextarea) {
    el.chatTextarea.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        handleSendMessage();
      }
    });
  }

  el.btnSendMsg?.addEventListener('click', () => handleSendMessage());
  el.btnStopStream?.addEventListener('click', () => stopStreaming());

  // --- SEND MESSAGE & STREAMING ---
  async function handleSendMessage() {
    if (state.isGenerating || !el.chatTextarea) return;

    const userText = el.chatTextarea.value.trim();
    if (!userText && state.attachedFiles.length === 0) return;

    el.chatTextarea.value = '';
    state.isGenerating = true;
    canvasVisualizer.setThinking(true);
    if (el.btnSendMsg) el.btnSendMsg.style.display = 'none';
    if (el.btnStopStream) el.btnStopStream.style.display = 'flex';

    // 1. Add user message
    await chatManager.addMessage('user', userText);
    refreshUI();

    // 2. Background Director Model Memory Extraction (Async)
    directorModel.extractMemoriesAndContext(userText).then((extracted) => {
      if (extracted.length > 0) {
        memoryManager.renderMemoryUI(el.memoryListContainer, el.memoryCountBadge);
      }
    }).catch(err => console.warn('Director extraction note:', err));

    // 3. Prepare system prompt & memory context
    const memoryContext = await memoryManager.getSystemMemoryPrompt();
    const systemPromptBase = await db.getSetting('system_prompt', 'You are P.A.I., a highly intelligent, fast, and helpful AI assistant.');
    
    const bossCtx = `[BOSS EXECUTIVE PROFILE]\nName: ${state.bossProfile.name || 'Boss'}\nRole: ${state.bossProfile.role || 'Executive'}\nDirectives: ${state.bossProfile.instructions || 'Direct answers.'}\n[END PROFILE]`;
    const fullSystemPrompt = `${systemPromptBase}\n${bossCtx}${memoryContext}`;

    const apiMessages = [
      { role: 'system', content: fullSystemPrompt },
      ...chatManager.messages.map(m => ({ role: m.role, content: m.content }))
    ];

    // 4. Create empty assistant message bubble for streaming
    const assistantMsg = await chatManager.addMessage('assistant', '');
    chatManager.renderMessagesUI(el.messagesViewport, el.emptyState, state.assistantName);

    state.abortController = new AbortController();
    let accumulatedText = '';

    try {
      await ollamaClient.generateStream(
        apiMessages,
        {
          temperature: await db.getSetting('temperature', 0.7),
          fastMode: state.fastMode
        },
        async (chunk) => {
          accumulatedText += chunk;
          await chatManager.updateMessageContent(assistantMsg.id, accumulatedText);
          chatManager.renderMessagesUI(el.messagesViewport, el.emptyState, state.assistantName);
        },
        state.abortController.signal
      );
    } catch (err) {
      if (err.name !== 'AbortError') {
        accumulatedText += `\n\n*[Error generating response: ${err.message}]*`;
        await chatManager.updateMessageContent(assistantMsg.id, accumulatedText);
        chatManager.renderMessagesUI(el.messagesViewport, el.emptyState, state.assistantName);
      }
    } finally {
      stopStreaming();
    }
  }

  function stopStreaming() {
    if (state.abortController) {
      state.abortController.abort();
      state.abortController = null;
    }
    state.isGenerating = false;
    canvasVisualizer.setThinking(false);
    if (el.btnSendMsg) el.btnSendMsg.style.display = 'flex';
    if (el.btnStopStream) el.btnStopStream.style.display = 'none';
  }

  // --- EXPORT & CLEAR ---
  el.btnExportMd?.addEventListener('click', () => {
    const md = chatManager.exportAsMarkdown();
    const blob = new Blob([md], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `PAI_Chat_Export_${Date.now()}.md`;
    a.click();
    URL.revokeObjectURL(url);
  });

  el.btnClearChat?.addEventListener('click', async () => {
    if (confirm('Clear active chat history?')) {
      await chatManager.deleteActiveChat();
      refreshUI();
    }
  });

  // --- MODAL CONTROLS & THEME EVENTS ---
  setupModalEvents();

  function setupModalEvents() {
    // Open/Close Boss Profile Modal
    el.btnOpenBossModal?.addEventListener('click', () => openModal(el.bossModal));
    el.btnOpenBossHeader?.addEventListener('click', () => openModal(el.bossModal));
    el.btnCloseBossModal?.addEventListener('click', () => closeModal(el.bossModal));

    // Save Boss Profile
    el.btnSaveBossProfile?.addEventListener('click', async () => {
      state.bossProfile = {
        name: el.bossInputName?.value || 'Boss',
        role: el.bossInputRole?.value || 'Executive',
        style: el.bossSelectStyle?.value || 'Executive & Direct',
        instructions: el.bossTextareaInstructions?.value || ''
      };
      await db.setSetting('boss_profile', state.bossProfile);
      closeModal(el.bossModal);
    });

    // Open/Close Memory Modal
    el.btnOpenMemoryModal?.addEventListener('click', () => {
      memoryManager.renderMemoryUI(el.memoryListContainer, el.memoryCountBadge);
      openModal(el.memoryModal);
    });
    el.btnCloseMemoryModal?.addEventListener('click', () => closeModal(el.memoryModal));

    // Add Memory Manual
    el.btnAddMemoryManual?.addEventListener('click', async () => {
      const text = el.inputNewMemory?.value.trim();
      if (text) {
        await memoryManager.addMemory(text, 'Manual');
        if (el.inputNewMemory) el.inputNewMemory.value = '';
        memoryManager.renderMemoryUI(el.memoryListContainer, el.memoryCountBadge);
      }
    });

    // Delete Memory Event Delegation
    el.memoryListContainer?.addEventListener('click', async (e) => {
      const delBtn = e.target.closest('.btn-delete-mem');
      if (delBtn) {
        const id = delBtn.getAttribute('data-id');
        await memoryManager.deleteMemory(id);
        memoryManager.renderMemoryUI(el.memoryListContainer, el.memoryCountBadge);
      }
    });

    // Clear All Memories
    el.btnClearAllMemories?.addEventListener('click', async () => {
      if (confirm('Clear all saved memories in P.A.I.?')) {
        await memoryManager.clearAllMemories();
        memoryManager.renderMemoryUI(el.memoryListContainer, el.memoryCountBadge);
      }
    });

    // Open/Close Settings Modal
    el.btnOpenSettingsModal?.addEventListener('click', () => openModal(el.settingsModal));
    el.btnCloseSettingsModal?.addEventListener('click', () => closeModal(el.settingsModal));

    // Close Modals on Backdrop Click or Back Buttons
    document.querySelectorAll('.modal-overlay, .btn-close-modal').forEach(btn => {
      btn.addEventListener('click', (e) => {
        if (e.target === btn || btn.classList.contains('btn-close-modal')) {
          closeAllModals();
        }
      });
    });

    // Theme Option Cards in Settings
    document.querySelectorAll('.theme-card').forEach(card => {
      card.addEventListener('click', () => {
        const theme = card.getAttribute('data-theme');
        if (theme) themeManager.applyTheme(theme);
      });
    });
  }

  function openModal(modalEl) {
    if (modalEl) modalEl.style.display = 'flex';
  }

  function closeModal(modalEl) {
    if (modalEl) modalEl.style.display = 'none';
  }

  function closeAllModals() {
    document.querySelectorAll('.modal-wrapper').forEach(m => m.style.display = 'none');
  }
});
