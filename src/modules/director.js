/**
 * DirectorModel — AI Context, Memory & Intent Director Engine
 * 
 * SPECIAL THANKS & DEVELOPER CREDIT:
 * Inspired by RaSan147 (Creator of VoiceAI-Asuna: https://github.com/RaSan147/VoiceAI-Asuna).
 * Replaces legacy regex pattern matching with a dedicated AI micro-model prompt strategy
 * for intelligent, dynamic context extraction, fact injection, and user intent analysis.
 */
export class DirectorModel {
  constructor(ollamaClient, db) {
    this.ollamaClient = ollamaClient;
    this.db = db;
  }

  /**
   * Dynamically analyzes user input to extract key facts, preferences, or identity data.
   * Uses an async micro-completion call to Ollama instead of fragile regex parsing.
   * 
   * @param {string} userMessage - The raw message sent by the user
   * @returns {Promise<Array<{fact: string, category: string}>>} Extracted memory objects
   */
  async extractMemoriesAndContext(userMessage) {
    if (!userMessage || userMessage.trim().length < 6) return [];

    const directorPrompt = `You are a specialized AI Director model. Your sole job is to analyze the user message and extract long-term facts, preferences, or identity statements about the user or assistant.

User Message: "${userMessage.trim()}"

Instructions:
1. If the message contains explicit personal facts, names, roles, tech stack preferences, or directives worth remembering long-term, extract them into concise statements.
2. If there are NO long-term facts to extract (e.g. general questions, greetings, standard queries), output EXACTLY: []
3. Output valid JSON ONLY in this array format:
[{"fact": "User is a backend engineer", "category": "Personal"}]

JSON Output:`;

    try {
      const rawResponse = await this.ollamaClient.generateCompletion(directorPrompt, {
        temperature: 0.1,
        num_predict: 120
      });

      const jsonText = this.cleanJSONResponse(rawResponse);
      if (!jsonText || jsonText === '[]') return [];

      const parsed = JSON.parse(jsonText);
      if (Array.isArray(parsed)) {
        const validMemories = [];
        for (const item of parsed) {
          if (item && typeof item.fact === 'string' && item.fact.trim()) {
            const added = await this.db.addMemory(item.fact.trim(), item.category || 'General');
            if (added) validMemories.push(added);
          }
        }
        return validMemories;
      }
    } catch (e) {
      console.warn('[DirectorModel] Fact extraction parse note:', e.message);
    }

    return [];
  }

  /**
   * Helper to clean markdown code blocks or wrapping text from LLM JSON responses.
   */
  cleanJSONResponse(text) {
    if (!text) return '[]';
    let cleaned = text.trim();
    if (cleaned.startsWith('```json')) {
      cleaned = cleaned.replace(/^```json/, '').replace(/```$/, '').trim();
    } else if (cleaned.startsWith('```')) {
      cleaned = cleaned.replace(/^```/, '').replace(/```$/, '').trim();
    }
    const startIdx = cleaned.indexOf('[');
    const endIdx = cleaned.lastIndexOf(']');
    if (startIdx !== -1 && endIdx !== -1 && endIdx > startIdx) {
      return cleaned.substring(startIdx, endIdx + 1);
    }
    return '[]';
  }
}
