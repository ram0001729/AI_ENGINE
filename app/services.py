from sqlalchemy.orm import Session

from app.models import CandidateProfile, Resume
from app.repositories import CandidateRepository, ResumeRepository
from app.schemas import (
    CandidateProfileCreate,
    CandidateProfileUpdate,
    ResumeCreate,
    ResumeUpdate,
)


class DomainConflictError(Exception):
    pass


class NotFoundError(Exception):
    pass


class CandidateService:
    def __init__(self, db: Session):
        self.repo = CandidateRepository(db)
        self.db = db

    def list(self) -> list[CandidateProfile]:
        return self.repo.list()

    def get(self, candidate_id: int) -> CandidateProfile:
        candidate = self.repo.get(candidate_id)
        if candidate is None:
            raise NotFoundError("Candidate profile not found")
        return candidate

    def create(self, data: CandidateProfileCreate) -> CandidateProfile:
        if self.repo.get_by_email(str(data.email)):
            raise DomainConflictError("A candidate with this email already exists")
        candidate = CandidateProfile(**data.model_dump(mode="json"))
        return self.repo.create(candidate)

    def update(self, candidate_id: int, data: CandidateProfileUpdate) -> CandidateProfile:
        candidate = self.get(candidate_id)
        updates = data.model_dump(exclude_unset=True, mode="json")
        if "email" in updates:
            existing = self.repo.get_by_email(updates["email"])
            if existing is not None and existing.id != candidate_id:
                raise DomainConflictError("A candidate with this email already exists")
        for field, value in updates.items():
            setattr(candidate, field, value)
        return self.repo.update(candidate)

    def delete(self, candidate_id: int) -> None:
        candidate = self.get(candidate_id)
        self.repo.delete(candidate)


class ResumeService:
    def __init__(self, db: Session):
        self.repo = ResumeRepository(db)
        self.candidates = CandidateRepository(db)
        self.db = db

    def list(self, candidate_id: int) -> list[Resume]:
        if self.candidates.get(candidate_id) is None:
            raise NotFoundError("Candidate profile not found")
        return self.repo.list_for_candidate(candidate_id)

    def get(self, candidate_id: int, resume_id: int) -> Resume:
        resume = self.repo.get(resume_id)
        if resume is None or resume.candidate_id != candidate_id:
            raise NotFoundError("Resume not found")
        return resume

    def create(self, candidate_id: int, data: ResumeCreate) -> Resume:
        if self.candidates.get(candidate_id) is None:
            raise NotFoundError("Candidate profile not found")
        if self.repo.get_by_name(candidate_id, data.name):
            raise DomainConflictError("A resume with this name already exists for the candidate")

        if data.is_active:
            self.repo.deactivate_all(candidate_id)
        resume = Resume(candidate_id=candidate_id, **data.model_dump())
        return self.repo.create(resume)

    def update(self, candidate_id: int, resume_id: int, data: ResumeUpdate) -> Resume:
        resume = self.get(candidate_id, resume_id)
        updates = data.model_dump(exclude_unset=True)

        if "name" in updates:
            existing = self.repo.get_by_name(candidate_id, updates["name"])
            if existing is not None and existing.id != resume_id:
                raise DomainConflictError("A resume with this name already exists for the candidate")

        if updates.get("is_active") is True:
            self.repo.deactivate_all(candidate_id)

        for field, value in updates.items():
            setattr(resume, field, value)
        return self.repo.update(resume)

    def activate(self, candidate_id: int, resume_id: int) -> Resume:
        resume = self.get(candidate_id, resume_id)
        self.repo.deactivate_all(candidate_id)
        resume.is_active = True
        return self.repo.update(resume)

    def delete(self, candidate_id: int, resume_id: int) -> None:
        resume = self.get(candidate_id, resume_id)
        self.repo.delete(resume)
