import ApiResponse from "../../utils/apiResponse.js";
import wrapAsync from "../../utils/wrapAsync.js";
import CartService from "./cart.services.js";
import GuestSessionService, {
    guestSessionCookieName,
    guestSessionCookieOptions,
    guestSessionTtlMs,
} from "./guest-session.services.js";

const resolveCartOwner = async (req, res) => {
    if (req.user) {
        return { userId: req.user.id, guestSessionId: null };
    }

    const rawToken = req.cookies?.[guestSessionCookieName];
    let activeSession =
        await GuestSessionService.refreshActiveSession(rawToken);
    if (!activeSession) {
        activeSession = await GuestSessionService.createSession();
    }

    res.cookie(guestSessionCookieName, activeSession.rawToken, {
        ...guestSessionCookieOptions,
        maxAge: guestSessionTtlMs,
    });

    return {
        userId: null,
        guestSessionId: activeSession.session.id,
    };
};

class CartController {
    static getCart = wrapAsync(async (req, res) => {
        const owner = await resolveCartOwner(req, res);
        const items = await CartService.getCart(owner);

        return res
            .status(200)
            .json(new ApiResponse(200, items, "Cart retrieved"));
    });

    static addItem = wrapAsync(async (req, res) => {
        const { productVariantId, quantity } = req.body;
        const owner = await resolveCartOwner(req, res);
        const item = await CartService.addItem(owner, {
            productVariantId,
            quantity,
        });

        return res
            .status(200)
            .json(new ApiResponse(200, item, "Cart item added"));
    });

    static updateItemQuantity = wrapAsync(async (req, res) => {
        const { cartItemId } = req.params;
        const { quantity } = req.body;
        const owner = await resolveCartOwner(req, res);
        const item = await CartService.updateItemQuantity(
            owner,
            cartItemId,
            quantity
        );

        return res
            .status(200)
            .json(new ApiResponse(200, item, "Cart item quantity updated"));
    });

    static removeItem = wrapAsync(async (req, res) => {
        const { cartItemId } = req.params;
        const owner = await resolveCartOwner(req, res);
        await CartService.removeItem(owner, cartItemId);

        return res
            .status(200)
            .json(new ApiResponse(200, null, "Cart item removed"));
    });

    static clearCart = wrapAsync(async (req, res) => {
        const owner = await resolveCartOwner(req, res);
        const removedCount = await CartService.clearCart(owner);

        return res
            .status(200)
            .json(
                new ApiResponse(200, { removedCount }, "Cart cleared")
            );
    });
}

export default CartController;
