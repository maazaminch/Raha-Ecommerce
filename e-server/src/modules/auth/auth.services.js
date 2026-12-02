import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import { UniqueConstraintError } from "sequelize";
import { RefreshToken, User } from "../../models/index.js";
import ApiError from "../../utils/apiError.js";
import CartService from "../cart/cart.services.js";
import TokenService from "./token.services.js";

class AuthService {
    static registerUser = async (data, guestSessionToken) => {
        const { name, email, password, contact } = data;

        const existingUser = await User.findOne({ where: { email } });
        if (existingUser) {
            throw new ApiError(409, "Email already exists");
        }

        if (contact) {
            const existingContact = await User.findOne({ where: { contact } });
            if (existingContact) {
                throw new ApiError(409, "Contact already exists");
            }
        }

        const hashedPassword = await bcrypt.hash(password, 12);
        let user;
        try {
            user = await User.create({
                name,
                email,
                contact,
                password: hashedPassword,
            });
        } catch (error) {
            if (error instanceof UniqueConstraintError) {
                const fields = Object.keys(error.fields ?? {});
                const constraint = error.original?.constraint ?? "";

                if (fields.includes("email") || constraint.includes("email")) {
                    throw new ApiError(409, "Email already exists");
                }
                if (
                    fields.includes("contact") ||
                    constraint.includes("contact")
                ) {
                    throw new ApiError(409, "Contact already exists");
                }
                throw new ApiError(409, "Email or contact already exists");
            }
            throw error;
        }

        const guestCartMerged =
            user.role === "user"
                ? await CartService.mergeGuestCart(user.id, guestSessionToken)
                : false;
        const accessToken = TokenService.generateAccessToken(user);
        const { refreshRawToken, refreshTokenCookies } =
            await TokenService.generateRefreshToken(user.id);

        const safeUser = user.get({ plain: true });
        delete safeUser.password;

        return {
            user: safeUser,
            accessToken,
            refreshRawToken,
            refreshTokenCookies,
            guestCartMerged,
        };
    };

    static loginUser = async (email, password, guestSessionToken) => {
        const user = await User.findOne({ where: { email } });
        if (!user) {
            throw new ApiError(400, "User not found");
        }

        const isPasswordValid = await bcrypt.compare(password, user.password);
        if (!isPasswordValid) {
            throw new ApiError(400, "Invalid password");
        }

        const guestCartMerged =
            user.role === "user"
                ? await CartService.mergeGuestCart(user.id, guestSessionToken)
                : false;
        const accessToken = TokenService.generateAccessToken(user);
        const { refreshRawToken, refreshTokenCookies } =
            await TokenService.generateRefreshToken(user.id);

        const safeUser = user.get({ plain: true });
        delete safeUser.password;

        return {
            user: safeUser,
            accessToken,
            refreshRawToken,
            refreshTokenCookies,
            guestCartMerged,
        };
    };

    static logoutUser = async (rawToken) => {
        if (!rawToken) {
            throw new ApiError(400, "Refresh token is required");
        }

        const tokenHash = crypto
            .createHash("sha256")
            .update(rawToken)
            .digest("hex");
        const existingToken = await RefreshToken.findOne({
            where: { tokenHash },
        });

        if (existingToken) {
            await RefreshToken.update(
                { revokedAt: new Date() },
                { where: { id: existingToken.id, revokedAt: null } }
            );
        }

        return true;
    };
}

export default AuthService;
