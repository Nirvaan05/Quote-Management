from fastapi import APIRouter, Depends, HTTPException, status, BackgroundTasks
from sqlalchemy.orm import Session
import asyncio

from app.database import get_db
from app.models.quote import Quote, QuoteStatus
from app.models.user import User
from app.dependencies import require_admin

router = APIRouter(prefix="/api/scraper", tags=["Scraper"])

# Global scraper status
scraper_status = {
    "running": False,
    "progress": 0,
    "total": 0,
    "message": "Idle"
}


async def scrape_quotes_task(db: Session):
    """Background task to scrape quotes from quotes.toscrape.com"""
    global scraper_status
    
    try:
        from playwright.async_api import async_playwright
        
        scraper_status["running"] = True
        scraper_status["message"] = "Starting scraper..."
        scraper_status["progress"] = 0
        scraper_status["total"] = 10
        
        async with async_playwright() as p:
            browser = await p.chromium.launch(headless=True)
            page = await browser.new_page()
            
            all_quotes = []
            
            for page_num in range(1, 11):
                scraper_status["progress"] = page_num
                scraper_status["message"] = f"Scraping page {page_num}/10..."
                
                url = f"https://quotes.toscrape.com/page/{page_num}/"
                await page.goto(url)
                
                # Wait for quotes to load
                await page.wait_for_selector(".quote")
                
                # Extract quotes
                quotes = await page.query_selector_all(".quote")
                
                for quote_el in quotes:
                    text_el = await quote_el.query_selector(".text")
                    author_el = await quote_el.query_selector(".author")
                    tags_els = await quote_el.query_selector_all(".tag")
                    
                    text = await text_el.inner_text() if text_el else ""
                    author = await author_el.inner_text() if author_el else ""
                    tags = []
                    for tag_el in tags_els:
                        tag_text = await tag_el.inner_text()
                        tags.append(tag_text)
                    
                    # Clean up quote text (remove surrounding quotes)
                    text = text.strip().strip('"').strip('"').strip('"')
                    
                    all_quotes.append({
                        "content": text,
                        "author_name": author,
                        "author_slug": author.lower().replace(" ", "-").replace(".", ""),
                        "tags": ",".join(tags)
                    })
                
                # Small delay to be respectful to the server
                await asyncio.sleep(0.5)
            
            await browser.close()
        
        # Save to database
        scraper_status["message"] = "Saving to database..."
        
        for quote_data in all_quotes:
            # Check if quote already exists
            existing = db.query(Quote).filter(Quote.content == quote_data["content"]).first()
            if not existing:
                quote = Quote(
                    content=quote_data["content"],
                    author_name=quote_data["author_name"],
                    author_slug=quote_data["author_slug"],
                    tags=quote_data["tags"],
                    status=QuoteStatus.PENDING.value
                )
                db.add(quote)
        
        db.commit()
        
        scraper_status["message"] = f"Completed! Scraped {len(all_quotes)} quotes."
        scraper_status["running"] = False
        
    except Exception as e:
        scraper_status["message"] = f"Error: {str(e)}"
        scraper_status["running"] = False
        raise


@router.post("/run")
async def run_scraper(
    background_tasks: BackgroundTasks,
    current_user: User = Depends(require_admin),
    db: Session = Depends(get_db)
):
    """Run the quote scraper (Admin only)"""
    global scraper_status
    
    if scraper_status["running"]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Scraper is already running"
        )
    
    # Run in background
    background_tasks.add_task(scrape_quotes_task, db)
    
    return {
        "success": True,
        "message": "Scraper started. Check /api/scraper/status for progress."
    }


@router.get("/status")
async def get_scraper_status():
    """Get current scraper status"""
    return scraper_status
