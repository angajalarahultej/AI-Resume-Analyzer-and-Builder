from fastapi import FastAPI, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import fitz
import os

app = FastAPI()

# CORS

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Upload Folder

UPLOAD_FOLDER = "uploads"

os.makedirs(
    UPLOAD_FOLDER,
    exist_ok=True
)

# ATS Required Sections

REQUIRED_SECTIONS = [
    "skills",
    "projects",
    "education",
    "experience"
]


# PDF Text Extraction

def extract_text(pdf_path):

    doc = fitz.open(pdf_path)

    text = ""

    for page in doc:
        text += page.get_text()

    doc.close()

    return text


# ATS Score Calculator

def calculate_ats(text):

    score = 0

    found_sections = []

    text = text.lower()

    for section in REQUIRED_SECTIONS:

        if section in text:
            score += 25
            found_sections.append(section)

    return score, found_sections


# Job Description Matcher

def match_job_description(
    resume_text,
    job_description
):

    resume_text = resume_text.lower()
    job_description = job_description.lower()

    # Normalize common variations

    resume_text = resume_text.replace(
        "fast api",
        "fastapi"
    )

    resume_text = resume_text.replace(
        "postgre sql",
        "postgresql"
    )

    job_description = job_description.replace(
        "fast api",
        "fastapi"
    )

    job_description = job_description.replace(
        "postgre sql",
        "postgresql"
    )

    skills = [
        "python",
        "fastapi",
        "docker",
        "aws",
        "react",
        "next.js",
        "postgresql",
        "langchain",
        "chromadb",
        "machine learning",
        "tensorflow",
        "opencv"
    ]

    matched = []
    missing = []

    for skill in skills:

        if (
            skill in resume_text
            and
            skill in job_description
        ):
            matched.append(skill)

        elif skill in job_description:
            missing.append(skill)

    total = len(matched) + len(missing)

    score = 0

    if total > 0:
        score = round(
            (len(matched) / total) * 100
        )

    print("\n====================")
    print("Matched Skills:", matched)
    print("Missing Skills:", missing)
    print("====================\n")

    return {
        "match_score": score,
        "matched_skills": matched,
        "missing_skills": missing
    }


# Request Model

class JobMatchRequest(BaseModel):
    resume_text: str
    job_description: str


# Home Route

@app.get("/")
def home():

    return {
        "message": "AI Resume Builder API Running"
    }


# Upload Resume Route

@app.post("/upload")
async def upload_resume(
    file: UploadFile = File(...)
):

    filepath = os.path.join(
        UPLOAD_FOLDER,
        file.filename
    )

    with open(filepath, "wb") as f:
        f.write(await file.read())

    text = extract_text(filepath)

    score, sections = calculate_ats(text)

    return {
        "filename": file.filename,
        "ats_score": score,
        "sections_found": sections,
        "text": text
    }


# Job Match Route

@app.post("/match-job")
def match_job(
    data: JobMatchRequest
):

    result = match_job_description(
        data.resume_text,
        data.job_description
    )

    return result