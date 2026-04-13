import { useEffect, useRef } from "react";
import type { Message } from "../types";
import { MessageBubble } from "./MessageBubble";
import { FileText } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";

interface Props {
  messages: Message[];
  isStreaming: boolean;
}

export function ChatWindow({ messages, isStreaming }: Props) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  if (messages.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-muted-foreground gap-4 p-8">
        <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center">
          <FileText className="size-8 text-muted-foreground/50" />
        </div>
        <div className="text-center">
          <p className="text-base font-medium text-foreground/70">Ask about your documents</p>
          <p className="text-sm mt-1 max-w-md text-muted-foreground">
            Upload a PDF and start asking questions. The assistant will cite the exact
            pages where it found the information.
          </p>
        </div>
      </div>
    );
  }

  return (
    <ScrollArea className="flex-1 max-h-[calc(100vh-10rem)]">
      <div className="px-4 py-6">
        <div className="max-w-3xl mx-auto space-y-4">
          {messages.map((msg, i) => (
            <MessageBubble
              key={msg.id}
              message={msg}
              isStreaming={isStreaming && i === messages.length - 1 && msg.role === "assistant"}
            />
          ))}
          <div ref={bottomRef} />
        </div>
      </div>
    </ScrollArea>
  );
}
