/**
 * MemoryStore - Persistent Memory Engine for S.U.N.D.A.Y. AI Desktop
 */
class MemoryStore {
  constructor() {
    this.storageKey = 'pai_ai_memories';
    this.memories = this.loadMemories();
  }

  loadMemories() {
    try {
      const saved = localStorage.getItem(this.storageKey) || localStorage.getItem('sunday_ai_memories');
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.error('Failed to load memories:', e);
    }
    return [
      { id: 'mem_default_1', fact: 'AI Assistant Name is set to P.A.I.', category: 'Identity', date: new Date().toISOString() }
    ];
  }

  saveMemories() {
    try {
      localStorage.setItem(this.storageKey, JSON.stringify(this.memories));
    } catch (e) {
      console.error('Failed to save memories:', e);
    }
  }

  getMemories() {
    return this.memories;
  }

  addMemory(fact, category = 'General') {
    const trimmed = fact.trim();
    if (!trimmed) return null;

    const exists = this.memories.some(m => m.fact.toLowerCase() === trimmed.toLowerCase());
    if (exists) return null;

    const newMem = {
      id: 'mem_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7),
      fact: trimmed,
      category: category,
      date: new Date().toISOString()
    };

    this.memories.unshift(newMem);
    this.saveMemories();
    return newMem;
  }

  deleteMemory(id) {
    this.memories = this.memories.filter(m => m.id !== id);
    this.saveMemories();
  }

  clearAllMemories() {
    this.memories = [];
    this.saveMemories();
  }

  autoExtractMemory(userMessage) {
    if (!userMessage || typeof userMessage !== 'string') return [];

    const extracted = [];
    const text = userMessage.trim();

    const patterns = [
      { regex: /(?:your name is|call yourself|you are called)\s+([A-Za-z0-9_\-\s.]+)/i, category: 'Identity', template: (match) => `AI Assistant Name is ${match[1].trim()}` },
      { regex: /(?:my name is|i am called|call me)\s+([A-Za-z0-9_\-\s.]+)/i, category: 'Personal', template: (match) => `User's Name is ${match[1].trim()}` },
      { regex: /(?:i work as a|i am a|my profession is|my job is)\s+([A-Za-z0-9_\-\s]+)/i, category: 'Personal', template: (match) => `User works as ${match[1].trim()}` },
      { regex: /(?:i prefer|my favorite|i like using|i use)\s+([A-Za-z0-9_\-\s]+)/i, category: 'Preferences', template: (match) => `User preference: ${match[0].trim()}` },
      { regex: /(?:remember that|note that)\s+(.+)/i, category: 'General', template: (match) => `Important fact: ${match[1].trim()}` }
    ];

    for (const p of patterns) {
      const match = text.match(p.regex);
      if (match && match[1]) {
        const fact = p.template(match);
        const added = this.addMemory(fact, p.category);
        if (added) {
          extracted.push(added);
        }
      }
    }

    return extracted;
  }

  getSystemMemoryPrompt() {
    if (!this.memories || this.memories.length === 0) {
      return '';
    }

    let memoryText = `\n\n[PERSISTENT LONG-TERM MEMORY BANK]\nYou have stored long-term memory details about the user and your identity. Always respect these facts:\n`;
    this.memories.forEach(m => {
      memoryText += `- (${m.category}) ${m.fact}\n`;
    });
    memoryText += `[END MEMORY BANK]\n`;

    return memoryText;
  }
}

window.MemoryStore = MemoryStore;
