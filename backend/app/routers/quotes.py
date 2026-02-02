from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import Optional

from app.database import get_db
from app.models.quote import Quote, QuoteStatus
from app.models.user import User
from app.schemas.quote import (
    QuoteCreate,
    QuoteUpdate,
    QuoteResponse,
    QuoteListResponse,
    QuoteActionResponse,
)
from app.dependencies import get_current_user, require_admin, require_author_or_admin

router = APIRouter(prefix="/api/quotes", tags=["Quotes"])


@router.get("", response_model=QuoteListResponse)
async def get_quotes(
    status: Optional[str] = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get all quotes (Admin/Author only)"""
    query = db.query(Quote)
    
    if status:
        query = query.filter(Quote.status == status)
    
    quotes = query.order_by(Quote.created_at.desc()).all()
    
    return QuoteListResponse(success=True, data=quotes, total=len(quotes))


@router.get("/approved", response_model=QuoteListResponse)
async def get_approved_quotes(db: Session = Depends(get_db)):
    """Get approved quotes (Public)"""
    quotes = db.query(Quote).filter(Quote.status == QuoteStatus.APPROVED.value).order_by(Quote.created_at.desc()).all()
    return QuoteListResponse(success=True, data=quotes, total=len(quotes))


@router.get("/{quote_id}", response_model=QuoteResponse)
async def get_quote(quote_id: int, db: Session = Depends(get_db)):
    """Get a single quote by ID"""
    quote = db.query(Quote).filter(Quote.id == quote_id).first()
    if not quote:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Quote not found"
        )
    return quote


@router.post("", response_model=QuoteActionResponse)
async def create_quote(
    quote_data: QuoteCreate,
    current_user: User = Depends(require_author_or_admin),
    db: Session = Depends(get_db)
):
    """Create a new quote"""
    quote = Quote(
        content=quote_data.content,
        author_name=quote_data.author_name,
        author_slug=quote_data.author_slug,
        tags=quote_data.tags,
        status=QuoteStatus.PENDING.value
    )
    db.add(quote)
    db.commit()
    db.refresh(quote)
    
    return QuoteActionResponse(success=True, message="Quote created successfully", quote=quote)


@router.put("/{quote_id}", response_model=QuoteActionResponse)
async def update_quote(
    quote_id: int,
    quote_data: QuoteUpdate,
    current_user: User = Depends(require_author_or_admin),
    db: Session = Depends(get_db)
):
    """Update a quote (Author/Admin)"""
    quote = db.query(Quote).filter(Quote.id == quote_id).first()
    if not quote:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Quote not found"
        )
    
    # Update fields
    if quote_data.content is not None:
        quote.content = quote_data.content
    if quote_data.author_name is not None:
        quote.author_name = quote_data.author_name
    if quote_data.tags is not None:
        quote.tags = quote_data.tags
    
    db.commit()
    db.refresh(quote)
    
    return QuoteActionResponse(success=True, message="Quote updated successfully", quote=quote)


@router.delete("/{quote_id}", response_model=QuoteActionResponse)
async def delete_quote(
    quote_id: int,
    current_user: User = Depends(require_admin),
    db: Session = Depends(get_db)
):
    """Delete a quote (Admin only)"""
    quote = db.query(Quote).filter(Quote.id == quote_id).first()
    if not quote:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Quote not found"
        )
    
    db.delete(quote)
    db.commit()
    
    return QuoteActionResponse(success=True, message="Quote deleted successfully")


@router.post("/{quote_id}/approve", response_model=QuoteActionResponse)
async def approve_quote(
    quote_id: int,
    current_user: User = Depends(require_admin),
    db: Session = Depends(get_db)
):
    """Approve a quote (Admin only)"""
    quote = db.query(Quote).filter(Quote.id == quote_id).first()
    if not quote:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Quote not found"
        )
    
    if quote.status == QuoteStatus.APPROVED.value:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Quote is already approved"
        )
    
    quote.status = QuoteStatus.APPROVED.value
    db.commit()
    db.refresh(quote)
    
    return QuoteActionResponse(success=True, message="Quote approved successfully", quote=quote)


@router.post("/{quote_id}/reject", response_model=QuoteActionResponse)
async def reject_quote(
    quote_id: int,
    current_user: User = Depends(require_admin),
    db: Session = Depends(get_db)
):
    """Reject a quote (Admin only)"""
    quote = db.query(Quote).filter(Quote.id == quote_id).first()
    if not quote:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Quote not found"
        )
    
    if quote.status == QuoteStatus.REJECTED.value:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Quote is already rejected"
        )
    
    quote.status = QuoteStatus.REJECTED.value
    db.commit()
    db.refresh(quote)
    
    return QuoteActionResponse(success=True, message="Quote rejected successfully", quote=quote)
