import prisma from "@/lib/prisma"
import { authenticateAndAuthorize } from "@/middleware/authenticateAndAuthorize"
import { NextRequest, NextResponse } from "next/server"
import fs from "fs"
import path from "path"

interface Props {
    params: Promise<{ id: string }>
}

export const GET = async (req: NextRequest, { params }: Props) => {
    const user = await authenticateAndAuthorize(req, ["ADMIN", 'EDITOR'])
    if (!user) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }
    try {
        const { id } = await params
        const tweetId = parseInt(id)
        console.log(id)
        const tweet = await prisma.tweet.findUnique({ where: { id: tweetId } })
        if (!tweet) {
            return NextResponse.json({
                message: 'tweet notfound'
            }, { status: 404 })
        }
        return NextResponse.json({
            tweet,
            message: `tweet number ${id}`
        }, { status: 200 })

    } catch (error) {
        console.error(error)
        return NextResponse.json({
            message: "server error"
        }, { status: 500 })
    }
}

export const DELELTE = async (req: NextRequest, { params }: Props) => {
    const user = await authenticateAndAuthorize(req, ["ADMIN", 'EDITOR'])
    if (!user) {
        return NextResponse.json({
            message: "ForBidden"
        }, {
            status: 403
        })
    }
    try {
        const { id } = await params
        const tweetId = parseInt(id)
        const tweet = await prisma.tweet.delete({ where: { id: tweetId } })
        if (!tweet) {
            return NextResponse.json({
                message: 'item not found'
            }, { status: 404 })
        }

        return NextResponse.json({
            tweet,
            message: 'item delete sec'
        }, { status: 201 })

    } catch (error) {
        console.error(error)
        return NextResponse.json({
            message: 'server Error'
        })
    }
}

export const PUT = async (req: NextRequest, { params }: Props) => {
    const user = await authenticateAndAuthorize(req, ["ADMIN", "EDITOR"])
    if (!user) {
        return NextResponse.json({
            message: "ForBidden"
        }, {
            status: 403
        })
    }
    try {
        const { id } = await params
        const tweetId = parseInt(id)

        const contentType = req.headers.get("content-type") || ''
        if (!contentType.includes('multipart/form-data')) {
            return NextResponse.json({ message: "Invaled Content Type" }, { status: 400 })
        }


        const formData = await req.formData()
        const newTweet = formData.get("newTweet")?.toString()
        const newImage = formData.get("newImage") as File


        if (!newImage || !newTweet) {
            return NextResponse.json({
                message: 'Invaled Data'
            }, { status: 422 })
        }
        const isTweet = await prisma.tweet.findFirst({ where: { id: tweetId } })
        if (!isTweet) {
            return NextResponse.json({
                message: "notfound"
            }, {
                status: 404
            })
        }
        const imageSize = 2 * 1024 * 1024
        const imageType = ["image/png", 'image/jpeg']
        if (newImage) {
            if (!imageType.includes(newImage.type)) {
                return NextResponse.json({
                    message: `Invalid file type. Allowed types: ${imageType.join(', ')}`
                }, { status: 400 })
            }
            if (newImage.size > imageSize) {
                return NextResponse.json({
                    message: `the size it is more than allowed ${imageSize / 1024 / 1024} MB`
                }, { status: 400 })
            }
            const uploadedDir = path.join(process.cwd(), "/public/uploded")
            if (!fs.existsSync(uploadedDir)) {
                fs.mkdirSync(uploadedDir, { recursive: true })
            }

            const fileName = `${Date.now()}_ ${newImage.name.trim()}`
            const filePath = path.join(uploadedDir, fileName)
            const buffer = Buffer.from(await newImage.arrayBuffer())
            fs.writeFileSync(filePath, new Uint8Array(buffer))
            await prisma.tweet.update({
                data: { imageUrl: `/uploads/${fileName}` },
                where: { id: tweetId },
            })
        }
        if (newTweet) {
            await prisma.tweet.update({
                data: { tweet: newTweet },
                where: { id: tweetId },
            })
        }
        const updatedTweet = await prisma.tweet.findFirst({
            where: { id: tweetId }
        })
        if (!updatedTweet) {
            return NextResponse.json({
                message: "notfound"
            }, {
                status: 404
            })
        }
        return NextResponse.json({ mesage: updatedTweet }, { status: 200 })
    } catch (error) {
        console.error(error)
        return NextResponse.json({
            message: "server error"
        })
    }
}