import prisma from "@/lib/prisma"
import { verifyToken } from "@/lib/tokenconfig"
import { authenticateAndAuthorize } from "@/middleware/authenticateAndAuthorize"
import { cookies } from "next/headers"
import { NextRequest, NextResponse } from "next/server"

interface Props {
    parmas: Promise<{ id: string }>
}



export const GET = async (req: NextRequest, { parmas }: Props) => {
    try {
        const { id } = await parmas
        const userId = parseInt(id)

        const cookieToken = await cookies()
        const token = cookieToken.get("token")?.value as string
        if (!token) {
            return NextResponse.json({
                message: "Tokne is missing"
            })
        }
        const userFromToken = verifyToken(token)
        if (!userFromToken) {
            return NextResponse.json({
                message: " Invaled or exptired Token "
            })
        }
        const user = await prisma.user.findUnique({ where: { id: userId }, include: { _count: true, tweets: true } })
        if (!user) {
            return NextResponse.json({
                message: "user not found "
            }, { status: 404 })
        }

        if (userFromToken.id !== user.id || userFromToken.role !== "ADMIN") {
            return NextResponse.json({
                message: 'Access denied: Not authorized',
            }, { status: 403 })
        }
        return NextResponse.json({
            message: "user found sec"
        }, { status: 200 })
    } catch (error) {
        console.error(error)
        return NextResponse.json({
            message: "server error"
        }, {
            status: 500
        })
    }
}

export const DELETE = async (req: NextRequest, { parmas }: Props) => {
    try {
        const admin = await authenticateAndAuthorize(req, ["ADMIN"])
        const cookie = await cookies()
        const token = cookie.get("token")?.value as string

        if (!token && !admin) {
            return NextResponse.json(
                { message: 'Unauthorized or forbidden' },
                { status: 403 })
        }
        let userToken = null
        if (!admin) {
            userToken = verifyToken(token)
            if (!userToken) {
                return NextResponse.json(
                    { message: 'Invalid or expired token' },
                    { status: 403 }
                )
            }
        }
        const { id } = await parmas
        const userId = parseInt(id)
        const user = await prisma.user.findUnique({ where: { id: userId } })
        if (!user) {
            return NextResponse.json({
                message: 'user not found'
            }, { status: 404 })
        }
        if (!admin && userToken?.id !== user.id) {
            return NextResponse.json(
                { message: "Forbidden: You can only delete your own account" },
                { status: 403 }
            );
        }

        await prisma.user.delete({ where: { id: userId } })


        return NextResponse.json({
            message: "user delelted suc"
        })
    } catch (error) {
        console.error(error)
        return NextResponse.json({
            message: "server error"
        })
    }
}

