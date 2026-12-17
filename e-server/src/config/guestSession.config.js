// config/guestSession.config.js
export const guestSessionConfig = {
  cookieName: "guestCartSession",
  ttlMs: 3 * 24 * 60 * 60 * 1000, // 3 days
  cookieOptions: {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/api",
  },
};