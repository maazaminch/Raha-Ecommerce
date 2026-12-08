/**
 * @openapi
 * components:
 *   schemas:
 *     ApiSuccess:
 *       type: object
 *       required:
 *         - statusCode
 *         - data
 *         - message
 *       properties:
 *         statusCode:
 *           type: integer
 *         data: {}
 *         message:
 *           type: string
 *         meta:
 *           type: object
 *           additionalProperties: true
 *     ApiError:
 *       type: object
 *       required:
 *         - success
 *         - statusCode
 *         - message
 *       properties:
 *         success:
 *           type: boolean
 *           example: false
 *         statusCode:
 *           type: integer
 *         message:
 *           type: string
 *         data: {}
 *   responses:
 *     BadRequest:
 *       description: Request validation failed
 *       content:
 *         application/json:
 *           schema:
 *             $ref: "#/components/schemas/ApiError"
 *     Unauthorized:
 *       description: Authentication is required or the token is invalid
 *       content:
 *         application/json:
 *           schema:
 *             $ref: "#/components/schemas/ApiError"
 *     Forbidden:
 *       description: The authenticated user does not have permission
 *       content:
 *         application/json:
 *           schema:
 *             $ref: "#/components/schemas/ApiError"
 *     NotFound:
 *       description: The requested resource was not found
 *       content:
 *         application/json:
 *           schema:
 *             $ref: "#/components/schemas/ApiError"
 *     Conflict:
 *       description: The request conflicts with the current resource state
 *       content:
 *         application/json:
 *           schema:
 *             $ref: "#/components/schemas/ApiError"
 *     TooManyRequests:
 *       description: The request limit has been reached
 *       content:
 *         application/json:
 *           schema:
 *             $ref: "#/components/schemas/ApiError"
 *     ServerError:
 *       description: An unexpected server error occurred
 *       content:
 *         application/json:
 *           schema:
 *             $ref: "#/components/schemas/ApiError"
 */
