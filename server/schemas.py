from datetime import datetime, timedelta
from typing import Optional
from pydantic import BaseModel, EmailStr

from .models import UserRole, InteractionType


# Auth
class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"


class TokenPayload(BaseModel):
    sub: str
    exp: int


class UserBase(BaseModel):
    email: EmailStr
    full_name: Optional[str] = None
    role: UserRole = UserRole.agent
    is_active: bool = True


class UserCreate(UserBase):
    password: str


class UserRead(UserBase):
    id: int
    created_at: datetime

    class Config:
        from_attributes = True


# Contact
class ContactBase(BaseModel):
    name: str
    phone: Optional[str] = None
    email: Optional[EmailStr] = None
    tags: Optional[str] = None


class ContactCreate(ContactBase):
    pass


class ContactRead(ContactBase):
    id: int
    created_at: datetime

    class Config:
        from_attributes = True


# Script
class ScriptBase(BaseModel):
    name: str
    content: str
    language: str = "en-US"
    voice: Optional[str] = None
    style: Optional[str] = None


class ScriptCreate(ScriptBase):
    pass


class ScriptRead(ScriptBase):
    id: int

    class Config:
        from_attributes = True


# Campaign
class CampaignBase(BaseModel):
    name: str
    script_id: int
    status: str = "draft"


class CampaignCreate(CampaignBase):
    pass


class CampaignRead(CampaignBase):
    id: int

    class Config:
        from_attributes = True


# Calls / Interactions
class InitiateCallRequest(BaseModel):
    contact_id: int
    script_id: int


class InteractionRead(BaseModel):
    id: int
    type: InteractionType
    direction: str
    contact_id: int
    user_id: Optional[int]
    transcript: Optional[str]
    summary: Optional[str]
    sentiment_label: Optional[str]
    sentiment_score: Optional[float]
    provider_sid: Optional[str]
    started_at: datetime
    ended_at: Optional[datetime]

    class Config:
        from_attributes = True
