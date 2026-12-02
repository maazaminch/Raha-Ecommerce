import { Router } from "express";
import CategoryController from "./categories.controller.js";
import {
    adminCategoryListQuerySchema,
    categoryIdParamsSchema,
    categorySlugParamsSchema,
    createCategorySchema,
    updateCategorySchema,
} from "./categories.validation.js";
import { verifyAccessToken } from "../../middlewares/auth.middleware.js";
import requireAdmin from "../../middlewares/admin.middleware.js";
import validate from "../../middlewares/validate.middleware.js";

const router = Router();

router.get(
    "/admin/get-categories",
    verifyAccessToken,
    requireAdmin,
    validate({ query: adminCategoryListQuerySchema }),
    CategoryController.getAdminCategories
);
router.get("/get-categories", CategoryController.getCategories);
router.get(
    "/get-category/:slug",
    validate({ params: categorySlugParamsSchema }),
    CategoryController.getCategoryBySlug
);
router.post(
    "/create-category",
    verifyAccessToken,
    requireAdmin,
    validate({ body: createCategorySchema }),
    CategoryController.createCategory
);
router.patch(
    "/update-category/:categoryId",
    verifyAccessToken,
    requireAdmin,
    validate({
        params: categoryIdParamsSchema,
        body: updateCategorySchema,
    }),
    CategoryController.updateCategory
);
router.post(
    "/toggle-category/:categoryId",
    verifyAccessToken,
    requireAdmin,
    validate({ params: categoryIdParamsSchema }),
    CategoryController.toggleCategory
);

export default router;
