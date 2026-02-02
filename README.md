# Quote Management System

A full-stack web application to scrape, manage, and display quotes with image support, user authentication, and role-based access control.

## Features

- ✅ **Web Scraping**: Automated scraping from quotes.toscrape.com (100 quotes, 10 pages)
- ✅ **User Authentication**: Login/Register with Remember Me functionality
- ✅ **Role-Based Access**: Admin and Author roles with different permissions
- ✅ **Quote Management**: Approve, reject, and delete quotes (Admin)
- ✅ **Quote Editing**: Authors can modify quote content
- ✅ **Image Upload**: Multiple images per quote (1MB limit, 500x500 resize)
- ✅ **Public Quotes Page**: Display approved quotes with random cover images
- ✅ **Confirmation Dialogs**: All destructive actions require confirmation

## Tech Stack

- **Backend**: Python FastAPI + SQLAlchemy + SQLite
- **Frontend**: Next.js 15 + TypeScript + Tailwind CSS
- **UI Components**: Magic UI inspired components with Framer Motion
- **Authentication**: JWT + HTTP-only cookies for Remember Me

## Quick Start

### Option 1: Docker (Recommended)

**Prerequisites**: Docker Desktop installed

1. **Set up environment variables**
```bash
# Backend
cp backend/.env.example backend/.env
# Edit backend/.env and change SECRET_KEY

# Frontend
cp frontend/.env.local.example frontend/.env.local
```

2. **Build and run with Docker Compose**
```bash
docker-compose up --build
```

3. **Access the application**
- Frontend: http://localhost:3000
- Backend API: http://localhost:8000
- API Docs: http://localhost:8000/docs

### Option 2: Manual Setup

### Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv
venv\Scripts\activate  # Windows
# source venv/bin/activate  # Linux/Mac

# Install dependencies
pip install -r requirements.txt

# Install Playwright browsers (for scraper)
playwright install chromium

# Run the server
uvicorn app.main:app --reload --port 8000
```

### Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Run the dev server
npm run dev
```

### Access the Application

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:8000
- **API Docs**: http://localhost:8000/docs

## Usage

### 1. Register Users

1. Go to http://localhost:3000/register
2. Create an Admin account (select "Admin" role)
3. Create an Author account (select "Author" role)

### 2. Scrape Quotes

1. Login as Admin
2. Go to Admin Dashboard
3. Click "Run Scraper" button
4. Wait for 100 quotes to be scraped

### 3. Manage Quotes (Admin)

- **Approve**: Click "Approve" to make quote public
- **Reject**: Click "Reject" to hide quote
- **Delete**: Click "Delete" (with confirmation)
- **View Images**: Click "View" to see all images

### 4. Upload Images (Author)

1. Login as Author
2. Go to Author Dashboard
3. Click "+ Upload Images" on any quote
4. Select multiple images (JPEG/PNG, max 1MB each)
5. Images are auto-resized to 500x500

### 5. View Public Quotes

- Go to http://localhost:3000
- See approved quotes with random cover images
- Refresh the page to see different cover images

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login (with remember_me option)
- `POST /api/auth/logout` - Logout
- `GET /api/auth/me` - Get current user
- `POST /api/auth/refresh` - Refresh access token

### Quotes
- `GET /api/quotes` - Get all quotes (authenticated)
- `GET /api/quotes/approved` - Get approved quotes (public)
- `GET /api/quotes/{id}` - Get single quote
- `PUT /api/quotes/{id}` - Update quote (Author)
- `DELETE /api/quotes/{id}` - Delete quote (Admin)
- `POST /api/quotes/{id}/approve` - Approve quote (Admin)
- `POST /api/quotes/{id}/reject` - Reject quote (Admin)

### Images
- `POST /api/quotes/{id}/images` - Upload images
- `GET /api/quotes/{id}/images` - Get all images
- `GET /api/quotes/{id}/random-image` - Get random cover image
- `GET /api/images/{id}` - Get specific image
- `DELETE /api/images/{id}` - Delete image

### Scraper
- `POST /api/scraper/run` - Start scraping (Admin)
- `GET /api/scraper/status` - Check scraper status

## Image Constraints

- **Max file size**: 1 MB (1,048,576 bytes)
- **Allowed formats**: JPEG, PNG
- **Output resolution**: 500x500 (auto-resized)
- **Max images per quote**: 10

## Environment Variables

### Backend (`.env`)
```bash
DATABASE_URL=sqlite:///./quotes.db
SECRET_KEY=super-secret-32-character-key
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
FRONTEND_URL=http://localhost:3000
ENVIRONMENT=development
```

### Frontend (`.env.local`)
```bash
NEXT_PUBLIC_API_URL=http://localhost:8000
```

## Docker Commands

### Build and start services
```bash
docker-compose up --build
```

### Run in detached mode
```bash
docker-compose up -d
```

### Stop services
```bash
docker-compose down
```

### View logs
```bash
docker-compose logs -f
```

### Rebuild specific service
```bash
docker-compose build backend
docker-compose build frontend
```

### Reset database
```bash
docker-compose down -v  # Removes volumes
docker-compose up --build
```

## Troubleshooting

### Playwright browsers not found (Docker)
Browsers are automatically installed in the Dockerfile. If issues persist:
```bash
docker-compose exec backend playwright install chromium
```

### Port conflicts
If ports 3000 or 8000 are in use, modify `docker-compose.yml`:
```yaml
ports:
  - "3001:3000"  # Changes frontend to port 3001
```

### Frontend can't connect to backend
Ensure `NEXT_PUBLIC_API_URL` in `.env.local` matches your backend URL.
For Docker, the containers communicate via the `quotes-network`.

## Remember Me Feature

- Uses HTTP-only secure cookies
- Access token: 15-minute expiry
- Refresh token: 30-day expiry
- Automatic token refresh on page load
