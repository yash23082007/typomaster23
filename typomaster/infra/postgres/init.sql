-- PostgreSQL initialization script for TypoMaster

-- Create extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- Set timezone
SET timezone = 'UTC';

-- Create enum types
DO $$ BEGIN
    CREATE TYPE room_status AS ENUM ('waiting', 'countdown', 'racing', 'finished');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- Users table
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    avatar VARCHAR(500),
    settings JSONB DEFAULT '{}',
    
    -- Statistics
    total_sessions INTEGER DEFAULT 0,
    average_wpm FLOAT DEFAULT 0,
    average_accuracy FLOAT DEFAULT 0,
    total_words_typed INTEGER DEFAULT 0,
    total_time_spent INTEGER DEFAULT 0,
    best_wpm INTEGER DEFAULT 0,
    current_streak INTEGER DEFAULT 0,
    longest_streak INTEGER DEFAULT 0,
    last_practice_date DATE,
    
    -- Timestamps
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Typing sessions table
CREATE TABLE IF NOT EXISTS typing_sessions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    
    -- Content
    text TEXT NOT NULL,
    text_difficulty VARCHAR(20),
    text_category VARCHAR(50),
    
    -- Performance metrics
    wpm FLOAT NOT NULL,
    accuracy FLOAT NOT NULL,
    consistency FLOAT DEFAULT 0,
    duration INTEGER NOT NULL, -- in milliseconds
    error_count INTEGER DEFAULT 0,
    correct_chars INTEGER DEFAULT 0,
    
    -- Replay data
    keystrokes JSONB DEFAULT '[]',
    error_positions JSONB DEFAULT '[]',
    
    -- Timestamps
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Multiplayer rooms table
CREATE TABLE IF NOT EXISTS rooms (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(100) NOT NULL,
    host_id UUID REFERENCES users(id) ON DELETE CASCADE,
    
    -- Room settings
    max_players INTEGER DEFAULT 4,
    is_private BOOLEAN DEFAULT false,
    invite_code VARCHAR(10) UNIQUE,
    
    -- Room state
    status VARCHAR(20) DEFAULT 'waiting',
    text TEXT,
    players JSONB DEFAULT '[]',
    
    -- Timestamps
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    started_at TIMESTAMP WITH TIME ZONE,
    finished_at TIMESTAMP WITH TIME ZONE
);

-- Key statistics table
CREATE TABLE IF NOT EXISTS key_stats (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    key VARCHAR(10) NOT NULL,
    
    -- Statistics
    total_attempts INTEGER DEFAULT 0,
    errors INTEGER DEFAULT 0,
    average_flight_time FLOAT DEFAULT 0,
    
    -- Timestamps
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    
    UNIQUE(user_id, key)
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_typing_sessions_user_id ON typing_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_typing_sessions_created_at ON typing_sessions(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_rooms_status ON rooms(status);
CREATE INDEX IF NOT EXISTS idx_rooms_invite_code ON rooms(invite_code) WHERE invite_code IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_key_stats_user_id ON key_stats(user_id);
CREATE INDEX IF NOT EXISTS idx_users_username ON users USING gin (username gin_trgm_ops);

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Add triggers for updated_at
DROP TRIGGER IF EXISTS update_users_updated_at ON users;
CREATE TRIGGER update_users_updated_at
    BEFORE UPDATE ON users
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_key_stats_updated_at ON key_stats;
CREATE TRIGGER update_key_stats_updated_at
    BEFORE UPDATE ON key_stats
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Insert sample data (optional, for development)
-- Uncomment to seed database

-- INSERT INTO users (username, email, password_hash, average_wpm, average_accuracy, total_sessions)
-- VALUES 
--     ('demo_user', 'demo@typomaster.dev', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj1UA2Kb.PLm', 65.5, 94.2, 25),
--     ('test_user', 'test@typomaster.dev', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj1UA2Kb.PLm', 72.3, 96.8, 50);

COMMENT ON TABLE users IS 'User accounts with typing statistics';
COMMENT ON TABLE typing_sessions IS 'Individual typing practice sessions with replay data';
COMMENT ON TABLE rooms IS 'Multiplayer typing race rooms';
COMMENT ON TABLE key_stats IS 'Per-key statistics for identifying weak keys';
