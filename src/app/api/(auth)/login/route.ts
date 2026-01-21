import prisma from "@/lib/prisma"
import { login } from "@/lib/zod"
import { NextRequest, NextResponse } from "next/server"
import bcrypt from "bcrypt"
import { generateToken } from "@/lib/tokenconfig"
import { serialize } from "cookie"



export const POST = async (req: NextRequest) => {
    try {
        const { password, email } = await req.json()


        if (!password || !email) {
            return NextResponse.json({
                message: 'Invaled Data'
            })
        }


        const zod = login.safeParse({ email, password })
        if (!zod.success) {
            return NextResponse.json({
                message: "validations error",
                error: zod.error.flatten().fieldErrors
            }, { status: 400 })
        }


        const exists = await prisma.user.findFirst({ where: { email } })
        if (!exists) {
            return NextResponse.json({ message: "email is not found " }, { status: 404 })
        }


        const isPassword = await bcrypt.compare(password, exists.password)
        if (!isPassword) {
            return NextResponse.json({
                message: "password is incoorect"
            })
        }


        const newtoken = generateToken({
            email: exists.email, role: exists.role, name: exists.name, id: exists.id
        })


        await prisma.user.update({ where: { id: exists.id }, data: { token: newtoken } })
        const cookie = serialize("token", newtoken, {
            secure: process.env.NODE_ENV == "production",
            path: '/',
            maxAge: 60 * 60 * 12,
            httpOnly: true,
            sameSite: "strict"
        })


        const user = {
            name: exists.name,
            email: exists.email,
            isAdmin: exists.role,
            token: newtoken
        }
        if (!user) {
            return NextResponse.json({
                message: 'user not found'
            })
        }
        return NextResponse.json({ user, message: "login sucsefly" }, {
            status: 200,
            headers: { "Set-Cookie": cookie }
        })


    } catch (error) {
        console.error(error)
        return NextResponse.json({ message: "server error" }, { status: 500 })
    }
}