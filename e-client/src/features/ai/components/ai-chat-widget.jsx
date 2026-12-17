"use client";

import { useState, useEffect, useRef } from "react";
import { MessageCircle, Send, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { useAiChat } from "@/features/ai/hook/use-ai-chat";

export default function AiChatWidget() {
  const { isAuthenticated, isLoading } = useAuth();
  const { sendMessage } = useAiChat();

  const [isOpen, setIsOpen] = useState(false);
  const [conversationId, setConversationId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState("");
  const messagesContainerRef = useRef(null);

  useEffect(() => {
    const container = messagesContainerRef.current;

    if (container && isOpen) {
      container.scrollTop = container.scrollHeight;
    }
  }, [isOpen, messages]);

  if (isLoading || isAuthenticated) {
    return null;
  }

  function handleSubmit(event) {
    event.preventDefault();

    const message = draft.trim();
    if (!message || sendMessage.isPending) return;

    const assistantMessageId = crypto.randomUUID();

    setMessages((currentMessages) => [
      ...currentMessages,
      {
        id: crypto.randomUUID(),
        role: "user",
        content: message,
      },
      {
        id: assistantMessageId,
        role: "assistant",
        content: "",
      },
    ]);
    setDraft("");

    sendMessage.mutate(
      {
        conversationId,
        message,
        onConversationCreated: setConversationId,
        onChunk: (text) => {
          setMessages((currentMessages) =>
            currentMessages.map((item) =>
              item.id === assistantMessageId
                ? { ...item, content: item.content + text }
                : item
            )
          );
        },
      },
      {
        onError: () => {
          setMessages((currentMessages) =>
            currentMessages.filter(
              (item) => item.id !== assistantMessageId || item.content
            )
          );
        },
      }
    );
  }

  return (
    <>
      {!isOpen && (
        <Button
          type="button"
          className="fixed bottom-4 right-4 z-40 gap-2 rounded-full shadow-lg"
          aria-haspopup="dialog"
          onClick={() => setIsOpen(true)}
        >
          <MessageCircle aria-hidden="true" />
          Chat with us
        </Button>
      )}

      {isOpen && (
        <section
          role="dialog"
          aria-label="Shopping assistant"
          className="fixed inset-0 z-50 flex h-dvh flex-col bg-white text-zinc-900 shadow-2xl sm:inset-auto sm:bottom-4 sm:right-4 sm:h-[600px] sm:max-h-[calc(100dvh-2rem)] sm:w-[380px] sm:max-w-[calc(100vw-2rem)] sm:rounded-xl"
        >
          <header className="flex items-center justify-between border-b px-4 py-3">
            <div>
              <h2 className="font-semibold">Shopping assistant</h2>
              <p className="text-sm text-zinc-500">How can I help you?</p>
            </div>

            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Close chat"
              onClick={() => setIsOpen(false)}
            >
              <X aria-hidden="true" />
            </Button>
          </header>

          <div
            ref={messagesContainerRef}
            className="flex-1 space-y-3 overflow-y-auto p-4"
          >
            {messages.length === 0 ? (
              <p className="text-sm text-zinc-500">
                Ask me about products in our store.
              </p>
            ) : (
              messages.map((item) => (
                <div
                  key={item.id}
                  className={`max-w-[85%] rounded-2xl px-3 py-2 text-sm ${
                    item.role === "user"
                      ? "ml-auto bg-primary text-primary-foreground"
                      : "bg-zinc-100"
                  }`}
                >
                  {item.content ||
                    (sendMessage.isPending && item.role === "assistant"
                      ? "Thinking..."
                      : "")}
                </div>
              ))
            )}
          </div>

          <form onSubmit={handleSubmit} className="flex gap-2 border-t p-3">
            <Input
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              placeholder="Type a message..."
              aria-label="Your message"
              disabled={sendMessage.isPending}
            />
            <Button
              type="submit"
              size="icon"
              aria-label="Send message"
              disabled={!draft.trim() || sendMessage.isPending}
            >
              <Send aria-hidden="true" />
            </Button>
          </form>
        </section>
      )}
    </>
  );
}