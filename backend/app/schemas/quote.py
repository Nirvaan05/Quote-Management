from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime


class QuoteBase(BaseModel):
    content: str = Field(..., min_length=1)
    author_name: str = Field(..., min_length=1, max_length=100)


class QuoteCreate(QuoteBase):
    author_slug: Optional[str] = None
    tags: Optional[str] = None


class QuoteUpdate(BaseModel):
    content: Optional[str] = Field(None, min_length=1)
    author_name: Optional[str] = Field(None, min_length=1, max_length=100)
    tags: Optional[str] = None


class ImageInfo(BaseModel):
    id: int
    mime_type: str
    file_size: int
    uploaded_at: datetime

    class Config:
        from_attributes = True


class QuoteResponse(BaseModel):
    id: int
    content: str
    author_name: str
    author_slug: Optional[str]
    status: str
    tags: Optional[str]
    created_at: datetime
    updated_at: datetime
    images: List[ImageInfo] = []

    class Config:
        from_attributes = True


class QuoteListResponse(BaseModel):
    success: bool = True
    data: List[QuoteResponse]
    total: int


class QuoteActionResponse(BaseModel):
    success: bool
    message: str
    quote: Optional[QuoteResponse] = None
