from app.routers.auth import router as auth_router
from app.routers.quotes import router as quotes_router
from app.routers.images import router as images_router
from app.routers.scraper import router as scraper_router

__all__ = ["auth_router", "quotes_router", "images_router", "scraper_router"]
