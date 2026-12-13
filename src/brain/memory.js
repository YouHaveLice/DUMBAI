const STORAGE_KEY = 'dumbai_brain_storage';

const DEFAULT_MEMORIES = [
  'Potato-phins live in vortex soup.',
  'Potato-phins have underwater dance halls.',
  'Vacuum cleaners play piano.',
  'Spoon-soup cries tears of lost potatoes.',
  'Chef Spud is a chef-ant who writes intergalactic sonatas.',
  'Chef Spud composes music with sentient rubber duckies.'
];

export function getMemories() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));

    if (Array.isArray(saved)) return saved;

  } catch (error) {
    console.error('Memory storage error:', error);
  }

  localStorage.setItem(STORAGE_KEY, JSON.stringify(
    DEFAULT_MEMORIES.map(fact => ({
      fact,
      date: new Date().toISOString()
    }))
  ));

  return getMemories();
}

export function remember(fact) {
  if (!fact || !fact.trim()) return;

  const memories = getMemories();

  memories.push({
    fact: fact.trim(),
    date: new Date().toISOString()
  });

  localStorage.setItem(STORAGE_KEY, JSON.stringify(memories));
}

export function forgetAll() {
  localStorage.removeItem(STORAGE_KEY);
}
