import { BrowserRouter, NavLink, Route, Routes } from "react-router-dom";
import { useMemo, useState } from "react";
import AnalyzerPage from "@/pages/AnalyzerPage";
import ResultsPage from "@/pages/ResultsPage";
import HistoryPage from "@/pages/HistoryPage";

function Layout({ children }) {
  return (
    <div className="mx-auto min-h-screen max-w-6xl px-4 py-8 md:px-8">
      <header className="mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="font-heading text-3xl font-bold">Resume vs JD Matcher</h1>
          <p className="text-sm text-muted-foreground">Upload resumes, compare with a job description, and improve fit.</p>
        </div>
        <nav className="flex gap-2">
          {[
            { to: "/", label: "Analyzer" },
            { to: "/results", label: "Results Dashboard" },
            { to: "/history", label: "History" },
          ].map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `rounded-lg border px-3 py-2 text-sm transition ${
                  isActive ? "border-primary bg-primary text-white" : "border-border bg-white"
                }`
              }
              end={item.to === "/"}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
      </header>
      {children}
    </div>
  );
}

export default function App() {
  const [resumes, setResumes] = useState([]);
  const [analysisResults, setAnalysisResults] = useState({});

  const contextValue = useMemo(
    () => ({ resumes, setResumes, analysisResults, setAnalysisResults }),
    [resumes, analysisResults]
  );

  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<AnalyzerPage context={contextValue} />} />
          <Route path="/results" element={<ResultsPage context={contextValue} />} />
          <Route path="/history" element={<HistoryPage />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}
