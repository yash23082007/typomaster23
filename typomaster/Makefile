.PHONY: dev dev-client dev-server build test clean install migrate seed lint format help

# Default target
help:
	@echo "TypoMaster Development Commands"
	@echo "================================"
	@echo ""
	@echo "Development:"
	@echo "  make dev          - Start all services with Docker Compose"
	@echo "  make dev-client   - Start only the frontend (Vite)"
	@echo "  make dev-server   - Start only the backend (FastAPI)"
	@echo ""
	@echo "Installation:"
	@echo "  make install      - Install all dependencies"
	@echo "  make install-client - Install frontend dependencies"
	@echo "  make install-server - Install backend dependencies"
	@echo ""
	@echo "Database:"
	@echo "  make migrate      - Run database migrations"
	@echo "  make seed         - Seed database with sample data"
	@echo "  make db-reset     - Reset database (careful!)"
	@echo ""
	@echo "Testing:"
	@echo "  make test         - Run all tests"
	@echo "  make test-client  - Run frontend tests"
	@echo "  make test-server  - Run backend tests"
	@echo ""
	@echo "Build & Deploy:"
	@echo "  make build        - Build for production"
	@echo "  make deploy       - Deploy with Docker"
	@echo ""
	@echo "Maintenance:"
	@echo "  make lint         - Run linters"
	@echo "  make format       - Format code"
	@echo "  make clean        - Remove build artifacts"

# =====================
# Development
# =====================

dev:
	docker-compose up --build

dev-client:
	cd client && npm run dev

dev-server:
	cd server && uvicorn main:app --reload --port 8000

# =====================
# Installation
# =====================

install: install-client install-server
	@echo "✅ All dependencies installed"

install-client:
	cd client && npm install

install-server:
	cd server && pip install -r requirements.txt

# =====================
# Database
# =====================

migrate:
	cd server && alembic upgrade head

migrate-create:
	cd server && alembic revision --autogenerate -m "$(name)"

seed:
	cd server && python -m app.db.seed

db-reset:
	docker-compose down -v
	docker-compose up -d db
	sleep 5
	make migrate
	make seed

# =====================
# Testing
# =====================

test: test-client test-server
	@echo "✅ All tests passed"

test-client:
	cd client && npm test

test-server:
	cd server && pytest -v

test-e2e:
	cd client && npm run test:e2e

coverage:
	cd server && pytest --cov=app --cov-report=html
	cd client && npm run test:coverage

# =====================
# Build & Deploy
# =====================

build:
	cd client && npm run build
	cd server && pip install -r requirements.txt

build-docker:
	docker-compose build

deploy:
	docker-compose -f docker-compose.yml -f docker-compose.prod.yml up -d

deploy-down:
	docker-compose down

# =====================
# Code Quality
# =====================

lint: lint-client lint-server

lint-client:
	cd client && npm run lint

lint-server:
	cd server && ruff check .
	cd server && mypy app

format: format-client format-server

format-client:
	cd client && npm run format

format-server:
	cd server && ruff format .
	cd server && isort .

# =====================
# Maintenance
# =====================

clean:
	rm -rf client/dist
	rm -rf client/node_modules/.cache
	rm -rf server/__pycache__
	rm -rf server/.pytest_cache
	rm -rf server/htmlcov
	find . -type d -name "__pycache__" -exec rm -rf {} + 2>/dev/null || true
	find . -type f -name "*.pyc" -delete 2>/dev/null || true

logs:
	docker-compose logs -f

logs-server:
	docker-compose logs -f server

logs-client:
	docker-compose logs -f client

shell-server:
	docker-compose exec server /bin/bash

shell-db:
	docker-compose exec db psql -U postgres -d typomaster

redis-cli:
	docker-compose exec redis redis-cli
