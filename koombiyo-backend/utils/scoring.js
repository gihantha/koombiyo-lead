// Keyword detection and scoring logic
export const KEYWORDS = [
  'cash on delivery',
  'inbox to order',
  'dm to buy',
  'delivery available',
  'cod',
  'free delivery',
  'delivers',
  'whatsapp to order',
  'island wide delivery',
  'same day delivery',
];

export function detectKeywords(text) {
  if (!text || typeof text !== 'string') return [];
  const lower = text.toLowerCase();
  return KEYWORDS.filter((kw) => lower.includes(kw));
}

export function calculateScore({ followers, engagementRate, keywordsDetected }) {
  let score = 0;
  if (Number(followers) > 5000) score += 2;
  if (Number(engagementRate) > 100) score += 2;
  if (Array.isArray(keywordsDetected) && keywordsDetected.length > 0) score += 3;
  return Math.min(score, 7); // Max 7
}