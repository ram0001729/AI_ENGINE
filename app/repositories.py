from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models import CandidateProfile, Resume


class CandidateRepository:
    def __init__(self, db: Session):
        self.db = db

    def list(self) -> list[CandidateProfile]:
        return list(self.db.scalars(select(CandidateProfile).order_by(CandidateProfile.id)))

    def get(self, candidate_id: int) -> CandidateProfile | None:
        return self.db.get(CandidateProfile, candidate_id)

    def get_by_email(self, email: str) -> CandidateProfile | None:
        return self.db.scalar(select(CandidateProfile).where(CandidateProfile.email == email))

    def create(self, candidate: CandidateProfile) -> CandidateProfile:
        self.db.add(candidate)
        self.db.commit()
        self.db.refresh(candidate)
        return candidate

    def update(self, candidate: CandidateProfile) -> CandidateProfile:
        self.db.add(candidate)
        self.db.commit()
        self.db.refresh(candidate)
        return candidate

    def delete(self, candidate: CandidateProfile) -> None:
        self.db.delete(candidate)
        self.db.commit()


class ResumeRepository:
    def __init__(self, db: Session):
        self.db = db

    def list_for_candidate(self, candidate_id: int) -> list[Resume]:
        stmt = select(Resume).where(Resume.candidate_id == candidate_id).order_by(Resume.id)
        return list(self.db.scalars(stmt))

    def get(self, resume_id: int) -> Resume | None:
        return self.db.get(Resume, resume_id)

    def get_by_name(self, candidate_id: int, name: str) -> Resume | None:
        stmt = select(Resume).where(Resume.candidate_id == candidate_id, Resume.name == name)
        return self.db.scalar(stmt)

    def deactivate_all(self, candidate_id: int) -> None:
        resumes = self.list_for_candidate(candidate_id)
        for resume in resumes:
            resume.is_active = False

    def create(self, resume: Resume) -> Resume:
        self.db.add(resume)
        self.db.commit()
        self.db.refresh(resume)
        return resume

    def update(self, resume: Resume) -> Resume:
        self.db.add(resume)
        self.db.commit()
        self.db.refresh(resume)
        return resume

    def delete(self, resume: Resume) -> None:
        self.db.delete(resume)
        self.db.commit()
