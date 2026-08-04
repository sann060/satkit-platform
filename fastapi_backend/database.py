from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, DeclarativeBase

# 1. The Connection URL
# Replace 'yourpassword' with your actual Postgres password. 
# 'satkit_db' matches your documentation's database name.
SQLALCHEMY_DATABASE_URL = "postgresql://postgres:root@localhost:5432/satkit_db"

# 2. The Engine
# The engine is the physical factory that manages connections to the database.
engine = create_engine(SQLALCHEMY_DATABASE_URL)

# 3. The Session
# This creates temporary "conversations" (sessions) with the database for each API request.
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# 4. The Base Class
class Base(DeclarativeBase):
    pass

# Add this function to the bottom of database.py
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()