import type { Model, GrazieMessage, GrazieStreamChunk, Environment } from '../types';

const BASE_URLS = {
  staging: 'https://api.app.stgn.grazie.aws.intellij.net',
  production: 'https://api.jetbrains.ai',
};

export class GrazieService {
  private token: string;
  private baseUrl: string;

  constructor(token: string, environment: Environment) {
    this.token = token;
    this.baseUrl = BASE_URLS[environment];
  }

  private getHeaders(): Record<string, string> {
    return {
      'Content-Type': 'application/json',
      'Grazie-Authenticate-JWT': this.token,
      'Grazie-Agent': JSON.stringify({
        name: 'grazie-council',
        version: '1.0.0',
      }),
    };
  }

  async validateToken(): Promise<boolean> {
    try {
      const response = await fetch(`${this.baseUrl}/user/v5/llm/profiles`, {
        method: 'GET',
        headers: this.getHeaders(),
      });

      return response.ok;
    } catch {
      return false;
    }
  }

  async getAvailableModels(): Promise<Model[]> {
    try {
      const response = await fetch(`${this.baseUrl}/user/v5/llm/profiles`, {
        method: 'GET',
        headers: this.getHeaders(),
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch models: ${response.status}`);
      }

      const data = await response.json();
      const profiles = Array.isArray(data) ? data : data.profiles || [];

      return profiles
        .filter((p: Record<string, unknown>) => !p.deprecated && Array.isArray(p.features) && p.features.includes('Chat'))
        .map((p: Record<string, unknown>) => ({
          id: p.id as string,
          name: this.formatModelName(p.id as string),
          provider: (p.provider as string) || this.extractProvider(p.id as string),
          features: (p.features as string[]) || [],
          contextLimit: (p.contextLimit as number) || 4096,
          maxOutputTokens: (p.maxOutputTokens as number) || 4096,
          deprecated: (p.deprecated as boolean) || false,
        }));
    } catch (error) {
      console.error('Failed to get models:', error);
      return [];
    }
  }

  private formatModelName(id: string): string {
    // Convert model ID to a more readable name
    // e.g., "anthropic-claude-3-5-sonnet-20241022" -> "Claude 3.5 Sonnet"
    const parts = id.split('-');

    // Remove provider prefix if present
    const knownProviders = ['openai', 'anthropic', 'google', 'meta', 'mistral', 'x'];
    if (knownProviders.includes(parts[0])) {
      parts.shift();
    }

    return parts
      .map((part) => {
        // Capitalize first letter
        if (part.match(/^\d/)) return part; // Keep numbers as-is
        return part.charAt(0).toUpperCase() + part.slice(1);
      })
      .join(' ')
      .replace(/\d{8}$/, '') // Remove date suffixes like 20241022
      .trim();
  }

  private extractProvider(id: string): string {
    const providerMap: Record<string, string> = {
      'openai': 'OpenAI',
      'anthropic': 'Anthropic',
      'google': 'Google',
      'meta': 'Meta',
      'mistral': 'Mistral',
      'x': 'xAI',
    };

    const parts = id.split('-');
    return providerMap[parts[0]] || parts[0];
  }

  async *chatStream(
    messages: GrazieMessage[],
    profile: string,
    parameters?: Record<string, unknown>
  ): AsyncGenerator<GrazieStreamChunk> {
    const payload = {
      profile,
      chat: { messages },
      prompt: 'council-deliberation',
      ...(parameters && { parameters: this.formatParameters(parameters) }),
    };

    const response = await fetch(`${this.baseUrl}/user/v5/llm/chat/stream/v8`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const errorBody = await response.text();
      throw new Error(`Chat stream failed: ${response.status}\n${errorBody}`);
    }

    const reader = response.body?.getReader();
    if (!reader) {
      throw new Error('No response body');
    }

    const decoder = new TextDecoder();
    let buffer = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() || '';

      for (const line of lines) {
        if (line.startsWith('data: ')) {
          const dataStr = line.slice(6).trim();
          if (dataStr === 'end' || !dataStr) continue;

          try {
            const data = JSON.parse(dataStr) as GrazieStreamChunk;
            yield data;
          } catch {
            // Skip malformed chunks
          }
        }
      }
    }
  }

  async chat(
    messages: GrazieMessage[],
    profile: string,
    parameters?: Record<string, unknown>
  ): Promise<string> {
    let result = '';

    for await (const chunk of this.chatStream(messages, profile, parameters)) {
      if (chunk.type === 'Content' && chunk.content) {
        result += chunk.content;
      }
    }

    return result;
  }

  private formatParameters(params: Record<string, unknown>): { data: unknown[] } {
    const data: unknown[] = [];

    const paramMapping: Record<string, { type: string; fqdn: string }> = {
      temperature: { type: 'double', fqdn: 'llm.parameters.temperature' },
      top_p: { type: 'double', fqdn: 'llm.parameters.top-p' },
      top_k: { type: 'int', fqdn: 'llm.parameters.top-k' },
      max_tokens: { type: 'int', fqdn: 'llm.parameters.length' },
    };

    for (const [key, value] of Object.entries(params)) {
      const mapping = paramMapping[key];
      if (mapping) {
        data.push({ type: mapping.type, fqdn: mapping.fqdn });
        data.push({ type: mapping.type, value });
      }
    }

    return { data };
  }
}
