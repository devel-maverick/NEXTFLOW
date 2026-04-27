"use client";

import Link from "next/link";
import DashboardSidebar from "@/components/dashboard/DashboardSidebar";
import {
  Image,
  Video,
  Sparkles,
  Zap,
  Workflow,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

const sessionCards = [
  {
    title: "Generate Image",
    icon: Image,
    color: "#3b82f6",
    bgGradient: "from-amber-600/30 to-yellow-900/30",
    href: "/workflow",
  },
  {
    title: "Generate Video",
    icon: Video,
    color: "#f59e0b",
    bgGradient: "from-orange-600/20 to-gray-900/40",
    href: "/workflow",
  },
  {
    title: "Upscale & Enhance",
    icon: Sparkles,
    color: "#8b5cf6",
    bgGradient: "from-gray-700/40 to-gray-900/60",
    href: "/workflow",
  },
  {
    title: "Realtime",
    icon: Zap,
    color: "#06b6d4",
    bgGradient: "from-purple-600/20 to-gray-900/40",
    href: "/workflow",
  },
];

export default function DashboardPage() {
  return (
    <div className="flex h-screen bg-krea-bg">
      <DashboardSidebar />

      <div className="flex-1 overflow-y-auto">
        <div className="relative mx-6 mt-6 overflow-hidden rounded-2xl bg-gradient-to-br from-gray-800/50 via-gray-700/30 to-gray-900/50 border border-krea-border">
          <div className="absolute inset-0 bg-gradient-to-r from-krea-accent/5 via-transparent to-transparent" />
          <div className="relative flex min-h-[280px] items-center justify-center p-8">
            <div className="text-center">
              <h1 className="text-4xl font-bold tracking-tight text-white md:text-5xl">
                Start by generating a free image
              </h1>
              <p className="mt-4 text-krea-text-dim">
                Use AI to create stunning visuals with our workflow builder
              </p>
              <Link
                href="/workflow"
                className="mt-6 inline-flex items-center gap-2 rounded-lg bg-krea-accent px-6 py-3 text-sm font-medium text-white hover:bg-krea-accent-light transition-colors"
              >
                <Workflow size={16} />
                Open Node Editor
              </Link>
            </div>
          </div>
        </div>

        <div className="mx-6 mt-4 mb-2">
          <div className="inline-flex items-center gap-2 rounded-full border border-krea-border bg-krea-surface px-4 py-2 text-sm text-white">
            <span className="h-2 w-2 rounded-full bg-krea-accent animate-pulse" />
            Click here to open the image tool
          </div>
        </div>

        <div className="px-6 pb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-medium text-krea-text-dim uppercase tracking-wider">
              Sessions
            </h2>
            <div className="flex gap-1">
              <button className="rounded-full p-1.5 text-krea-text-dim hover:bg-krea-hover hover:text-white transition-colors">
                <ChevronLeft size={16} />
              </button>
              <button className="rounded-full p-1.5 text-krea-text-dim hover:bg-krea-hover hover:text-white transition-colors">
                <ChevronRight size={16} />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {sessionCards.map((card) => (
              <Link
                key={card.title}
                href={card.href}
                className="group relative overflow-hidden rounded-xl border border-krea-border bg-gradient-to-br hover:border-krea-accent/40 transition-all duration-300"
              >
                <div className={`h-40 bg-gradient-to-br ${card.bgGradient} flex items-center justify-center`}>
                  <card.icon
                    size={40}
                    style={{ color: card.color }}
                    className="opacity-80 group-hover:opacity-100 group-hover:scale-110 transition-all duration-300"
                  />
                </div>

                <div className="p-3 bg-krea-surface">
                  <p className="text-sm font-medium text-white">{card.title}</p>
                </div>
              </Link>
            ))}
          </div>

          <div className="mt-8">
            <h2 className="mb-4 text-sm font-medium text-krea-text-dim uppercase tracking-wider">
              Quick Start
            </h2>
            <Link
              href="/workflow"
              className="flex items-center gap-4 rounded-xl border border-krea-border bg-krea-surface p-4 hover:border-krea-accent/40 transition-all group"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-krea-accent/20">
                <Workflow size={24} className="text-krea-accent" />
              </div>
              <div>
                <p className="font-medium text-white group-hover:text-krea-accent transition-colors">
                  Node Editor — AI Workflow Builder
                </p>
                <p className="text-sm text-krea-text-dim">
                  Drag & drop nodes to build LLM pipelines with Gemini AI
                </p>
              </div>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
