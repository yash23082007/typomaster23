"""
Seed script to create an admin account in the database.
Run with: python seed_admin.py
"""

import asyncio
from sqlalchemy import select
from app.db.session import async_session_maker, engine, Base
from app.db.models import User
from app.core.security import hash_password

# Admin account credentials
ADMIN_USERNAME = "admin"
ADMIN_EMAIL = "admin@typomaster.com"
ADMIN_PASSWORD = "Admin@123"  # Change this in production!

async def create_admin():
    """Create admin user if not exists."""
    
    # Create tables if they don't exist
    async with engine.begin() as conn:
        from app.db import models
        await conn.run_sync(Base.metadata.create_all)
    
    async with async_session_maker() as db:
        # Check if admin already exists
        result = await db.execute(
            select(User).where(User.email == ADMIN_EMAIL)
        )
        existing_user = result.scalar_one_or_none()
        
        if existing_user:
            print(f"⚠️  Admin user already exists!")
            print(f"   Email: {ADMIN_EMAIL}")
            print(f"   Username: {existing_user.username}")
            print(f"   Role: {existing_user.role}")
            print(f"   Is Admin: {existing_user.is_admin}")
            return existing_user
        
        # Create admin user
        admin_user = User(
            username=ADMIN_USERNAME,
            email=ADMIN_EMAIL,
            password_hash=hash_password(ADMIN_PASSWORD),
            is_admin=True,
            role="admin",
            avatar="https://ui-avatars.com/api/?name=Admin&background=6366f1&color=fff",
        )
        
        db.add(admin_user)
        await db.commit()
        await db.refresh(admin_user)
        
        print("✅ Admin user created successfully!")
        print("=" * 50)
        print(f"   📧 Email:    {ADMIN_EMAIL}")
        print(f"   👤 Username: {ADMIN_USERNAME}")
        print(f"   🔑 Password: {ADMIN_PASSWORD}")
        print(f"   🛡️  Role:     admin")
        print("=" * 50)
        print("⚠️  Remember to change the password in production!")
        
        return admin_user

if __name__ == "__main__":
    asyncio.run(create_admin())
