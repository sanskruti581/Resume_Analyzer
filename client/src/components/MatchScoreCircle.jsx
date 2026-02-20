import { useEffect, useState } from "react";

export default function MatchScoreCircle({ score }) {
  const [display, setDisplay] = useState(0);
  const circumference = 2 * Math.PI * 52;
  const progress = circumference - (Math.min(score, 100) / 100) * circumference;

  useEffect(() => {
    let current = 0;
    const interval = setInterval(() => {
      current += 2;
      if (current >= score) {
        current = score;
        clearInterval(interval);
      }
      setDisplay(current);
    }, 16);
    return () => clearInterval(interval);
  }, [score]);

  return (
    <div className="flex items-center justify-center">
      <div className="relative h-36 w-36">
        <svg className="h-36 w-36 -rotate-90">
          <circle cx="72" cy="72" r="52" stroke="#eadfce" strokeWidth="12" fill="none" />
          <circle
            cx="72"
            cy="72"
            r="52"
            stroke="#f0642e"
            strokeWidth="12"
            fill="none"
            strokeDasharray={circumference}
            strokeDashoffset={progress}
            strokeLinecap="round"
            className="transition-all duration-700"
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="font-heading text-3xl font-semibold">{Math.round(display)}%</span>
        </div>
      </div>
    </div>
  );
}
