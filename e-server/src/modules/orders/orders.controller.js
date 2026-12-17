import ApiResponse from "../../utils/apiResponse.js";
import wrapAsync from "../../utils/wrapAsync.js";
import GuestSessionService from "../cart/guest-session.services.js";
import { guestSessionConfig } from "../../config/guestSession.config.js";
import OrderService from "./orders.services.js";

class OrderController {
    static #getCartOwner = async (req, res) => {
        if (req.user) {
            return { userId: req.user.id, guestSessionId: null };
        }

        const rawToken = req.cookies?.[guestSessionConfig.cookieName];
        const activeSession =
            (await GuestSessionService.refreshActiveSession(rawToken)) ??
            (await GuestSessionService.createSession());

        res.cookie(guestSessionConfig.cookieName, activeSession.rawToken, {
            ...guestSessionConfig.cookieOptions,
            maxAge: guestSessionConfig.ttlMs,
        });

        return {
            userId: null,
            guestSessionId: activeSession.session.id,
        };
    };

    static createOrder = wrapAsync(async (req, res) => {
        const owner = await OrderController.#getCartOwner(req, res);
        const order = await OrderService.createOrder(owner, req.body);

        return res
            .status(201)
            .json(new ApiResponse(201, order, "Order created"));
    });

    static getCustomerOrders = wrapAsync(async (req, res) => {
        const result = await OrderService.getCustomerOrders(
            req.user.id,
            req.query
        );

        return res
            .status(200)
            .json(new ApiResponse(200, result.orders, "Orders retrieved", result.pagination));
    });

    static getCustomerOrder = wrapAsync(async (req, res) => {
        const order = await OrderService.getCustomerOrder(
            req.user.id,
            req.params.orderId
        );

        return res
            .status(200)
            .json(new ApiResponse(200, order, "Order retrieved"));
    });

    static getAdminOrders = wrapAsync(async (req, res) => {
        const result = await OrderService.getAdminOrders(req.query);

        return res
            .status(200)
            .json(new ApiResponse(200, result.orders, "Orders retrieved", result.pagination));
    });

    static getAdminOrder = wrapAsync(async (req, res) => {
        const order = await OrderService.getAdminOrder(req.params.orderId);

        return res
            .status(200)
            .json(new ApiResponse(200, order, "Order retrieved"));
    });

    static updateOrderStatus = wrapAsync(async (req, res) => {
        const { status, cancellationReason } = req.body;
        const order = await OrderService.updateOrderStatus(
            req.params.orderId,
            status,
            cancellationReason
        );

        return res
            .status(200)
            .json(new ApiResponse(200, order, "Order status updated"));
    });

    static collectCashOnDeliveryPayment = wrapAsync(async (req, res) => {
        const order = await OrderService.collectCashOnDeliveryPayment(
            req.params.orderId
        );

        return res
            .status(200)
            .json(new ApiResponse(200, order, "COD payment collected"));
    });
}

export default OrderController;
