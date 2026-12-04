import multer from "multer";
import path from "node:path";
import { mkdirSync } from "node:fs";
import { randomUUID } from "node:crypto";
import { fileURLToPath } from "node:url";
import ApiError from "../utils/apiError.js";

const currentDirectory = path.dirname(fileURLToPath(import.meta.url));
export const PRODUCT_UPLOAD_DIR = path.resolve(
    currentDirectory,
    "../../uploads/products"
);

mkdirSync(PRODUCT_UPLOAD_DIR, { recursive: true });

const allowedTypes = new Map([
    ["image/jpeg", ".jpg"],
    ["image/png", ".png"],
    ["image/webp", ".webp"],
    ["video/mp4", ".mp4"],
    ["video/webm", ".webm"],
]);

const storage = multer.diskStorage({
    destination: (_req, _file, callback) => {
        callback(null, PRODUCT_UPLOAD_DIR);
    },
    filename: (_req, file, callback) => {
        const extension = allowedTypes.get(file.mimetype);
        if (!extension) {
            return callback(new ApiError(400, "Unsupported product media type"));
        }

        return callback(null, `${randomUUID()}${extension}`);
    },
});

const upload = multer({
    storage,
    limits: {
        fileSize: 20 * 1024 * 1024,
        files: 20,
    },
    fileFilter: (_req, file, callback) => {
        if (!allowedTypes.has(file.mimetype)) {
            return callback(
                new ApiError(400, "Upload JPEG, PNG, WebP, MP4, or WebM files")
            );
        }

        return callback(null, true);
    },
});

const parseProductMedia = upload.array("upload", 20);

const uploadProductMedia = (req, res, next) => {
    parseProductMedia(req, res, (error) => {
        if (error instanceof multer.MulterError) {
            const statusCode =
                error.code === "LIMIT_FILE_SIZE" ? 413 : 400;
            return next(
                new ApiError(
                    statusCode,
                    error.code === "LIMIT_FILE_SIZE"
                        ? "Each uploaded file must be 20 MB or smaller"
                        : "Upload up to 20 product media files"
                )
            );
        }

        if (error) return next(error);

        if (!req.files?.length) {
            return next(new ApiError(400, "Select at least one image or video"));
        }

        req.productUploads = req.files.map(
            (file) => `/uploads/products/${file.filename}`
        );

        return next();
    });
};

export default uploadProductMedia;
