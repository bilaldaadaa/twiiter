import prisma from "@/lib/prisma"
import { login } from "@/lib/zod"
import { authenticateAndAuthorize } from "@/middleware/authenticateAndAuthorize"
import { NextRequest, NextResponse } from "next/server"
import bcrypt from "bcrypt"
import { JwtPayload } from "jsonwebtoken"
import { generateToken } from "@/lib/tokenconfig"
export const GET = async (req: NextRequest) => {
    const user = await authenticateAndAuthorize(req, ["ADMIN"])
    if (!user) {
        return NextResponse.json({ message: "unAuthrized or forbidden" }, { status: 403 })
    }

    try {
        const user = await prisma.user.findMany({
            orderBy: { createdAt: "desc" }, select: {
                id: true,
                name: true,
                role: true,
                email: true,
                createdAt: true
            }
        })
        return NextResponse.json({
            user, message: "all user"
        })
    } catch (error) {
        console.error(error)
        return NextResponse.json({
            message: 'server error'
        }, { status: 500 })
    }
}

export const POST = async (req: NextRequest) => {
    const user = await authenticateAndAuthorize(req, ['ADMIN'])
    if (!user) {
        return NextResponse.json({ message: "unAuthrized or forbidden" }, { status: 403 })
    }
    try {
        const { name, email, password, role } = await req.json()
        if (!name || !email || !password || !role) {
            return NextResponse.json({
                message: "Invaled Data"
            })
        }
        const zod = login.safeParse({ name, email, password })
        if (!zod.success) {
            return NextResponse.json({
                message: 'validations error'
            })
        }
        const existingUser = await prisma.user.findFirst({ where: { email } })
        if (existingUser) {
            return NextResponse.json({
                message: "email is already exisit"
            })
        }
        const hashedPassword = await bcrypt.hash(password, 10)
        const JwtPayload: JwtPayload = {
            id: 0,
            name,
            email,
            role: role || "VIEWER"
        }
        const token = generateToken(JwtPayload)
        const newUser = await prisma.user.create({
            data: {
                name, email, password: hashedPassword, token, role,
            }
        })
        const user = {
            id: newUser.id,
            name: newUser.name,
            email: newUser.email,
            role: newUser.role,
            token: newUser.token
        }

        return NextResponse.json({ user, message: "user create" }, { status: 201 })
    } catch (error) {
        console.error(error)
        return NextResponse.json({
            message: "server error"
        })
    }
}