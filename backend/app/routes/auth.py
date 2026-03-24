from fastapi import APIRouter, HTTPException, Depends, status
from pydantic import BaseModel, EmailStr
from typing import Optional
from app.database import get_db
from sqlalchemy.orm import Session
from app.models import Staff # Placeholder until I add User model

router = APIRouter()

class UserCreate(BaseModel):
    email: EmailStr
    password: str
    role: Optional[str] = "guest"

class UserResponse(BaseModel):
    id: int
    email: EmailStr
    role: str

    class Config:
        from_attributes = True

@router.post("/signup", response_model=UserResponse)
async def signup(user: UserCreate, db: Session = Depends(get_db)):
    # Placeholder: In a real app, hash password and save to DB
    # For now, let's just simulate success
    return {"id": 1, "email": user.email, "role": user.role}

@router.post("/signin")
async def signin(user: UserCreate, db: Session = Depends(get_db)):
    # Placeholder: Validate credentials
    if user.email == "test@example.com" and user.password == "password":
        return {"access_token": "fake-token", "token_type": "bearer"}
    raise HTTPException(status_code=401, detail="Invalid credentials")
