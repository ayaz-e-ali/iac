import Link from "next/link";

import { prisma } from "@/lib/prisma";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

export const dynamic = "force-dynamic";

async function getPosts() {
  return prisma.post.findMany({ orderBy: { createdAt: "desc" } });
}

export default async function HomePage() {
  const posts = await getPosts();

  return (
    <main className="min-h-screen bg-neutral-950 py-10 px-4 sm:px-6 lg:px-8 text-neutral-100">
      <div className="mx-auto w-full max-w-5xl space-y-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-neutral-400">Prisma + Next.js CRUD</p>
            <h1 className="mt-3 text-3xl font-semibold text-neutral-50 sm:text-4xl">All Posts</h1>
          </div>
          <Link href="/create" className="self-start">
            <Button>New Post</Button>
          </Link>
        </div>

        <div className="grid gap-4">
          {posts.length ? (
            posts.map((post) => (
              <Card key={post.id} className="border-neutral-800">
                <CardHeader>
                  <CardTitle>{post.title}</CardTitle>
                  <CardDescription>{new Date(post.createdAt).toLocaleString()}</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-lg leading-7 text-neutral-300">{post.content}</p>
                </CardContent>
              </Card>
            ))
          ) : (
            <Card className="border-dashed border-neutral-700">
              <CardContent>
                <p className="text-sm text-neutral-300">No posts yet. Create the first one on the create page.</p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </main>
  );
}
