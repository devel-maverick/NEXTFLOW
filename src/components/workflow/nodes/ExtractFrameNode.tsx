"use client";

import { Handle, Position, type NodeProps, useEdges } from "@xyflow/react";
import { Film, Trash2, Loader2 } from "lucide-react";
import { useWorkflowStore } from "@/store/workflowStore";
import type { ExtractFrameNodeData } from "@/types/workflow";
import { cn } from "@/lib/utils";

export default function ExtractFrameNode({ id, data, selected }: NodeProps) {
  const nodeData = data as unknown as ExtractFrameNodeData;
  const updateNodeData = useWorkflowStore((s) => s.updateNodeData);
  const deleteNode = useWorkflowStore((s) => s.deleteNode);
  const edges = useEdges();

  const isConnected = (handleId: string) =>
    edges.some((e) => e.target === id && e.targetHandle === handleId);

  return (
    <div
      className={cn(
        "w-64 rounded-xl border bg-krea-surface shadow-lg transition-all",
        selected ? "border-krea-accent" : "border-krea-border",
        nodeData.isRunning && "node-running"
      )}
    >
      <div className="flex items-center justify-between border-b border-krea-border px-3 py-2">
        <div className="flex items-center gap-2">
          <Film size={14} className="text-orange-400" />
          <span className="text-xs font-semibold text-white">Extract Frame</span>
        </div>
        <button
          onClick={() => deleteNode(id)}
          className="rounded p-1 text-krea-text-dim hover:bg-red-500/20 hover:text-red-400"
        >
          <Trash2 size={12} />
        </button>
      </div>

      <div className="p-3 space-y-2">
        <div>
          <label className="mb-1 block text-[10px] font-medium uppercase text-krea-text-dim">
            Video URL
          </label>
          <input
            type="text"
            value={nodeData.videoUrl || ""}
            onChange={(e) =>
              updateNodeData(id, { videoUrl: e.target.value } as Partial<ExtractFrameNodeData>)
            }
            disabled={isConnected("video_url")}
            placeholder={isConnected("video_url") ? "Connected" : "Paste video URL..."}
            className={cn(
              "w-full rounded-lg border border-krea-border px-3 py-1.5 text-xs outline-none",
              isConnected("video_url")
                ? "bg-krea-border/50 text-krea-text-dim cursor-not-allowed"
                : "bg-krea-bg text-white"
            )}
          />
        </div>

        <div>
          <label className="mb-1 block text-[10px] font-medium uppercase text-krea-text-dim">
            Timestamp (seconds or &quot;50%&quot;)
          </label>
          <input
            type="text"
            value={nodeData.timestamp || "0"}
            onChange={(e) =>
              updateNodeData(id, { timestamp: e.target.value } as Partial<ExtractFrameNodeData>)
            }
            disabled={isConnected("timestamp")}
            placeholder={isConnected("timestamp") ? "Connected" : "0 or 50%"}
            className={cn(
              "w-full rounded-lg border border-krea-border px-3 py-1.5 text-xs outline-none",
              isConnected("timestamp")
                ? "bg-krea-border/50 text-krea-text-dim cursor-not-allowed"
                : "bg-krea-bg text-white"
            )}
          />
        </div>

        {nodeData.isRunning && (
          <div className="flex items-center gap-2 rounded-lg bg-krea-accent/10 px-3 py-2">
            <Loader2 size={14} className="animate-spin text-krea-accent" />
            <span className="text-xs text-krea-accent">Extracting frame...</span>
          </div>
        )}

        {nodeData.frameUrl && !nodeData.isRunning && (
          <div>
            <p className="mb-1 text-[10px] font-medium uppercase text-krea-text-dim">
              Extracted Frame
            </p>
            <img
              src={nodeData.frameUrl}
              alt="Frame"
              className="w-full rounded-lg"
              style={{ maxHeight: 100 }}
            />
          </div>
        )}

        {nodeData.error && (
          <p className="text-xs text-red-400">{nodeData.error}</p>
        )}
      </div>

      <Handle type="target" position={Position.Left} id="video_url" style={{ top: "35%" }}
        className="!h-3 !w-3 !border-2 !border-krea-surface !bg-pink-400" />
      <Handle type="target" position={Position.Left} id="timestamp" style={{ top: "65%" }}
        className="!h-3 !w-3 !border-2 !border-krea-surface !bg-blue-400" />

      <Handle type="source" position={Position.Right} id="output"
        className="!h-3 !w-3 !border-2 !border-krea-surface !bg-krea-accent" />
    </div>
  );
}
