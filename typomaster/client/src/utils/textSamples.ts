import type { TextSample, TextDifficulty } from '@/types';

export const TEXT_SAMPLES: TextSample[] = [
  // Easy texts
  {
    id: 'easy-1',
    text: 'The cat sat on the mat. The dog ran in the park. Birds fly in the sky.',
    difficulty: 'easy',
    category: 'common',
    wordCount: 18,
  },
  {
    id: 'easy-2',
    text: 'I like to read books. She has a red car. They play games at home.',
    difficulty: 'easy',
    category: 'common',
    wordCount: 17,
  },
  {
    id: 'easy-3',
    text: 'The sun is hot. We go to school. My friend is nice. I love pizza.',
    difficulty: 'easy',
    category: 'common',
    wordCount: 17,
  },
  {
    id: 'easy-4',
    text: 'Today is a good day. I will walk to the store and buy some food for dinner.',
    difficulty: 'easy',
    category: 'common',
    wordCount: 18,
  },

  // Medium texts
  {
    id: 'medium-1',
    text: 'The quick brown fox jumps over the lazy dog. This sentence contains every letter of the alphabet and is commonly used for typing practice.',
    difficulty: 'medium',
    category: 'common',
    wordCount: 26,
  },
  {
    id: 'medium-2',
    text: 'Programming is the process of creating a set of instructions that tell a computer how to perform a task. It requires logical thinking and problem-solving skills.',
    difficulty: 'medium',
    category: 'common',
    wordCount: 28,
  },
  {
    id: 'medium-3',
    text: 'The internet has revolutionized the way we communicate, work, and access information. It connects billions of people around the world instantly.',
    difficulty: 'medium',
    category: 'common',
    wordCount: 24,
  },
  {
    id: 'medium-4',
    text: 'Learning to type faster can significantly improve your productivity. Practice regularly and focus on accuracy before speed to build good habits.',
    difficulty: 'medium',
    category: 'common',
    wordCount: 23,
  },
  {
    id: 'medium-5',
    text: 'Artificial intelligence is transforming industries from healthcare to transportation. Machine learning algorithms can now recognize patterns in data better than humans.',
    difficulty: 'medium',
    category: 'common',
    wordCount: 24,
  },

  // Hard texts
  {
    id: 'hard-1',
    text: 'The phenomenon of quantum entanglement demonstrates that particles can be instantaneously connected regardless of the distance separating them, challenging our classical understanding of physics.',
    difficulty: 'hard',
    category: 'common',
    wordCount: 28,
  },
  {
    id: 'hard-2',
    text: 'Cryptocurrency operates on decentralized blockchain technology, utilizing cryptographic algorithms to secure transactions and eliminate the need for traditional financial intermediaries.',
    difficulty: 'hard',
    category: 'common',
    wordCount: 23,
  },
  {
    id: 'hard-3',
    text: 'The philosophical implications of determinism versus free will have been debated by scholars for centuries, with neuroscience now providing empirical insights into human decision-making processes.',
    difficulty: 'hard',
    category: 'common',
    wordCount: 28,
  },

  // Expert texts
  {
    id: 'expert-1',
    text: 'Neuroplasticity, the brain\'s remarkable ability to reorganize itself by forming new neural connections throughout life, has revolutionized our understanding of cognitive rehabilitation and learning potential in both children and adults.',
    difficulty: 'expert',
    category: 'common',
    wordCount: 34,
  },
  {
    id: 'expert-2',
    text: 'The implementation of microservices architecture necessitates sophisticated orchestration mechanisms, including containerization, service mesh protocols, and comprehensive observability stacks for maintaining system resilience.',
    difficulty: 'expert',
    category: 'programming',
    wordCount: 26,
  },

  // Programming texts
  {
    id: 'prog-1',
    text: 'function calculateSum(arr) { return arr.reduce((acc, val) => acc + val, 0); }',
    difficulty: 'medium',
    category: 'programming',
    wordCount: 12,
  },
  {
    id: 'prog-2',
    text: 'const API_URL = "https://api.example.com"; async function fetchData() { const response = await fetch(API_URL); return response.json(); }',
    difficulty: 'hard',
    category: 'programming',
    wordCount: 18,
  },
  {
    id: 'prog-3',
    text: 'interface User { id: string; name: string; email: string; } const users: User[] = [];',
    difficulty: 'medium',
    category: 'programming',
    wordCount: 14,
  },

  // Quotes
  {
    id: 'quote-1',
    text: 'The only way to do great work is to love what you do. If you haven\'t found it yet, keep looking. Don\'t settle.',
    difficulty: 'medium',
    category: 'quotes',
    wordCount: 24,
    source: 'Steve Jobs',
  },
  {
    id: 'quote-2',
    text: 'In the middle of difficulty lies opportunity. Life is like riding a bicycle. To keep your balance, you must keep moving.',
    difficulty: 'medium',
    category: 'quotes',
    wordCount: 22,
    source: 'Albert Einstein',
  },
  {
    id: 'quote-3',
    text: 'Success is not final, failure is not fatal: it is the courage to continue that counts.',
    difficulty: 'easy',
    category: 'quotes',
    wordCount: 16,
    source: 'Winston Churchill',
  },
];

export function getRandomText(difficulty?: TextDifficulty, category?: string): string {
  let filtered = TEXT_SAMPLES;

  if (difficulty) {
    filtered = filtered.filter((t) => t.difficulty === difficulty);
  }

  if (category) {
    filtered = filtered.filter((t) => t.category === category);
  }

  if (filtered.length === 0) {
    return TEXT_SAMPLES[0].text;
  }

  return filtered[Math.floor(Math.random() * filtered.length)].text;
}

export function getTextByDifficulty(difficulty: TextDifficulty): TextSample[] {
  return TEXT_SAMPLES.filter((t) => t.difficulty === difficulty);
}

export default TEXT_SAMPLES;
