"""Script to create admin user"""
import asyncio
from passlib.context import CryptContext
from sqlalchemy import select
from app.db.session import async_session_maker
from app.db.models import User

pwd_context = CryptContext(schemes=['bcrypt'], deprecated='auto')

async def create_admin():
    async with async_session_maker() as db:
        # Check if admin exists
        result = await db.execute(select(User).where(User.email == 'admin@typomaster.com'))
        existing = result.scalar_one_or_none()
        
        if existing:
            await db.delete(existing)
            await db.commit()
            print('Deleted existing admin')
        
        # Create admin user
        admin = User(
            username='admin',
            email='admin@typomaster.com',
            password_hash=pwd_context.hash('admin123'),
            is_admin=True,
            role='admin'
        )
        db.add(admin)
        await db.commit()
        print('=' * 50)
        print('ADMIN ACCOUNT CREATED SUCCESSFULLY!')
        print('=' * 50)
        print('Email:    admin@typomaster.com')
        print('Password: admin123')
        print('=' * 50)

if __name__ == '__main__':
    asyncio.run(create_admin())
