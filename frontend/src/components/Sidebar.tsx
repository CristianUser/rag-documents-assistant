import {
  Plus,
  MessageSquare,
  FileText,
  Upload,
  Trash2,
} from "lucide-react";
import type { Conversation, Document } from "../types";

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
      <div className="p-4 border-b border-gray-200">
        <h1 className="text-lg font-semibold text-gray-900">RAG Assistant</h1>
        <p className="text-xs text-gray-500 mt-0.5">Document Consultation</p>
      </div>

      <div className="p-3">
        <button
          onClick={onNewChat}
          className="w-full flex items-center gap-2 px-3 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
        >
          <Plus size={16} />
          New Chat
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-3">
        <div className="mb-4">
          <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2 px-1">
            Conversations
          </h2>
          {conversations.length === 0 ? (
            <p className="text-xs text-gray-400 px-1">No conversations yet</p>
          ) : (
            <ul className="space-y-0.5">
              {conversations.map((c) => (
                <li key={c.id} className="group flex items-center">
                  <button
                    onClick={() => onSelectConversation(c.id)}
                    className={`flex-1 flex items-center gap-2 px-2 py-1.5 text-sm rounded-md truncate text-left transition-colors ${
                      activeConversationId === c.id
                        ? "bg-blue-50 text-blue-700"
                        : "text-gray-600 hover:bg-gray-100"
                    }`}
                  >
                    <MessageSquare size={14} className="flex-shrink-0" />
                    <span className="truncate">{c.title}</span>
                  </button>
                  <button
                    onClick={() => onDeleteConversation(c.id)}
                    className="opacity-0 group-hover:opacity-100 p-1 text-gray-400 hover:text-red-500 transition-all"
                  >
                    <Trash2 size={13} />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div>
          <div className="flex items-center justify-between mb-2 px-1">
            <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
              Documents
            </h2>
            <button
              onClick={onUploadClick}
              className="p-1 text-gray-400 hover:text-blue-600 transition-colors"
              title="Upload document"
            >
              <Upload size={14} />
            </button>
          </div>
          {documents.length === 0 ? (
            <p className="text-xs text-gray-400 px-1">No documents uploaded</p>
          ) : (
            <ul className="space-y-0.5">
              {documents.map((d) => (
                <li key={d.id} className="group flex items-center">
                  <div className="flex-1 flex items-center gap-2 px-2 py-1.5 min-w-0">
                    <FileText size={14} className="flex-shrink-0 text-gray-400" />
                    <div className="min-w-0">
                      <p className="text-sm text-gray-600 truncate">{d.original_name}</p>
                      <p className="text-[10px] text-gray-400">
                        {d.total_pages} pages &middot; {formatFileSize(d.file_size)}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => onDeleteDocument(d.id)}
                    className="opacity-0 group-hover:opacity-100 p-1 text-gray-400 hover:text-red-500 transition-all"
                  >
                    <Trash2 size={13} />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
