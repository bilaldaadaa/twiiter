import prisma from "@/lib/prisma";
import { authenticateAndAuthorize } from "@/middleware/authenticateAndAuthorize";
import { NextRequest, NextResponse } from "next/server";
import path from "path";
import { URL } from "url";
import fs from 'fs'

export const GET = async (req: NextRequest) => {
    try {
        const { searchParams } = new URL(req.url)
        const search = searchParams.get("search") || ''
        const twwets = await prisma.tweet.findMany({
            where: { tweet: { contains: search, mode: "insensitive" } },
            orderBy: { createdAt: "desc" },
            include: {
                user: {
                    select: {
                        id: true,
                        name: true,
                        email: true
                    }
                }
            }
        })

        return NextResponse.json({
            data: twwets,
            message: 'all tweets'
        }, { status: 201 })
    } catch (error) {
        console.error(error)
        return NextResponse.json({
            message: "server error"
        }, { status: 500 })
    }
}

export const POST = async (req: NextRequest) => {
    try {
        const userPayload = await authenticateAndAuthorize(req, ["ADMIN", "EDITOR"])
        if (!userPayload) {
            return NextResponse.json({ error: "Forbidden" }, { status: 403 })
        }
        const uploadedDir = path.join(process.cwd(), "/public/image")
        const allowedTypes = ['image/jpeg', 'image/png']
        const maxFileSize = 2 * 1024 * 1024
        if (!fs.existsSync(uploadedDir)) {
            fs.mkdirSync(uploadedDir, { recursive: true })
        }
        const formData = await req.formData()
        const imageFile = formData.get('image') as File
        const tweet = formData.get("tweet")?.toString()
        const userId = parseInt(formData.get('userId')?.toString() || '')
        if (!imageFile || !tweet || !userId) {
            return NextResponse.json({
                message: "Invaled Data"
            }, { status: 422 })
        }
        if (!allowedTypes.includes(imageFile.type)) {
            return NextResponse.json({
                message: `Invaled File Type . Allowed types : ${allowedTypes.join(',')}`
            }, { status: 400 })
        }
        if (imageFile.size > maxFileSize) {
            return NextResponse.json({
                message: `File size exceeds the limit of ${maxFileSize / 1024 / 1024} mb`
            })
        }
        const fileName = `${Date.now()}_${imageFile.name}`
        const filePath = path.join(uploadedDir, fileName)

        const buffer = Buffer.from(await imageFile.arrayBuffer())
        fs.writeFileSync(filePath, new Uint8Array(buffer))

        const createdTweet = await prisma.tweet.create({
            data: {
                tweet: tweet,
                imageUrl: `/uploads/${fileName}`,
                userId: userId
            }
        })
        if (!createdTweet) {
            return NextResponse.json({
                message: "tweet didn't creaet"
            }, { status: 400 })
        }
        return NextResponse.json({
            createdTweet,
            message: " tweets create sec"
        }, { status: 200 })


    } catch (error) {
        console.error(error)
        return NextResponse.json({ message: "server error" })
    }
}