/**
 * Challenge Link System for TypoMaster
 * 
 * Enables viral sharing by encoding race data into shareable URLs.
 * Features:
 * - Seeded PRNG for deterministic text generation
 * - Compressed ghost replay data in URL-safe base64
 * - Challenge verification using seeds
 */

// ==================== Types ====================

export interface ReplayData {
  seed: string;
  timestamps: number[];  // Keystroke timestamps (deltas from start)
  wpm: number;
  accuracy: number;
  username: string;
  date: number;
}

export interface ChallengeParams {
  seed: string;
  ghost?: ReplayData;
  mode?: 'race' | 'practice';
}

// ==================== Seeded Random Number Generator ====================

/**
 * Mulberry32 - A fast, high-quality 32-bit PRNG
 * Produces deterministic sequences from a seed
 */
export class SeededRNG {
  private state: number;

  constructor(seed: string | number) {
    // Convert string seed to number using hash
    this.state = typeof seed === 'string' ? this.hashString(seed) : seed;
  }

  private hashString(str: string): number {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32-bit integer
    }
    return Math.abs(hash) || 1;
  }

  /**
   * Generate next random number [0, 1)
   */
  next(): number {
    let t = (this.state += 0x6D2B79F5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  /**
   * Generate random integer in range [min, max]
   */
  nextInt(min: number, max: number): number {
    return Math.floor(this.next() * (max - min + 1)) + min;
  }

  /**
   * Pick random element from array
   */
  pick<T>(arr: T[]): T {
    return arr[this.nextInt(0, arr.length - 1)];
  }

  /**
   * Shuffle array (Fisher-Yates)
   */
  shuffle<T>(arr: T[]): T[] {
    const result = [...arr];
    for (let i = result.length - 1; i > 0; i--) {
      const j = this.nextInt(0, i);
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  }
}

// ==================== Text Generation ====================

// Word pools for deterministic text generation
const COMMON_WORDS = [
  'the', 'be', 'to', 'of', 'and', 'a', 'in', 'that', 'have', 'it',
  'for', 'not', 'on', 'with', 'he', 'as', 'you', 'do', 'at', 'this',
  'but', 'his', 'by', 'from', 'they', 'we', 'say', 'her', 'she', 'or',
  'an', 'will', 'my', 'one', 'all', 'would', 'there', 'their', 'what',
  'so', 'up', 'out', 'if', 'about', 'who', 'get', 'which', 'go', 'me',
];

const PROGRAMMING_WORDS = [
  'function', 'const', 'let', 'return', 'async', 'await', 'import', 'export',
  'class', 'interface', 'type', 'extends', 'implements', 'public', 'private',
  'static', 'void', 'string', 'number', 'boolean', 'array', 'object', 'null',
  'undefined', 'true', 'false', 'try', 'catch', 'throw', 'new', 'this',
];

const SENTENCES = [
  'The quick brown fox jumps over the lazy dog.',
  'Pack my box with five dozen liquor jugs.',
  'How vexingly quick daft zebras jump!',
  'The five boxing wizards jump quickly.',
  'Sphinx of black quartz, judge my vow.',
  'Two driven jocks help fax my big quiz.',
  'Programming is the art of telling a computer what to do.',
  'Every keystroke brings you closer to mastery.',
  'Practice makes perfect when learning to type.',
  'Speed and accuracy dance together in harmony.',
];

/**
 * Generate deterministic text from a seed
 */
export function generateTextFromSeed(
  seed: string, 
  options: {
    mode?: 'words' | 'sentences' | 'programming';
    wordCount?: number;
    sentenceCount?: number;
  } = {}
): string {
  const rng = new SeededRNG(seed);
  const { mode = 'sentences', wordCount = 50, sentenceCount = 3 } = options;

  switch (mode) {
    case 'words': {
      const words: string[] = [];
      for (let i = 0; i < wordCount; i++) {
        words.push(rng.pick(COMMON_WORDS));
      }
      return words.join(' ');
    }
    
    case 'programming': {
      const words: string[] = [];
      for (let i = 0; i < wordCount; i++) {
        words.push(rng.pick(PROGRAMMING_WORDS));
      }
      return words.join(' ');
    }
    
    case 'sentences':
    default: {
      const shuffled = rng.shuffle(SENTENCES);
      return shuffled.slice(0, sentenceCount).join(' ');
    }
  }
}

// ==================== Compression Utilities ====================

/**
 * Compress an array of numbers using delta encoding + base64
 * Timestamps are stored as deltas to reduce size
 */
function compressTimestamps(timestamps: number[]): string {
  if (timestamps.length === 0) return '';
  
  // Delta encode
  const deltas: number[] = [timestamps[0]];
  for (let i = 1; i < timestamps.length; i++) {
    deltas.push(timestamps[i] - timestamps[i - 1]);
  }
  
  // Convert to variable-length encoding
  const bytes: number[] = [];
  for (const delta of deltas) {
    // Use variable-length encoding (7 bits per byte, MSB as continuation flag)
    let value = Math.abs(Math.round(delta));
    const sign = delta < 0 ? 1 : 0;
    
    // First byte includes sign
    bytes.push((value & 0x3F) | (sign << 6) | ((value > 0x3F ? 1 : 0) << 7));
    value >>= 6;
    
    while (value > 0) {
      bytes.push((value & 0x7F) | ((value > 0x7F ? 1 : 0) << 7));
      value >>= 7;
    }
  }
  
  // Convert to base64
  return btoa(String.fromCharCode(...bytes))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

/**
 * Decompress timestamps from base64 string
 */
function decompressTimestamps(compressed: string): number[] {
  if (!compressed) return [];
  
  // Restore base64 padding
  const padded = compressed
    .replace(/-/g, '+')
    .replace(/_/g, '/')
    + '==='.slice(0, (4 - (compressed.length % 4)) % 4);
  
  // Decode base64
  const bytes = atob(padded).split('').map(c => c.charCodeAt(0));
  
  // Parse variable-length encoded deltas
  const deltas: number[] = [];
  let i = 0;
  
  while (i < bytes.length) {
    // First byte has sign in bit 6
    const firstByte = bytes[i++];
    const sign = (firstByte >> 6) & 1;
    let value = firstByte & 0x3F;
    let shift = 6;
    
    // Continue reading if MSB is set
    let hasContinuation = (firstByte >> 7) & 1;
    
    while (hasContinuation && i < bytes.length) {
      const byte = bytes[i++];
      value |= (byte & 0x7F) << shift;
      shift += 7;
      hasContinuation = (byte >> 7) & 1;
    }
    
    deltas.push(sign ? -value : value);
  }
  
  // Convert deltas back to absolute timestamps
  const timestamps: number[] = [];
  let current = 0;
  for (const delta of deltas) {
    current += delta;
    timestamps.push(current);
  }
  
  return timestamps;
}

// ==================== Challenge URL Functions ====================

/**
 * Generate a random seed for a new challenge
 */
export function generateSeed(): string {
  const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
  let seed = '';
  for (let i = 0; i < 6; i++) {
    seed += chars[Math.floor(Math.random() * chars.length)];
  }
  return seed;
}

/**
 * Encode replay data into URL-safe string
 */
export function encodeReplayToUrl(replay: ReplayData): string {
  const data = {
    s: replay.seed,
    t: compressTimestamps(replay.timestamps),
    w: Math.round(replay.wpm),
    a: Math.round(replay.accuracy * 10), // Store as integer (96.5% -> 965)
    u: replay.username.slice(0, 20), // Limit username length
    d: Math.floor(replay.date / 1000), // Unix timestamp in seconds
  };
  
  const json = JSON.stringify(data);
  
  // Compress and encode
  return btoa(json)
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

/**
 * Decode URL parameter back to replay data
 */
export function decodeUrlToReplay(encoded: string): ReplayData | null {
  try {
    // Restore base64
    const padded = encoded
      .replace(/-/g, '+')
      .replace(/_/g, '/')
      + '==='.slice(0, (4 - (encoded.length % 4)) % 4);
    
    const json = atob(padded);
    const data = JSON.parse(json);
    
    return {
      seed: data.s,
      timestamps: decompressTimestamps(data.t),
      wpm: data.w,
      accuracy: data.a / 10,
      username: data.u || 'Challenger',
      date: data.d * 1000,
    };
  } catch (error) {
    console.error('Failed to decode replay:', error);
    return null;
  }
}

/**
 * Create a full challenge URL
 */
export function createChallengeUrl(
  baseUrl: string,
  replay: ReplayData,
  mode: 'race' | 'practice' = 'race'
): string {
  const ghostData = encodeReplayToUrl(replay);
  const url = new URL(baseUrl);
  url.pathname = '/race';
  url.searchParams.set('seed', replay.seed);
  url.searchParams.set('ghost', ghostData);
  url.searchParams.set('mode', mode);
  return url.toString();
}

/**
 * Parse challenge URL parameters
 */
export function parseChallengeUrl(url: string): ChallengeParams | null {
  try {
    const parsed = new URL(url);
    const seed = parsed.searchParams.get('seed');
    
    if (!seed) return null;
    
    const ghostParam = parsed.searchParams.get('ghost');
    const ghost = ghostParam ? decodeUrlToReplay(ghostParam) : undefined;
    const mode = (parsed.searchParams.get('mode') as 'race' | 'practice') || 'race';
    
    return { seed, ghost: ghost || undefined, mode };
  } catch (error) {
    console.error('Failed to parse challenge URL:', error);
    return null;
  }
}

/**
 * Generate a short shareable code (for verbal sharing)
 */
export function generateShareCode(seed: string, wpm: number): string {
  // Format: SEED-WPM (e.g., "x92abc-85")
  return `${seed}-${Math.round(wpm)}`;
}

/**
 * Parse a short share code
 */
export function parseShareCode(code: string): { seed: string; targetWpm: number } | null {
  const match = code.match(/^([a-z0-9]+)-(\d+)$/i);
  if (!match) return null;
  return {
    seed: match[1].toLowerCase(),
    targetWpm: parseInt(match[2], 10),
  };
}

// ==================== Exports ====================

export default {
  SeededRNG,
  generateSeed,
  generateTextFromSeed,
  encodeReplayToUrl,
  decodeUrlToReplay,
  createChallengeUrl,
  parseChallengeUrl,
  generateShareCode,
  parseShareCode,
};
