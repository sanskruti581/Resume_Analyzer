import re
from collections import Counter
from typing import Iterable

import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

try:
    import spacy
except Exception:  # pragma: no cover
    spacy = None

COMMON_SKILLS = {
    "python", "java", "javascript", "typescript", "react", "node", "express", "fastapi",
    "django", "flask", "mongodb", "sql", "postgresql", "mysql", "redis", "docker",
    "kubernetes", "aws", "azure", "gcp", "git", "ci/cd", "rest", "graphql", "linux",
    "pandas", "numpy", "scikit-learn", "tensorflow", "pytorch", "nlp", "machine learning",
    "data analysis", "data engineering", "spark", "hadoop", "tableau", "power bi", "excel",
    "html", "css", "tailwind", "next.js", "vue", "angular", "c", "c++", "c#", "go",
    "microservices", "agile", "scrum", "testing", "jest", "pytest", "playwright",
    "communication", "leadership", "problem solving", "project management",
}

SECTION_PATTERNS = {
    "skills": re.compile(r"(skills|technical skills|core competencies)", re.IGNORECASE),
    "experience": re.compile(r"(experience|employment|work history|professional experience)", re.IGNORECASE),
    "education": re.compile(r"(education|academic|qualification)", re.IGNORECASE),
}

DEGREE_KEYWORDS = {
    "bachelor", "master", "phd", "b.sc", "m.sc", "btech", "mtech", "mba", "bs", "ms",
}

_nlp = None


def _get_nlp():
    global _nlp
    if _nlp is not None:
        return _nlp
    if spacy is None:
        return None
    for model in ("en_core_web_sm", "en_core_web_md"):
        try:
            _nlp = spacy.load(model)
            return _nlp
        except Exception:
            continue
    return None


def _normalize_text(text: str) -> str:
    text = text.lower()
    text = re.sub(r"[^a-z0-9+.#/\s-]", " ", text)
    text = re.sub(r"\s+", " ", text).strip()
    return text


def _lemmatize_and_clean(text: str) -> str:
    normalized = _normalize_text(text)
    nlp = _get_nlp()
    if nlp is None:
        return normalized

    doc = nlp(normalized)
    tokens = [
        token.lemma_.lower()
        for token in doc
        if not token.is_stop and not token.is_punct and token.lemma_.strip()
    ]
    return " ".join(tokens)


def _token_set(text: str) -> set[str]:
    return set(re.findall(r"[a-zA-Z][a-zA-Z0-9+#./-]+", text.lower()))


def _extract_skills(text: str) -> set[str]:
    normalized = _normalize_text(text)
    found = set()

    for skill in COMMON_SKILLS:
        if skill in normalized:
            found.add(skill)

    tokens = _token_set(normalized)
    for token in tokens:
        if token in COMMON_SKILLS:
            found.add(token)

    return found


def _cosine_similarity(text_a: str, text_b: str) -> float:
    cleaned_a = _lemmatize_and_clean(text_a)
    cleaned_b = _lemmatize_and_clean(text_b)

    if not cleaned_a or not cleaned_b:
        return 0.0

    vectorizer = TfidfVectorizer(ngram_range=(1, 2))
    matrix = vectorizer.fit_transform([cleaned_a, cleaned_b])
    score = cosine_similarity(matrix[0], matrix[1])[0][0]
    return float(np.clip(score, 0, 1))


def _split_sections(text: str) -> dict[str, str]:
    lines = [ln.strip() for ln in text.splitlines() if ln.strip()]
    sections = {"skills": "", "experience": "", "education": ""}

    current_section = None
    for line in lines:
        for section, pattern in SECTION_PATTERNS.items():
            if pattern.search(line):
                current_section = section
                break

        if current_section:
            sections[current_section] += f" {line}"

    # Fallback if no explicit sections are detected.
    if not any(v.strip() for v in sections.values()):
        sections["skills"] = text
        sections["experience"] = text
        sections["education"] = text

    return {k: v.strip() for k, v in sections.items()}


def _extract_years(text: str) -> float:
    matches = re.findall(r"(\d+)\+?\s*(?:years|yrs)", text.lower())
    if not matches:
        return 0.0
    years = [float(v) for v in matches]
    return max(years)


def _experience_score(resume_exp: str, jd_exp: str) -> float:
    sim = _cosine_similarity(resume_exp, jd_exp)
    resume_years = _extract_years(resume_exp)
    jd_years = _extract_years(jd_exp)

    if jd_years <= 0:
        return sim

    year_score = min(resume_years / jd_years, 1.0)
    return float(np.clip(0.7 * sim + 0.3 * year_score, 0, 1))


def _contains_any(text: str, words: Iterable[str]) -> bool:
    lowered = text.lower()
    return any(word in lowered for word in words)


def _education_score(resume_edu: str, jd_edu: str) -> float:
    base = _cosine_similarity(resume_edu, jd_edu)
    resume_has_degree = _contains_any(resume_edu, DEGREE_KEYWORDS)
    jd_has_degree = _contains_any(jd_edu, DEGREE_KEYWORDS)

    if jd_has_degree and not resume_has_degree:
        return float(np.clip(base * 0.6, 0, 1))

    if jd_has_degree and resume_has_degree:
        return float(np.clip(base * 0.8 + 0.2, 0, 1))

    return base


def _skills_score(resume_skills: set[str], jd_skills: set[str], resume_text: str, jd_text: str) -> float:
    overlap_ratio = len(resume_skills & jd_skills) / max(len(jd_skills), 1)
    semantic = _cosine_similarity(resume_text, jd_text)
    return float(np.clip(0.6 * overlap_ratio + 0.4 * semantic, 0, 1))


def _suggestions(missing_skills: list[str], section_scores: dict[str, float]) -> list[str]:
    suggestions = []

    if missing_skills:
        top_missing = ", ".join(missing_skills[:8])
        suggestions.append(f"Add missing skills relevant to the role: {top_missing}.")

    if section_scores["experience"] < 0.6:
        suggestions.append("Strengthen experience bullets with action verbs and clearer role alignment.")

    if section_scores["skills"] < 0.6:
        suggestions.append("Expand technical skills coverage and include tools explicitly mentioned in the JD.")

    suggestions.append("Include measurable achievements (numbers, percentages, impact) in recent roles.")

    return suggestions


def analyze_resume_vs_jd(resume_text: str, job_description: str) -> dict:
    resume_sections = _split_sections(resume_text)
    jd_sections = _split_sections(job_description)

    resume_skills = _extract_skills(resume_text)
    jd_skills = _extract_skills(job_description)

    matched_skills = sorted(resume_skills & jd_skills)
    missing_skills = sorted(jd_skills - resume_skills)
    neutral_skills = sorted(resume_skills - jd_skills)

    skills_similarity = _skills_score(resume_skills, jd_skills, resume_sections["skills"], jd_sections["skills"])
    experience_similarity = _experience_score(resume_sections["experience"], jd_sections["experience"])
    education_similarity = _education_score(resume_sections["education"], jd_sections["education"])

    overall = 0.5 * skills_similarity + 0.3 * experience_similarity + 0.2 * education_similarity

    section_scores = {
        "skills": round(skills_similarity * 100, 2),
        "experience": round(experience_similarity * 100, 2),
        "education": round(education_similarity * 100, 2),
    }

    suggestions = _suggestions(missing_skills, {
        "skills": skills_similarity,
        "experience": experience_similarity,
        "education": education_similarity,
    })

    # Add brief JD keyword emphasis suggestion.
    jd_terms = [w for w, c in Counter(_token_set(job_description)).items() if c >= 1 and len(w) > 5]
    if jd_terms:
        suggestions.append(f"Mirror JD terminology in your summary and bullets: {', '.join(sorted(jd_terms)[:6])}.")

    return {
        "matchScore": round(overall * 100, 2),
        "sectionScores": section_scores,
        "matchedSkills": matched_skills,
        "missingSkills": missing_skills,
        "neutralSkills": neutral_skills,
        "suggestions": suggestions,
    }