from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field, field_validator
from typing import List, Optional, Tuple
import json
import os
import time
import requests
import re

try:
    from .database import get_connection, init_db, generate_unique_id
    from .prompts import build_prompt
except ImportError:
    # Allows running from backend directory as: uvicorn main:app
    from database import get_connection, init_db, generate_unique_id
    from prompts import build_prompt

app = FastAPI(title="AxiomCheck Backend")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

init_db()

ALLOWED_TYPES = {"code", "document", "text"}
OLLAMA_API_BASE = os.environ.get("OLLAMA_API_BASE", "http://127.0.0.1:11434")
MODEL_NAME = os.environ.get("MODEL_NAME", "gemma4:e2b")
OLLAMA_TIMEOUT_SECONDS = int(os.environ.get("OLLAMA_TIMEOUT_SECONDS", "600"))

# ---------- Data Shapes ----------

class RubricCriterion(BaseModel):
    criterion: str = Field(min_length=1)
    max_points: float = Field(gt=0)

class AssignmentCreate(BaseModel):
    name: str = Field(min_length=1)
    type: str = "code"
    language: Optional[str] = "any"
    rubric: List[RubricCriterion] = Field(min_length=1)

    @field_validator("type")
    @classmethod
    def check_type(cls, v):
        if v not in ALLOWED_TYPES:
            raise ValueError(f"type must be one of {ALLOWED_TYPES}")
        return v

class GradeRequest(BaseModel):
    assignment_id: str
    submission_content: str

# ---------- Endpoints: Assignments ----------

@app.post("/api/assignments")
def create_assignment(payload: AssignmentCreate):
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT assignment_id FROM assignments WHERE name = ?", (payload.name,))
    if cursor.fetchone():
        conn.close()
        raise HTTPException(status_code=400, detail="Assignment with this name already exists")
    
    assignment_id = generate_unique_id(payload.name)
    rubric_json = json.dumps([item.dict() for item in payload.rubric])
    language = payload.language if payload.type == "code" else None

    cursor.execute(
        "INSERT INTO assignments (assignment_id, name, type, language, rubric_json) VALUES (?, ?, ?, ?, ?)",
        (assignment_id, payload.name, payload.type, language, rubric_json)
    )
    conn.commit()
    conn.close()

    return {
        "assignment_id": assignment_id,
        "name": payload.name,
        "type": payload.type,
        "language": language,
        "rubric": [item.dict() for item in payload.rubric]
    }

@app.get("/api/assignments")
def list_assignments():
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT assignment_id, name, type, language FROM assignments")
    rows = cursor.fetchall()
    conn.close()

    return [
        {
            "assignment_id": row["assignment_id"],
            "name": row["name"],
            "type": row["type"],
            "language": row["language"]
        }
        for row in rows
    ]

@app.get("/api/assignments/{assignment_id}")
def get_assignment(assignment_id: str):
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute(
        "SELECT assignment_id, name, type, language, rubric_json FROM assignments WHERE assignment_id = ?",
        (assignment_id,)
    )
    row = cursor.fetchone()
    conn.close()

    if row is None:
        raise HTTPException(status_code=404, detail="Assignment not found")

    return {
        "assignment_id": row["assignment_id"],
        "name": row["name"],
        "type": row["type"],
        "language": row["language"],
        "rubric": json.loads(row["rubric_json"])
    }

# ---------- Grading Helpers ----------

def fetch_assignment_local(assignment_id: str) -> dict:
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute(
        "SELECT assignment_id, name, type, language, rubric_json FROM assignments WHERE assignment_id = ?",
        (assignment_id,)
    )
    row = cursor.fetchone()
    conn.close()
    if row is None:
        raise HTTPException(status_code=404, detail="Assignment not found")
    return {
        "assignment_id": row["assignment_id"],
        "name": row["name"],
        "type": row["type"],
        "language": row["language"],
        "rubric": json.loads(row["rubric_json"])
    }

def call_gemma(prompt: str) -> Tuple[str, str]:
    url = f"{OLLAMA_API_BASE}/api/generate"
    payload = {
        "model": MODEL_NAME,
        "prompt": prompt,
        "stream": False,
        "think": True,
    }
    try:
        resp = requests.post(url, json=payload, timeout=OLLAMA_TIMEOUT_SECONDS)
    except requests.exceptions.Timeout:
        raise HTTPException(
            status_code=504,
            detail=f"Gemma did not respond within {OLLAMA_TIMEOUT_SECONDS}s.",
        )
    except requests.exceptions.ConnectionError:
        raise HTTPException(
            status_code=502,
            detail=f"Could not reach Ollama. Make sure the model {MODEL_NAME} is pulled.",
        )
    if resp.status_code != 200:
        raise HTTPException(
            status_code=502,
            detail=f"Ollama returned an error: {resp.status_code} {resp.text[:200]}",
        )
    data = resp.json()
    thinking_log = data.get("thinking", "") or "(no thinking returned)"
    response_text = data.get("response", "")
    return thinking_log, response_text

def parse_model_output(response_text: str) -> dict:
    text = response_text.strip()
    text = re.sub(r"^```json|```$", "", text).strip()
    try:
        parsed = json.loads(text)
    except json.JSONDecodeError as e:
        raise HTTPException(
            status_code=502,
            detail=f"Could not parse Gemma JSON output ({e}). Raw text: {text[:300]}",
        )
    return parsed

# ---------- Endpoints: Grading ----------

@app.post("/api/grade")
def grade(req: GradeRequest):
    if not req.submission_content or not req.submission_content.strip():
        raise HTTPException(status_code=400, detail="submission_content cannot be empty")
    
    assignment = fetch_assignment_local(req.assignment_id)
    prompt = build_prompt(assignment, req.submission_content)
    
    start = time.time()
    thinking_log, response_text = call_gemma(prompt)
    elapsed = round(time.time() - start, 1)
    
    parsed = parse_model_output(response_text)
    breakdown = parsed.get("breakdown", [])
    if not breakdown:
        raise HTTPException(status_code=502, detail="Gemma returned an empty breakdown")
    
    total_score = 0
    max_score = 0
    for item in breakdown:
        earned = item.get("earned", 0)
        max_pts = item.get("max", 0)
        earned = max(0, min(earned, max_pts))
        item["earned"] = earned
        total_score += earned
        max_score += max_pts
        
    return {
        "total_score": total_score,
        "max_score": max_score,
        "breakdown": breakdown,
        "thinking_log": thinking_log,
        "_debug_elapsed_seconds": elapsed,
    }

@app.get("/health")
def health():
    return {"status": "ok", "model": MODEL_NAME}
