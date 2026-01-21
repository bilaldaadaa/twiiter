import prisma from "@/lib/prisma"
import { register } from "@/lib/zod"
import { NextRequest, NextResponse } from "next/server"
import bcrypt from "bcrypt"
import { generateToken } from "@/lib/tokenconfig"
import { serialize } from "cookie"

export const POST = async (req: NextRequest) => {
    try {
        const { email, password, name } = await req.json()
        if (!email || !password || !name) {
            return NextResponse.json({ message: "Invaled Data" }, { status: 422 })
        }


        const zod = register.safeParse({ email, name, password })
        if (!zod.success) {
            return NextResponse.json({
                message: 'wrong in validate',
                errors: zod.error.flatten().fieldErrors
            })
        }


        const exists = await prisma.user.findFirst({ where: { email } })
        if (exists) {
            return NextResponse.json({
                message: 'email alreadey exist'
            })
        }
        const token = generateToken({ email, name, role: "VIEWER", id: 0 })


        const salt = await bcrypt.genSalt(10)
        const hashPassword = await bcrypt.hash(password, salt)

        const newUser = await prisma.user.create({
            data: {
                email, name, password: hashPassword, token
            }
        })
        if (!newUser) {
            return NextResponse.json({
                message: "user not found"
            }, { status: 404 })
        }
        const user = {
            name: newUser.name,
            email: newUser.email,
            role: newUser.role,
            token: newUser.token
        }

        const cookie = serialize("token", token, {
            secure: process.env.NODE_ENV == "production",
            path: '/',
            maxAge: 60 * 60 * 12,
            httpOnly: true,
            sameSite: "strict",
        })


        return NextResponse.json({
            message: "user new created", user

        }, { status: 201, headers: { "Set-Cookie": cookie } })

    } catch (error) {
        console.error(error)
        return NextResponse.json({
            message: "server error"
        })
    }
}