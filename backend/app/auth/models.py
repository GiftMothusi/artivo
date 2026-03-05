from pydantic import BaseModel, EmailStr
from typing import Optional


class RegisterRequest(BaseModel):
    email: EmailStr
    password: str
    artist_name: str


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user_id: str
    artist_name: str
    plan: str


class UserOut(BaseModel):
    id: str
    email: str
    artist_name: str
    plan: str
    created_at: str


class PasswordChangeRequest(BaseModel):
    current_password: str
    new_password: str
