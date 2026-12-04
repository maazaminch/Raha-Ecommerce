import { Op, UniqueConstraintError } from "sequelize";
import { Category, sequelize } from "../../models/index.js";
import ApiError from "../../utils/apiError.js";

class CategoryService {
    static #generateUniqueSlug = async (name, categoryId = null) => {
        const baseSlug = name
            .normalize("NFKD")
            .replace(/[\u0300-\u036f]/g, "")
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-|-$/g, "")
            .slice(0, 110)
            .replace(/-+$/g, "");

        if (!baseSlug) {
            throw new ApiError(
                400,
                "Category name must contain letters or numbers to generate a slug"
            );
        }

        let slug = baseSlug;
        let suffix = 2;
        let existingCategory = await Category.findOne({ where: { slug } });

        while (existingCategory && existingCategory.id !== categoryId) {
            const suffixText = `-${suffix++}`;
            slug = `${baseSlug.slice(0, 120 - suffixText.length)}${suffixText}`;
            existingCategory = await Category.findOne({ where: { slug } });
        }

        return slug;
    };

    static createCategory = async (data) => {
        const slug = await CategoryService.#generateUniqueSlug(data.name);

        if (data.parentId) {
            const parentCategory = await Category.findByPk(data.parentId);
            if (!parentCategory || !parentCategory.isActive) {
                throw new ApiError(404, "Active parent category not found");
            }
            if (parentCategory.parentId) {
                throw new ApiError(400, "Categories can only be one level deep");
            }
        }

        try {
            return await Category.create({
                name: data.name,
                slug,
                description: data.description ?? null,
                parentId: data.parentId ?? null,
            });
        } catch (error) {
            if (error instanceof UniqueConstraintError) {
                throw new ApiError(409, "Category slug already exists");
            }
            throw error;
        }
    };

    static getCategories = async () => {
        const categories = await Category.findAll({
            where: { isActive: true },
            order: [["name", "ASC"]],
        });
        const activeRootIds = new Set(
            categories
                .filter((category) => !category.parentId)
                .map((category) => category.id)
        );

        return categories.filter(
            (category) =>
                !category.parentId || activeRootIds.has(category.parentId)
        );
    };

    static getAdminCategories = async ({ q, isActive, parentId }) => {
        const where = {};
        if (isActive !== undefined) where.isActive = isActive;
        if (parentId !== undefined) where.parentId = parentId;
        if (q) {
            where[Op.or] = [
                { name: { [Op.iLike]: `%${q}%` } },
                { slug: { [Op.iLike]: `%${q}%` } },
            ];
        }

        return Category.findAll({
            where,
            order: [["name", "ASC"]],
        });
    };

    static getCategoryBySlug = async (slug) => {
        const category = await Category.findOne({
            where: { slug: slug.toLowerCase(), isActive: true },
        });
        if (!category) {
            throw new ApiError(404, "Category not found");
        }

        if (category.parentId) {
            const parentCategory = await Category.findByPk(category.parentId);
            if (
                !parentCategory ||
                !parentCategory.isActive ||
                parentCategory.parentId
            ) {
                throw new ApiError(404, "Category not found");
            }
        }

        return category;
    };

    static updateCategory = async (categoryId, data) => {
        const category = await Category.findByPk(categoryId);
        if (!category) {
            throw new ApiError(404, "Category not found");
        }

        const changes = {};
        if (data.name !== undefined) changes.name = data.name;
        if (data.name !== undefined) {
            changes.slug = await CategoryService.#generateUniqueSlug(
                data.name,
                category.id
            );
        }
        if (data.description !== undefined) changes.description = data.description;
        if (data.parentId !== undefined) changes.parentId = data.parentId;
        if (data.isActive !== undefined) changes.isActive = data.isActive;

        if (changes.parentId) {
            if (changes.parentId === category.id) {
                throw new ApiError(400, "A category cannot be its own parent");
            }

            const parentCategory = await Category.findByPk(changes.parentId);
            if (!parentCategory || !parentCategory.isActive) {
                throw new ApiError(404, "Active parent category not found");
            }
            if (parentCategory.parentId) {
                throw new ApiError(400, "Categories can only be one level deep");
            }

            const childCount = await Category.count({
                where: { parentId: category.id },
            });
            if (childCount > 0) {
                throw new ApiError(
                    400,
                    "A category with children cannot become a child category"
                );
            }
        }

        const parentId =
            changes.parentId !== undefined ? changes.parentId : category.parentId;
        if (data.isActive === true && parentId) {
            const parentCategory = await Category.findByPk(parentId);
            if (!parentCategory || !parentCategory.isActive) {
                throw new ApiError(400, "Cannot activate a child of an inactive category");
            }
        }

        try {
            if (changes.isActive === false && !category.parentId) {
                return await sequelize.transaction(async (transaction) => {
                    await Category.update(
                        { isActive: false },
                        { where: { parentId: category.id }, transaction }
                    );
                    return category.update(changes, { transaction });
                });
            }

            return await category.update(changes);
        } catch (error) {
            if (error instanceof UniqueConstraintError) {
                throw new ApiError(409, "Category slug already exists");
            }
            throw error;
        }
    };
    // for activation and deactivation
    static toggleCategory = async (categoryId) => {
        const category = await Category.findByPk(categoryId);
        if (!category) {
            throw new ApiError(404, "Category not found");
        }

        const isActive = !category.isActive;
        if (isActive && category.parentId) {
            const parentCategory = await Category.findByPk(category.parentId);
            if (!parentCategory || !parentCategory.isActive) {
                throw new ApiError(400, "Cannot activate a child of an inactive category");
            }
        }

        if (!isActive && !category.parentId) {
            return sequelize.transaction(async (transaction) => {
                await Category.update(
                    { isActive: false },
                    { where: { parentId: category.id }, transaction }
                );
                return category.update({ isActive }, { transaction });
            });
        }

        return category.update({ isActive });
    };
}

export default CategoryService;
