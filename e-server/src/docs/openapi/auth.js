/**
 * @openapi
 * /api/auth/register:
 *   post:
 *     tags:
 *       - Auth
 *     summary: Register a customer account
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - email
 *               - password
 *             properties:
 *               name:
 *                 type: string
 *                 minLength: 1
 *                 maxLength: 100
 *               email:
 *                 type: string
 *                 format: email
 *                 maxLength: 254
 *               password:
 *                 type: string
 *                 format: password
 *                 minLength: 8
 *                 maxLength: 72
 *               contact:
 *                 type: string
 *                 maxLength: 20
 *                 pattern: "^\\+?[0-9]{10,15}$"
 *     responses:
 *       "201":
 *         description: Account registered; a refresh-token cookie is set
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/ApiSuccess"
 *       "400":
 *         $ref: "#/components/responses/BadRequest"
 *       "409":
 *         $ref: "#/components/responses/Conflict"
 *       "500":
 *         $ref: "#/components/responses/ServerError"
 *
 * /api/auth/login:
 *   post:
 *     tags:
 *       - Auth
 *     summary: Log in
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 maxLength: 254
 *               password:
 *                 type: string
 *                 format: password
 *                 minLength: 1
 *                 maxLength: 72
 *     responses:
 *       "200":
 *         description: Login successful; a refresh-token cookie is set
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/ApiSuccess"
 *       "400":
 *         $ref: "#/components/responses/BadRequest"
 *       "401":
 *         $ref: "#/components/responses/Unauthorized"
 *       "500":
 *         $ref: "#/components/responses/ServerError"
 *
 * /api/auth/me:
 *   get:
 *     tags:
 *       - Auth
 *     summary: Get the current user
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       "200":
 *         description: Current user retrieved
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/ApiSuccess"
 *       "401":
 *         $ref: "#/components/responses/Unauthorized"
 *       "500":
 *         $ref: "#/components/responses/ServerError"
 *
 * /api/auth/refresh:
 *   post:
 *     tags:
 *       - Auth
 *     summary: Refresh the access token
 *     description: Uses the refreshToken cookie and rotates it on success.
 *     responses:
 *       "200":
 *         description: Access token refreshed; refresh-token cookie is updated
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/ApiSuccess"
 *       "401":
 *         $ref: "#/components/responses/Unauthorized"
 *       "500":
 *         $ref: "#/components/responses/ServerError"
 *
 * /api/auth/logout:
 *   post:
 *     tags:
 *       - Auth
 *     summary: Log out
 *     description: Revokes the refresh token and clears its cookie.
 *     responses:
 *       "200":
 *         description: Logout successful
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/ApiSuccess"
 *       "500":
 *         $ref: "#/components/responses/ServerError"
 */
