/**
 * MemoryManager — Controls Memory Bank UI rendering, updates, and prompt building.
 */
export class MemoryManager {
  constructor(db) {
    this.db = db;
  }

  async getMemories() {
    return await this.db.getAllMemories();
  }

  async addMemory(fact, category = 'General') {
    return await this.db.addMemory(fact, category);
  }

  async deleteMemory(id) {
    return await this.db.deleteMemory(id);
  }

  async clearAllMemories() {
    return await this.db.clearAllMemories();
  }

  async renderMemoryUI(containerEl, countBadgeEl) {
    const memories = await this.getMemories();
    if (countBadgeEl) {
      countBadgeEl.textContent = `${memories.length} item${memories.length === 1 ? '' : 's'}`;
    }

    if (!containerEl) return;

    if (memories.length === 0) {
      containerEl.innerHTML = `
        <div style="text-align: center; color: var(--text-dim); padding: 32px 16px;">
          <p>No saved memories yet.</p>
          <p style="font-size: 12px; margin-top: 4px;">P.A.I.'s AI Director model automatically learns facts as you chat, or you can add them manually.</p>
        </div>
      `;
      return;
    }

    containerEl.innerHTML = memories.map(m => `
      <div class="memory-card" data-id="${m.id}" style="background: rgba(255,255,255,0.03); border: 1px solid var(--border-color); border-radius: var(--radius-sm); padding: 10px 12px; margin-bottom: 8px; display: flex; align-items: center; justify-content: space-between;">
        <div>
          <span style="font-size: 10px; font-weight: 700; text-transform: uppercase; background: rgba(0, 242, 254, 0.15); color: var(--accent-cyan); padding: 2px 6px; border-radius: 4px; margin-right: 8px;">${this.escapeHtml(m.category || 'General')}</span>
          <span style="font-size: 13px; color: var(--text-main);">${this.escapeHtml(m.fact)}</span>
        </div>
        <button class="btn-delete-mem" data-id="${m.id}" title="Delete Memory" style="background: transparent; border: none; color: var(--text-dim); cursor: pointer; font-size: 14px; padding: 4px;">✕</button>
      </div>
    `).join('');
  }

  async getSystemMemoryPrompt() {
    const memories = await this.getMemories();
    if (memories.length === 0) return '';

    let prompt = `\n\n[PERSISTENT LONG-TERM MEMORY BANK]\n`;
    prompt += `You have learned and stored key facts about the user and your environment. Respect these facts:\n`;
    memories.forEach(m => {
      prompt += `- (${m.category}) ${m.fact}\n`;
    });
    prompt += `[END MEMORY BANK]\n`;
    return prompt;
  }

  escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }
}
