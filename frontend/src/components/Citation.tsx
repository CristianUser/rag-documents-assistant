import { FileText } from "lucide-react";
import type { Citation } from "../types";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

interface Props {
  citation: Citation;
}

export function CitationBadge({ citation }: Props) {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <button className="inline-flex items-center gap-1 px-2 py-0.5 text-xs font-medium text-primary bg-primary/10 border border-primary/20 rounded-full hover:bg-primary/15 transition-colors">
          <FileText className="size-2.5" />
          {citation.document_name} &middot; Page {citation.page_number}
        </button>
      </PopoverTrigger>
      <PopoverContent
        side="top"
        align="start"
        className="w-80 p-3"
      >
        <p className="text-xs font-semibold text-muted-foreground mb-2">
          {citation.document_name} — Page {citation.page_number}
        </p>
        <p className="text-xs text-foreground leading-relaxed">{citation.snippet}</p>
      </PopoverContent>
    </Popover>
  );
}
