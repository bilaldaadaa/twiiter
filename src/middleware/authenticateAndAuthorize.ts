import { verifyToken } from "@/lib/tokenconfig";
import { JwtPayload } from "jsonwebtoken";
import { cookies } from "next/headers";

export const authenticateAndAuthorize = async (req: Request, allowedRoles: string[]): Promise<JwtPayload | undefined | null> => {
    try {
        const cookie = await cookies()
        const cookieGet = cookie.get('token')?.value
        if (!cookieGet) {
            console.error("no jwt token found ")
            return null
        }

        const userPayload = verifyToken(cookieGet)
        if (!userPayload) {
            console.error("Invaled or expired token")
            return null
        }

        if (!allowedRoles.includes(userPayload.role)) {
            console.error("forbidden: User role is not authorized", { userRole: userPayload.role, allowedRoles })
            return null
        }
        return userPayload
    } catch (error) {
        console.error(error)
    }
}