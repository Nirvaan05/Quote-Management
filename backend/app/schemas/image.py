from pydantic import BaseModel
from typing import List
from datetime import datetime


class ImageResponse(BaseModel):
    id: int
    quote_id: int
    mime_type: str
    file_size: int
    uploaded_at: datetime

    class Config:
        from_attributes = True


class ImageListResponse(BaseModel):
    success: bool = True
    data: List[ImageResponse]
    total: int


class ImageUploadResponse(BaseModel):
    success: bool
    message: str
    images: List[ImageResponse] = []
