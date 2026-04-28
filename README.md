# DocIntel — Document Intelligence SaaS

A production-style multi-document Q&A, summarization, and semantic search platform.

## Stack
- **Backend**: Django + DRF + JWT Auth + SQLite (swap to PostgreSQL for production)
- **Frontend**: React + Vite (beautiful dark UI)
- **AI**: RAG pipeline with LangChain + ChromaDB (set OPENAI_API_KEY for full AI)

## Quick Start

### Backend
```bash
cd backend
pip install django djangorestframework django-cors-headers PyJWT PyPDF2 python-dotenv
python manage.py migrate
python manage.py runserver
```
Backend runs at: http://localhost:8000

### Frontend
```bash
cd frontend
npm install
npm run dev
```
Frontend runs at: http://localhost:3000

## Features
- JWT Authentication (Register / Login)
- PDF Upload with async processing & chunking
- Multi-document Chat Sessions
- RAG-powered Q&A with page-level citations
- Real-time typing indicator & streaming-ready UI
- Usage analytics dashboard
- Beautiful dark theme UI

## Add Full AI (OpenAI)
Set environment variable:
```bash
export OPENAI_API_KEY=your_key_here
```

## API Endpoints
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register/ | Register user |
| POST | /api/auth/login/ | Login |
| GET | /api/auth/profile/ | Get profile |
| GET/POST | /api/documents/ | List / Upload docs |
| DELETE | /api/documents/{id}/ | Delete doc |
| GET/POST | /api/sessions/ | List / Create sessions |
| GET/DELETE | /api/sessions/{id}/ | Get / Delete session |
| POST | /api/sessions/{id}/query/ | Query documents |
| GET | /api/stats/ | Usage stats |
