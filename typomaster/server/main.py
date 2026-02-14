from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

from app.core.config import settings
from app.db.session import engine, Base


# Lifespan context manager
@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    print("🚀 Starting TypoMaster Server...")
    async with engine.begin() as conn:
        from app.db import models  # noqa: F401
        await conn.run_sync(Base.metadata.create_all)
    print("✅ Database tables created")
    yield
    # Shutdown
    print("👋 Shutting down TypoMaster Server...")


# Create FastAPI app
app = FastAPI(
    title="TypoMaster API",
    description="Modern typing practice platform — no login required",
    version="2.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
    lifespan=lifespan,
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Import and include routers
from app.api.v1 import sessions, analytics, texts, leaderboard  # noqa: E402

app.include_router(sessions.router, prefix="/api/v1/sessions", tags=["Sessions"])
app.include_router(analytics.router, prefix="/api/v1/analytics", tags=["Analytics"])
app.include_router(texts.router, prefix="/api/v1/texts", tags=["Texts"])
app.include_router(leaderboard.router, prefix="/api/v1/leaderboard", tags=["Leaderboard"])


# Health check
@app.get("/health")
async def health_check():
    return {"status": "healthy", "version": "2.0.0"}


# Root
@app.get("/")
async def root():
    return {
        "name": "TypoMaster API",
        "version": "2.0.0",
        "docs": "/docs",
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
