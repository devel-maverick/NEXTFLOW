import Link from "next/link";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";

export default async function HomePage() {
  const { userId } = await auth();
  if (userId) redirect("/dashboard");

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-krea-bg">
      <div className="mb-8 text-center">
        <h1 className="mb-2 text-5xl font-bold tracking-tight text-white">
          Next<span className="text-krea-accent">Flow</span>
        </h1>
        <p className="text-lg text-krea-text-dim">
          AI Workflow Builder — Krea.ai Inspired
        </p>
      </div>

      <p className="mb-8 max-w-md text-center text-krea-text-dim">
        Build powerful LLM workflows visually. Connect text, images, and video
        nodes to create AI-powered pipelines with Google Gemini.
      </p>

      <div className="flex gap-4">
        <Link
          href="/sign-in"
          className="rounded-lg bg-krea-accent px-6 py-3 font-medium text-white transition-all hover:bg-krea-accent-light"
        >
          Sign In
        </Link>
        <Link
          href="/sign-up"
          className="rounded-lg border border-krea-border px-6 py-3 font-medium text-krea-text transition-all hover:bg-krea-hover"
        >
          Sign Up
        </Link>
      </div>
    </div>
  );
}
