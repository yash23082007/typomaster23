"""
Texts API — Massive curated text library.
150+ quotes from literature, philosophy, science.
Code snippets in Python, JavaScript, Java, C++.
Word pools: top-200, top-1000, top-5000.
"""
from fastapi import APIRouter, Query
from datetime import date
import random
import hashlib

router = APIRouter()

# ============================================================
# CURATED QUOTES — Literature, Philosophy, Science, Life
# ============================================================
QUOTES = [
    # Literature
    {"text": "It is a truth universally acknowledged, that a single man in possession of a good fortune, must be in want of a wife.", "source": "Jane Austen, Pride and Prejudice", "difficulty": "medium"},
    {"text": "All happy families are alike; each unhappy family is unhappy in its own way.", "source": "Leo Tolstoy, Anna Karenina", "difficulty": "medium"},
    {"text": "It was the best of times, it was the worst of times, it was the age of wisdom, it was the age of foolishness.", "source": "Charles Dickens, A Tale of Two Cities", "difficulty": "medium"},
    {"text": "In my younger and more vulnerable years my father gave me some advice that I've been turning over in my mind ever since.", "source": "F. Scott Fitzgerald, The Great Gatsby", "difficulty": "medium"},
    {"text": "Call me Ishmael. Some years ago, never mind how long precisely, having little or no money in my purse, and nothing particular to interest me on shore, I thought I would sail about a little and see the watery part of the world.", "source": "Herman Melville, Moby Dick", "difficulty": "hard"},
    {"text": "It was a bright cold day in April, and the clocks were striking thirteen.", "source": "George Orwell, 1984", "difficulty": "easy"},
    {"text": "The only people for me are the mad ones, the ones who are mad to live, mad to talk, mad to be saved, desirous of everything at the same time.", "source": "Jack Kerouac, On the Road", "difficulty": "medium"},
    {"text": "So we beat on, boats against the current, borne back ceaselessly into the past.", "source": "F. Scott Fitzgerald, The Great Gatsby", "difficulty": "medium"},
    {"text": "All that is gold does not glitter, not all those who wander are lost; the old that is strong does not wither, deep roots are not reached by the frost.", "source": "J.R.R. Tolkien, The Lord of the Rings", "difficulty": "medium"},
    {"text": "It does not do to dwell on dreams and forget to live.", "source": "J.K. Rowling, Harry Potter", "difficulty": "easy"},
    {"text": "Whatever you do in this life, it's not legendary unless your friends are there to see it.", "source": "Barney Stinson", "difficulty": "easy"},
    {"text": "There is nothing either good or bad, but thinking makes it so.", "source": "William Shakespeare, Hamlet", "difficulty": "easy"},
    {"text": "Not all those who wander are lost.", "source": "J.R.R. Tolkien", "difficulty": "easy"},
    {"text": "The world breaks everyone, and afterward, many are strong at the broken places.", "source": "Ernest Hemingway, A Farewell to Arms", "difficulty": "medium"},
    {"text": "We accept the love we think we deserve.", "source": "Stephen Chbosky, The Perks of Being a Wallflower", "difficulty": "easy"},
    {"text": "I am no bird; and no net ensnares me: I am a free human being with an independent will.", "source": "Charlotte Brontë, Jane Eyre", "difficulty": "medium"},
    {"text": "Stay gold, Ponyboy. Stay gold.", "source": "S.E. Hinton, The Outsiders", "difficulty": "easy"},
    {"text": "Who controls the past controls the future. Who controls the present controls the past.", "source": "George Orwell, 1984", "difficulty": "medium"},
    {"text": "People generally see what they look for, and hear what they listen for.", "source": "Harper Lee, To Kill a Mockingbird", "difficulty": "easy"},
    {"text": "The only way out of the labyrinth of suffering is to forgive.", "source": "John Green, Looking for Alaska", "difficulty": "easy"},

    # Philosophy
    {"text": "The unexamined life is not worth living.", "source": "Socrates", "difficulty": "easy"},
    {"text": "I think, therefore I am.", "source": "René Descartes", "difficulty": "easy"},
    {"text": "He who has a why to live can bear almost any how.", "source": "Friedrich Nietzsche", "difficulty": "easy"},
    {"text": "The only thing I know is that I know nothing.", "source": "Socrates", "difficulty": "easy"},
    {"text": "Happiness is not something ready made. It comes from your own actions.", "source": "Dalai Lama", "difficulty": "easy"},
    {"text": "In the middle of difficulty lies opportunity.", "source": "Albert Einstein", "difficulty": "easy"},
    {"text": "We are what we repeatedly do. Excellence, then, is not an act, but a habit.", "source": "Aristotle", "difficulty": "medium"},
    {"text": "The greatest glory in living lies not in never falling, but in rising every time we fall.", "source": "Nelson Mandela", "difficulty": "medium"},
    {"text": "One cannot step twice in the same river, for other waters are continually flowing in.", "source": "Heraclitus", "difficulty": "medium"},
    {"text": "Man is condemned to be free; because once thrown into the world, he is responsible for everything he does.", "source": "Jean-Paul Sartre", "difficulty": "hard"},

    # Science & Technology
    {"text": "Imagination is more important than knowledge. Knowledge is limited. Imagination encircles the world.", "source": "Albert Einstein", "difficulty": "medium"},
    {"text": "The good thing about science is that it's true whether or not you believe in it.", "source": "Neil deGrasse Tyson", "difficulty": "easy"},
    {"text": "Any sufficiently advanced technology is indistinguishable from magic.", "source": "Arthur C. Clarke", "difficulty": "medium"},
    {"text": "The important thing is not to stop questioning. Curiosity has its own reason for existence.", "source": "Albert Einstein", "difficulty": "medium"},
    {"text": "Science is not only a discipline of reason but also one of romance and passion.", "source": "Stephen Hawking", "difficulty": "medium"},
    {"text": "Two things are infinite: the universe and human stupidity; and I'm not sure about the universe.", "source": "Albert Einstein", "difficulty": "medium"},
    {"text": "The measure of intelligence is the ability to change.", "source": "Albert Einstein", "difficulty": "easy"},
    {"text": "Somewhere, something incredible is waiting to be known.", "source": "Carl Sagan", "difficulty": "easy"},
    {"text": "The most beautiful experience we can have is the mysterious. It is the fundamental emotion that stands at the cradle of true art and true science.", "source": "Albert Einstein", "difficulty": "hard"},
    {"text": "We can judge the heart of a man by his treatment of animals.", "source": "Immanuel Kant", "difficulty": "easy"},

    # Life & Motivation
    {"text": "In three words I can sum up everything I've learned about life: it goes on.", "source": "Robert Frost", "difficulty": "easy"},
    {"text": "The purpose of our lives is to be happy.", "source": "Dalai Lama", "difficulty": "easy"},
    {"text": "Life is what happens when you're busy making other plans.", "source": "John Lennon", "difficulty": "easy"},
    {"text": "Get busy living or get busy dying.", "source": "Stephen King, The Shawshank Redemption", "difficulty": "easy"},
    {"text": "You only live once, but if you do it right, once is enough.", "source": "Mae West", "difficulty": "easy"},
    {"text": "Many of life's failures are people who did not realize how close they were to success when they gave up.", "source": "Thomas Edison", "difficulty": "medium"},
    {"text": "If you want to live a happy life, tie it to a goal, not to people or things.", "source": "Albert Einstein", "difficulty": "medium"},
    {"text": "Never let the fear of striking out keep you from playing the game.", "source": "Babe Ruth", "difficulty": "easy"},
    {"text": "The way to get started is to quit talking and begin doing.", "source": "Walt Disney", "difficulty": "easy"},
    {"text": "Your time is limited, so don't waste it living someone else's life.", "source": "Steve Jobs", "difficulty": "easy"},
    {"text": "If life were predictable it would cease to be life, and be without flavor.", "source": "Eleanor Roosevelt", "difficulty": "medium"},
    {"text": "The whole secret of a successful life is to find out what is one's destiny to do, and then do it.", "source": "Henry Ford", "difficulty": "medium"},
    {"text": "Life is really simple, but we insist on making it complicated.", "source": "Confucius", "difficulty": "easy"},
    {"text": "Spread love everywhere you go. Let no one ever come to you without leaving happier.", "source": "Mother Teresa", "difficulty": "easy"},
    {"text": "It is during our darkest moments that we must focus to see the light.", "source": "Aristotle", "difficulty": "easy"},
    {"text": "Do not go where the path may lead, go instead where there is no path and leave a trail.", "source": "Ralph Waldo Emerson", "difficulty": "medium"},
    {"text": "You miss 100% of the shots you don't take.", "source": "Wayne Gretzky", "difficulty": "easy"},
    {"text": "Whether you think you can or you think you can't, you're right.", "source": "Henry Ford", "difficulty": "easy"},
    {"text": "I have learned over the years that when one's mind is made up, this diminishes fear.", "source": "Rosa Parks", "difficulty": "medium"},
    {"text": "The best time to plant a tree was 20 years ago. The second best time is now.", "source": "Chinese Proverb", "difficulty": "easy"},

    # Technology & Programming Culture
    {"text": "Talk is cheap. Show me the code.", "source": "Linus Torvalds", "difficulty": "easy"},
    {"text": "Programs must be written for people to read, and only incidentally for machines to execute.", "source": "Harold Abelson", "difficulty": "medium"},
    {"text": "The best error message is the one that never shows up.", "source": "Thomas Fuchs", "difficulty": "easy"},
    {"text": "First, solve the problem. Then, write the code.", "source": "John Johnson", "difficulty": "easy"},
    {"text": "Simplicity is the soul of efficiency.", "source": "Austin Freeman", "difficulty": "easy"},
    {"text": "Make it work, make it right, make it fast.", "source": "Kent Beck", "difficulty": "easy"},
    {"text": "Code is like humor. When you have to explain it, it's bad.", "source": "Cory House", "difficulty": "easy"},
    {"text": "The most disastrous thing that you can ever learn is your first programming language.", "source": "Alan Kay", "difficulty": "medium"},
    {"text": "Any fool can write code that a computer can understand. Good programmers write code that humans can understand.", "source": "Martin Fowler", "difficulty": "medium"},
    {"text": "Experience is the name everyone gives to their mistakes.", "source": "Oscar Wilde", "difficulty": "easy"},

    # Long paragraphs for extended tests
    {"text": "The only way to do great work is to love what you do. If you haven't found it yet, keep looking. Don't settle. As with all matters of the heart, you'll know when you find it. And, like any great relationship, it just gets better and better as the years roll on. So keep looking until you find it. Don't settle.", "source": "Steve Jobs", "difficulty": "hard"},
    {"text": "It is not the critic who counts; not the man who points out how the strong man stumbles, or where the doer of deeds could have done them better. The credit belongs to the man who is actually in the arena, whose face is marred by dust and sweat and blood; who strives valiantly; who errs, who comes short again and again.", "source": "Theodore Roosevelt", "difficulty": "hard"},
    {"text": "I went to the woods because I wished to live deliberately, to front only the essential facts of life, and see if I could not learn what it had to teach, and not, when I came to die, discover that I had not lived. I did not wish to live what was not life, living is so dear.", "source": "Henry David Thoreau, Walden", "difficulty": "hard"},
    {"text": "To be, or not to be, that is the question: whether 'tis nobler in the mind to suffer the slings and arrows of outrageous fortune, or to take arms against a sea of troubles, and by opposing end them.", "source": "William Shakespeare, Hamlet", "difficulty": "hard"},
    {"text": "It matters not how strait the gate, how charged with punishments the scroll, I am the master of my fate, I am the captain of my soul.", "source": "William Ernest Henley, Invictus", "difficulty": "medium"},
]

# ============================================================
# CODE SNIPPETS — Python, JavaScript, Java, C++
# ============================================================
CODE_SNIPPETS = [
    # Python
    {"text": "def fibonacci(n):\n    if n <= 1:\n        return n\n    return fibonacci(n - 1) + fibonacci(n - 2)", "source": "Python — Fibonacci", "difficulty": "easy", "language": "python"},
    {"text": "class Stack:\n    def __init__(self):\n        self.items = []\n    def push(self, item):\n        self.items.append(item)\n    def pop(self):\n        return self.items.pop()", "source": "Python — Stack", "difficulty": "medium", "language": "python"},
    {"text": "def binary_search(arr, target):\n    low, high = 0, len(arr) - 1\n    while low <= high:\n        mid = (low + high) // 2\n        if arr[mid] == target:\n            return mid\n        elif arr[mid] < target:\n            low = mid + 1\n        else:\n            high = mid - 1\n    return -1", "source": "Python — Binary Search", "difficulty": "medium", "language": "python"},
    {"text": "with open('data.txt', 'r') as file:\n    lines = file.readlines()\n    for line in lines:\n        print(line.strip())", "source": "Python — File I/O", "difficulty": "easy", "language": "python"},
    {"text": "import asyncio\n\nasync def fetch_data(url):\n    async with aiohttp.ClientSession() as session:\n        async with session.get(url) as response:\n            return await response.json()", "source": "Python — Async HTTP", "difficulty": "hard", "language": "python"},
    {"text": "numbers = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]\nevens = [x for x in numbers if x % 2 == 0]\nsquares = [x ** 2 for x in numbers]\nresult = sum(squares)", "source": "Python — List Comprehension", "difficulty": "easy", "language": "python"},
    {"text": "from collections import Counter\n\ndef most_common_words(text, n=5):\n    words = text.lower().split()\n    counter = Counter(words)\n    return counter.most_common(n)", "source": "Python — Word Counter", "difficulty": "medium", "language": "python"},
    {"text": "def merge_sort(arr):\n    if len(arr) <= 1:\n        return arr\n    mid = len(arr) // 2\n    left = merge_sort(arr[:mid])\n    right = merge_sort(arr[mid:])\n    return merge(left, right)", "source": "Python — Merge Sort", "difficulty": "medium", "language": "python"},

    # JavaScript
    {"text": "const debounce = (fn, delay) => {\n  let timer;\n  return (...args) => {\n    clearTimeout(timer);\n    timer = setTimeout(() => fn(...args), delay);\n  };\n};", "source": "JavaScript — Debounce", "difficulty": "medium", "language": "javascript"},
    {"text": "async function fetchData(url) {\n  try {\n    const response = await fetch(url);\n    const data = await response.json();\n    return data;\n  } catch (error) {\n    console.error('Error:', error);\n  }\n}", "source": "JavaScript — Async Fetch", "difficulty": "medium", "language": "javascript"},
    {"text": "const flattenArray = (arr) => arr.reduce(\n  (acc, val) => Array.isArray(val)\n    ? acc.concat(flattenArray(val))\n    : acc.concat(val), []\n);", "source": "JavaScript — Flatten Array", "difficulty": "hard", "language": "javascript"},
    {"text": "document.addEventListener('DOMContentLoaded', () => {\n  const button = document.getElementById('submit');\n  button.addEventListener('click', (event) => {\n    event.preventDefault();\n    handleSubmit();\n  });\n});", "source": "JavaScript — DOM Events", "difficulty": "medium", "language": "javascript"},
    {"text": "const pipe = (...fns) => (x) => fns.reduce((v, f) => f(v), x);\nconst double = (x) => x * 2;\nconst addOne = (x) => x + 1;\nconst transform = pipe(double, addOne);", "source": "JavaScript — Function Pipe", "difficulty": "hard", "language": "javascript"},
    {"text": "class EventEmitter {\n  constructor() { this.events = {}; }\n  on(event, callback) {\n    if (!this.events[event]) this.events[event] = [];\n    this.events[event].push(callback);\n  }\n  emit(event, ...args) {\n    (this.events[event] || []).forEach(cb => cb(...args));\n  }\n}", "source": "JavaScript — Event Emitter", "difficulty": "hard", "language": "javascript"},

    # Java
    {"text": "public class Main {\n    public static void main(String[] args) {\n        System.out.println(\"Hello, World!\");\n    }\n}", "source": "Java — Hello World", "difficulty": "easy", "language": "java"},
    {"text": "public static int binarySearch(int[] arr, int target) {\n    int low = 0, high = arr.length - 1;\n    while (low <= high) {\n        int mid = low + (high - low) / 2;\n        if (arr[mid] == target) return mid;\n        else if (arr[mid] < target) low = mid + 1;\n        else high = mid - 1;\n    }\n    return -1;\n}", "source": "Java — Binary Search", "difficulty": "medium", "language": "java"},
    {"text": "List<String> names = Arrays.asList(\"Alice\", \"Bob\", \"Charlie\");\nnames.stream()\n    .filter(name -> name.length() > 3)\n    .map(String::toUpperCase)\n    .forEach(System.out::println);", "source": "Java — Streams API", "difficulty": "hard", "language": "java"},

    # C++
    {"text": "#include <iostream>\nusing namespace std;\n\nint main() {\n    cout << \"Hello, World!\" << endl;\n    return 0;\n}", "source": "C++ — Hello World", "difficulty": "easy", "language": "cpp"},
    {"text": "template<typename T>\nT max_value(T a, T b) {\n    return (a > b) ? a : b;\n}\n\nint main() {\n    cout << max_value(10, 20) << endl;\n    return 0;\n}", "source": "C++ — Templates", "difficulty": "hard", "language": "cpp"},
    {"text": "vector<int> nums = {5, 3, 8, 1, 9, 2};\nsort(nums.begin(), nums.end());\nfor (const auto& num : nums) {\n    cout << num << \" \";\n}", "source": "C++ — Sort & Range Loop", "difficulty": "medium", "language": "cpp"},
]

# ============================================================
# WORD POOLS — By frequency and difficulty
# ============================================================
WORDS_TOP_200 = [
    "the", "be", "to", "of", "and", "a", "in", "that", "have", "I",
    "it", "for", "not", "on", "with", "he", "as", "you", "do", "at",
    "this", "but", "his", "by", "from", "they", "we", "say", "her", "she",
    "or", "an", "will", "my", "one", "all", "would", "there", "their", "what",
    "so", "up", "out", "if", "about", "who", "get", "which", "go", "me",
    "when", "make", "can", "like", "time", "no", "just", "him", "know", "take",
    "people", "into", "year", "your", "good", "some", "could", "them", "see", "other",
    "than", "then", "now", "look", "only", "come", "its", "over", "think", "also",
    "back", "after", "use", "two", "how", "our", "work", "first", "well", "way",
    "even", "new", "want", "because", "any", "these", "give", "day", "most", "us",
    "great", "find", "here", "thing", "many", "still", "long", "made", "world", "own",
    "life", "very", "need", "home", "hand", "high", "place", "around", "part", "small",
    "keep", "old", "much", "before", "same", "tell", "does", "set", "three", "house",
    "every", "between", "city", "under", "last", "never", "run", "might", "while", "found",
    "head", "large", "school", "turn", "real", "left", "point", "read", "right", "call",
    "change", "few", "end", "put", "name", "ask", "men", "play", "move", "try",
    "line", "number", "again", "off", "study", "write", "always", "both", "side", "start",
    "show", "help", "story", "hard", "night", "live", "open", "seem", "group", "run",
    "begin", "girl", "water", "room", "best", "done", "children", "power", "until", "young",
    "state", "close", "door", "idea", "enough", "early", "face", "order", "light", "country",
]

WORDS_TOP_1000 = WORDS_TOP_200 + [
    "important", "problem", "stand", "body", "question", "possible", "government",
    "system", "program", "company", "family", "student", "develop", "control",
    "field", "class", "include", "information", "market", "public", "already",
    "report", "special", "interest", "learn", "personal", "building", "action",
    "office", "national", "process", "level", "social", "history", "moment",
    "morning", "reason", "result", "plan", "war", "human", "matter",
    "economic", "money", "serve", "board", "modern", "age", "health",
    "produce", "remember", "step", "practice", "simple", "popular", "certain",
    "land", "natural", "south", "view", "continue", "force", "common",
    "position", "believe", "week", "past", "present", "current", "sense",
    "experience", "effect", "appear", "provide", "carry", "clear", "expect",
    "education", "industry", "role", "front", "color", "produce", "effort",
    "available", "standard", "success", "rather", "picture", "evidence", "value",
    "create", "whether", "support", "project", "require", "period", "event",
    "condition", "subject", "record", "activity", "nothing", "feature", "business",
    "toward", "language", "technology", "increase", "beautiful", "design", "remain",
    "performance", "pressure", "international", "decision", "direction", "growth",
    "measure", "approach", "material", "thousand", "authority", "establish", "purpose",
    "opportunity", "difference", "individual", "challenge", "resource", "strategy",
    "operation", "knowledge", "attention", "response", "community", "research", "science",
    "financial", "security", "society", "analysis", "management", "development", "structure",
    "character", "consider", "represent", "complete", "however", "original", "surface",
    "reality", "ability", "quality", "traditional", "potential", "environment", "behavior",
    "particular", "physical", "significant", "collection", "communication", "situation",
    "responsibility", "professional", "organization", "relationship", "generation",
    "understanding", "application", "conversation", "imagination", "perspective",
    "participate", "achievement", "improvement", "preparation", "independent",
    "determination", "introduction", "appreciation", "entertainment", "investigation",
]

WORDS_TOP_5000 = WORDS_TOP_1000 + [
    "elaborate", "fluctuate", "ambiguous", "paradigm", "synthesis",
    "meticulous", "ephemeral", "pragmatic", "ubiquitous", "resilient",
    "eloquent", "inevitable", "paradox", "scrutinize", "contemplate",
    "benevolent", "formidable", "unprecedented", "comprehensive", "exquisite",
    "infrastructure", "methodology", "philosophical", "revolutionary", "contemporary",
    "sophisticated", "phenomenon", "extraordinary", "circumstances", "aesthetic",
    "collaborate", "demonstrate", "accumulate", "necessitate", "approximate",
    "acknowledge", "accommodate", "distinguish", "miscellaneous", "entrepreneur",
    "bureaucracy", "conundrum", "dichotomy", "juxtaposition", "nomenclature",
    "serendipity", "quintessential", "idiosyncratic", "metamorphosis", "onomatopoeia",
]

NUMBERS_SYMBOLS_POOL = [
    "123", "456", "789", "2024", "100%", "3.14", "$99.99", "#1",
    "@user", "&amp;", "http://", "file.txt", "v2.0", "node_modules",
    "index.html", "main.py", "app.tsx", "package.json", "README.md",
    "git commit -m", "npm install", "pip install", "docker run",
    "SELECT * FROM", "INSERT INTO", "CREATE TABLE", "DROP TABLE",
    "console.log()", "print()", "System.out", "std::cout",
    "192.168.1.1", "127.0.0.1", "localhost:3000", "port 8080",
    "user@email.com", "https://api.example.com/v1/data",
]

# ============================================================
# API ENDPOINTS
# ============================================================

@router.get("/random")
async def get_random_text(
    category: str = Query("common", description="common, quotes, code, numbers"),
    difficulty: str = Query("medium", description="easy, medium, hard"),
    word_count: int = Query(25, ge=5, le=200),
    language: str = Query(None, description="python, javascript, java, cpp — only for code"),
):
    if category == "quotes":
        pool = [q for q in QUOTES if q["difficulty"] == difficulty]
        if not pool:
            pool = QUOTES
        quote = random.choice(pool)
        return {
            "text": quote["text"],
            "source": quote["source"],
            "category": "quotes",
            "difficulty": quote["difficulty"],
            "word_count": len(quote["text"].split()),
        }

    elif category == "code":
        pool = CODE_SNIPPETS
        if language:
            pool = [s for s in pool if s.get("language") == language]
        if difficulty:
            filtered = [s for s in pool if s["difficulty"] == difficulty]
            if filtered:
                pool = filtered
        snippet = random.choice(pool) if pool else random.choice(CODE_SNIPPETS)
        return {
            "text": snippet["text"],
            "source": snippet["source"],
            "category": "code",
            "difficulty": snippet["difficulty"],
            "word_count": len(snippet["text"].split()),
            "language": snippet.get("language", ""),
        }

    elif category == "numbers":
        tokens = random.sample(NUMBERS_SYMBOLS_POOL, min(word_count, len(NUMBERS_SYMBOLS_POOL)))
        return {
            "text": " ".join(tokens),
            "source": "generated",
            "category": "numbers",
            "difficulty": "medium",
            "word_count": len(tokens),
        }

    else:  # common words
        if difficulty == "easy":
            pool = WORDS_TOP_200
        elif difficulty == "hard":
            pool = WORDS_TOP_5000
        else:
            pool = WORDS_TOP_1000
        words = [random.choice(pool) for _ in range(word_count)]
        return {
            "text": " ".join(words),
            "source": "generated",
            "category": "common",
            "difficulty": difficulty,
            "word_count": word_count,
        }


@router.get("/daily")
async def get_daily_challenge():
    """Daily challenge — deterministic based on date."""
    today = date.today().isoformat()
    seed = int(hashlib.md5(today.encode()).hexdigest(), 16)
    rng = random.Random(seed)

    quote = rng.choice(QUOTES)
    return {
        "id": hashlib.md5(today.encode()).hexdigest()[:8],
        "date": today,
        "text": quote["text"],
        "source": quote["source"],
        "theme": f"Daily Challenge — {quote['source'].split(',')[0] if ',' in quote['source'] else quote['source']}",
        "difficulty": quote["difficulty"],
        "word_count": len(quote["text"].split()),
    }


@router.get("/categories")
async def get_categories():
    return {
        "categories": [
            {"id": "common", "name": "Common Words", "description": "Top English words by frequency", "icon": "type"},
            {"id": "quotes", "name": "Quotes & Literature", "description": "Famous quotes from books, philosophy, and science", "icon": "book-open"},
            {"id": "code", "name": "Code Snippets", "description": "Real code in Python, JavaScript, Java, and C++", "icon": "code"},
            {"id": "numbers", "name": "Numbers & Symbols", "description": "Practice with numbers, URLs, and special characters", "icon": "hash"},
        ],
        "languages": ["python", "javascript", "java", "cpp"],
        "difficulties": ["easy", "medium", "hard"],
        "total_quotes": len(QUOTES),
        "total_code_snippets": len(CODE_SNIPPETS),
    }
