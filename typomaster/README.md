# TypoMaster 🎯⌨️

> An AI-powered, real-time typing practice platform with advanced analytics, multiplayer racing, and intelligent weakness detection.

![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=flat&logo=typescript&logoColor=white)
![React](https://img.shields.io/badge/React-20232A?style=flat&logo=react&logoColor=61DAFB)
![FastAPI](https://img.shields.io/badge/FastAPI-009688?style=flat&logo=fastapi&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-316192?style=flat&logo=postgresql&logoColor=white)
![Redis](https://img.shields.io/badge/Redis-DC382D?style=flat&logo=redis&logoColor=white)

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────────────┐
│                           TypoMaster                                │
├─────────────────────────────────────────────────────────────────────┤
│                                                                     │
│  ┌─────────────┐    ┌─────────────┐    ┌─────────────────────────┐  │
│  │   Client    │    │   Server    │    │      Infrastructure     │  │
│  │  (React +   │◄──►│  (FastAPI)  │◄──►│  PostgreSQL + Redis     │  │
│  │   Vite)     │    │             │    │                         │  │
│  └─────────────┘    └──────┬──────┘    └─────────────────────────┘  │
│                            │                                        │
│                            ▼                                        │
│                   ┌─────────────────┐                               │
│                   │  Anthropic API  │                               │
│                   │   (Opus 4.5)    │                               │
│                   └─────────────────┘                               │
│                                                                     │
└─────────────────────────────────────────────────────────────────────┘
```

## ✨ Features

### 🎮 Core Typing Engine
- **High-precision keystroke capture** with flight time & dwell time tracking
- **Real-time WPM, accuracy, and consistency** calculations
- **Character-level visual feedback** with smooth cursor animation

### 🧠 AI-Powered Intelligence
- **Weak key detection** using statistical analysis
- **AI-generated practice texts** targeting problem areas (Anthropic Opus 4.5)
- **Personalized improvement recommendations**

### 🏎️ Multiplayer Racing
- **Real-time WebSocket races** with live progress tracking
- **Public and private rooms** with invite codes
- **Visual race track** with animated avatars

### 📊 Advanced Analytics
- **Finger heatmaps** showing error frequency per key
- **WPM trends** over time with progress charts
- **Session replay** with timeline scrubbing
- **Consistency score** (standard deviation of keystroke timing)

### ♿ Accessibility
- **Dyslexia-friendly font** (OpenDyslexic)
- **High contrast mode**
- **Reduced motion** option
- **Customizable font sizes**
- **Audio feedback**

## 🚀 Quick Start

### Prerequisites
- Node.js 20+
- Python 3.11+
- Docker & Docker Compose
- PostgreSQL 15+
- Redis 7+

### Development Setup

```bash
# Clone the repository
git clone https://github.com/yourusername/typomaster.git
cd typomaster

# Start all services with Docker
make dev

# Or start individually:

# Terminal 1: Start backend
cd server
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000

# Terminal 2: Start frontend
cd client
npm install
npm run dev
```

### Environment Variables

Create `.env` files:

**server/.env**
```env
DATABASE_URL=postgresql://postgres:password@localhost:5432/typomaster
REDIS_URL=redis://localhost:6379
ANTHROPIC_API_KEY=your_api_key_here
JWT_SECRET=your_super_secret_key
```

**client/.env**
```env
VITE_API_URL=http://localhost:8000
VITE_WS_URL=ws://localhost:8000
```

## 📁 Project Structure

```
typomaster/
├── client/                    # React + Vite + TypeScript
│   ├── src/
│   │   ├── api/              # API & WebSocket clients
│   │   ├── components/       # React components
│   │   ├── hooks/            # Custom hooks (typing engine, socket)
│   │   ├── store/            # Zustand state management
│   │   ├── types/            # TypeScript interfaces
│   │   └── utils/            # Helper functions
│   └── public/assets/        # Sounds, fonts, images
│
├── server/                    # FastAPI + Python
│   └── app/
│       ├── api/v1/           # REST endpoints
│       ├── db/               # SQLAlchemy models
│       ├── services/         # Business logic
│       └── workers/          # Background tasks (AI analysis)
│
└── infra/                     # Docker, Nginx configs
```

## 🔌 API Endpoints

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/v1/auth/register` | Create account |
| POST | `/api/v1/auth/login` | Get JWT token |
| GET | `/api/v1/auth/me` | Get current user |

### Sessions
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/v1/sessions` | Save typing session |
| GET | `/api/v1/sessions` | Get user's sessions |
| GET | `/api/v1/sessions/{id}` | Get session with replay data |

### Multiplayer
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/v1/rooms` | Create race room |
| GET | `/api/v1/rooms` | List public rooms |
| WS | `/ws/room/{room_id}` | Join room WebSocket |

## 🧪 Testing

```bash
# Frontend tests
cd client && npm test

# Backend tests
cd server && pytest

# E2E tests
npm run test:e2e
```

## 📦 Deployment

```bash
# Build for production
make build

# Deploy with Docker Compose
docker-compose -f docker-compose.prod.yml up -d
```

## 🛠️ Tech Stack

### Frontend
- **React 18** - UI framework
- **Vite 5** - Build tool
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **Framer Motion** - Animations
- **Zustand** - State management
- **Recharts** - Data visualization
- **Socket.io Client** - Real-time communication

### Backend
- **FastAPI** - Web framework
- **SQLAlchemy** - ORM
- **Alembic** - Migrations
- **Pydantic** - Data validation
- **Socket.io** - WebSocket server
- **Celery** - Background tasks
- **Anthropic SDK** - AI integration

### Infrastructure
- **PostgreSQL** - Primary database
- **Redis** - Caching & pub/sub
- **Docker** - Containerization
- **Nginx** - Reverse proxy

## 📄 License

MIT License - see [LICENSE](LICENSE) for details.

## 🤝 Contributing

Contributions are welcome! Please read our [Contributing Guide](CONTRIBUTING.md) first.

---

Built with ❤️ for typists who want to level up.
