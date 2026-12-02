import { Router } from "express";
import { verifyAccessToken } from "../../middlewares/auth.middleware.js";
import validate from "../../middlewares/validate.middleware.js";
import CartController from "./cart.controller.js";
import {
    addCartItemSchema,
    cartItemIdParamsSchema,
    updateCartItemSchema,
} from "./cart.validation.js";

const router = Router();

const optionalAccessToken = (req, res, next) => {
    if (!req.headers.authorization) {
        return next();
    }
    return verifyAccessToken(req, res, next);
};

router.get(
    "/get-cart", 
    optionalAccessToken, 
    CartController.getCart);

router.post(
    "/items/add-item",
    optionalAccessToken,
    validate({ body: addCartItemSchema }),
    CartController.addItem
);
router.patch(
    "/items/update-quantity/:cartItemId",
    optionalAccessToken,
    validate({
        params: cartItemIdParamsSchema,
        body: updateCartItemSchema,
    }),
    CartController.updateItemQuantity
);
router.delete(
    "/items/remove-item/:cartItemId",
    optionalAccessToken,
    validate({ params: cartItemIdParamsSchema }),
    CartController.removeItem
);
router.delete(
    "/clear-cart",
    optionalAccessToken,
    CartController.clearCart
);

export default router;
