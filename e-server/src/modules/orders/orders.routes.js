import { Router } from "express";
import { ipKeyGenerator, rateLimit } from "express-rate-limit";
import validate from "../../middlewares/validate.middleware.js";
import requireAdmin from "../../middlewares/admin.middleware.js";
import { verifyAccessToken } from "../../middlewares/auth.middleware.js";
import ApiError from "../../utils/apiError.js";
import OrderController from "./orders.controller.js";
import {
    createOrderSchema,
    orderIdParamsSchema,
    orderListQuerySchema,
    updateOrderStatusSchema,
} from "./orders.validation.js";

const router = Router();


const orderCreationRateLimit = rateLimit({
    windowMs: 24 * 60 * 60 * 1000,
    limit: 5,
    skipFailedRequests: true,
    // keygen use so it considers every user seperately
    keyGenerator: (req) =>
        req.user?.id
            ? `user:${req.user.id}`
            : `ip:${ipKeyGenerator(req.ip || req.socket.remoteAddress || "127.0.0.1")}`,
    handler: (req, res, next) =>
        next(new ApiError(429, "Order limit reached. Try again after 24 hours.")),
});

const optionalAccessToken = (req, res, next) => {
    if (!req.headers.authorization) {
        return next();
    }
    return verifyAccessToken(req, res, next);
};

router.post(
    "/create-order",
    optionalAccessToken,
    validate({ body: createOrderSchema }),
    orderCreationRateLimit,
    OrderController.createOrder
);

router.get(
    "/admin/get-all-orders",
    verifyAccessToken,
    requireAdmin,
    validate({ query: orderListQuerySchema }),
    OrderController.getAdminOrders
);
router.get(
    "/admin/get-order/:orderId",
    verifyAccessToken,
    requireAdmin,
    validate({ params: orderIdParamsSchema }),
    OrderController.getAdminOrder
);
router.patch(
    "/admin/status/:orderId",
    verifyAccessToken,
    requireAdmin,
    validate({
        params: orderIdParamsSchema,
        body: updateOrderStatusSchema,
    }),
    OrderController.updateOrderStatus
);
router.patch(
    "/admin/collect-payment/:orderId",
    verifyAccessToken,
    requireAdmin,
    validate({ params: orderIdParamsSchema }),
    OrderController.collectCashOnDeliveryPayment
);

router.get(
    "/customer-orders",
    verifyAccessToken,
    validate({ query: orderListQuerySchema }),
    OrderController.getCustomerOrders
);
router.get(
    "/customer-order/:orderId",
    verifyAccessToken,
    validate({ params: orderIdParamsSchema }),
    OrderController.getCustomerOrder
);

export default router;
