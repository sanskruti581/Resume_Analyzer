import { useMemo, useState } from "react";
import MatchScoreCircle from "@/components/MatchScoreCircle";
import SkillsTagList from "@/components/SkillsTagList";
import SectionScoreBars from "@/components/SectionScoreBars";
import SuggestionsPanel from "@/components/SuggestionsPanel";
import ResumeTabs from "@/components/ResumeTabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function ResultsPage({ context }) {
  const { analysisResults } = context;
  const results = useMemo(() => Object.values(analysisResults || {}), [analysisResults]);
  const [activeResumeId, setActiveResumeId] = useState(results[0]?.resumeId || "");

  const normalizedActiveId = activeResumeId || results[0]?.resumeId;
  const current = results.find((item) => item.resumeId === normalizedActiveId) || results[0];

  if (!results.length) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>No Analysis Yet</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">Run an analysis from the Analyzer page to view dashboard insights.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="fade-in space-y-6">
      <ResumeTabs
        resumes={results.map((result) => ({ resumeId: result.resumeId, filename: result.filename }))}
        activeResumeId={normalizedActiveId}
        onChange={setActiveResumeId}
      />

      <Card>
        <CardHeader>
          <CardTitle>{current.filename}</CardTitle>
        </CardHeader>
        <CardContent>
          <MatchScoreCircle score={current.matchScore || 0} />
        </CardContent>
      </Card>

      <SkillsTagList
        matchedSkills={current.matchedSkills || []}
        missingSkills={current.missingSkills || []}
        neutralSkills={current.neutralSkills || []}
      />

      <SectionScoreBars sectionScores={current.sectionScores || {}} />
      <SuggestionsPanel suggestions={current.suggestions || []} />
    </div>
  );
}
