import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function SuggestionsPanel({ suggestions }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Improvement Suggestions</CardTitle>
      </CardHeader>
      <CardContent>
        {!suggestions?.length && <p className="text-sm text-muted-foreground">No suggestions available.</p>}
        <ul className="list-disc space-y-2 pl-5 text-sm">
          {(suggestions || []).map((suggestion, idx) => (
            <li key={`${suggestion}-${idx}`}>{suggestion}</li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
