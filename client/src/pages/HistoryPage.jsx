import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getHistory } from "@/services/api";
import Loader from "@/components/Loader";
import ErrorState from "@/components/ErrorState";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function HistoryPage() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadHistory = async () => {
      try {
        const response = await getHistory();
        setHistory(response.data || []);
      } catch (err) {
        setError(err?.response?.data?.error || "Failed to load history");
      } finally {
        setLoading(false);
      }
    };

    loadHistory();
  }, []);

  return (
    <Card className="fade-in">
      <CardHeader>
        <CardTitle>Past Analyses</CardTitle>
      </CardHeader>
      <CardContent>
        {loading && <Loader label="Loading history..." />}
        {error && <ErrorState message={error} />}

        {!loading && !error && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-border text-muted-foreground">
                  <th className="px-2 py-2">Resume Name</th>
                  <th className="px-2 py-2">Match %</th>
                  <th className="px-2 py-2">Date</th>
                  <th className="px-2 py-2">View</th>
                </tr>
              </thead>
              <tbody>
                {!history.length && (
                  <tr>
                    <td colSpan={4} className="px-2 py-6 text-center text-muted-foreground">
                      No history available.
                    </td>
                  </tr>
                )}
                {history.map((item) => (
                  <tr key={item.id} className="border-b border-border/60">
                    <td className="px-2 py-3">{item.resumeName}</td>
                    <td className="px-2 py-3">{Math.round(item.matchScore)}%</td>
                    <td className="px-2 py-3">{new Date(item.date).toLocaleString()}</td>
                    <td className="px-2 py-3">
                      <Button asChild size="sm" variant="outline">
                        <Link to="/results">View</Link>
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
