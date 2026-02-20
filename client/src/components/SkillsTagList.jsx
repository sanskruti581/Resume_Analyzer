import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function SkillsTagList({ matchedSkills, missingSkills, neutralSkills }) {
  const renderGroup = (label, list, tone) => (
    <div>
      <h4 className="mb-2 text-sm font-semibold">{label}</h4>
      <div className="flex flex-wrap gap-2">
        {!list.length && <span className="text-xs text-muted-foreground">None</span>}
        {list.map((skill) => (
          <Badge key={`${label}-${skill}`} tone={tone}>
            {skill}
          </Badge>
        ))}
      </div>
    </div>
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle>Skills Breakdown</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {renderGroup("Matched Skills", matchedSkills, "success")}
        {renderGroup("Missing Skills", missingSkills, "danger")}
        {renderGroup("Neutral Skills", neutralSkills, "neutral")}
      </CardContent>
    </Card>
  );
}
