import ApiResponse from "../../utils/apiResponse.js";
import wrapAsync from "../../utils/wrapAsync.js";
import { guestSessionConfig } from "../../config/guestSession.config.js";
import GuestSessionService from "../cart/guest-session.services.js";
import { Conversation, Message } from "../../models/index.js";
import ApiError from "../../utils/apiError.js";
import { streamChatResponse } from "../../ai/providers/llm.client.js";


// tells the user is loginned or guest
const resolveChatOwner = async (req, res) => {
  if (req.user) {
    return { userId: req.user.id, guestSessionId: null };
  }

  const rawToken = req.cookies?.[guestSessionConfig.cookieName];
  const session =
    (await GuestSessionService.refreshActiveSession(rawToken)) ??
    (await GuestSessionService.createSession());

  res.cookie(guestSessionConfig.cookieName, session.rawToken, {
    ...guestSessionConfig.cookieOptions,
    maxAge: guestSessionConfig.ttlMs,
  });

  return { userId: null, guestSessionId: session.session.id };
};

const chatSystemPrompt =
  "You are a friendly shopping assistant. Be clear and concise. Don't invent product, price, or stock information.";




class AiController {

  static createConversation = wrapAsync(async (req, res) => {
    const owner = await resolveChatOwner(req, res);
    const conversation = await Conversation.create(owner);

    return res
      .status(201)
      .json(
        new ApiResponse(
          201,
          { conversationId: conversation.id },
          "Conversation created"
        )
      );
  });

  static createMessage = wrapAsync(async (req, res) => {
    const { conversationId } = req.params;
    const { message: userText } = req.body;
    const owner = await resolveChatOwner(req, res);
    

    const conversation = await Conversation.findOne({
        where: {
        id: conversationId,
        ...owner,
        },
    });

    if (!conversation) {
        throw new ApiError(404, "Conversation not found");
    }

    const message = await Message.create({
        conversationId: conversation.id,
        role: "user",
        content: userText,
    });

    // Load history, including the message just saved
    const history = await Message.findAll({
        where: { conversationId: conversation.id },
        order: [["createdAt", "ASC"]],
    });

    const contents = history.map((message) => ({
        role: message.role === "assistant" ? "model" : "user",
        parts: [{ text: message.content }],
    }));

    // here SSE happens
    // tells the browser this response is an SSE stream, not one JSON object. Set it before sending any response data.
    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");
    res.setHeader("X-Accel-Buffering", "no");
    res.flushHeaders();


    let assistantText = "";

    try {
        const stream = await streamChatResponse({
            system: chatSystemPrompt,
            contents,
        });

        for await (const chunk of stream) {
            const text = chunk.text ?? ''
            if (!text) continue;

            assistantText += text;
            // As Gemini yields each chunk,sends it with res.write(...).
            res.write(`data: ${JSON.stringify({ text })}\n\n`);
        }

        if (!assistantText.trim()) {
            res.write(
                `event: error\ndata: ${JSON.stringify({ message: "AI returned an empty reply" })}\n\n`
            );
            return res.end();
        }

        await Message.create({
            conversationId: conversation.id,
            role: "assistant",
            content: assistantText,
        });

        await conversation.update({ updatedAt: new Date() });

        // sends a chunk without closing the response
        res.write("event: done\ndata: {}\n\n");
        return res.end();
    } catch (error) {
        console.error("[AI] Chat response failed", error);
        res.write(
            `event: error\ndata: ${JSON.stringify({ message: "Unable to generate a reply right now" })}\n\n`
        );
        return res.end();
    }
  });


}

export default AiController;
