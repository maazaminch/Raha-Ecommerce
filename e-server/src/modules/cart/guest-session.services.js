import crypto from "node:crypto";
import { Op } from "sequelize";
import { GuestSession } from "../../models/index.js";

export const guestSessionCookieName = "guestCartSession";
export const guestSessionTtlMs = 3 * 24 * 60 * 60 * 1000;
export const guestSessionCookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/api",
};

const hashToken = (token) =>
    crypto.createHash("sha256").update(token).digest("hex");

class GuestSessionService {
    static findActiveSession = async (rawToken, transaction) => {
        if (typeof rawToken !== "string" || !/^[a-f0-9]{64}$/i.test(rawToken)) {
            return null;
        }

        return GuestSession.findOne({
            where: {
                tokenHash: hashToken(rawToken),
                expiresAt: { [Op.gt]: new Date() },
            },
            transaction,
            ...(transaction ? { lock: transaction.LOCK.UPDATE } : {}),
        });
    };

    static refreshActiveSession = async (rawToken) => {
        const session = await GuestSessionService.findActiveSession(rawToken);
        if (!session) {
            return null;
        }

        await session.update({
            expiresAt: new Date(Date.now() + guestSessionTtlMs),
        });

        return { session, rawToken };
    };

    static createSession = async () => {
        const rawToken = crypto.randomBytes(32).toString("hex");
        const session = await GuestSession.create({
            tokenHash: hashToken(rawToken),
            expiresAt: new Date(Date.now() + guestSessionTtlMs),
        });

        return { session, rawToken };
    };

    static cleanupExpiredSessions = async () =>
        GuestSession.destroy({
            where: { expiresAt: { [Op.lte]: new Date() } },
        });
}

export default GuestSessionService;
