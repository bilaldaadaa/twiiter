import prisma from "@/lib/prisma"
import { verifyToken } from "@/lib/tokenconfig"
import { NextRequest, NextResponse } from "next/server"
interface Props {
    params: Promise<{ id: String }>
}
export const GET = async (req: NextRequest, { params }: Props) => {
    try {
        const { id } = await params
        const user = await prisma.user.findUnique({
            where: { id: +id },
            select: {
                email: true,
                name: true,
                token: true,
                id: true,
                createdAt: true
            }
        })
        if (!user) {
            return NextResponse.json({
                message: 'user not found'
            })
        }
        const verfiy = verifyToken(user.token)
        if (verfiy == null || verfiy.email != user.email) {
            return NextResponse.json({
                message: " you are not allowed , access denied"
            }, { status: 403 })
        }
        return NextResponse.json({
            user
        }, { status: 200 })

    } catch (error) {
        console.error(error)
        return NextResponse.json({
            message: "Server Error"
        })
    }
}
