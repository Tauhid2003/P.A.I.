/**
 * OllamaClient — Local Ollama REST API Client & Stream Controller
 */
export class OllamaClient {
  constructor(db) {
    this.db = db;
    this.host = 'http://127.0.0.1:11434';
    this.activeModel = '';
    this.models = [];
  }

  async init() {
    const savedHost = await this.db.getSetting('ollama_host', 'http://127.0.0.1:11434');
    this.host = (savedHost || 'http://127.0.0.1:11434').replace('localhost', '127.0.0.1');
    this.activeModel = await this.db.getSetting('active_model', '');
  }

  setHost(newHost) {
    this.host = (newHost || 'http://127.0.0.1:11434').replace('localhost', '127.0.0.1');
    this.db.setSetting('ollama_host', this.host);
  }

  setActiveModel(modelName) {
    this.activeModel = modelName;
    this.db.setSetting('active_model', modelName);
  }

  async checkStatus() {
    try {
      const res = await fetch(`${this.host}/api/tags`, { method: 'GET' });
      if (res.ok) {
        const data = await res.json();
        this.models = data.models || [];
        if (!this.activeModel && this.models.length > 0) {
          this.setActiveModel(this.models[0].name);
        }
        return { online: true, models: this.models };
      }
    } catch (e) {
      console.warn('Ollama status check failed:', e);
    }
    return { online: false, models: [] };
  }

  async generateStream(messages, options = {}, onChunk, signal) {
    const endpoint = `${this.host}/api/chat`;
    const payload = {
      model: options.model || this.activeModel,
      messages: messages,
      stream: true,
      options: {
        temperature: options.temperature ?? 0.7,
        num_ctx: options.fastMode ? 2048 : 4096,
        ...(options.extraOptions || {})
      }
    };

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal
    });

    if (!response.ok) {
      throw new Error(`Ollama API error (${response.status}): ${await response.text()}`);
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder('utf-8');
    let buffer = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() || '';

      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed) continue;
        try {
          const parsed = JSON.parse(trimmed);
          if (parsed.message && parsed.message.content) {
            onChunk(parsed.message.content, parsed);
          }
        } catch (e) {
          console.warn('Failed to parse chunk:', line, e);
        }
      }
    }

    if (buffer.trim()) {
      try {
        const parsed = JSON.parse(buffer.trim());
        if (parsed.message && parsed.message.content) {
          onChunk(parsed.message.content, parsed);
        }
      } catch {}
    }
  }

  async generateCompletion(prompt, options = {}) {
    const endpoint = `${this.host}/api/generate`;
    const payload = {
      model: options.model || this.activeModel,
      prompt: prompt,
      stream: false,
      options: {
        temperature: options.temperature ?? 0.1,
        num_predict: options.num_predict || 150
      }
    };

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      throw new Error(`Ollama completion error (${response.status})`);
    }

    const data = await response.json();
    return data.response || '';
  }
}
