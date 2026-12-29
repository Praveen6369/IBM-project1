import os
from typing import Optional
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

load_dotenv()

app = FastAPI(title="OnboardIQ API", version="0.1.0",
              description="Backend API for the OnboardIQ employee onboarding platform.")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Synthetic demo data only. Replace with MongoDB-backed repositories in the next stage.
tasks = [
    {"id": 1, "title": "Complete your employee profile", "done": True},
    {"id": 2, "title": "Review company handbook", "done": False},
    {"id": 3, "title": "Upload required documents", "done": False},
    {"id": 4, "title": "Meet your onboarding buddy", "done": False},
]

class TaskUpdate(BaseModel):
    done: bool

class ChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=2000)
    role: str = "Employee"
    employee_name: Optional[str] = "Alex Morgan"

@app.get("/")
def root():
    return {"app": "OnboardIQ", "status": "running"}

@app.get("/api/health")
def health():
    return {"status": "ok"}

@app.get("/api/tasks")
def get_tasks():
    return {"tasks": tasks}

@app.patch("/api/tasks/{task_id}")
def update_task(task_id: int, update: TaskUpdate):
    for task in tasks:
        if task["id"] == task_id:
            task["done"] = update.done
            return {"success": True, "task": task}
    raise HTTPException(status_code=404, detail="Task not found")

@app.post("/api/agent/chat")
def chat(request: ChatRequest):
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        return {
            "reply": (
                "I'm running in demo mode because a Gemini API key hasn't been configured yet. "
                "I can still help you understand the onboarding workflow. Try asking HR for the "
                "official company handbook, your orientation schedule, or the list of documents "
                "required for your role. Once Gemini is configured, I'll answer using the AI model "
                "and the approved company knowledge base."
            ),
            "mode": "demo"
        }

    try:
        from google import genai
        client = genai.Client(api_key=api_key)
        system_instruction = (
            "You are OnboardIQ, a professional and welcoming employee onboarding assistant. "
            "Help employees understand onboarding steps, policies, documents, and training. "
            "Do not invent company policies, deadlines, benefits, or legal requirements. "
            "If the answer depends on company-specific information not provided, say so and "
            "direct the employee to HR. Do not make hiring, firing, salary, promotion, or "
            "other employment decisions. Never ask users to send sensitive identity documents "
            "or passwords in chat. Be concise, practical, and friendly."
        )
        response = client.models.generate_content(
            model=os.getenv("GEMINI_MODEL", "gemini-2.5-flash"),
            contents=f"{system_instruction}\n\nUser role: {request.role}\n"
                    f"Employee: {request.employee_name}\nQuestion: {request.message}"
        )
        return {"reply": response.text or "I couldn't form a response. Please try again.", "mode": "gemini"}
    except Exception as exc:
        # Avoid returning credentials or raw provider internals to the client.
        raise HTTPException(status_code=502, detail="The AI service is temporarily unavailable. Check the backend configuration.") from exc
