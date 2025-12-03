import type { Model } from '../types';

// Find the default chairman model (Claude Opus 4.5 preferred)
export function findDefaultChairman(models: Model[]): Model | null {
  // Priority order for chairman
  const priorities = [
    'claude-opus-4-5',
    'claude-opus-4',
    'claude-sonnet-4',
    'gpt-4o',
    'gpt-4',
    'gemini',
  ];

  for (const priority of priorities) {
    const match = models.find((m) =>
      m.id.toLowerCase().includes(priority.toLowerCase())
    );
    if (match) return match;
  }

  // Fallback to first model
  return models.length > 0 ? models[0] : null;
}

// Get provider icon/color
export function getProviderColor(provider: string): string {
  const colors: Record<string, string> = {
    OpenAI: '#10a37f',
    Anthropic: '#cc785c',
    Google: '#4285f4',
    Meta: '#0668e1',
    Mistral: '#ff7000',
    xAI: '#1da1f2',
  };

  return colors[provider] || '#9D4EDD';
}

// Format model name for display
export function formatModelDisplayName(model: Model): string {
  return `${model.name} (${model.provider})`;
}

// Get short model name
export function getShortModelName(modelId: string): string {
  const parts = modelId.split('-');
  // Remove provider prefix and date suffix
  const knownProviders = ['openai', 'anthropic', 'google', 'meta', 'mistral', 'x'];
  if (knownProviders.includes(parts[0])) {
    parts.shift();
  }

  // Remove date suffix
  if (parts.length > 0 && parts[parts.length - 1].match(/^\d{8}$/)) {
    parts.pop();
  }

  return parts.join('-');
}

// De-anonymize text by replacing labels with model names
export function deAnonymizeText(
  text: string,
  labelToModel: Record<string, string>,
  models: Model[]
): string {
  let result = text;

  for (const [label, modelId] of Object.entries(labelToModel)) {
    const model = models.find((m) => m.id === modelId);
    const displayName = model ? model.name : modelId;
    result = result.replace(new RegExp(label, 'g'), `**${displayName}**`);
  }

  return result;
}
