# Resume vs Job Description Matcher

Production-ready full-stack application for matching one or more resumes against a job description.

## Tech Stack

- Frontend: React + Vite + Tailwind CSS + shadcn-style UI primitives + Recharts
- Backend: Node.js + Express + MongoDB + Mongoose + Multer
- AI Service: FastAPI + scikit-learn + spaCy + numpy
- Database: MongoDB
- Infra: Docker + Docker Compose

## Project Structure

```text
Resume_Analyzer/
  client/       # React frontend
  server/       # Express backend API
  ai-service/   # FastAPI NLP microservice
  docker-compose.yml
```

## Features

- Upload resume files (`PDF`, `DOCX`)
- Compare resumes against a JD
- Overall match percentage
- Matched / missing / neutral skills
- Section-wise scoring (skills, experience, education)
- Improvement suggestions
- Multi-resume comparison tabs
- Analysis history dashboard

## API Docs

Base URL: `http://localhost:5000/api`

### `POST /upload-resume`

Upload a resume file.

- Form field: `resume` (PDF or DOCX)
- Response:

```json
{
  "resumeId": "...",
  "filename": "candidate.pdf",
  "uploadedAt": "2026-02-19T..."
}
```

### `POST /analyze-match`

Analyze one resume against JD.

Request:

```json
{
  "resumeId": "...",
  "jobDescription": "..."
}
```

Response:

```json
{
  "resultId": "...",
  "analysis": {
    "_id": "...",
    "resumeId": "...",
    "matchScore": 78.5,
    "sectionScores": {
      "skills": 81.2,
      "experience": 74.8,
      "education": 69.5
    },
    "matchedSkills": ["python"],
    "missingSkills": ["docker"],
    "neutralSkills": ["flask"],
    "suggestions": ["..."],
    "createdAt": "2026-02-19T..."
  }
}
```

### `GET /results/:id`

Fetch single analysis result by ID.

### `GET /history`

Fetch analysis history list.

### `GET /resume/:id`

Fetch resume metadata.

## Environment Variables

### Server (`server/.env`)

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/resume_matcher
AI_SERVICE_URL=http://localhost:8000
CLIENT_URL=http://localhost:5173
```

### Client (`client/.env`)

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

### AI Service

No required runtime variables for local dev.

## Local Development Setup

Prerequisites:

- Node.js 20+
- Python 3.11+
- MongoDB running locally

1. Install server dependencies:

```bash
cd server
npm install
cp .env.example .env
```

2. Install AI service dependencies:

```bash
cd ../ai-service
python -m venv .venv
# Windows
.venv\Scripts\activate
# macOS/Linux
# source .venv/bin/activate
pip install -r requirements.txt
```

3. Install client dependencies:

```bash
cd ../client
npm install
cp .env.example .env
```

4. Run services in separate terminals:

Terminal 1:

```bash
cd ai-service
uvicorn app.main:app --reload --port 8000
```

Terminal 2:

```bash
cd server
npm run dev
```

Terminal 3:

```bash
cd client
npm run dev
```

5. Open frontend:

- `http://localhost:5173`

## Run with Docker

From repository root:

```bash
docker compose up --build
```

Services:

- Frontend: `http://localhost:5173`
- Backend: `http://localhost:5000/api/health`
- AI Service: `http://localhost:8000/health`
- MongoDB: `mongodb://localhost:27017`

## Scoring Logic

Overall score:

- `0.5 * skills_similarity + 0.3 * experience_similarity + 0.2 * education_similarity`

Skills:

- Keyword overlap + TF-IDF cosine similarity

Experience:

- Role-text similarity + years requirement comparison

Education:

- Degree keyword matching + semantic similarity

## Notes

- Backend extracts resume text from PDF/DOCX and forwards text + JD to AI service.
- AI service returns structured scoring JSON persisted in MongoDB.
- History page reads persisted analyses from backend.
