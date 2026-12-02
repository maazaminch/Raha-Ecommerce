import ApiResponse from "../../utils/apiResponse.js";
import wrapAsync from "../../utils/wrapAsync.js";
import CategoryService from "./categories.services.js";

class CategoryController {
    static getCategories = wrapAsync(async (req, res) => {
        const categories = await CategoryService.getCategories();

        return res
            .status(200)
            .json(new ApiResponse(200, categories, "Categories retrieved"));
    });

    static getAdminCategories = wrapAsync(async (req, res) => {
        const categories = await CategoryService.getAdminCategories(req.query);

        return res
            .status(200)
            .json(new ApiResponse(200, categories, "Categories retrieved"));
    });

    static getCategoryBySlug = wrapAsync(async (req, res) => {
        const { slug } = req.params;
        const category = await CategoryService.getCategoryBySlug(slug);

        return res
            .status(200)
            .json(new ApiResponse(200, category, "Category retrieved"));
    });

    static createCategory = wrapAsync(async (req, res) => {
        const { name, description, parentId } = req.body;
        const category = await CategoryService.createCategory({
            name,
            description,
            parentId,
        });

        return res
            .status(201)
            .json(new ApiResponse(201, category, "Category created successfully"));
    });

    static updateCategory = wrapAsync(async (req, res) => {
        const { categoryId } = req.params;
        const { name, description, parentId, isActive } = req.body;
        const category = await CategoryService.updateCategory(categoryId, {
            name,
            description,
            parentId,
            isActive,
        });

        return res
            .status(200)
            .json(new ApiResponse(200, category, "Category updated successfully"));
    });

    static toggleCategory = wrapAsync(async (req, res) => {
        const { categoryId } = req.params;
        const category = await CategoryService.toggleCategory(categoryId);
        const action = category.isActive ? "activated" : "deactivated";

        return res
            .status(200)
            .json(new ApiResponse(200, category, `Category ${action} successfully`));
    });
}

export default CategoryController;
