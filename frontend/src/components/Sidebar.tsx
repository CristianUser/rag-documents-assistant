import {
  Plus,
  MessageSquare,
  FileText,
  Upload,
  Trash2,
} from "lucide-react";
import type { Conversation, Document } from "../types";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

interface Props {
  conversations: Conversation[];
  documents: Document[];
  activeConversationId: string | null;
  onSelectConversation: (id: string) => void;
  onNewChat: () => void;
  onDeleteConversation: (id: string) => void;
  onDeleteDocument: (id: string) => void;
  onUploadClick: () => void;
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function Sidebar({
  conversations,
  documents,
  activeConversationId,
  onSelectConversation,
  onNewChat,
  onDeleteConversation,
  onDeleteDocument,
  onUploadClick,
}: Props) {
  return (
    <div className="flex flex-col h-full">
      <div className="px-4 py-4">
        <h1 className="text-base font-semibold tracking-tight">RAG Assistant</h1>
        <p className="text-xs text-muted-foreground mt-0.5">Document Consultation</p>
      </div>

      <div className="px-3 pb-3">
        <Button
          onClick={onNewChat}
          variant="secondary"
          className="w-full justify-start gap-2"
          size="sm"
        >
          <Plus className="size-4" />
          New Chat
        </Button>
      </div>

      <Separator />

      <ScrollArea className="flex-1 px-3 py-3">
        <div className="mb-5">
          <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider mb-2 px-1">
            Conversations
          </p>
          {conversations.length === 0 ? (
            <p className="text-xs text-muted-foreground px-1">No conversations yet</p>
          ) : (
            <ul className="space-y-0.5">
              {conversations.map((c) => (
                <li key={c.id} className="group flex items-center gap-1">
                  <button
                    onClick={() => onSelectConversation(c.id)}
                    className={cn(
                      "flex-1 flex items-center gap-2 px-2 py-1.5 text-sm rounded-md truncate text-left transition-colors",
                      activeConversationId === c.id
                        ? "bg-accent text-accent-foreground font-medium"
                        : "text-muted-foreground hover:bg-accent/50 hover:text-foreground"
                    )}
                  >
                    <MessageSquare className="size-3.5 flex-shrink-0" />
                    <span className="truncate">{c.title}</span>
                  </button>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        onClick={() => onDeleteConversation(c.id)}
                        variant="ghost"
                        size="icon"
                        className="size-6 opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-destructive flex-shrink-0"
                      >
                        <Trash2 className="size-3.5" />
                        <span className="sr-only">Delete conversation</span>
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent side="right">Delete</TooltipContent>
                  </Tooltip>
                </li>
              ))}
            </ul>
          )}
        </div>

        <Separator className="mb-4" />

        <div>
          <div className="flex items-center justify-between mb-2 px-1">
            <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
              Documents
            </p>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  onClick={onUploadClick}
                  variant="ghost"
                  size="icon"
                  className="size-6 text-muted-foreground hover:text-foreground"
                >
                  <Upload className="size-3.5" />
                  <span className="sr-only">Upload document</span>
                </Button>
              </TooltipTrigger>
              <TooltipContent side="right">Upload PDF</TooltipContent>
            </Tooltip>
          </div>
          {documents.length === 0 ? (
            <p className="text-xs text-muted-foreground px-1">No documents uploaded</p>
          ) : (
            <ul className="space-y-0.5">
              {documents.map((d) => (
                <li key={d.id} className="group flex items-center gap-1">
                  <div className="flex-1 flex items-center gap-2 px-2 py-1.5 min-w-0">
                    <FileText className="size-3.5 flex-shrink-0 text-muted-foreground" />
                    <div className="min-w-0">
                      <p className="text-sm text-foreground truncate">{d.original_name}</p>
                      <p className="text-[10px] text-muted-foreground">
                        {d.total_pages} pages &middot; {formatFileSize(d.file_size)}
                      </p>
                    </div>
                  </div>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        onClick={() => onDeleteDocument(d.id)}
                        variant="ghost"
                        size="icon"
                        className="size-6 opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-destructive flex-shrink-0"
                      >
                        <Trash2 className="size-3.5" />
                        <span className="sr-only">Delete document</span>
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent side="right">Delete</TooltipContent>
                  </Tooltip>
                </li>
              ))}
            </ul>
          )}
        </div>
      </ScrollArea>
    </div>
  );
}
