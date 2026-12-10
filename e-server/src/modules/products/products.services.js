import { Op, UniqueConstraintError } from "sequelize";
import {
    Category,
    Product,
    ProductVariant,
    sequelize,
} from "../../models/index.js";
import ApiError from "../../utils/apiError.js";
import CategoryService from "../categories/categories.services.js";

const normalizeSku = (sku) => sku.trim().toUpperCase();
const normalizeCategorySearch = (value) =>
    value
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, " ")
        .replace(/\bclothes\b/g, "clothing")
        .trim();

const getMatchingCategoryIds = (query, categories) => {
    const terms = normalizeCategorySearch(query).split(/\s+/).filter(Boolean);
    if (!terms.length || terms.some((term) => term.length < 2)) return [];

    const categoriesById = new Map(
        categories.map((category) => [category.id, category])
    );
    const matchingCategoryIds = new Set();

    for (const category of categories) {
        const parent = categoriesById.get(category.parentId);
        const categoryPath = normalizeCategorySearch(
            [parent?.name, category.name, parent?.slug, category.slug]
                .filter(Boolean)
                .join(" ")
        ).split(/\s+/);

        if (
            !terms.every((term) =>
                categoryPath.some((categoryTerm) => categoryTerm.startsWith(term))
            )
        ) {
            continue;
        }

        matchingCategoryIds.add(category.id);
        if (!category.parentId) {
            for (const child of categories) {
                if (child.parentId === category.id) {
                    matchingCategoryIds.add(child.id);
                }
            }
        }
    }

    return [...matchingCategoryIds];
};

const productVariantsInclude = (where) => ({
    model: ProductVariant,
    as: "variants",
    ...(where ? { where, required: true } : {}),
});

class ProductService {
    static #validateCategory = async (categoryId, transaction) => {
        const category = await Category.findOne({
            where: { id: categoryId, isActive: true },
            transaction,
        });
        if (!category) {
            throw new ApiError(404, "Active category not found");
        }

        if (category.parentId) {
            const parentCategory = await Category.findOne({
                where: { id: category.parentId, isActive: true },
                transaction,
            });
            if (!parentCategory || parentCategory.parentId) {
                throw new ApiError(404, "Active category not found");
            }
        }
    };

    static getProducts = async (
        { page, limit, q, categoryId, variantFilters, isActive },
        includeHidden = false
    ) => {
        const categories = includeHidden
            ? await Category.findAll({
                  attributes: ["id", "parentId", "name", "slug"],
              })
            : await CategoryService.getCategories();
        let visibleCategoryIds = categories.map((category) => category.id);

        if (categoryId) {
            const selectedCategory = categories.find(
                (category) => category.id === categoryId
            );
            if (!selectedCategory) {
                throw new ApiError(404, "Category not found");
            }

            visibleCategoryIds = selectedCategory.parentId
                ? [selectedCategory.id]
                : categories
                      .filter(
                          (category) =>
                              category.id === selectedCategory.id ||
                              category.parentId === selectedCategory.id
                      )
                      .map((category) => category.id);
        }

        const where = { categoryId: { [Op.in]: visibleCategoryIds } };
        if (includeHidden) {
            if (isActive !== undefined) where.isActive = isActive;
        } else {
            where.isActive = true;
        }

        const variantWhere = {
            ...(!includeHidden ? { isActive: true } : {}),
            ...(variantFilters
                ? { variantAttributes: { [Op.contains]: variantFilters } }
                : {}),
        };
        if (q) {
            const matchingCategoryIds = getMatchingCategoryIds(q, categories);
            if (matchingCategoryIds.length) {
                where.categoryId = {
                    [Op.in]: matchingCategoryIds.filter((id) =>
                        visibleCategoryIds.includes(id)
                    ),
                };
            } else {
                const matchingVariants = await ProductVariant.findAll({
                    attributes: ["productId"],
                    where: {
                        sku: { [Op.iLike]: `%${q}%` },
                        ...(includeHidden ? {} : { isActive: true }),
                        ...(variantFilters
                            ? {
                                  variantAttributes: {
                                      [Op.contains]: variantFilters,
                                  },
                              }
                            : {}),
                    },
                    group: ["productId"],
                    raw: true,
                });
                where[Op.or] = [
                    { name: { [Op.iLike]: `%${q}%` } },
                    {
                        id: {
                            [Op.in]: matchingVariants.map(
                                (variant) => variant.productId
                            ),
                        },
                    },
                ];
            }
        }

        const { count, rows } = await Product.findAndCountAll({
            where,
            include: [
                productVariantsInclude(
                    Object.keys(variantWhere).length > 0 ? variantWhere : undefined
                ),
            ],
            distinct: true,
            order: [["createdAt", "DESC"]],
            limit,
            offset: (page - 1) * limit,
        });

        return {
            products: rows,
            pagination: {
                page,
                limit,
                total: count,
                totalPages: Math.ceil(count / limit),
            },
        };
    };

    static getProductById = async (productId) => {
        const categories = await CategoryService.getCategories();
        const visibleCategoryIds = categories.map((category) => category.id);
        const product = await Product.findOne({
            where: {
                id: productId,
                isActive: true,
                categoryId: { [Op.in]: visibleCategoryIds },
            },
            include: [productVariantsInclude({ isActive: true })],
        });

        if (!product) {
            throw new ApiError(404, "Product not found");
        }

        return product;
    };

    static getAdminProductById = async (productId) => {
        const product = await Product.findByPk(productId, {
            include: [productVariantsInclude()],
        });

        if (!product) {
            throw new ApiError(404, "Product not found");
        }

        return product;
    };

    static createProduct = async (data) => {
        try {
            return await sequelize.transaction(async (transaction) => {
                await ProductService.#validateCategory(data.categoryId, transaction);

                const product = await Product.create(
                    {
                        name: data.name,
                        categoryId: data.categoryId,
                        description: data.description ?? null,
                        upload: data.upload ?? [],
                    },
                    { transaction }
                );

                await ProductVariant.bulkCreate(
                    data.variants.map((variant) => ({
                        ...variant,
                        sku: normalizeSku(variant.sku),
                        productId: product.id,
                    })),
                    { transaction, validate: true }
                );

                return Product.findByPk(product.id, {
                    include: [productVariantsInclude()],
                    transaction,
                });
            });
        } catch (error) {
            if (error instanceof UniqueConstraintError) {
                throw new ApiError(409, "Variant SKU already exists");
            }
            throw error;
        }
    };

    static updateProduct = async (productId, data) => {
        const product = await Product.findByPk(productId);
        if (!product) {
            throw new ApiError(404, "Product not found");
        }

        try {
            return await sequelize.transaction(async (transaction) => {
                if (data.categoryId !== undefined) {
                    await ProductService.#validateCategory(
                        data.categoryId,
                        transaction
                    );
                }

                const changes = {};
                for (const field of [
                    "name",
                    "description",
                    "categoryId",
                    "upload",
                ]) {
                    if (data[field] !== undefined) changes[field] = data[field];
                }
                if (Object.keys(changes).length > 0) {
                    await product.update(changes, { transaction });
                }

                for (const variantData of data.variants ?? []) {
                    const { id, ...variantChanges } = variantData;
                    if (variantChanges.sku !== undefined) {
                        variantChanges.sku = normalizeSku(variantChanges.sku);
                    }

                    if (id) {
                        const variant = await ProductVariant.findOne({
                            where: { id, productId },
                            transaction,
                        });
                        if (!variant) {
                            throw new ApiError(
                                404,
                                "Product variant not found for this product"
                            );
                        }
                        await variant.update(variantChanges, { transaction });
                    } else {
                        await ProductVariant.create(
                            {
                                ...variantChanges,
                                productId,
                            },
                            { transaction }
                        );
                    }
                }

                return Product.findByPk(productId, {
                    include: [productVariantsInclude()],
                    transaction,
                });
            });
        } catch (error) {
            if (error instanceof UniqueConstraintError) {
                throw new ApiError(409, "Variant SKU already exists");
            }
            throw error;
        }
    };

    static toggleProduct = async (productId) => {
        const product = await Product.findByPk(productId);
        if (!product) {
            throw new ApiError(404, "Product not found");
        }

        return product.update({ isActive: !product.isActive });
    };
}

export default ProductService;
