"use client";

import { useState } from "react";
import {
  Type,
  ImagePlus,
  VideoIcon,
  BrainCircuit,
  Crop,
  Film,
  Search,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { useWorkflowStore } from "@/store/workflowStore";
import type { NodeType } from "@/types/workflow";
import { cn } from "@/lib/utils";

const NODE_BUTTONS: {
  type: NodeType;
  label: string;
  description: string;
  icon: React.ElementType;
  color: string;
}[] = [
  {
    type: "text",
    label: "Text",
    description: "Simple text input with output",
    icon: Type,
    color: "text-blue-400",
  },
  {
    type: "uploadImage",
    label: "Upload Image",
    description: "Upload image via Transloadit",
    icon: ImagePlus,
    color: "text-green-400",
  },
  {
    type: "uploadVideo",
    label: "Upload Video",
    description: "Upload video via Transloadit",
    icon: VideoIcon,
    color: "text-pink-400",
  },
  {
    type: "llm",
    label: "Run LLM",
    description: "Google Gemini AI model",
    icon: BrainCircuit,
    color: "text-purple-400",
  },
  {
    type: "cropImage",
    label: "Crop Image",
    description: "Crop image with FFmpeg",
    icon: Crop,
    color: "text-yellow-400",
  },
  {
    type: "extractFrame",
    label: "Extract Frame",
    description: "Extract frame from video",
    icon: Film,
    color: "text-orange-400",
  },
];

export default function LeftSidebar() {
  const [isOpen, setIsOpen] = useState(true);
  const [search, setSearch] = useState("");
  const addNode = useWorkflowStore((s) => s.addNode);

  const filteredNodes = NODE_BUTTONS.filter(
    (n) =>
      n.label.toLowerCase().includes(search.toLowerCase()) ||
      n.description.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div
      className={cn(
        "relative flex h-full flex-col border-r border-krea-border bg-krea-surface transition-all duration-300",
        isOpen ? "w-64" : "w-12"
      )}
    >
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="absolute -right-3 top-4 z-10 flex h-6 w-6 items-center justify-center rounded-full border border-krea-border bg-krea-surface text-krea-text-dim hover:text-white"
      >
        {isOpen ? <ChevronLeft size={14} /> : <ChevronRight size={14} />}
      </button>

      {isOpen && (
        <>
          <div className="border-b border-krea-border p-4">
            <h2 className="text-sm font-semibold text-white">Nodes</h2>
          </div>

          <div className="border-b border-krea-border p-3">
            <div className="flex items-center gap-2 rounded-lg border border-krea-border bg-krea-bg px-3 py-2">
              <Search size={14} className="text-krea-text-dim" />
              <input
                type="text"
                placeholder="Search nodes..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-transparent text-sm text-white placeholder:text-krea-text-dim outline-none"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-3">
            <p className="mb-2 text-xs font-medium uppercase tracking-wider text-krea-text-dim">
              Quick Access
            </p>
            <div className="space-y-1">
              {filteredNodes.map((node) => {
                const Icon = node.icon;
                return (
                  <button
                    key={node.type}
                    onClick={() => addNode(node.type)}
                    className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-colors hover:bg-krea-hover"
                  >
                    <Icon size={18} className={node.color} />
                    <div>
                      <p className="text-sm font-medium text-white">
                        {node.label}
                      </p>
                      <p className="text-xs text-krea-text-dim">
                        {node.description}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
