export interface Document {
  id: string;
  filename: string;
  original_name: string;
  total_pages: number;
  file_size: number;
  created_at: string;
}

export interface Citation {
  document_id: string;
  document_name: string;
  page_number: number;
  snippet: string;
}

export interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  citations: Citation[] | null;
  created_at: string;
}

export interface Conversation {
  id: string;
  title: string;
  created_at: string;
  updated_at: string;
}

export interface ConversationDetail extends Conversation {
  messages: Message[];
}

export interface StreamEvent {
  type: "token" | "citations" | "done" | "error";
  content?: string;
  citations?: Citation[];
  conversation_id?: string;
}
