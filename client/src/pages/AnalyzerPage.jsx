import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import FileUploadDropzone from "@/components/FileUploadDropzone";
import ResumeList from "@/components/ResumeList";
import JDInput from "@/components/JDInput";
import Loader from "@/components/Loader";
import ErrorState from "@/components/ErrorState";
import { Button } from "@/components/ui/button";
import { analyzeMatch, uploadResume } from "@/services/api";

export default function AnalyzerPage({ context }) {
  const { resumes, setResumes, setAnalysisResults } = context;
  const [selectedResumeIds, setSelectedResumeIds] = useState([]);
  const [jobDescription, setJobDescription] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const canAnalyze = selectedResumeIds.length > 0 && jobDescription.trim().length > 0 && !isAnalyzing;

  const handleFileSelect = async (file) => {
    setError("");
    setIsUploading(true);
    setUploadProgress(0);

    try {
      const response = await uploadResume(file, (event) => {
        const total = event.total || file.size;
        if (!total) return;
        const percent = Math.round((event.loaded * 100) / total);
        setUploadProgress(percent);
      });

      const uploaded = response.data;
      setResumes((prev) => [...prev, uploaded]);
      setSelectedResumeIds((prev) => [...new Set([...prev, uploaded.resumeId])]);
    } catch (err) {
      setError(
        err?.response?.data?.error ||
          (err?.code === "ERR_NETWORK"
            ? "Cannot reach backend API. Check server is running on http://localhost:5000."
            : "Upload failed")
      );
    } finally {
      setIsUploading(false);
    }
  };

  const toggleResumeSelect = (resumeId) => {
    setSelectedResumeIds((prev) =>
      prev.includes(resumeId) ? prev.filter((id) => id !== resumeId) : [...prev, resumeId]
    );
  };

  const handleAnalyze = async () => {
    setError("");
    setIsAnalyzing(true);

    try {
      const responses = await Promise.all(
        selectedResumeIds.map((resumeId) => analyzeMatch({ resumeId, jobDescription }))
      );

      const resultMap = {};
      responses.forEach((response) => {
        const analysis = response.data.analysis;
        const resumeId = String(analysis.resumeId);
        const resumeMeta = resumes.find((r) => r.resumeId === resumeId);
        resultMap[resumeId] = {
          ...analysis,
          resumeId,
          filename: resumeMeta?.filename || "Uploaded Resume",
        };
      });

      setAnalysisResults(resultMap);
      navigate("/results");
    } catch (err) {
      setError(err?.response?.data?.error || "Analysis failed");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const statusText = useMemo(() => {
    if (isAnalyzing) return "Analyzing resume against job description...";
    if (isUploading) return "Uploading resume...";
    return "";
  }, [isAnalyzing, isUploading]);

  return (
    <div className="fade-in grid gap-6 lg:grid-cols-2">
      <div className="space-y-6">
        <FileUploadDropzone onFileSelect={handleFileSelect} isUploading={isUploading} uploadProgress={uploadProgress} />
        <ResumeList resumes={resumes} selectedResumeIds={selectedResumeIds} onToggleSelect={toggleResumeSelect} />
      </div>

      <div className="space-y-6">
        <JDInput value={jobDescription} onChange={setJobDescription} />
        <Button type="button" onClick={handleAnalyze} disabled={!canAnalyze} className="w-full">
          Analyze Match
        </Button>
        {statusText && <Loader label={statusText} />}
        {error && <ErrorState message={error} />}
      </div>
    </div>
  );
}
