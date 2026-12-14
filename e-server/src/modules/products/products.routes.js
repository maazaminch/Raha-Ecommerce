import { Router } from "express";
import { ipKeyGenerator, rateLimit } from "express-rate-limit";
import { verifyAccessToken } from "../../middlewares/auth.middleware.js";
import requireAdmin from "../../middlewares/admin.middleware.js";
import validate from "../../middlewares/validate.middleware.js";
import ApiError from "../../utils/apiError.js";
import ProductController from "./products.controller.js";
import uploadProductMedia from "../../middlewares/upload.middleware.js";
import {
    adminProductListQuerySchema,
    createProductSchema,
    productDescriptionSchema,
    productIdParamsSchema,
    productListQuerySchema,
    updateProductSchema,
} from "./products.validation.js";

const router = Router();

const productDescriptionRateLimit = rateLimit({
    windowMs: 60 * 60 * 1000,
    limit: 10,
    keyGenerator: (req) =>
        req.user?.id
            ? `admin:${req.user.id}`
            : `ip:${ipKeyGenerator(req.ip || req.socket.remoteAddress || "127.0.0.1")}`,
    handler: (req, res, next) =>
        next(new ApiError(429, "Description generation limit reached. Try again later.")),
});

router.post(
    "/admin/generate-description",
    verifyAccessToken,
    requireAdmin,
    validate({ body: productDescriptionSchema }),
    productDescriptionRateLimit,
    ProductController.generateDescription
);

router.post(
    "/admin/upload-media",
    verifyAccessToken,
    requireAdmin,
    uploadProductMedia,
    ProductController.uploadProductMedia
);
router.get(
    "/admin/get-products",
    verifyAccessToken,
    requireAdmin,
    validate({ query: adminProductListQuerySchema }),
    ProductController.getAdminProducts
);
router.get(
    "/admin/get-product/:productId",
    verifyAccessToken,
    requireAdmin,
    validate({ params: productIdParamsSchema }),
    ProductController.getAdminProductById
);
router.get(
    "/get-products",
    validate({ query: productListQuerySchema }),
    ProductController.getProducts
);
router.get(
    "/get-product/:productId",
    validate({ params: productIdParamsSchema }),
    ProductController.getProductById
);
router.post(
    "/create-product",
    verifyAccessToken,
    requireAdmin,
    validate({ body: createProductSchema }),
    ProductController.createProduct
);
router.patch(
    "/update-product/:productId",
    verifyAccessToken,
    requireAdmin,
    validate({
        params: productIdParamsSchema,
        body: updateProductSchema,
    }),
    ProductController.updateProduct
);
router.post(
    "/toggle-product/:productId",
    verifyAccessToken,
    requireAdmin,
    validate({ params: productIdParamsSchema }),
    ProductController.toggleProduct
);

export default router;
