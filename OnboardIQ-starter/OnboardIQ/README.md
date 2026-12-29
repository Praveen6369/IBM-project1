# OnboardIQ

A dark, premium AI-powered employee onboarding starter application.

## Stack
- Frontend: React + Vite
- Backend: Python + FastAPI
- AI: Google Gemini via `google-genai`
- Database: MongoDB-ready (the starter currently uses in-memory demo data)

## Requirements
- Node.js 20+
- Python 3.10+
- A Gemini API key (optional for local UI testing)

## 1. Run the backend

```powershell
cd backend
python -m venv venv
.\venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env
```

Add your Gemini API key to `backend/.env`:

```env
GEMINI_API_KEY=your_api_key_here
GEMINI_MODEL=gemini-2.5-flash
```

Start the API:

```powershell
uvicorn app.main:app --reload
```

API docs: http://127.0.0.1:8000/docs

## 2. Run the frontend

Open a second terminal:

```powershell
cd frontend
npm install
npm run dev
```

Open the URL Vite prints (usually http://localhost:5173).

## Demo behaviour
- Switch between HR and Employee views using the top-right role selector.
- Review onboarding tasks and mark them complete.
- Open the AI assistant and ask onboarding questions.
- Without a Gemini API key, the backend returns a helpful demo response.

## Project notes
- This is a development starter, not production-ready authentication.
- Demo employee/task data is synthetic and stored in memory.
- Before production, add secure authentication, role-based authorization, persistent database storage, audit logs, rate limits, and privacy controls.
- Never commit `.env` or expose Gemini API keys in frontend code.
