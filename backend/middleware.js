import express from "express"
import { JWT_SECRET } from "./config.js";
import jwt from "jsonwebtoken"

const authMiddleware = (req, res, next) => {

    // We never authenticate OPTIONS requests
    if (req.method === "OPTIONS") {
        return next();
    }
    
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(403).json({
            message: "Token not received"
        })
    }

    const token = authHeader.split(' ')[1];

    try {
        const decoded = jwt.verify(token, JWT_SECRET)
        if (decoded.userId) {
            req.userId = decoded.userId
            next()
        } else {
            return res.status(403).json({
                message: "token not verified"
            })
        }
    }
    catch (err) {
        return res.status(403).json({
            message: "You reached here",
            error: err
        })
    }
}

export { authMiddleware }