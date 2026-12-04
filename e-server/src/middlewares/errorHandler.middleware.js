import ApiError from "../utils/apiError.js";
import ApiResponse from "../utils/apiResponse.js";
// import multer from "multer";
// import {
//     ForeignKeyConstraintError,
//     UniqueConstraintError,
//     ValidationError as SequelizeValidationError,
// } from "sequelize";
// import { ZodError } from "zod";

// // Error Handler concept
// // Remember “Catch, Translate, Respond, Log”:

// // Catch: all errors land in one place
// // Translate: convert Zod/DB/JWT errors into your ApiError style
// // Respond: send a clean, consistent response, hiding internals
// // Log: record the full details on the server

// const errorHandler = (err, req, res, next) => {
//     // If headers are already sent, pass error to default handler
//     if(res.headersSent) {
//         return next(err);
//     }

//     console.error(`[${req.method} ${req.originalUrl}]`, err);

//     let error = err;

//     if(!(error instanceof ApiError)){
//         if(error instanceof ZodError){
//             // zod provide array of issues
//             const errors = error.issues.map((i) => ({
//                 field: i.path.join('.'),
//                 message: i.message
//             }));
//             error = new ApiError(400, "Validation error", errors);
//         }
//         else if(error instanceof multer.MulterError){
//             const statusCode = error.code === "LIMIT_FILE_SIZE" ? 413 : 400;
//             error = new ApiError(statusCode, error.message);
//         }
//         else if(error instanceof UniqueConstraintError){
//             const errors = error.errors.map((e) => ({
//                 field: e.path,
//                 message: e.message
//             }));
//             error = new ApiError(409, "A record with these values already exists", errors);
//         }
//         else if(error instanceof SequelizeValidationError){
//             const errors = error.errors.map((e) => ({
//                 field: e.path,
//                 message: e.message
//             }));
//             error = new ApiError(400, "Validation error", errors);
//         }
//         else if(error instanceof ForeignKeyConstraintError){
//             error = new ApiError(409, "This operation conflicts with related records");
//         }
//         else if(error.name === "TokenExpiredError"){
//             error = new ApiError(401, "Token expired");
//         }
//         else if(error.name === "JsonWebTokenError"){
//             error = new ApiError(401, "Invalid token");
//         }
//         else {
//             error = new ApiError(500, "Internal server error");
//         }
//     }


//     return res
//         .status(error.statusCode)
//         .json(
//             new ApiResponse(
//                 error.statusCode,
//                 error.data,
//                 error.message
//             )
//         );

// }

// export default errorHandler;



const errorHandler = (err, req, res, next) => {
  // Log the error on the server for debugging
  console.error(err);

  // If it's an instance of your custom ApiError, use its properties
  if (err instanceof ApiError) {
    return res.status(err.statusCode).json({
      success: false,
      statusCode: err.statusCode,
      message: err.message,
      data: err.data, // Passes along any extra error details (e.g., validation errors)
      ...(process.env.NODE_ENV === "development" && { stack: err.stack }),
    });
  }

  // Fallback for unexpected/unhandled errors (e.g., database crashes, syntax bugs)
  const statusCode = err.statusCode || 500;
  return res.status(statusCode).json({
    success: false,
    statusCode,
    message: err.message || "Internal Server Error",
    data: null,
    ...(process.env.NODE_ENV === "development" && { stack: err.stack }),
  });
};

export default errorHandler;
