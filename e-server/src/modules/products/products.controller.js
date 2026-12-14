import ApiResponse from "../../utils/apiResponse.js";
import wrapAsync from "../../utils/wrapAsync.js";
import { generateProductDescription } from "../../ai/services/productDescription.services.js";
import ProductService from "./products.services.js";

class ProductController {

    // this comes from ai services
    static generateDescription = wrapAsync(async (req, res) => {
        const result = await generateProductDescription(req.body);

        return res
            .status(200)
            .json(new ApiResponse(200, result, "Product description generated"));
    });

    static getProducts = wrapAsync(async (req, res) => {
        const { products, pagination } = await ProductService.getProducts(req.query);

        return res
            .status(200)
            .json(new ApiResponse(200, products, "Products retrieved", pagination));
    });

    static getAdminProducts = wrapAsync(async (req, res) => {
        const { products, pagination } = await ProductService.getProducts(
            req.query,
            true
        );

        return res
            .status(200)
            .json(new ApiResponse(200, products, "Products retrieved", pagination));
    });

    static getProductById = wrapAsync(async (req, res) => {
        const product = await ProductService.getProductById(req.params.productId);

        return res
            .status(200)
            .json(new ApiResponse(200, product, "Product retrieved"));
    });

    static getAdminProductById = wrapAsync(async (req, res) => {
        const product = await ProductService.getAdminProductById(
            req.params.productId
        );

        return res
            .status(200)
            .json(new ApiResponse(200, product, "Product retrieved"));
    });

    static uploadProductMedia = (req, res) =>
        res
            .status(201)
            .json(
                new ApiResponse(
                    201,
                    { upload: req.productUploads },
                    "Product media uploaded"
                )
            );

    static createProduct = wrapAsync(async (req, res) => {
        const product = await ProductService.createProduct(req.body);

        return res
            .status(201)
            .json(new ApiResponse(201, product, "Product created successfully"));
    });

    static updateProduct = wrapAsync(async (req, res) => {
        const product = await ProductService.updateProduct(
            req.params.productId,
            req.body
        );

        return res
            .status(200)
            .json(new ApiResponse(200, product, "Product updated successfully"));
    });

    static toggleProduct = wrapAsync(async (req, res) => {
        const product = await ProductService.toggleProduct(req.params.productId);
        const action = product.isActive ? "activated" : "deactivated";

        return res
            .status(200)
            .json(new ApiResponse(200, product, `Product ${action} successfully`));
    });
}

export default ProductController;
