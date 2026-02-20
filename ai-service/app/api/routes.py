from fastapi import APIRouter
from app.schemas.analyze import AnalyzeRequest, AnalyzeResponse
from app.core.analyzer import analyze_resume_vs_jd

router = APIRouter()


@router.post("/analyze", response_model=AnalyzeResponse)
def analyze(payload: AnalyzeRequest) -> AnalyzeResponse:
    return analyze_resume_vs_jd(payload.resumeText, payload.jobDescription)


@router.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}