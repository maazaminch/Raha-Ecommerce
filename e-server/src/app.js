import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import morgan from "morgan";
import path from "node:path";
import { fileURLToPath } from "node:url";

import ApiError from "./utils/apiError.js";
import ApiResponse from "./utils/apiResponse.js";
import authRoutes from "./modules/auth/auth.routes.js";
import categoryRoutes from "./modules/categories/categories.routes.js";
import productRoutes from "./modules/products/products.routes.js";
import cartRoutes from "./modules/cart/cart.routes.js";
import orderRoutes from "./modules/orders/orders.routes.js";

const app = express();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Global Middlewares
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:3000",
    credentials: true,
  })
);
app.use(morgan("dev"));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Serve Static Uploads
app.use(
  "/uploads",
  express.static(path.join(__dirname, "../uploads"), {
    maxAge: "7d",
  })
);

// Health Check Route
app.get("/health", (req, res) =>
  res
    .status(200)
    .json(
      new ApiResponse(
        200,
        { status: "ok", timestamp: new Date().toISOString() },
        "Server is healthy"
      )
    )
);

app.use("/api/auth", authRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/products", productRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/orders", orderRoutes);

// Feature Routes Placeholder (will mount module routes here)
// app.use('/api/users', usersRoutes);
// app.use('/api/orders', ordersRoutes);
// app.use('/api/payments', paymentsRoutes);

// Unknown Route Handler
app.use((req, res, next) => {
  next(new ApiError(404, `Route ${req.originalUrl} not found`));
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error(`[${req.method} ${req.originalUrl}]`, err);

  let error = err;

  if (!(error instanceof ApiError)) {
    const statusCode = Number.isInteger(error.statusCode)
      ? error.statusCode
      : 500;

    error = new ApiError(
      statusCode,
      error.message || "Internal Server Error",
      error.errors || [],
      false
    );
  }

  return res.status(error.statusCode).json({
    status: error.status,
    message: error.message,
    ...(error.errors?.length ? { errors: error.errors } : {}),
    ...(process.env.NODE_ENV === "development" && (err?.stack || error.stack)
      ? { stack: err?.stack || error.stack }
      : {}),
  });
});

export default app;
