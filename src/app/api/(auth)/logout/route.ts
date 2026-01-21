import { NextRequest, NextResponse } from "next/server"
import { serialize } from "cookie"

export const GET = async (req: NextRequest) => {
    try {
        const token = req.cookies.get("token")

        if (!token) {
            return NextResponse.json({ message: "you are not login :(" }, { status: 200 })
        }


        const cookie = serialize("token", "", {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            maxAge: 0,
            path: "/",
            sameSite: "strict"
        })

        return NextResponse.json({
            message: "logout successful"
        }, {
            status: 200,
            headers: { "set-cookie": cookie }
        })
    } catch (error) {
        console.error(error)
        return NextResponse.json({
            message: "server error"
        }, { status: 500 })
    }
}