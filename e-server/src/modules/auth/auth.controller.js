import ApiResponse from "../../utils/apiResponse.js";
import wrapAsync from "../../utils/wrapAsync.js";
import AuthService from "./auth.services.js";
import TokenService from "./token.services.js";
import { guestSessionConfig } from "../../config/guestSession.config.js";

const refreshCookieName = "refreshToken";
const refreshCookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/api/auth",
};

class AuthController {
    static register = wrapAsync(async (req, res) => {
        const {
            user,
            accessToken,
            refreshRawToken,
            refreshTokenCookies,
            guestCartMerged,
        } = await AuthService.registerUser(
            req.body,
            req.cookies?.[guestSessionConfig.cookieName]
        );

        res.cookie(refreshCookieName, refreshRawToken, refreshTokenCookies);
        if (guestCartMerged) {
            res.clearCookie(
                guestSessionConfig.cookieName,
                guestSessionConfig.cookieOptions
            );
        }

        return res
            .status(201)
            .json(new ApiResponse(201, { user, accessToken }, "Registration successful"));
    });

    static login = wrapAsync(async (req, res) => {
        const { email, password } = req.body;
        const {
            user,
            accessToken,
            refreshRawToken,
            refreshTokenCookies,
            guestCartMerged,
        } = await AuthService.loginUser(
            email,
            password,
            req.cookies?.[guestSessionConfig.cookieName]
        );

        res.cookie(refreshCookieName, refreshRawToken, refreshTokenCookies);
        if (guestCartMerged) {
            res.clearCookie(
                guestSessionConfig.cookieName,
                guestSessionConfig.cookieOptions
            );
        }

        return res
            .status(200)
            .json(new ApiResponse(200, { user, accessToken }, "Login successful"));
    });

    static currentUser = (req, res) => {
        return res
            .status(200)
            .json(
                new ApiResponse(
                    200,
                    req.user.get({ plain: true }),
                    "Current user retrieved"
                )
            );
    };

    static refresh = wrapAsync(async (req, res) => {
        const {
            accessToken,
            refreshRawToken,
            refreshTokenCookies,
        } = await TokenService.refreshTokens(req.cookies?.[refreshCookieName]);

        res.cookie(refreshCookieName, refreshRawToken, refreshTokenCookies);

        return res
            .status(200)
            .json(new ApiResponse(200, { accessToken }, "Token refreshed"));
    });

    static logout = wrapAsync(async (req, res) => {
        await AuthService.logoutUser(req.cookies?.[refreshCookieName]);
        res.clearCookie(refreshCookieName, refreshCookieOptions);

        return res
            .status(200)
            .json(new ApiResponse(200, null, "Logout successful"));
    });
}

export default AuthController;
