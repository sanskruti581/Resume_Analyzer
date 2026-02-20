import { TriangleAlert } from "lucide-react";

export default function ErrorState({ message }) {
  return (
    <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
      <div className="flex items-center gap-2">
        <TriangleAlert className="h-4 w-4" />
        <span>{message || "Something went wrong."}</span>
      </div>
    </div>
  );
}
