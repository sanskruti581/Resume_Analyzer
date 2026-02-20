from pydantic import BaseModel, Field


class AnalyzeRequest(BaseModel):
    resumeText: str = Field(..., min_length=1)
    jobDescription: str = Field(..., min_length=1)


class SectionScores(BaseModel):
    skills: float
    experience: float
    education: float


class AnalyzeResponse(BaseModel):
    matchScore: float
    sectionScores: SectionScores
    matchedSkills: list[str]
    missingSkills: list[str]
    neutralSkills: list[str]
    suggestions: list[str]