
import { getMemories, remember } from './memory.js';

export function getMemoryContext() {
  const memories = getMemories();

  if (memories.length === 0) {
    return 'Your memory is empty.';
  }

  return memories
    .map((memory, index) => `${index + 1}. ${memory.fact}`)
    .join('\n');
}

export function saveMemory(fact) {
  if (!fact || typeof fact !== 'string') return false;

  remember(fact);
  return true;
}

export function saveDiscoveries(text) {
  if (typeof text !== 'string') return [];

  const discoveries = text.match(
    /^NEW [A-Z][A-Z ]* DISCOVERED:.*$/gim
  ) || [];

  const existing = getMemories().map(
    memory => memory.fact.toLowerCase()
  );

  const saved = [];

  for (const discovery of discoveries) {
    const fact = discovery.trim();

    if (!existing.includes(fact.toLowerCase())) {
      remember(fact);
      saved.push(fact);
      existing.push(fact.toLowerCase());
    }
  }

  return saved;
}
