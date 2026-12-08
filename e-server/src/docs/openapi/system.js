/**
 * @openapi
 * /health:
 *   get:
 *     tags:
 *       - System
 *     summary: Check server health
 *     responses:
 *       "200":
 *         description: Server is healthy
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/ApiSuccess"
 */
