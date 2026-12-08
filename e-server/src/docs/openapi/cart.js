/**
 * @openapi
 * /api/cart/get-cart:
 *   get:
 *     tags:
 *       - Cart
 *     summary: Get the current cart
 *     description: Works for a signed-in user or a guest session.
 *     security:
 *       - bearerAuth: []
 *       - {}
 *     responses:
 *       "200":
 *         description: Cart retrieved
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/ApiSuccess"
 *       "401":
 *         $ref: "#/components/responses/Unauthorized"
 *       "500":
 *         $ref: "#/components/responses/ServerError"
 *
 * /api/cart/items/add-item:
 *   post:
 *     tags:
 *       - Cart
 *     summary: Add a variant to the cart
 *     description: Works for a signed-in user or a guest session.
 *     security:
 *       - bearerAuth: []
 *       - {}
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - productVariantId
 *             properties:
 *               productVariantId:
 *                 type: string
 *                 format: uuid
 *               quantity:
 *                 type: integer
 *                 minimum: 1
 *                 default: 1
 *     responses:
 *       "200":
 *         description: Cart item added
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/ApiSuccess"
 *       "400":
 *         $ref: "#/components/responses/BadRequest"
 *       "401":
 *         $ref: "#/components/responses/Unauthorized"
 *       "404":
 *         $ref: "#/components/responses/NotFound"
 *       "500":
 *         $ref: "#/components/responses/ServerError"
 *
 * /api/cart/items/update-quantity/{cartItemId}:
 *   patch:
 *     tags:
 *       - Cart
 *     summary: Update a cart item's quantity
 *     description: Works for a signed-in user or a guest session.
 *     security:
 *       - bearerAuth: []
 *       - {}
 *     parameters:
 *       - in: path
 *         name: cartItemId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - quantity
 *             properties:
 *               quantity:
 *                 type: integer
 *                 minimum: 1
 *     responses:
 *       "200":
 *         description: Cart item quantity updated
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/ApiSuccess"
 *       "400":
 *         $ref: "#/components/responses/BadRequest"
 *       "401":
 *         $ref: "#/components/responses/Unauthorized"
 *       "404":
 *         $ref: "#/components/responses/NotFound"
 *       "500":
 *         $ref: "#/components/responses/ServerError"
 *
 * /api/cart/items/remove-item/{cartItemId}:
 *   delete:
 *     tags:
 *       - Cart
 *     summary: Remove an item from the cart
 *     description: Works for a signed-in user or a guest session.
 *     security:
 *       - bearerAuth: []
 *       - {}
 *     parameters:
 *       - in: path
 *         name: cartItemId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       "200":
 *         description: Cart item removed
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/ApiSuccess"
 *       "400":
 *         $ref: "#/components/responses/BadRequest"
 *       "401":
 *         $ref: "#/components/responses/Unauthorized"
 *       "404":
 *         $ref: "#/components/responses/NotFound"
 *       "500":
 *         $ref: "#/components/responses/ServerError"
 *
 * /api/cart/clear-cart:
 *   delete:
 *     tags:
 *       - Cart
 *     summary: Clear the current cart
 *     description: Works for a signed-in user or a guest session.
 *     security:
 *       - bearerAuth: []
 *       - {}
 *     responses:
 *       "200":
 *         description: Cart cleared
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/ApiSuccess"
 *       "401":
 *         $ref: "#/components/responses/Unauthorized"
 *       "500":
 *         $ref: "#/components/responses/ServerError"
 */
