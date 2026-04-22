"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export function PostForm() {
    const router = useRouter();
    const [title, setTitle] = React.useState("");
    const [content, setContent] = React.useState("");
    const [error, setError] = React.useState<string | null>(null);
    const [isLoading, setIsLoading] = React.useState(false);

    async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setError(null);

        const trimmedTitle = title.trim();
        const trimmedContent = content.trim();

        if (!trimmedTitle || !trimmedContent) {
            setError("Title and content are required.");
            return;
        }

        setIsLoading(true);

        const response = await fetch("/api/posts", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ title: trimmedTitle, content: trimmedContent }),
        });

        setIsLoading(false);

        if (!response.ok) {
            const data = await response.json().catch(() => null);
            setError(data?.error ?? "Failed to create post.");
            return;
        }

        router.push("/");
    }

    return (
        <form onSubmit={handleSubmit} className="grid gap-4">
            <div className="grid gap-2">
                <Label htmlFor="title">Title</Label>
                <Input
                    id="title"
                    name="title"
                    placeholder="Post title"
                    value={title}
                    className="shadow-none"
                    onChange={(event) => setTitle(event.target.value)}
                    required
                />
            </div>

            <div className="grid gap-2">
                <Label htmlFor="content">Content</Label>
                <Textarea
                    id="content"
                    name="content"
                    placeholder="Write something..."
                    value={content}
                    onChange={(event) => setContent(event.target.value)}
                    required
                />
            </div>

            {error ? <p className="text-sm text-rose-300">{error}</p> : null}
            <Button type="submit" disabled={isLoading}>
                {isLoading ? "Creating..." : "Create post"}
            </Button>
        </form>
    );
}
