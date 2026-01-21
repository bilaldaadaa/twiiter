import { NextResponse } from "next/server"

export const GET = () => {
    try {
        return NextResponse.json({
            message: "server work"
        })
    } catch (error) {
        console.error(error)
        return NextResponse.json({
            message: "server error"
        }, {
            status: 500
        })
    }
}