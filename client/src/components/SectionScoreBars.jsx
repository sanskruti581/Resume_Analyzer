import { BarChart, Bar, CartesianGrid, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function SectionScoreBars({ sectionScores }) {
  const data = [
    { name: "Skills", score: sectionScores.skills || 0 },
    { name: "Experience", score: sectionScores.experience || 0 },
    { name: "Education", score: sectionScores.education || 0 },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Section-wise Scores</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-64 w-full">
          <ResponsiveContainer>
            <BarChart data={data}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis domain={[0, 100]} />
              <Tooltip />
              <Bar dataKey="score" fill="#f0642e" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
