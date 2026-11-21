// Picks a friendly emoji + colour for a category tile from its name.
// Unknown names fall back to a rotating palette so every tile still looks distinct.

const EMOJI_RULES = [
  [/drink|juice|tea|coffee|beverage|ភេសជ្ជៈ/i, '🥤'],
  [/fruit|ផ្លែ/i, '🍊'],
  [/vegetable|veggie|បន្លែ/i, '🥦'],
  [/food|snack|meal|grocery|អាហារ/i, '🍱'],
  [/bake|bread|cake|dessert/i, '🧁'],
  [/electr|phone|gadget|tech|computer|laptop/i, '🔌'],
  [/home|house|furniture|decor|kitchen|lamp/i, '🏠'],
  [/fashion|cloth|shirt|dress|wear/i, '👕'],
  [/shoe|sneaker/i, '👟'],
  [/beauty|cosmetic|skin|makeup/i, '💄'],
  [/health|medic|pharma/i, '💊'],
  [/sport|fitness|gym/i, '🏀'],
  [/toy|kid|baby/i, '🧸'],
  [/book|station|office/i, '📚'],
  [/pet/i, '🐾'],
  [/garden|plant|flower/i, '🪴'],
];

const TONES = [
  { tone: '#10b981', soft: '#d1fae5' },
  { tone: '#f59e0b', soft: '#fef3c7' },
  { tone: '#0ea5e9', soft: '#e0f2fe' },
  { tone: '#f2545b', soft: '#ffe4e6' },
  { tone: '#8b5cf6', soft: '#ede9fe' },
  { tone: '#14b8a6', soft: '#ccfbf1' },
];

export function categoryLook(name = '', index = 0) {
  const match = EMOJI_RULES.find(([re]) => re.test(name));
  const palette = TONES[index % TONES.length];
  return { emoji: match ? match[1] : (name.trim()[0] || '🛍️').toUpperCase(), ...palette };
}
