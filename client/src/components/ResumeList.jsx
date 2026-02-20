import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function ResumeList({ resumes, selectedResumeIds, onToggleSelect }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Resume List</CardTitle>
      </CardHeader>
      <CardContent>
        {!resumes.length && <p className="text-sm text-muted-foreground">No resumes uploaded yet.</p>}
        <div className="space-y-2">
          {resumes.map((resume) => (
            <label
              key={resume.resumeId}
              className="flex cursor-pointer items-center justify-between rounded-lg border border-border bg-white px-3 py-2"
            >
              <span className="max-w-[80%] truncate text-sm">{resume.filename}</span>
              <input
                type="checkbox"
                checked={selectedResumeIds.includes(resume.resumeId)}
                onChange={() => onToggleSelect(resume.resumeId)}
              />
            </label>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
