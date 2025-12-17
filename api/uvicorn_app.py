import os
from io import BytesIO
from datetime import datetime, timedelta
from typing import Optional

from fastapi import FastAPI, UploadFile, File, HTTPException, Depends, Body, Header
from fastapi.responses import JSONResponse
from pydantic import BaseModel
from jose import jwt, JWTError
from dotenv import load_dotenv
import bcrypt
import psycopg2
from fastapi.middleware.cors import CORSMiddleware

from pypdf import PdfReader
from docx import Document as DocxDocument
from sentence_transformers import SentenceTransformer, util
from modules.keywords import keyword_gap
from modules.resume_parser import parse_resume_sections


# --- Load environment variables ---
load_dotenv()

DB_URL = os.getenv("DATABASE_URL")
JWT_SECRET = os.getenv("JWT_SECRET")
JWT_ALGO = os.getenv("JWT_ALGO")
JWT_EXPIRE_MINUTES = int(os.getenv("JWT_EXPIRE_MINUTES", 60))

# --- Local ML model ---
_model = SentenceTransformer("all-MiniLM-L6-v2")

# --- Custom modules ---
from modules.ats_scoring import ats_score
from modules.resume_ner import extract_entities
# from modules.grammar_check import grammar_suggestions
from modules.keywords import extract_keywords
from modules.cover_letter import generate_cover_letter
from modules.history import save_history, get_history
from modules.grammar_check import grammar_suggestions


# ------------------------ DB Connection ------------------------
def get_db():
    return psycopg2.connect(DB_URL)


# ------------------------ JWT Helpers ------------------------
def create_access_token(data: dict):
    to_encode = data.copy()
    to_encode["exp"] = datetime.utcnow() + timedelta(minutes=JWT_EXPIRE_MINUTES)
    return jwt.encode(to_encode, JWT_SECRET, algorithm=JWT_ALGO)


def verify_token(token: str):
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGO])
        return payload.get("sub")
    except JWTError:
        return None


def require_user(authorization: Optional[str] = Header(None)):
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(401, "Missing or invalid Authorization header")

    token = authorization.split(" ")[1]
    user_id = verify_token(token)

    if not user_id:
        raise HTTPException(401, "Invalid token")

    return user_id



# ------------------------ FASTAPI APP ------------------------
app = FastAPI(title="AI Resume Analyzer + Cover Letter + ATS + Explainability")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],           # or your frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ------------------------ MODELS ------------------------
class AnalyzeIn(BaseModel):
    resume_text: str
    job_text: str = ""


class CoverLetterInput(BaseModel):
    resume_text: str
    job_text: str
    tone: str = "formal"



# ------------------------ AUTH ------------------------
@app.post("/register")
def register(user: dict):
    email = user["email"]
    password = user["password"]

    conn = get_db()
    cur = conn.cursor()

    cur.execute("SELECT * FROM users WHERE email=%s;", (email,))
    if cur.fetchone():
        raise HTTPException(400, "Email already registered")

    hashed = bcrypt.hashpw(password.encode(), bcrypt.gensalt()).decode()

    cur.execute("INSERT INTO users (email, hashed_password) VALUES (%s, %s);", (email, hashed))
    conn.commit()

    return {"ok": True}


@app.post("/login")
def login(user: dict):
    email = user["email"]
    password = user["password"]

    conn = get_db()
    cur = conn.cursor()

    cur.execute("SELECT id, hashed_password FROM users WHERE email=%s;", (email,))
    row = cur.fetchone()

    if not row:
        raise HTTPException(400, "Invalid email or password")

    user_id, hashed_pw = row
    if not bcrypt.checkpw(password.encode(), hashed_pw.encode()):
        raise HTTPException(400, "Invalid email or password")

    token = create_access_token({"sub": str(user_id)})
    return {"access_token": token, "token_type": "bearer"}


# ------------------------ FILE PARSER ------------------------
@app.post("/resumes/parse")
async def parse_resume(file: UploadFile = File(...), user=Depends(require_user)):
    ok_types = [
        "application/pdf",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "text/plain",
    ]
    if file.content_type not in ok_types:
        raise HTTPException(400, "Only PDF/DOCX/TXT allowed")

    raw = await file.read()

    if file.content_type == "application/pdf":
        reader = PdfReader(BytesIO(raw))
        text = "\n".join((p.extract_text() or "") for p in reader.pages)
    elif file.content_type.startswith("application/vnd.openxml"):
        doc = DocxDocument(BytesIO(raw))
        text = "\n".join(p.text for p in doc.paragraphs)
    else:
        text = raw.decode("utf-8", errors="ignore")

    return {"chars": len(text), "preview": text[:1500]}


# ------------------------ MAIN ANALYSIS ------------------------
@app.post("/analyze")
def analyze(inp: AnalyzeIn, user=Depends(require_user)):
    resume = inp.resume_text
    jd = inp.job_text
    parsed_resume = parse_resume_sections(resume)



    # ---- Compute similarity ----
    # ---- Compute similarity ----
    sim = None
    matched_phrases = []
    unmatched_phrases = []

    if jd.strip():
        emb_r = _model.encode(resume, convert_to_tensor=True, normalize_embeddings=True)
        emb_j = _model.encode(jd, convert_to_tensor=True, normalize_embeddings=True)
        sim = float(util.cos_sim(emb_r, emb_j).item())

        # ---- Simple keyword/phrase overlap extraction ----
        jd_words = [w.strip(".,()").lower() for w in jd.split() if len(w) > 3]
        resume_words = resume.lower()

        matched_phrases = sorted(
            list({w for w in jd_words if w in resume_words})
        )

        unmatched_phrases = sorted(
            list({w for w in jd_words if w not in resume_words})
        )

    # ---- Grammar suggestions ----
    grammar = grammar_suggestions(resume)

   
    # ---- ATS scoring ----
    ats_result = ats_score(resume)   # Run your ATS scoring module


    # ---- Keyword gap ----
    keywords = keyword_gap(resume, jd) if jd.strip() else []


    # ---- Save history (PostgreSQL) ----
    save_history(user, resume, jd, {
        "similarity": sim,
        "ats": ats_result,
        "keywords": keywords,
        "grammar": grammar,
        "parsed": parsed_resume
        
    })

    return {
        "similarity": sim,
        "matched_phrases": matched_phrases,
        "unmatched_phrases": unmatched_phrases,
        "ats": ats_result,
        "keywords": keywords,
        "grammar": grammar,
        "parsed": parsed_resume
        
    }


# ------------------------ COVER LETTER GENERATION ------------------------
@app.post("/generate-cover-letter")
def gen_cover_letter(inp: CoverLetterInput, user=Depends(require_user)):
    text = generate_cover_letter(inp.resume_text, inp.job_text, inp.tone)

    # save to history if you want
    save_history(
        user,
        inp.resume_text,
        inp.job_text,
        {"cover_letter": text}
    )

    return {"cover_letter": text}



# ------------------------ GET USER HISTORY ------------------------
@app.get("/history")
def history_api(user=Depends(require_user)):
    return get_history(user)


# ------------------------ HEALTH ------------------------
@app.get("/health")
def health():
    return {"ok": True}


