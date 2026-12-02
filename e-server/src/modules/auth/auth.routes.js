import { Router } from "express";
import AuthController from "./auth.controller.js";
import { loginSchema, registerSchema } from "./auth.validation.js";
import validate from "../../middlewares/validate.middleware.js";
import { verifyAccessToken } from "../../middlewares/auth.middleware.js";

const router = Router();

router.post(
    "/register", 
    validate({ body: registerSchema }), 
    AuthController.register
);

router.post("/login", validate({ body: loginSchema }), AuthController.login);
router.get("/me", verifyAccessToken, AuthController.currentUser);
router.post("/refresh", AuthController.refresh);
router.post("/logout", AuthController.logout);

export default router;
