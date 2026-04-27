"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { UserButton } from "@clerk/nextjs";
import {
  Home,
  Workflow,
  FolderOpen,
  Image,
  Video,
  Sparkles,
  Zap,
  Pencil,
  MoreHorizontal,
  ChevronLeft,
  ChevronRight,
  Crown,
} from "lucide-react";

const navItems = [
  { label: "Home", icon: Home, href: "/dashboard" },
  { label: "Node Editor", icon: Workflow, href: "/workflow" },
  { label: "Assets", icon: FolderOpen, href: "/dashboard" },
];

const toolItems = [
  { label: "Image", icon: Image, href: "/workflow", color: "#3b82f6" },
  { label: "Video", icon: Video, href: "/workflow", color: "#f59e0b" },
  { label: "Enhancer", icon: Sparkles, href: "/workflow", color: "#8b5cf6" },
  { label: "Realtime", icon: Zap, href: "/workflow", color: "#06b6d4" },
  { label: "Edit", icon: Pencil, href: "/workflow", color: "#ef4444" },
];

export default function DashboardSidebar() {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div
      className={`flex h-screen flex-col border-r border-krea-border bg-krea-surface transition-all duration-300 ${
        collapsed ? "w-16" : "w-56"
      }`}
    >
      <div className="flex h-12 items-center justify-between px-4">
        {!collapsed && (
          <h1 className="text-sm font-bold text-white">
            Next<span className="text-krea-accent">Flow</span>
          </h1>
        )}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="rounded-md p-1 text-krea-text-dim hover:bg-krea-hover hover:text-white transition-colors"
        >
          {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-2 py-2">
        <div className="space-y-0.5">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.label}
                href={item.href}
                className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors ${
                  isActive
                    ? "bg-krea-hover text-white"
                    : "text-krea-text-dim hover:bg-krea-hover hover:text-white"
                }`}
              >
                <item.icon size={18} />
                {!collapsed && <span>{item.label}</span>}
              </Link>
            );
          })}
        </div>

        {!collapsed && (
          <p className="mt-6 mb-2 px-3 text-xs font-medium uppercase tracking-wider text-krea-text-dim">
            Tools
          </p>
        )}
        <div className="space-y-0.5">
          {toolItems.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-krea-text-dim hover:bg-krea-hover hover:text-white transition-colors"
            >
              <item.icon size={18} style={{ color: item.color }} />
              {!collapsed && <span>{item.label}</span>}
            </Link>
          ))}
          {!collapsed && (
            <button className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-krea-text-dim hover:bg-krea-hover hover:text-white transition-colors">
              <MoreHorizontal size={18} />
              <span>More</span>
            </button>
          )}
        </div>

        {!collapsed && (
          <p className="mt-6 mb-2 px-3 text-xs font-medium uppercase tracking-wider text-krea-text-dim">
            Sessions
          </p>
        )}
      </nav>

      <div className="border-t border-krea-border p-3 space-y-2">
        {!collapsed && (
          <>
            <p className="text-xs text-krea-text-dim">Earn 3,000 Credits</p>
            <button className="w-full rounded-lg bg-krea-accent px-3 py-2 text-xs font-medium text-white hover:bg-krea-accent-light transition-colors">
              <Crown size={12} className="inline mr-1" />
              Upgrade
            </button>
          </>
        )}
        <div className="flex items-center gap-2 rounded-lg px-1 py-1">
          <UserButton
            afterSignOutUrl="/"
            appearance={{ elements: { avatarBox: "w-7 h-7" } }}
          />
          {!collapsed && (
            <div className="overflow-hidden">
              <p className="truncate text-xs text-krea-text-dim">Free</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
