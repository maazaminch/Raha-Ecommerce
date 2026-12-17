import api from "@/lib/api/api-client";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL;

const handleEvent = (eventText, onChunk, state) => {
    const lines = eventText.split(/\r?\n/)
    const eventName = lines
        .find((line)=> line.startsWith("event:"))
        ?.slice(6)
        .trim()

    const dataLine = lines
        .find((line) => line.startsWith("data:"))    
    if(!dataLine) return;
    
    const data = JSON.parse(dataLine.slice(5).trim())
    if(eventName === "error") {
        throw new Error(data.message || "Chat request failed")
    }

    if(typeof data.text === "string") {
        state.reply += data.text
        onChunk?.(data.text)
    }
}



export const aiService = {
  createConversation: async () => {
    const response = await api.post("/ai/create-conversation");
    return response.data.conversationId;
  },

  sendMessage: async ({ conversationId, message, onChunk }) => {
    if (!API_BASE_URL) {
      throw new Error("NEXT_PUBLIC_API_URL is not configured");
    }

    const url = new URL(
      `ai/create-messages/${encodeURIComponent(conversationId)}`,
      `${API_BASE_URL.replace(/\/+$/, "")}/`
    );

    const response = await fetch(url, {
      method: "POST",
      credentials: "include",
      headers: {
        Accept: "text/event-stream",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ message }),
    });

    if (!response.ok) {
    let message = `Chat request failed (${response.status})`;
    try {
        const body = await response.json();
        message = body.message || body.error || message;
    } catch {}
    throw new Error(message);
    }

    if (!response.body) {
      throw new Error("The browser could not read the chat stream");
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    const state = { reply: "" };
    let buffer = "";

    while (true) {
      const { value, done } = await reader.read();
      buffer += decoder.decode(value, { stream: !done });

      const events = buffer.split(/\r?\n\r?\n/);
      buffer = events.pop() ?? "";

      for (const event of events) {
        handleEvent(event, onChunk, state);
      }

      if (done) break;
    }

    if (buffer.trim()) {
      handleEvent(buffer, onChunk, state);
    }

    return state.reply;
}

};