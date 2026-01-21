import { JwtPayload } from "jsonwebtoken";
import jwt from "jsonwebtoken"




export const generateToken = (payload: JwtPayload) => {
    const privateKey = process.env.TOKEN_SECRET as string
    const token = jwt.sign(payload, privateKey, {
        expiresIn: "12h"
    })

    return token
}

export const verifyToken = (token: string | null): JwtPayload | null => {
    try {
        if (!token) return null

        const privateKey = process.env.TOKEN_SECRET as string 
        const userPayload = jwt.verify(token, privateKey) as JwtPayload
        return userPayload
    } catch (error) {
        return null;
    }
}