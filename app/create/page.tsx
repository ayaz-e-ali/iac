import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";
import { PostForm } from "./post-form";

export const dynamic = "force-dynamic";

async function getPostCount() {
    return prisma.post.count();
}

export default async function CreatePage() {
    const count = await getPostCount();

    return (
        <main className="min-h-screen bg-neutral-950 py-10 px-4 sm:px-6 lg:px-8 text-neutral-100">
            <div className="mx-auto w-full max-w-3xl space-y-8">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-neutral-400">Create post</p>
                        <h1 className="mt-3 text-3xl font-semibold text-neutral-50">New Post</h1>
                        <p className="mt-2 text-sm leading-7 text-neutral-400">
                            Add a new post to the database. There are currently {count} {count === 1 ? "post" : "posts"} in the database.
                        </p>
                    </div>
                    <Link href="/" className="text-sm font-medium text-neutral-200 transition hover:text-white">
                        Back to posts
                    </Link>
                </div>

                <Card className="border-neutral-800">
                    <CardHeader>
                        <CardTitle>Create a new post</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <PostForm />
                    </CardContent>
                </Card>
            </div>
        </main>
    );
}
