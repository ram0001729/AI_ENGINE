import logging
from contextlib import asynccontextmanager

from fastapi import Depends, FastAPI, HTTPException, status
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

from app.config import settings
from app.database import Base, engine, get_db
from app.schemas import (
    CandidateProfileCreate,
    CandidateProfileResponse,
    CandidateProfileUpdate,
    ResumeCreate,
    ResumeResponse,
    ResumeUpdate,
)
from app.services import CandidateService, DomainConflictError, NotFoundError, ResumeService

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("internship-pilot")

app = FastAPI(title=settings.api_title, version=settings.api_version)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[origin.strip() for origin in settings.cors_origins.split(",") if origin.strip()],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.exception_handler(DomainConflictError)
async def conflict_handler(request, exc: DomainConflictError):
    return JSONResponse(status_code=409, content={"detail": str(exc)})


@app.exception_handler(NotFoundError)
async def not_found_handler(request, exc: NotFoundError):
    return JSONResponse(status_code=404, content={"detail": str(exc)})


@app.get("/health")
def health():
    return {"status": "ok"}


@app.get("/candidate-profiles", response_model=list[CandidateProfileResponse])
def list_candidates(db: Session = Depends(get_db)):
    return CandidateService(db).list()


@app.post(
    "/candidate-profiles",
    response_model=CandidateProfileResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_candidate(data: CandidateProfileCreate, db: Session = Depends(get_db)):
    candidate = CandidateService(db).create(data)
    logger.info("Created candidate profile id=%s", candidate.id)
    return candidate


@app.get("/candidate-profiles/{candidate_id}", response_model=CandidateProfileResponse)
def get_candidate(candidate_id: int, db: Session = Depends(get_db)):
    return CandidateService(db).get(candidate_id)


@app.patch("/candidate-profiles/{candidate_id}", response_model=CandidateProfileResponse)
def update_candidate(
    candidate_id: int,
    data: CandidateProfileUpdate,
    db: Session = Depends(get_db),
):
    return CandidateService(db).update(candidate_id, data)


@app.delete("/candidate-profiles/{candidate_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_candidate(candidate_id: int, db: Session = Depends(get_db)):
    CandidateService(db).delete(candidate_id)
    return None


@app.get(
    "/candidate-profiles/{candidate_id}/resumes",
    response_model=list[ResumeResponse],
)
def list_resumes(candidate_id: int, db: Session = Depends(get_db)):
    return ResumeService(db).list(candidate_id)


@app.post(
    "/candidate-profiles/{candidate_id}/resumes",
    response_model=ResumeResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_resume(
    candidate_id: int,
    data: ResumeCreate,
    db: Session = Depends(get_db),
):
    return ResumeService(db).create(candidate_id, data)


@app.get(
    "/candidate-profiles/{candidate_id}/resumes/{resume_id}",
    response_model=ResumeResponse,
)
def get_resume(candidate_id: int, resume_id: int, db: Session = Depends(get_db)):
    return ResumeService(db).get(candidate_id, resume_id)


@app.patch(
    "/candidate-profiles/{candidate_id}/resumes/{resume_id}",
    response_model=ResumeResponse,
)
def update_resume(
    candidate_id: int,
    resume_id: int,
    data: ResumeUpdate,
    db: Session = Depends(get_db),
):
    return ResumeService(db).update(candidate_id, resume_id, data)


@app.post(
    "/candidate-profiles/{candidate_id}/resumes/{resume_id}/activate",
    response_model=ResumeResponse,
)
def activate_resume(candidate_id: int, resume_id: int, db: Session = Depends(get_db)):
    return ResumeService(db).activate(candidate_id, resume_id)


@app.delete(
    "/candidate-profiles/{candidate_id}/resumes/{resume_id}",
    status_code=status.HTTP_204_NO_CONTENT,
)
def delete_resume(candidate_id: int, resume_id: int, db: Session = Depends(get_db)):
    ResumeService(db).delete(candidate_id, resume_id)
    return None
