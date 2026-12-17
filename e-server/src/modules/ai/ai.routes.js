import { Router } from "express";
import { verifyAccessToken } from "../../middlewares/auth.middleware.js";
import AiController from "./ai.controller.js";
import validate from "../../middlewares/validate.middleware.js";
import { conversationParamsSchema,
     sendMessageSchema } from "./ai.validation.js"; 

const router = Router();

const optionalAccessToken = (req, res, next) => {
  if (!req.headers.authorization) {
    return next();
  }

  return verifyAccessToken(req, res, next);
};

router.post(
    "/create-conversation", 
    optionalAccessToken, 
    AiController.createConversation
);

router.post(
  "/create-messages/:conversationId",
  optionalAccessToken,
  validate({
    params: conversationParamsSchema,
    body: sendMessageSchema,
  }),
  AiController.createMessage
);

export default router;