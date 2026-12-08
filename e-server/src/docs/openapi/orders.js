/**
 * @openapi
 * /api/orders/create-order:
 *   post:
 *     tags:
 *       - Orders
 *     summary: Create an order from the current cart
 *     description: Supports signed-in customers and guest sessions.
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
 *               - customerName
 *               - customerEmail
 *               - customerContact
 *               - shippingAddress
 *               - paymentMethod
 *             properties:
 *               customerName:
 *                 type: string
 *                 minLength: 1
 *                 maxLength: 100
 *               customerEmail:
 *                 type: string
 *                 format: email
 *               customerContact:
 *                 type: string
 *                 minLength: 1
 *                 maxLength: 20
 *               shippingAddress:
 *                 type: object
 *                 required:
 *                   - addressLine1
 *                   - city
 *                   - postalCode
 *                   - country
 *                 properties:
 *                   addressLine1:
 *                     type: string
 *                     maxLength: 150
 *                   addressLine2:
 *                     type: string
 *                     maxLength: 150
 *                   city:
 *                     type: string
 *                     maxLength: 100
 *                   stateProvince:
 *                     type: string
 *                     maxLength: 100
 *                   postalCode:
 *                     type: string
 *                     maxLength: 20
 *                   country:
 *                     type: string
 *                     minLength: 2
 *                     maxLength: 100
 *               paymentMethod:
 *                 type: string
 *                 enum:
 *                   - cash_on_delivery
 *     responses:
 *       "201":
 *         description: Order created
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/ApiSuccess"
 *       "400":
 *         $ref: "#/components/responses/BadRequest"
 *       "401":
 *         $ref: "#/components/responses/Unauthorized"
 *       "429":
 *         $ref: "#/components/responses/TooManyRequests"
 *       "500":
 *         $ref: "#/components/responses/ServerError"
 *
 * /api/orders/admin/get-all-orders:
 *   get:
 *     tags:
 *       - Orders
 *     summary: List all orders for administration
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 20
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum:
 *             - pending
 *             - paid
 *             - processing
 *             - shipped
 *             - delivered
 *             - cancelled
 *     responses:
 *       "200":
 *         description: Orders retrieved
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/ApiSuccess"
 *       "400":
 *         $ref: "#/components/responses/BadRequest"
 *       "401":
 *         $ref: "#/components/responses/Unauthorized"
 *       "403":
 *         $ref: "#/components/responses/Forbidden"
 *       "500":
 *         $ref: "#/components/responses/ServerError"
 *
 * /api/orders/admin/get-order/{orderId}:
 *   get:
 *     tags:
 *       - Orders
 *     summary: Get an order for administration
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: orderId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       "200":
 *         description: Order retrieved
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/ApiSuccess"
 *       "401":
 *         $ref: "#/components/responses/Unauthorized"
 *       "403":
 *         $ref: "#/components/responses/Forbidden"
 *       "404":
 *         $ref: "#/components/responses/NotFound"
 *       "500":
 *         $ref: "#/components/responses/ServerError"
 *
 * /api/orders/admin/status/{orderId}:
 *   patch:
 *     tags:
 *       - Orders
 *     summary: Update an order's status
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: orderId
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
 *               - status
 *             properties:
 *               status:
 *                 type: string
 *                 enum:
 *                   - processing
 *                   - shipped
 *                   - delivered
 *                   - cancelled
 *               cancellationReason:
 *                 type: string
 *                 minLength: 1
 *                 maxLength: 500
 *     responses:
 *       "200":
 *         description: Order status updated
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/ApiSuccess"
 *       "400":
 *         $ref: "#/components/responses/BadRequest"
 *       "401":
 *         $ref: "#/components/responses/Unauthorized"
 *       "403":
 *         $ref: "#/components/responses/Forbidden"
 *       "404":
 *         $ref: "#/components/responses/NotFound"
 *       "409":
 *         $ref: "#/components/responses/Conflict"
 *       "500":
 *         $ref: "#/components/responses/ServerError"
 *
 * /api/orders/admin/collect-payment/{orderId}:
 *   patch:
 *     tags:
 *       - Orders
 *     summary: Mark cash-on-delivery payment as collected
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: orderId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       "200":
 *         description: COD payment collected
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/ApiSuccess"
 *       "401":
 *         $ref: "#/components/responses/Unauthorized"
 *       "403":
 *         $ref: "#/components/responses/Forbidden"
 *       "404":
 *         $ref: "#/components/responses/NotFound"
 *       "409":
 *         $ref: "#/components/responses/Conflict"
 *       "500":
 *         $ref: "#/components/responses/ServerError"
 *
 * /api/orders/customer-orders:
 *   get:
 *     tags:
 *       - Orders
 *     summary: List the current customer's orders
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 20
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum:
 *             - pending
 *             - paid
 *             - processing
 *             - shipped
 *             - delivered
 *             - cancelled
 *     responses:
 *       "200":
 *         description: Customer orders retrieved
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
 * /api/orders/customer-order/{orderId}:
 *   get:
 *     tags:
 *       - Orders
 *     summary: Get a customer order
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: orderId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       "200":
 *         description: Customer order retrieved
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/ApiSuccess"
 *       "401":
 *         $ref: "#/components/responses/Unauthorized"
 *       "404":
 *         $ref: "#/components/responses/NotFound"
 *       "500":
 *         $ref: "#/components/responses/ServerError"
 */
