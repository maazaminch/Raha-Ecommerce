import jwt from 'jsonwebtoken'
import crypto from 'node:crypto'
import ms from 'ms'
import { RefreshToken, User } from '../../models/index.js'
import ApiError from '../../utils/apiError.js'

const hashToken = (token) =>
  crypto.createHash('sha256').update(token).digest('hex') // 64 chars, matches STRING(64)

class TokenService {
  static generateAccessToken = (user) => {
    return jwt.sign(
      { id: user.id, role: user.role },
      process.env.JWT_ACCESS_SECRET,
      { algorithm: 'HS256', expiresIn: process.env.ACCESS_TOKEN_TTL }
    )
  }

  static generateRefreshToken = async (userId, familyId = crypto.randomUUID()) => {
    const rawToken = crypto.randomBytes(32).toString('hex')
    const refreshTokenTTL = ms(process.env.REFRESH_TOKEN_TTL)

    if (!Number.isFinite(refreshTokenTTL) || refreshTokenTTL <= 0) {
      throw new Error('REFRESH_TOKEN_TTL must be a positive duration')
    }

    const refreshTokenCookies = {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/api/auth',
      maxAge: refreshTokenTTL,
    }

    await RefreshToken.create({
      userId,
      tokenHash: hashToken(rawToken),
      familyId,
      expiresAt: new Date(Date.now() + refreshTokenTTL),
    })

    return { refreshRawToken: rawToken, refreshTokenCookies }
  }

  static refreshTokens = async (rawToken) => {
    if (typeof rawToken !== 'string' || rawToken.length === 0) {
      throw new ApiError(401, 'Invalid refresh token')
    }

    const existingToken = await RefreshToken.findOne({
      where: { tokenHash: hashToken(rawToken) },
    })
    if (!existingToken) {
      throw new ApiError(401, 'Invalid refresh token')
    }

    if (existingToken.expiresAt < new Date()) {
      await RefreshToken.destroy({ where: { familyId: existingToken.familyId } })
      throw new ApiError(401, 'Refresh token expired')
    }

    if (existingToken.revokedAt) {
      await RefreshToken.destroy({ where: { familyId: existingToken.familyId } })
      throw new ApiError(401, 'Refresh token has already been used or revoked')
    }

    const user = await User.findByPk(existingToken.userId)
    if (!user) {
      throw new ApiError(404, 'User not found')
    }

    // atomic claim: only one request can flip revokedAt from null
    const [claimedCount] = await RefreshToken.update(
      { revokedAt: new Date() },
      { where: { id: existingToken.id, revokedAt: null } }
    )
    if (claimedCount === 0) {
      await RefreshToken.destroy({ where: { familyId: existingToken.familyId } })
      throw new ApiError(401, 'Refresh token has already been used')
    }

    const accessToken = TokenService.generateAccessToken(user)

    const { refreshRawToken, refreshTokenCookies } =
      await TokenService.generateRefreshToken(user.id, existingToken.familyId)

    return { accessToken, refreshRawToken, refreshTokenCookies }
  }
}

export default TokenService