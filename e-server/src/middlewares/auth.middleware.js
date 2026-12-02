import jwt from "jsonwebtoken";
import ApiError from "../utils/apiError.js";
import { User } from "../models/index.js";


export const verifyAccessToken = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        const token = authHeader && authHeader.split(' ')[1];
        if(!token) throw new ApiError(401, 'Access Token not found')

        const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET)
        if(!decoded) {
            throw new ApiError(401, 'Invalid token')
        }

        const user = await User.findByPk(decoded.id, {
            attributes: { exclude: ['password']}
        })
        if(!user) throw new ApiError(404, 'User not found')
            
        req.user = user
        next()    
    } catch (error) {
        if (error instanceof jwt.JsonWebTokenError ||
            error instanceof jwt.TokenExpiredError ||
            error instanceof jwt.NotBeforeError) {
            throw new ApiError(401, 'Invalid or expire token')
        }

        next(error);
    }

}