"""Create admin account for TypoMaster"""
import asyncio
import sys
sys.path.insert(0, '.')

from sqlalchemy import select
from app.db.session import async_session_maker, engine, Base
from app.db.models import User
from app.core.security import hash_password

async def create_admin():
    # Create tables if they don't exist
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    
    async with async_session_maker() as session:
        # Check if admin already exists
        result = await session.execute(
            select(User).where(User.email == "admin@typomaster.com")
        )
        existing_admin = result.scalar_one_or_none()
        
        if existing_admin:
            print(f"Admin account already exists!")
            print(f"  Email: admin@typomaster.com")
            print(f"  Username: {existing_admin.username}")
            print(f"  ID: {existing_admin.id}")
            return existing_admin
        
        # Create admin user
        admin = User(
            username="admin",
            email="admin@typomaster.com",
            password_hash=hash_password("Admin@123"),
            is_admin=True,
            role="admin",
            avatar=None
        )
        
        session.add(admin)
        await session.commit()
        await session.refresh(admin)
        
        print("=" * 50)
        print("Admin account created successfully!")
        print("=" * 50)
        print(f"  Email:    admin@typomaster.com")
        print(f"  Password: Admin@123")
        print(f"  Username: admin")
        print(f"  Role:     admin")
        print(f"  ID:       {admin.id}")
        print("=" * 50)
        
        return admin

if __name__ == "__main__":
    asyncio.run(create_admin())
