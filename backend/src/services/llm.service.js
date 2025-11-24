import axios from 'axios';

/**
 * Provider-agnostic LLM service
 * Supports OpenAI-compatible APIs and custom providers
 */
class LLMService {
  constructor(config) {
    this.provider = config.provider || 'openai';
    this.apiKey = config.apiKey;
    this.model = config.model || 'gpt-4o-mini';
    this.baseUrl = config.baseUrl || 'https://api.openai.com/v1';
  }

  /**
   * Create chat completion (OpenAI-compatible)
   */
  async createChatCompletion(messages, options = {}) {
    if (!this.apiKey) {
      throw new Error('LLM API key not configured');
    }

    try {
      const response = await axios.post(
        `${this.baseUrl}/chat/completions`,
        {
          model: this.model,
          messages,
          temperature: options.temperature || 0.7,
          max_tokens: options.maxTokens || 500,
          ...options,
        },
        {
          headers: {
            'Authorization': `Bearer ${this.apiKey}`,
            'Content-Type': 'application/json',
          },
        }
      );

      return {
        content: response.data.choices[0].message.content,
        usage: response.data.usage,
        model: response.data.model,
      };
    } catch (error) {
      console.error('LLM API error:', error.response?.data || error.message);
      throw new Error(`LLM API error: ${error.response?.data?.error?.message || error.message}`);
    }
  }

  /**
   * Query memories using natural language
   */
  async queryMemories(query, context) {
    const systemPrompt = `You are a helpful AI assistant that helps users search and retrieve their Instagram memories. 
You have access to the user's posts and stories with captions, OCR text, detected labels, and tags.
Help the user find specific memories based on their natural language query.
Provide a clear, conversational response.`;

    const userPrompt = `User query: "${query}"

Context (recent posts/stories):
${this.formatContext(context)}

Based on the context above, help the user find what they're looking for. If the query is about specific memories, describe what was found. If it's a general question, provide a helpful answer.`;

    const messages = [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ];

    return await this.createChatCompletion(messages);
  }

  /**
   * Generate search query from natural language
   */
  async generateSearchQuery(naturalLanguageQuery) {
    const systemPrompt = `You are a search query generator. Convert natural language queries into structured search parameters.
Return a JSON object with these fields:
- keywords: array of search keywords
- tags: array of relevant tags
- categories: array of categories (trip, birthday, new_job, graduation, wedding, food, selfie, event, other)
- dateRange: object with start and end dates if mentioned
- mediaType: 'IMAGE', 'VIDEO', or null

Example input: "Show me my birthday photos from last year"
Example output: {"keywords":["birthday"],"tags":["birthday","celebration"],"categories":["birthday"],"dateRange":{"start":"2023-01-01","end":"2023-12-31"},"mediaType":"IMAGE"}`;

    const messages = [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: naturalLanguageQuery },
    ];

    const response = await this.createChatCompletion(messages, {
      temperature: 0.3,
    });

    try {
      return JSON.parse(response.content);
    } catch (error) {
      // Fallback to simple keyword extraction
      return {
        keywords: naturalLanguageQuery.split(' ').filter(w => w.length > 3),
        tags: [],
        categories: [],
        dateRange: null,
        mediaType: null,
      };
    }
  }

  /**
   * Suggest tags for content
   */
  async suggestTags(caption, ocrText, detectedLabels) {
    const systemPrompt = `You are a tagging assistant. Suggest 5-10 relevant tags for Instagram content based on the caption, OCR text, and detected labels. Return only the tags as a comma-separated list.`;

    const userPrompt = `Caption: ${caption}
OCR Text: ${ocrText}
Detected Labels: ${detectedLabels.map(l => l.description).join(', ')}

Suggest relevant tags:`;

    const messages = [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ];

    const response = await this.createChatCompletion(messages, {
      temperature: 0.5,
      maxTokens: 100,
    });

    return response.content
      .split(',')
      .map(tag => tag.trim())
      .filter(tag => tag.length > 0);
  }

  /**
   * Format context for LLM
   */
  formatContext(items) {
    if (!items || items.length === 0) {
      return 'No items found.';
    }

    return items
      .slice(0, 10) // Limit to top 10 for context
      .map((item, idx) => {
        const type = item.igPostId ? 'Post' : 'Story';
        return `${idx + 1}. ${type} (${new Date(item.timestamp).toLocaleDateString()})
   Caption: ${item.caption || 'No caption'}
   OCR: ${item.ocrText || 'No text detected'}
   Tags: ${item.tags?.join(', ') || 'No tags'}
   Categories: ${item.categories?.join(', ') || 'No categories'}`;
      })
      .join('\n\n');
  }

  /**
   * Test LLM connection
   */
  async testConnection() {
    try {
      const response = await this.createChatCompletion([
        { role: 'user', content: 'Say "OK" if you can hear me.' },
      ], {
        maxTokens: 10,
      });

      return response.content.toLowerCase().includes('ok');
    } catch (error) {
      return false;
    }
  }
}

export default LLMService;
