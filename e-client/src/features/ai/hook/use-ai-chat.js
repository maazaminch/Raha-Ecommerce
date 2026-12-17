import { useMutation } from "@tanstack/react-query";
import { aiService } from "@/features/ai/api/ai-service";

export function useAiChat() {
  const sendMessage = useMutation({
    mutationFn: async ({
      conversationId,
      message,
      onChunk,
      onConversationCreated,
    }) => {
      let currentConversationId = conversationId;

      if (!currentConversationId) {
        currentConversationId = await aiService.createConversation();
        onConversationCreated?.(currentConversationId);
      }

      await aiService.sendMessage({
        conversationId: currentConversationId,
        message,
        onChunk,
      });

      return currentConversationId;
    },
    // meta: { skipGlobalErrorToast: true },
  });

  return { sendMessage };
}