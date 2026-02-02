from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File
from fastapi.responses import Response
from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import List
from PIL import Image
import io

from app.database import get_db
from app.models.quote import Quote
from app.models.quote_image import QuoteImage
from app.models.user import User
from app.schemas.image import ImageResponse, ImageListResponse, ImageUploadResponse
from app.dependencies import get_current_user, require_author_or_admin, require_admin

router = APIRouter(prefix="/api", tags=["Images"])

# Constants
MAX_FILE_SIZE = 1 * 1024 * 1024  # 1 MB
TARGET_SIZE = (500, 500)
ALLOWED_TYPES = ["image/jpeg", "image/png"]


async def process_image(file: UploadFile) -> tuple[bytes, str]:
    """Process image: validate size, format, and resize to 500x500"""
    content = await file.read()
    
    # Check file size
    if len(content) > MAX_FILE_SIZE:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="File size exceeds 1MB limit"
        )
    
    # Check content type
    if file.content_type not in ALLOWED_TYPES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only JPEG and PNG images are allowed"
        )
    
    try:
        # Open and validate image
        img = Image.open(io.BytesIO(content))
        
        # Resize to 500x500
        img = img.resize(TARGET_SIZE, Image.LANCZOS)
        
        # Convert to RGB if necessary (for PNG with transparency)
        if img.mode in ('RGBA', 'P'):
            img = img.convert('RGB')
        
        # Save to bytes
        output = io.BytesIO()
        img_format = 'JPEG' if file.content_type == 'image/jpeg' else 'PNG'
        img.save(output, format=img_format, quality=85)
        
        return output.getvalue(), file.content_type
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid image file"
        )


@router.post("/quotes/{quote_id}/images", response_model=ImageUploadResponse)
async def upload_images(
    quote_id: int,
    files: List[UploadFile] = File(...),
    current_user: User = Depends(require_author_or_admin),
    db: Session = Depends(get_db)
):
    """Upload multiple images for a quote (Author/Admin)"""
    # Check if quote exists
    quote = db.query(Quote).filter(Quote.id == quote_id).first()
    if not quote:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Quote not found"
        )
    
    if not files:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No files provided"
        )
    
    # Check max images limit (10 per quote)
    existing_count = db.query(QuoteImage).filter(QuoteImage.quote_id == quote_id).count()
    if existing_count + len(files) > 10:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Maximum 10 images per quote allowed. Currently have {existing_count}."
        )
    
    uploaded_images = []
    for file in files:
        image_data, mime_type = await process_image(file)
        
        image = QuoteImage(
            quote_id=quote_id,
            image_data=image_data,
            mime_type=mime_type,
            file_size=len(image_data),
            uploaded_by=current_user.id
        )
        db.add(image)
        db.flush()
        uploaded_images.append(image)
    
    db.commit()
    
    return ImageUploadResponse(
        success=True,
        message=f"Successfully uploaded {len(uploaded_images)} image(s)",
        images=uploaded_images
    )


@router.get("/quotes/{quote_id}/images", response_model=ImageListResponse)
async def get_quote_images(
    quote_id: int,
    db: Session = Depends(get_db)
):
    """Get all images for a quote"""
    quote = db.query(Quote).filter(Quote.id == quote_id).first()
    if not quote:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Quote not found"
        )
    
    images = db.query(QuoteImage).filter(QuoteImage.quote_id == quote_id).all()
    return ImageListResponse(success=True, data=images, total=len(images))


@router.get("/quotes/{quote_id}/random-image")
async def get_random_image(
    quote_id: int,
    db: Session = Depends(get_db)
):
    """Get a random image for a quote (for cover display)"""
    quote = db.query(Quote).filter(Quote.id == quote_id).first()
    if not quote:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Quote not found"
        )
    
    # Get random image using SQL RANDOM()
    image = db.query(QuoteImage).filter(
        QuoteImage.quote_id == quote_id
    ).order_by(func.random()).first()
    
    if not image:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No images found for this quote"
        )
    
    return Response(
        content=image.image_data,
        media_type=image.mime_type,
        headers={"Cache-Control": "no-cache, no-store, must-revalidate"}
    )


@router.get("/images/{image_id}")
async def get_image(
    image_id: int,
    db: Session = Depends(get_db)
):
    """Get a specific image by ID"""
    image = db.query(QuoteImage).filter(QuoteImage.id == image_id).first()
    if not image:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Image not found"
        )
    
    return Response(
        content=image.image_data,
        media_type=image.mime_type
    )


@router.delete("/images/{image_id}")
async def delete_image(
    image_id: int,
    current_user: User = Depends(require_author_or_admin),
    db: Session = Depends(get_db)
):
    """Delete an image (Author/Admin)"""
    image = db.query(QuoteImage).filter(QuoteImage.id == image_id).first()
    if not image:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Image not found"
        )
    
    db.delete(image)
    db.commit()
    
    return {"success": True, "message": "Image deleted successfully"}
