/**
 * TypoMaster - Text Samples
 * 
 * Curated text samples organized by category for typing practice.
 * Includes programming code, literature, quotes, scientific, technical,
 * numbers, and classic literature passages.
 */

const textSamples = {
  programming: [
    "function fibonacci(n) { if (n <= 1) return n; return fibonacci(n - 1) + fibonacci(n - 2); } console.log(fibonacci(10));",
    "const express = require('express'); const app = express(); app.get('/', (req, res) => { res.json({ message: 'Hello World' }); }); app.listen(3000);",
    "class Stack { constructor() { this.items = []; } push(element) { this.items.push(element); } pop() { return this.items.pop(); } peek() { return this.items[this.items.length - 1]; } }",
    "const fetchData = async (url) => { try { const response = await fetch(url); const data = await response.json(); return data; } catch (error) { console.error('Fetch error:', error); } };",
    "import React, { useState, useEffect } from 'react'; function App() { const [count, setCount] = useState(0); useEffect(() => { document.title = count; }, [count]); return count; }",
    "const mergeSort = (arr) => { if (arr.length <= 1) return arr; const mid = Math.floor(arr.length / 2); const left = mergeSort(arr.slice(0, mid)); const right = mergeSort(arr.slice(mid)); return merge(left, right); };",
    "interface User { id: number; name: string; email: string; createdAt: Date; } const getUser = async (id: number): Promise<User> => { const response = await api.get(`/users/${id}`); return response.data; };",
    "const debounce = (fn, delay) => { let timer; return (...args) => { clearTimeout(timer); timer = setTimeout(() => fn(...args), delay); }; };",
    "const binarySearch = (arr, target) => { let low = 0, high = arr.length - 1; while (low <= high) { const mid = Math.floor((low + high) / 2); if (arr[mid] === target) return mid; else if (arr[mid] < target) low = mid + 1; else high = mid - 1; } return -1; };",
    "class LinkedList { constructor() { this.head = null; this.size = 0; } add(value) { const node = { value, next: this.head }; this.head = node; this.size++; } remove() { if (!this.head) return null; const val = this.head.value; this.head = this.head.next; this.size--; return val; } }",
    "const pipe = (...fns) => (x) => fns.reduce((acc, fn) => fn(acc), x); const double = (n) => n * 2; const increment = (n) => n + 1; const square = (n) => n * n; console.log(pipe(double, increment, square)(3));",
    "async function* generateSequence(start, end) { for (let i = start; i <= end; i++) { await new Promise(resolve => setTimeout(resolve, 100)); yield i; } } for await (const num of generateSequence(1, 5)) { console.log(num); }",
    "const memoize = (fn) => { const cache = new Map(); return (...args) => { const key = JSON.stringify(args); if (cache.has(key)) return cache.get(key); const result = fn(...args); cache.set(key, result); return result; }; };",
    "app.use('/api/users', authenticate, rateLimit({ windowMs: 15 * 60 * 1000, max: 100 }), userRoutes); app.use('/api/posts', authenticate, postRoutes); app.use(errorHandler);",
    "const observer = new IntersectionObserver((entries) => { entries.forEach(entry => { if (entry.isIntersecting) { entry.target.classList.add('visible'); observer.unobserve(entry.target); } }); }, { threshold: 0.1 });",
    "const quickSort = (arr) => { if (arr.length <= 1) return arr; const pivot = arr[0]; const left = arr.slice(1).filter(x => x <= pivot); const right = arr.slice(1).filter(x => x > pivot); return [...quickSort(left), pivot, ...quickSort(right)]; };",
  ],

  english: [
    "The quick brown fox jumps over the lazy dog. Pack my box with five dozen liquor jugs. How vexingly quick daft zebras jump.",
    "Technology shapes the modern world in ways we never imagined. From smartphones to artificial intelligence, innovation continues to transform how we live, work, and communicate with each other.",
    "The art of writing well requires patience, practice, and a deep understanding of language. Every word matters, every sentence carries weight, and every paragraph builds upon the last.",
    "In the vast expanse of the universe, our planet is but a tiny speck of dust. Yet within this small world lies an incredible diversity of life, culture, and human experience.",
    "Success is not final, failure is not fatal. It is the courage to continue that counts. Every expert was once a beginner, and every journey begins with a single step forward.",
    "Dreams are the seeds of possibilities, planted in the fertile ground of imagination. With dedication and hard work, even the most ambitious visions can take root and grow into reality.",
    "The morning sun cast golden rays across the dew-covered meadow. Birds sang their dawn chorus as the world slowly awakened to another beautiful day full of endless possibilities.",
    "Knowledge is the foundation upon which all progress is built. Through education, research, and the free exchange of ideas, humanity pushes the boundaries of what is possible.",
    "Communication is the cornerstone of human connection. Whether through spoken words, written text, or digital messages, our ability to share thoughts and ideas defines who we are as a species.",
    "The rhythm of daily life carries us forward through seasons of change. Each morning brings new opportunities, each evening offers reflection, and each night promises the renewal of sleep.",
    "Creativity flourishes at the intersection of discipline and freedom. The greatest artists, writers, and inventors combine rigorous practice with unbounded imagination to produce works that inspire generations.",
    "Nature operates with elegant simplicity, from the spiral of a seashell to the fractal patterns of a fern. These mathematical harmonies remind us that beauty and order are intertwined.",
    "The human capacity for resilience never ceases to amaze. Throughout history, individuals and communities have overcome seemingly insurmountable challenges through determination, cooperation, and unwavering hope.",
    "Language evolves constantly, shaped by culture, technology, and the creative impulses of its speakers. New words emerge, old ones fade, and meanings shift like sand dunes in a desert wind.",
    "Time moves in only one direction, yet our memories allow us to revisit the past and our imagination lets us explore possible futures. We exist at the intersection of what was and what could be.",
    "The simple act of reading opens doors to worlds beyond our own experience. Through books, we travel to distant lands, meet extraordinary characters, and discover ideas that challenge our assumptions.",
  ],

  quotes: [
    "Be the change that you wish to see in the world. The best time to plant a tree was twenty years ago. The second best time is now.",
    "In three words I can sum up everything I have learned about life: it goes on. Not all those who wander are lost.",
    "The only way to do great work is to love what you do. Stay hungry, stay foolish. Innovation distinguishes between a leader and a follower.",
    "Life is what happens when you are busy making other plans. The purpose of life is not to be happy but to matter.",
    "Two things are infinite: the universe and human stupidity; and I am not sure about the universe. Imagination is more important than knowledge.",
    "It does not matter how slowly you go as long as you do not stop. The journey of a thousand miles begins with a single step.",
    "Education is the most powerful weapon which you can use to change the world. Knowledge speaks but wisdom listens.",
    "The greatest glory in living lies not in never falling, but in rising every time we fall. Darkness cannot drive out darkness.",
    "You must be the change you wish to see in the world. In a gentle way, you can shake the world. Strength does not come from physical capacity.",
    "The future belongs to those who believe in the beauty of their dreams. No one can make you feel inferior without your consent.",
    "We are what we repeatedly do. Excellence, then, is not an act, but a habit. The unexamined life is not worth living.",
    "Do not go where the path may lead, go instead where there is no path and leave a trail. To be yourself in a world that is constantly trying to make you something else is the greatest accomplishment.",
    "I have not failed. I have just found ten thousand ways that will not work. Genius is one percent inspiration and ninety-nine percent perspiration.",
    "The only thing we have to fear is fear itself. Ask not what your country can do for you, ask what you can do for your country.",
    "Tell me and I forget, teach me and I may remember, involve me and I learn. An investment in knowledge pays the best interest.",
    "Happiness is not something ready-made. It comes from your own actions. In the middle of difficulty lies opportunity. Try not. Do or do not. There is no try.",
  ],

  science: [
    "Quantum mechanics describes the behavior of matter and energy at the smallest scales. Particles can exist in multiple states simultaneously until observed. This principle is known as superposition.",
    "The human brain contains approximately 86 billion neurons, each connected to thousands of other neurons through synapses. This vast network enables thought, memory, and consciousness.",
    "DNA carries the genetic instructions for the development, functioning, growth and reproduction of all known organisms. The double helix structure was discovered by Watson and Crick in 1953.",
    "Climate change refers to long-term shifts in temperatures and weather patterns. Human activities, particularly burning fossil fuels, have been the main driver of climate change since the 1800s.",
    "The speed of light in a vacuum is approximately 299,792,458 meters per second. Nothing with mass can reach or exceed this speed, as stated by Einstein's theory of special relativity.",
    "Photosynthesis is the process by which green plants convert carbon dioxide and water into glucose and oxygen using energy from sunlight. This process is essential for life on Earth.",
    "Black holes are regions of spacetime where gravity is so strong that nothing, not even light, can escape from them. They form when massive stars collapse at the end of their life cycle.",
    "The periodic table organizes chemical elements by their atomic number, electron configuration, and recurring chemical properties. Dmitri Mendeleev published the first widely recognized periodic table in 1869.",
    "Evolution by natural selection is the process by which organisms with favorable traits are more likely to reproduce. Over many generations, this leads to changes in the inherited characteristics of populations.",
    "Plate tectonics is the scientific theory that explains how major landforms are created through the movement of tectonic plates. This movement causes earthquakes, volcanic eruptions, and mountain formation.",
    "The Heisenberg uncertainty principle states that we cannot simultaneously know both the exact position and exact momentum of a particle. This is a fundamental limit of quantum mechanics.",
    "Mitochondria are organelles found in eukaryotic cells that generate most of the cell's supply of adenosine triphosphate, used as a source of chemical energy. They are often called the powerhouse of the cell.",
    "The theory of general relativity describes gravity as a curvature of spacetime caused by mass and energy. Massive objects like stars and planets warp the fabric of space around them.",
    "CRISPR-Cas9 is a revolutionary gene editing technology that allows scientists to modify DNA sequences with unprecedented precision. It has transformed the fields of genetics, medicine, and biotechnology.",
    "Entropy is a measure of the disorder or randomness in a system. The second law of thermodynamics states that the total entropy of an isolated system can never decrease over time.",
    "Stem cells are undifferentiated cells that have the ability to develop into many different cell types in the body. They serve as a repair system, replenishing tissues throughout an organism's life.",
  ],

  technology: [
    "Machine learning is a subset of artificial intelligence that enables systems to learn and improve from experience without being explicitly programmed. Deep neural networks power modern AI.",
    "Cloud computing delivers computing services including servers, storage, databases, networking and software over the internet. It offers faster innovation, flexible resources, and economies of scale.",
    "Blockchain technology creates a decentralized, distributed ledger that records transactions across many computers. Each block contains a timestamp and a link to the previous block.",
    "The Internet of Things connects everyday devices to the internet, enabling them to send and receive data. Smart homes, wearable devices, and connected cars are all examples of IoT.",
    "Cybersecurity protects systems, networks, and programs from digital attacks. These attacks are usually aimed at accessing, changing, or destroying sensitive information or extorting money from users.",
    "Version control systems track and manage changes to code over time. Git is the most widely used distributed version control system, enabling collaboration among developers worldwide.",
    "Containerization packages software code with all necessary elements to run in any environment. Docker and Kubernetes have revolutionized how applications are deployed and managed at scale.",
    "Progressive Web Apps combine the best features of web and mobile applications. They work offline, send push notifications, and can be installed on devices without app store distribution.",
    "GraphQL is a query language for APIs that allows clients to request exactly the data they need. Unlike REST, it uses a single endpoint and a strongly typed schema.",
    "WebAssembly enables high-performance applications on the web by allowing code written in languages like C, C++, and Rust to run in the browser at near-native speed.",
    "Edge computing processes data closer to where it is generated rather than in a centralized data center. This reduces latency and bandwidth usage for time-sensitive applications.",
    "Microservices architecture breaks down applications into small, independent services that communicate over APIs. This approach enables teams to deploy, scale, and update components independently.",
    "DevOps combines software development and IT operations to shorten the systems development life cycle. It emphasizes automation, continuous integration, continuous delivery, and monitoring.",
    "Quantum computing uses quantum mechanical phenomena such as superposition and entanglement to process information. It promises to solve certain problems exponentially faster than classical computers.",
    "Zero-trust security architecture assumes no user or system should be automatically trusted. Every access request is fully authenticated, authorized, and encrypted before being granted.",
    "Natural language processing enables computers to understand, interpret, and generate human language. Applications include chatbots, translation, sentiment analysis, and text summarization.",
  ],

  numbers: [
    "The year 2025 brings us 365 days of possibility. With 8,760 hours and 525,600 minutes, every second counts toward building something meaningful. Time value: $1,440.00 per day.",
    "Server response times: GET /api/users 45ms, POST /api/login 120ms, PUT /api/profile 89ms, DELETE /api/session 34ms. Average latency: 72ms. Uptime: 99.97% (8,759.37 hours).",
    "Portfolio distribution: 40% stocks ($24,000), 25% bonds ($15,000), 20% real estate ($12,000), 10% crypto ($6,000), 5% cash ($3,000). Total value: $60,000. Annual return: 8.5%.",
    "IP address 192.168.1.100 on port 3000. Database connection: mongodb://localhost:27017/typomaster. Redis cache at 127.0.0.1:6379. API rate limit: 1000 req/hr.",
    "Test scores: Math 92/100, Physics 88/100, Chemistry 95/100, Biology 91/100. GPA: 3.85/4.00. Class rank: 12 out of 450 students. Percentile: 97.3%.",
    "Order #2024-08-15-0042: 3x Widget A ($12.99 each = $38.97), 2x Widget B ($24.50 each = $49.00), 1x Widget C ($7.25). Subtotal: $95.22. Tax (8.5%): $8.09. Total: $103.31.",
    "CPU: Intel i9-13900K @ 5.8GHz, 24 cores, 32 threads. RAM: 64GB DDR5-5600. Storage: 2TB NVMe SSD (7000MB/s read, 5000MB/s write). GPU: RTX 4090, 24GB VRAM.",
    "Marathon splits: Mile 1 (7:12), Mile 5 (36:05), Mile 10 (1:12:30), Mile 15 (1:49:15), Mile 20 (2:26:40), Mile 26.2 (3:15:42). Average pace: 7:28/mile.",
    "Flight BA-2847 departs at 14:30 UTC from gate B42. Altitude: 35,000 feet. Speed: 567 mph. Distance: 3,459 miles. ETA: 21:15 UTC. Seat 24F. Booking ref: XK7M2P.",
    "Screen resolution: 3840x2160 (4K UHD). Refresh rate: 144Hz. Response time: 1ms. Color depth: 10-bit (1.07 billion colors). Brightness: 600 nits. Contrast ratio: 1000:1.",
    "Coordinates: 40.7128°N, 74.0060°W (New York City). Elevation: 10m above sea level. Area: 783.8 km². Population: 8,336,817 (2020 census). Density: 10,630/km².",
    "Sales Q1: $1,245,890 (+12.3%). Q2: $1,567,432 (+25.8%). Q3: $1,123,678 (-28.3%). Q4: $1,890,245 (+68.2%). Annual revenue: $5,827,245. Growth: 18.7% YoY.",
    "Password requirements: minimum 12 characters, at least 1 uppercase (A-Z), 1 lowercase (a-z), 1 number (0-9), 1 special character (!@#$%^&*). Entropy: 78.2 bits.",
    "Recipe measurements: 2.5 cups flour (312g), 1/3 cup sugar (67g), 0.75 tsp salt (4.5g), 2 eggs (100g), 180ml milk, 45g butter. Bake at 375°F (190°C) for 25-30 minutes.",
    "Fibonacci sequence: 0, 1, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89, 144, 233, 377, 610, 987, 1597, 2584, 4181. Golden ratio: 1.6180339887...",
    "Stock ticker: AAPL $178.72 (+1.23%), GOOGL $141.80 (-0.45%), MSFT $378.91 (+2.10%), AMZN $178.25 (+0.89%), TSLA $248.42 (-1.67%). S&P 500: 4,783.35 (+0.57%).",
  ],

  literature: [
    "It was the best of times, it was the worst of times, it was the age of wisdom, it was the age of foolishness. We had everything before us, we had nothing before us.",
    "All happy families are alike; each unhappy family is unhappy in its own way. Everything was in confusion in the Oblonsky household, as the saying goes.",
    "Call me Ishmael. Some years ago, never mind how long precisely, having little or no money in my purse, and nothing particular to interest me on shore, I thought I would sail about a little.",
    "It is a truth universally acknowledged, that a single man in possession of a good fortune, must be in want of a wife. However little known the feelings of such a man may be.",
    "In my younger and more vulnerable years my father gave me some advice that I have been turning over in my mind ever since. Whenever you feel like criticizing anyone, he told me, just remember.",
    "Far out in the uncharted backwaters of the unfashionable end of the western spiral arm of the Galaxy lies a small, unregarded yellow sun. Orbiting this at a distance of roughly ninety-two million miles.",
    "It was a bright cold day in April, and the clocks were striking thirteen. Winston Smith, his chin nuzzled into his breast in an effort to escape the vile wind, slipped quickly through the glass doors.",
    "The old man sat in the stern of the skiff and fished alone in the Gulf Stream and he had gone eighty-four days now without taking a fish. In the first forty days a boy had been with him.",
    "Many years later, as he faced the firing squad, Colonel Aureliano Buendia was to remember that distant afternoon when his father took him to discover ice. At that time Macondo was a village.",
    "Mr. and Mrs. Dursley, of number four, Privet Drive, were proud to say that they were perfectly normal, thank you very much. They were the last people you would expect to be involved in anything strange.",
    "In a hole in the ground there lived a hobbit. Not a nasty, dirty, wet hole, filled with the ends of worms and an oozy smell, nor yet a dry, bare, sandy hole with nothing in it.",
    "The studio was filled with the rich odor of roses, and when the light summer wind stirred amidst the trees of the garden, there came through the open door the heavy scent of the lilac.",
    "Last night I dreamt I went to Manderley again. It seemed to me I stood by the iron gate leading to the drive, and for a while I could not enter for the way was barred to me.",
    "Who is John Galt? The light was ebbing, and Eddie Willers could not distinguish the bum's face. The bum had said it simply, without defiance, as if nothing could matter to him any longer.",
    "It was love at first sight. The first time Yossarian saw the chaplain he fell madly in love with him. Yossarian was in the hospital with a pain in his liver that fell just short of being jaundice.",
    "All children, except one, grow up. They soon know that they will grow up, and the way Wendy knew was this. One day when she was two years old she was playing in a garden.",
  ],
}

// Category metadata for the UI
export const TEXT_CATEGORIES = {
  programming: {
    label: 'Programming',
    description: 'Code snippets and algorithms',
    icon: 'Code',
    color: 'text-violet-600',
    bg: 'bg-violet-50',
    border: 'border-violet-200',
  },
  english: {
    label: 'English',
    description: 'Prose and paragraphs',
    icon: 'BookOpen',
    color: 'text-blue-600',
    bg: 'bg-blue-50',
    border: 'border-blue-200',
  },
  quotes: {
    label: 'Quotes',
    description: 'Famous quotes and sayings',
    icon: 'Quote',
    color: 'text-amber-600',
    bg: 'bg-amber-50',
    border: 'border-amber-200',
  },
  science: {
    label: 'Science',
    description: 'Scientific concepts and facts',
    icon: 'Beaker',
    color: 'text-emerald-600',
    bg: 'bg-emerald-50',
    border: 'border-emerald-200',
  },
  technology: {
    label: 'Technology',
    description: 'Tech industry and innovation',
    icon: 'Cpu',
    color: 'text-rose-600',
    bg: 'bg-rose-50',
    border: 'border-rose-200',
  },
  numbers: {
    label: 'Numbers',
    description: 'Numbers, symbols & special chars',
    icon: 'Hash',
    color: 'text-cyan-600',
    bg: 'bg-cyan-50',
    border: 'border-cyan-200',
  },
  literature: {
    label: 'Literature',
    description: 'Classic book passages',
    icon: 'BookOpen',
    color: 'text-indigo-600',
    bg: 'bg-indigo-50',
    border: 'border-indigo-200',
  },
}

/**
 * Get a random text sample from a specific category
 */
export function getRandomText(category = 'english') {
  const samples = textSamples[category] || textSamples.english
  return samples[Math.floor(Math.random() * samples.length)]
}

/**
 * Get ALL samples in a category (for user to scroll through)
 */
export function getSamplesByCategory(category) {
  return textSamples[category] || []
}

/**
 * Get a random sample from any category
 */
export function getRandomSample() {
  const categories = Object.keys(textSamples)
  const category = categories[Math.floor(Math.random() * categories.length)]
  return getRandomText(category)
}

/**
 * Get deterministic daily challenge text based on date seed
 */
export function getDailyChallenge() {
  const today = new Date()
  const seed = today.getFullYear() * 10000 + (today.getMonth() + 1) * 100 + today.getDate()
  const categories = Object.keys(textSamples)
  const catIndex = seed % categories.length
  const category = categories[catIndex]
  const samples = textSamples[category]
  const sampleIndex = (seed * 7 + 13) % samples.length
  return {
    text: samples[sampleIndex],
    category,
  }
}

/**
 * Generate custom text emphasizing specific weak keys.
 * Returns the generated text string.
 */
export function generateWeakKeyText(weakKeys = [], length = 100) {
  if (weakKeys.length === 0) return getRandomText()

  // Common English words containing each key
  const keyWords = {
    a: ['apple', 'amazing', 'abstract', 'balance', 'catalyst', 'data', 'elaborate', 'fantasy'],
    b: ['bubble', 'bright', 'absorb', 'bold', 'brain', 'combine', 'describe', 'fabric'],
    c: ['concept', 'crucial', 'accent', 'circle', 'conclude', 'document', 'electric', 'factor'],
    d: ['divide', 'depend', 'adjusted', 'diamond', 'devoted', 'disorder', 'during', 'defined'],
    e: ['elegant', 'extreme', 'element', 'energy', 'emerge', 'exercise', 'explore', 'enhance'],
    f: ['fulfill', 'figure', 'effect', 'comfort', 'define', 'factory', 'freedom', 'surface'],
    g: ['gather', 'global', 'engage', 'growing', 'genuine', 'gorgeous', 'organize', 'suggest'],
    h: ['horizon', 'healthy', 'achieve', 'enhance', 'rehearse', 'highlight', 'inherit', 'helpful'],
    i: ['imagine', 'initial', 'digital', 'ability', 'inspire', 'identity', 'insight', 'within'],
    j: ['justice', 'journey', 'adjust', 'project', 'major', 'jungle', 'joyful', 'subject'],
    k: ['keyword', 'kitchen', 'blanket', 'making', 'spoken', 'knowledge', 'blankets', 'keeping'],
    l: ['logical', 'balance', 'collect', 'element', 'fulfill', 'global', 'helpful', 'install'],
    m: ['memory', 'modern', 'command', 'maximum', 'minimal', 'comment', 'impulse', 'mammoth'],
    n: ['nature', 'connect', 'dinner', 'antenna', 'engine', 'genuine', 'internal', 'mention'],
    o: ['optimum', 'opinion', 'outdoor', 'option', 'obvious', 'emotion', 'ongoing', 'control'],
    p: ['purpose', 'popular', 'pipeline', 'prepare', 'problem', 'capable', 'complex', 'display'],
    q: ['quarter', 'quality', 'quickly', 'quantum', 'request', 'require', 'question', 'quietly'],
    r: ['regular', 'program', 'correct', 'deliver', 'arrange', 'reverse', 'current', 'feature'],
    s: ['success', 'system', 'address', 'session', 'suggest', 'process', 'discuss', 'express'],
    t: ['thought', 'pattern', 'attempt', 'attract', 'content', 'context', 'protect', 'support'],
    u: ['unusual', 'uniform', 'culture', 'curious', 'rebuild', 'pursuit', 'student', 'capture'],
    v: ['various', 'provide', 'involve', 'private', 'evident', 'divided', 'virtual', 'diverse'],
    w: ['without', 'between', 'network', 'pathway', 'weather', 'bowling', 'flowing', 'forward'],
    x: ['example', 'complex', 'express', 'extreme', 'excited', 'explain', 'context', 'explore'],
    y: ['system', 'bypass', 'symbol', 'syntax', 'player', 'display', 'keyword', 'mystery'],
    z: ['realize', 'analyze', 'amazing', 'utilize', 'horizon', 'citizen', 'freezing', 'organize'],
  }

  const words = []
  let charCount = 0

  while (charCount < length) {
    // 70% chance to pick a word with a weak key
    const useWeakKey = Math.random() < 0.7
    let word = ''

    if (useWeakKey) {
      const key = weakKeys[Math.floor(Math.random() * weakKeys.length)]
      const available = keyWords[key.toLowerCase()] || []
      if (available.length > 0) {
        word = available[Math.floor(Math.random() * available.length)]
      }
    }

    if (!word) {
      const allWords = Object.values(keyWords).flat()
      word = allWords[Math.floor(Math.random() * allWords.length)]
    }

    words.push(word)
    charCount += word.length + 1
  }

  return words.join(' ').slice(0, length)
}

export default textSamples
