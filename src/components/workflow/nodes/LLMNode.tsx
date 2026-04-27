"use client";

import { useCallback } from "react";
import { Handle, Position, type NodeProps, useEdges } from "@xyflow/react";
import { BrainCircuit, Trash2, Loader2, ChevronDown } from "lucide-react";
import { useWorkflowStore } from "@/store/workflowStore";
import type { LLMNodeData } from "@/types/workflow";
import { GEMINI_MODELS } from "@/types/workflow";
import { cn } from "@/lib/utils";

export default function LLMNode({ id, data, selected }: NodeProps) {
  const nodeData = data as unknown as LLMNodeData;
  const updateNodeData = useWorkflowStore((s) => s.updateNodeData);
  const deleteNode = useWorkflowStore((s) => s.deleteNode);
  const edges = useEdges();

  const isConnected = (handleId: string) =>
    edges.some((e) => e.target === id && e.targetHandle === handleId);

  const handleModelChange = useCallback(
    (e: React.ChangeEvent<HTMLSelectElement>) => {
      updateNodeData(id, { model: e.target.value } as Partial<LLMNodeData>);
    },
    [id, updateNodeData]
  );

  return (
    <div
      className={cn(
        "w-72 rounded-xl border bg-krea-surface shadow-lg transition-all",
        selected ? "border-krea-accent" : "border-krea-border",
        nodeData.isRunning && "node-running"
      )}
    >
      <div className="flex items-center justify-between border-b border-krea-border px-3 py-2">
        <div className="flex items-center gap-2">
          <BrainCircuit size={14} className="text-purple-400" />
          <span className="text-xs font-semibold text-white">Run LLM</span>
        </div>
        <button
          onClick={() => deleteNode(id)}
          className="rounded p-1 text-krea-text-dim hover:bg-red-500/20 hover:text-red-400"
        >
          <Trash2 size={12} />
        </button>
      </div>

      <div className="p-3 space-y-3">
        <div>
          <label className="mb-1 block text-[10px] font-medium uppercase text-krea-text-dim">
            Model
          </label>
          <div className="relative">
            <select
              value={nodeData.model || "gemini-2.0-flash"}
              onChange={handleModelChange}
              className="w-full appearance-none rounded-lg border border-krea-border bg-krea-bg px-3 py-1.5 pr-8 text-xs text-white outline-none focus:border-krea-accent"
            >
              {GEMINI_MODELS.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.label}
                </option>
              ))}
            </select>
            <ChevronDown
              size={12}
              className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-krea-text-dim"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-[10px] font-medium uppercase text-krea-text-dim">
            System Prompt (optional)
          </label>
          <textarea
            value={nodeData.systemPrompt || ""}
            onChange={(e) =>
              updateNodeData(id, { systemPrompt: e.target.value } as Partial<LLMNodeData>)
            }
            disabled={isConnected("system_prompt")}
            placeholder={
              isConnected("system_prompt")
                ? "Connected from another node"
                : "Enter system instructions..."
            }
            rows={2}
            className={cn(
              "w-full resize-none rounded-lg border border-krea-border px-3 py-1.5 text-xs outline-none focus:border-krea-accent",
              isConnected("system_prompt")
                ? "bg-krea-border/50 text-krea-text-dim cursor-not-allowed"
                : "bg-krea-bg text-white placeholder:text-krea-text-dim"
            )}
          />
        </div>

        <div>
          <label className="mb-1 block text-[10px] font-medium uppercase text-krea-text-dim">
            User Message *
          </label>
          <textarea
            value={nodeData.userMessage || ""}
            onChange={(e) =>
              updateNodeData(id, { userMessage: e.target.value } as Partial<LLMNodeData>)
            }
            disabled={isConnected("user_message")}
            placeholder={
              isConnected("user_message")
                ? "Connected from another node"
                : "Enter your message..."
            }
            rows={2}
            className={cn(
              "w-full resize-none rounded-lg border border-krea-border px-3 py-1.5 text-xs outline-none focus:border-krea-accent",
              isConnected("user_message")
                ? "bg-krea-border/50 text-krea-text-dim cursor-not-allowed"
                : "bg-krea-bg text-white placeholder:text-krea-text-dim"
            )}
          />
        </div>

        <div className="flex items-center gap-2 text-[10px] text-krea-text-dim">
          <div
            className={cn(
              "h-2 w-2 rounded-full",
              isConnected("images") ? "bg-green-400" : "bg-krea-border"
            )}
          />
          {isConnected("images") ? "Images connected" : "No images connected"}
        </div>

        {nodeData.isRunning && (
          <div className="flex items-center gap-2 rounded-lg bg-krea-accent/10 px-3 py-2">
            <Loader2 size={14} className="animate-spin text-krea-accent" />
            <span className="text-xs text-krea-accent">Running...</span>
          </div>
        )}

        {nodeData.response && !nodeData.isRunning && (
          <div className="rounded-lg border border-krea-border bg-krea-bg p-2">
            <p className="mb-1 text-[10px] font-medium uppercase text-krea-text-dim">
              Response
            </p>
            <p className="max-h-32 overflow-y-auto text-xs leading-relaxed text-white whitespace-pre-wrap">
              {nodeData.response}
            </p>
          </div>
        )}

        {nodeData.error && (
          <div className="rounded-lg bg-red-500/10 px-3 py-2">
            <p className="text-xs text-red-400">{nodeData.error}</p>
          </div>
        )}
      </div>

      <Handle
        type="target"
        position={Position.Left}
        id="system_prompt"
        style={{ top: "30%" }}
        className="!h-3 !w-3 !border-2 !border-krea-surface !bg-blue-400"
      />
      <Handle
        type="target"
        position={Position.Left}
        id="user_message"
        style={{ top: "50%" }}
        className="!h-3 !w-3 !border-2 !border-krea-surface !bg-blue-400"
      />
      <Handle
        type="target"
        position={Position.Left}
        id="images"
        style={{ top: "70%" }}
        className="!h-3 !w-3 !border-2 !border-krea-surface !bg-green-400"
      />

      <Handle
        type="source"
        position={Position.Right}
        id="output"
        className="!h-3 !w-3 !border-2 !border-krea-surface !bg-krea-accent"
      />
    </div>
  );
}
