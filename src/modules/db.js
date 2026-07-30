/**
 * PAIDatabase — Native IndexedDB Storage Manager for P.A.I.
 * Handles async persistent storage for chats, messages, memory bank, and app settings.
 * Includes legacy LocalStorage auto-migration.
 */
export class PAIDatabase {
  constructor(dbName = 'PAI_Database', version = 1) {
    this.dbName = dbName;
    this.version = version;
    this.db = null;
  }

  async init() {
    if (this.db) return this.db;

    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.dbName, this.version);

      request.onupgradeneeded = (event) => {
        const db = event.target.result;

        // Chats store
        if (!db.objectStoreNames.contains('chats')) {
          const chatStore = db.createObjectStore('chats', { keyPath: 'id' });
          chatStore.createIndex('updatedAt', 'updatedAt', { unique: false });
        }

        // Messages store
        if (!db.objectStoreNames.contains('messages')) {
          const msgStore = db.createObjectStore('messages', { keyPath: 'id' });
          msgStore.createIndex('chatId', 'chatId', { unique: false });
          msgStore.createIndex('timestamp', 'timestamp', { unique: false });
        }

        // Memories store
        if (!db.objectStoreNames.contains('memories')) {
          const memStore = db.createObjectStore('memories', { keyPath: 'id' });
          memStore.createIndex('category', 'category', { unique: false });
          memStore.createIndex('date', 'date', { unique: false });
        }

        // Settings store
        if (!db.objectStoreNames.contains('settings')) {
          db.createObjectStore('settings', { keyPath: 'key' });
        }
      };

      request.onsuccess = async (event) => {
        this.db = event.target.result;
        try {
          await this.migrateLegacyLocalStorage();
        } catch (err) {
          console.warn('LocalStorage migration warning:', err);
        }
        resolve(this.db);
      };

      request.onerror = (event) => {
        console.error('IndexedDB open error:', event.target.error);
        reject(event.target.error);
      };
    });
  }

  // --- GENERIC PROMISE HELPERS ---
  async getStore(storeName, mode = 'readonly') {
    await this.init();
    const tx = this.db.transaction(storeName, mode);
    return tx.objectStore(storeName);
  }

  // --- SETTINGS (KV) ---
  async getSetting(key, defaultValue = null) {
    try {
      const store = await this.getStore('settings', 'readonly');
      return new Promise((resolve) => {
        const req = store.get(key);
        req.onsuccess = () => resolve(req.result ? req.result.value : defaultValue);
        req.onerror = () => resolve(defaultValue);
      });
    } catch {
      return defaultValue;
    }
  }

  async setSetting(key, value) {
    const store = await this.getStore('settings', 'readwrite');
    return new Promise((resolve, reject) => {
      const req = store.put({ key, value });
      req.onsuccess = () => resolve(true);
      req.onerror = () => reject(req.error);
    });
  }

  // --- CHATS ---
  async getAllChats() {
    const store = await this.getStore('chats', 'readonly');
    return new Promise((resolve) => {
      const req = store.getAll();
      req.onsuccess = () => {
        const chats = req.result || [];
        chats.sort((a, b) => new Date(b.updatedAt || b.createdAt) - new Date(a.updatedAt || a.createdAt));
        resolve(chats);
      };
      req.onerror = () => resolve([]);
    });
  }

  async saveChat(chat) {
    const store = await this.getStore('chats', 'readwrite');
    return new Promise((resolve, reject) => {
      const req = store.put(chat);
      req.onsuccess = () => resolve(chat);
      req.onerror = () => reject(req.error);
    });
  }

  async deleteChat(chatId) {
    const db = await this.init();
    const tx = db.transaction(['chats', 'messages'], 'readwrite');
    const chatStore = tx.objectStore('chats');
    const msgStore = tx.objectStore('messages');

    chatStore.delete(chatId);

    // Delete associated messages
    const index = msgStore.index('chatId');
    const keyReq = index.getAllKeys(chatId);
    keyReq.onsuccess = () => {
      (keyReq.result || []).forEach(msgId => msgStore.delete(msgId));
    };

    return new Promise((resolve) => {
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => resolve(false);
    });
  }

  // --- MESSAGES ---
  async getMessagesForChat(chatId) {
    const store = await this.getStore('messages', 'readonly');
    const index = store.index('chatId');
    return new Promise((resolve) => {
      const req = index.getAll(chatId);
      req.onsuccess = () => {
        const msgs = req.result || [];
        msgs.sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
        resolve(msgs);
      };
      req.onerror = () => resolve([]);
    });
  }

  async saveMessage(message) {
    const store = await this.getStore('messages', 'readwrite');
    return new Promise((resolve, reject) => {
      const req = store.put(message);
      req.onsuccess = () => resolve(message);
      req.onerror = () => reject(req.error);
    });
  }

  // --- MEMORIES ---
  async getAllMemories() {
    const store = await this.getStore('memories', 'readonly');
    return new Promise((resolve) => {
      const req = store.getAll();
      req.onsuccess = () => {
        const mems = req.result || [];
        mems.sort((a, b) => new Date(b.date) - new Date(a.date));
        resolve(mems);
      };
      req.onerror = () => resolve([]);
    });
  }

  async addMemory(fact, category = 'General') {
    const trimmed = (fact || '').trim();
    if (!trimmed) return null;

    const existing = await this.getAllMemories();
    if (existing.some(m => m.fact.toLowerCase() === trimmed.toLowerCase())) {
      return null;
    }

    const memory = {
      id: 'mem_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7),
      fact: trimmed,
      category,
      date: new Date().toISOString()
    };

    const store = await this.getStore('memories', 'readwrite');
    return new Promise((resolve, reject) => {
      const req = store.add(memory);
      req.onsuccess = () => resolve(memory);
      req.onerror = () => reject(req.error);
    });
  }

  async deleteMemory(id) {
    const store = await this.getStore('memories', 'readwrite');
    return new Promise((resolve) => {
      const req = store.delete(id);
      req.onsuccess = () => resolve(true);
      req.onerror = () => resolve(false);
    });
  }

  async clearAllMemories() {
    const store = await this.getStore('memories', 'readwrite');
    return new Promise((resolve) => {
      const req = store.clear();
      req.onsuccess = () => resolve(true);
      req.onerror = () => resolve(false);
    });
  }

  // --- LEGACY MIGRATION FROM LOCALSTORAGE ---
  async migrateLegacyLocalStorage() {
    const migratedFlag = await this.getSetting('legacy_migrated', false);
    if (migratedFlag) return;

    // Migrate settings
    const settingKeys = [
      'ollama_host', 'active_model', 'temperature', 'system_prompt',
      'fast_mode', 'humanize_mode', 'offline_mode', 'app_theme',
      'assistant_name', 'assistant_archetype', 'assistant_persona_prompt',
      'tts_voice_uri', 'tts_voice_rate', 'tts_voice_pitch', 'boss_profile'
    ];

    for (const k of settingKeys) {
      const val = localStorage.getItem(k);
      if (val !== null) {
        try {
          const parsed = JSON.parse(val);
          await this.setSetting(k, parsed);
        } catch {
          await this.setSetting(k, val);
        }
      }
    }

    // Migrate legacy memories
    const savedMem = localStorage.getItem('pai_ai_memories') || localStorage.getItem('sunday_ai_memories');
    if (savedMem) {
      try {
        const memList = JSON.parse(savedMem);
        if (Array.isArray(memList)) {
          for (const m of memList) {
            await this.addMemory(m.fact || m, m.category || 'General');
          }
        }
      } catch (e) {
        console.warn('Memory migration parse error:', e);
      }
    }

    // Migrate legacy chats
    const savedChats = localStorage.getItem('ollama_chats');
    if (savedChats) {
      try {
        const chatList = JSON.parse(savedChats);
        if (Array.isArray(chatList)) {
          for (const c of chatList) {
            const chatId = c.id || ('chat_' + Date.now() + '_' + Math.random().toString(36).substring(2, 6));
            const chatObj = {
              id: chatId,
              title: c.title || 'Untitled Conversation',
              createdAt: c.createdAt || new Date().toISOString(),
              updatedAt: c.updatedAt || new Date().toISOString()
            };
            await this.saveChat(chatObj);

            if (Array.isArray(c.messages)) {
              for (const msg of c.messages) {
                await this.saveMessage({
                  id: msg.id || ('msg_' + Date.now() + '_' + Math.random().toString(36).substring(2, 6)),
                  chatId: chatId,
                  role: msg.role || 'user',
                  content: msg.content || '',
                  timestamp: msg.timestamp || new Date().toISOString()
                });
              }
            }
          }
        }
      } catch (e) {
        console.warn('Chat migration parse error:', e);
      }
    }

    await this.setSetting('legacy_migrated', true);
  }
}
