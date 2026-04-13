import { useState } from "react";
import { FileText, X } from "lucide-react";
import type { Citation } from "../types";

interface Props {
  citation: Citation;
}

export function CitationBadge({ citation }: Props) {
  const [showSnippet, setShowSnippet] = useState(false);

  return (
    <div className="relative">
      <button
        onClick={() => setShowSnippet(!showSnippet)}
        className="inline-flex items-center gap-1 px-2 py-0.5 text-xs font-medium text-blue-700 bg-blue-50 border border-blue-200 rounded-full hover:bg-blue-100 transition-colors"
      >
        <FileText size={11} />
        {citation.document_name} &middot; Page {citation.page_number}
      </button>
      {showSnippet && (
        <div className="absolute bottom-full left-0 mb-2 w-80 bg-white border border-gray-200 rounded-lg shadow-lg p-3 z-50">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-gray-500">
              {citation.document_name} — Page {citation.page_number}
            </span>
            <button
              onClick={() => setShowSnippet(false)}
              className="text-gray-400 hover:text-gray-600"
            >
              <X size={14} />
            </button>
          </div>
          <p className="text-xs text-gray-600 leading-relaxed">{citation.snippet}</p>
        </div>
      )}
    </div>
  );
}
