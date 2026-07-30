/**
 * ChatManager — Controls chat thread sessions, message history, Markdown/KaTeX rendering, and exports.
 */
export class ChatManager {
  constructor(db) {
    this.db = db;
    this.activeChatId = null;
    this.messages = [];
    this.chats = [];
  }

  async init() {
    this.chats = await this.db.getAllChats();
    const lastActiveId = await this.db.getSetting('active_chat_id', null);

    if (lastActiveId && this.chats.some(c => c.id === lastActiveId)) {
      await this.setActiveChat(lastActiveId);
    } else if (this.chats.length > 0) {
      await this.setActiveChat(this.chats[0].id);
    } else {
      await this.createNewChat();
    }
  }

  async createNewChat(title = 'New Conversation') {
    const chatId = 'chat_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7);
    const newChat = {
      id: chatId,
      title: title,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    await this.db.saveChat(newChat);
    this.chats = await this.db.getAllChats();
    await this.setActiveChat(chatId);
    return newChat;
  }

  async setActiveChat(chatId) {
    this.activeChatId = chatId;
    await this.db.setSetting('active_chat_id', chatId);
    this.messages = await this.db.getMessagesForChat(chatId);
  }

  async addMessage(role, content, extra = {}) {
    if (!this.activeChatId) {
      await this.createNewChat();
    }

    const message = {
      id: 'msg_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7),
      chatId: this.activeChatId,
      role: role,
      content: content,
      timestamp: new Date().toISOString(),
      ...extra
    };

    await this.db.saveMessage(message);
    this.messages.push(message);

    // Update chat title if first user message
    const userMsgs = this.messages.filter(m => m.role === 'user');
    if (userMsgs.length === 1 && role === 'user') {
      const activeChat = this.chats.find(c => c.id === this.activeChatId);
      if (activeChat && activeChat.title === 'New Conversation') {
        activeChat.title = content.slice(0, 32).trim() + (content.length > 32 ? '...' : '');
        activeChat.updatedAt = new Date().toISOString();
        await this.db.saveChat(activeChat);
        this.chats = await this.db.getAllChats();
      }
    }

    return message;
  }

  async updateMessageContent(messageId, newContent, extra = {}) {
    const msg = this.messages.find(m => m.id === messageId);
    if (msg) {
      msg.content = newContent;
      Object.assign(msg, extra);
      await this.db.saveMessage(msg);
    }
  }

  async deleteActiveChat() {
    if (!this.activeChatId) return;
    await this.db.deleteChat(this.activeChatId);
    this.chats = await this.db.getAllChats();
    if (this.chats.length > 0) {
      await this.setActiveChat(this.chats[0].id);
    } else {
      await this.createNewChat();
    }
  }

  renderHistoryUI(listContainerEl, filterQuery = '') {
    if (!listContainerEl) return;
    const query = filterQuery.toLowerCase().trim();

    const filtered = this.chats.filter(c => c.title.toLowerCase().includes(query));

    listContainerEl.innerHTML = filtered.map(c => `
      <div class="history-item ${c.id === this.activeChatId ? 'active' : ''}" data-chat-id="${c.id}">
        <span class="history-title">${this.escapeHtml(c.title)}</span>
        <button class="btn-delete-chat" data-chat-id="${c.id}" title="Delete Chat">✕</button>
      </div>
    `).join('');
  }

  renderMessagesUI(viewportEl, emptyStateEl, assistantName = 'P.A.I.') {
    if (!viewportEl) return;

    if (this.messages.length === 0) {
      if (emptyStateEl) emptyStateEl.style.display = 'flex';
      viewportEl.innerHTML = '';
      if (emptyStateEl) viewportEl.appendChild(emptyStateEl);
      return;
    }

    if (emptyStateEl) emptyStateEl.style.display = 'none';

    let html = '';
    for (const msg of this.messages) {
      html += this.buildMessageHTML(msg, assistantName);
    }

    viewportEl.innerHTML = html;
    this.enhanceCodeBlocks(viewportEl);
    this.scrollToBottom(viewportEl);
  }

  buildMessageHTML(msg, assistantName) {
    const isUser = msg.role === 'user';
    const senderName = isUser ? 'Boss' : assistantName;
    const avatarContent = isUser ? '👤' : '⚡';
    const formattedContent = this.formatMarkdown(msg.content);

    return `
      <div class="msg-row ${isUser ? 'user' : 'assistant'}" id="${msg.id}">
        <div class="msg-avatar">${avatarContent}</div>
        <div class="msg-content-wrapper">
          <div class="msg-header-name">
            <span>${this.escapeHtml(senderName)}</span>
            <span style="font-size: 11px; color: var(--text-dim); margin-left: auto;">${new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
          </div>
          <div class="msg-bubble">${formattedContent}</div>
        </div>
      </div>
    `;
  }

  formatMarkdown(content) {
    if (!content) return '';
    if (window.marked) {
      try {
        return window.marked.parse(content);
      } catch (e) {
        console.warn('Marked parse error:', e);
      }
    }
    return `<p>${this.escapeHtml(content).replace(/\n/g, '<br>')}</p>`;
  }

  enhanceCodeBlocks(container) {
    const preBlocks = container.querySelectorAll('pre');
    preBlocks.forEach(pre => {
      if (pre.querySelector('.code-header')) return; // Already enhanced

      const codeEl = pre.querySelector('code');
      const langMatch = codeEl ? codeEl.className.match(/language-(\w+)/) : null;
      const lang = langMatch ? langMatch[1] : 'code';

      const header = document.createElement('div');
      header.className = 'code-header';
      header.innerHTML = `
        <span>${lang}</span>
        <button class="copy-code-btn" title="Copy code">📋 Copy</button>
      `;

      pre.insertBefore(header, pre.firstChild);

      const copyBtn = header.querySelector('.copy-code-btn');
      copyBtn.addEventListener('click', () => {
        const textToCopy = codeEl ? codeEl.innerText : pre.innerText;
        navigator.clipboard.writeText(textToCopy);
        copyBtn.innerHTML = '✓ Copied';
        setTimeout(() => copyBtn.innerHTML = '📋 Copy', 2000);
      });
    });
  }

  scrollToBottom(viewportEl) {
    if (viewportEl) {
      viewportEl.scrollTop = viewportEl.scrollHeight;
    }
  }

  exportAsMarkdown() {
    let md = `# Conversation Export — ${new Date().toLocaleString()}\n\n`;
    for (const msg of this.messages) {
      const roleName = msg.role === 'user' ? 'Boss' : 'P.A.I.';
      md += `### ${roleName} (${new Date(msg.timestamp).toLocaleTimeString()})\n\n${msg.content}\n\n---\n\n`;
    }
    return md;
  }

  escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }
}
