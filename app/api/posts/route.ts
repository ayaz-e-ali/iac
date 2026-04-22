import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
    const posts = await prisma.post.findMany({ orderBy: { createdAt: "desc" } });
    return NextResponse.json(posts);
}

export async function POST(request: NextRequest) {
    const body = await request.json();
    const title = String(body.title ?? "").trim();
    const content = String(body.content ?? "").trim();

    if (!title || !content) {
        return NextResponse.json({ error: "Title and content are required." }, { status: 400 });
    }

    const post = await prisma.post.create({
        data: { title, content },
    });

    return NextResponse.json(post, { status: 201 });
}
