import { useState, useEffect, useCallback } from "react";
import type { Conversation, Document as Doc, Message, Citation } from "./types";
import {
  listConversations,
  listDocuments,
  getConversation,
  deleteConversation,
  deleteDocument,
  streamChat,
} from "./api/client";
import { Layout } from "./components/Layout";
import { Sidebar } from "./components/Sidebar";
import { ChatWindow } from "./components/ChatWindow";
import { MessageInput } from "./components/MessageInput";
import { DocumentUpload } from "./components/DocumentUpload";

export default function App() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [documents, setDocuments] = useState<Doc[]>([]);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isStreaming, setIsStreaming] = useState(false);
  const [showUpload, setShowUpload] = useState(false);

  const refreshConversations = useCallback(async () => {
    const convos = await listConversations();
    setConversations(convos);
  }, []);

  const refreshDocuments = useCallback(async () => {
    const docs = await listDocuments();
    setDocuments(docs);
  }, []);

  useEffect(() => {
    refreshConversations();
    refreshDocuments();
  }, [refreshConversations, refreshDocuments]);

  const handleSelectConversation = async (id: string) => {
    setActiveConversationId(id);
    const detail = await getConversation(id);
    setMessages(detail.messages);
  };

  const handleNewChat = () => {
    setActiveConversationId(null);
    setMessages([]);
  };

  const handleDeleteConversation = async (id: string) => {
    await deleteConversation(id);
    if (activeConversationId === id) {
      handleNewChat();
    }
    refreshConversations();
  };

  const handleDeleteDocument = async (id: string) => {
    await deleteDocument(id);
    refreshDocuments();
  };

  const handleSend = async (text: string) => {
    if (isStreaming) return;

    const userMessage: Message = {
      id: crypto.randomUUID(),
      role: "user",
      content: text,
      citations: null,
      created_at: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, userMessage]);

    const assistantMessage: Message = {
      id: crypto.randomUUID(),
      role: "assistant",
      content: "",
      citations: null,
      created_at: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, assistantMessage]);

    setIsStreaming(true);
    let pendingCitations: Citation[] | null = null;

    try {
      for await (const event of streamChat(text, activeConversationId ?? undefined)) {
        if (event.type === "token" && event.content) {
          setMessages((prev) => {
            const updated = [...prev];
            const last = updated[updated.length - 1];
            updated[updated.length - 1] = { ...last, content: last.content + event.content };
            return updated;
          });
        } else if (event.type === "citations") {
          pendingCitations = event.citations ?? null;
        } else if (event.type === "done") {
          if (event.conversation_id) {
            setActiveConversationId(event.conversation_id);
          }
          setMessages((prev) => {
            const updated = [...prev];
            const last = updated[updated.length - 1];
            updated[updated.length - 1] = { ...last, citations: pendingCitations };
            return updated;
          });
          refreshConversations();
        }
      }
    } catch (err) {
      setMessages((prev) => {
        const updated = [...prev];
        const last = updated[updated.length - 1];
        updated[updated.length - 1] = {
          ...last,
          content: "Sorry, an error occurred while generating the response.",
        };
        return updated;
      });
    } finally {
      setIsStreaming(false);
    }
  };

  return (
    <Layout
      sidebar={
        <Sidebar
          conversations={conversations}
          documents={documents}
          activeConversationId={activeConversationId}
          onSelectConversation={handleSelectConversation}
          onNewChat={handleNewChat}
          onDeleteConversation={handleDeleteConversation}
          onDeleteDocument={handleDeleteDocument}
          onUploadClick={() => setShowUpload(true)}
        />
      }
    >
      {showUpload && (
        <DocumentUpload
          onClose={() => setShowUpload(false)}
          onUploaded={() => {
            refreshDocuments();
            setShowUpload(false);
          }}
        />
      )}
      <div className="flex flex-col h-full">
        <ChatWindow messages={messages} isStreaming={isStreaming} />
        <MessageInput onSend={handleSend} disabled={isStreaming} />
      </div>
    </Layout>
  );
}
