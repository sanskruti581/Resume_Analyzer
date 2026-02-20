export default function ResumeTabs({ resumes, activeResumeId, onChange }) {
  if (!resumes?.length) return null;

  return (
    <div className="flex flex-wrap gap-2">
      {resumes.map((item) => (
        <button
          key={item.resumeId}
          type="button"
          onClick={() => onChange(item.resumeId)}
          className={`rounded-lg border px-3 py-1.5 text-sm transition ${
            item.resumeId === activeResumeId ? "border-primary bg-primary text-white" : "border-border bg-white"
          }`}
        >
          {item.filename}
        </button>
      ))}
    </div>
  );
}
