"use client";

import { useCallback } from "react";
import { Handle, Position, type NodeProps } from "@xyflow/react";
import { Type, Trash2 } from "lucide-react";
import { useWorkflowStore } from "@/store/workflowStore";
import type { TextNodeData } from "@/types/workflow";
import { cn } from "@/lib/utils";

export default function TextNode({ id, data, selected }: NodeProps) {
  const nodeData = data as unknown as TextNodeData;
  const updateNodeData = useWorkflowStore((s) => s.updateNodeData);
  const deleteNode = useWorkflowStore((s) => s.deleteNode);

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      updateNodeData(id, { textValue: e.target.value } as Partial<TextNodeData>);
    },
    [id, updateNodeData]
  );

  return (
    <div
      className={cn(
        "w-64 rounded-xl border bg-krea-surface p-0 shadow-lg transition-all",
        selected ? "border-krea-accent" : "border-krea-border",
        nodeData.isRunning && "node-running"
      )}
    >
      <div className="flex items-center justify-between border-b border-krea-border px-3 py-2">
        <div className="flex items-center gap-2">
          <Type size={14} className="text-blue-400" />
          <span className="text-xs font-semibold text-white">Text</span>
        </div>
        <button
          onClick={() => deleteNode(id)}
          className="rounded p-1 text-krea-text-dim hover:bg-red-500/20 hover:text-red-400"
        >
          <Trash2 size={12} />
        </button>
      </div>

      <div className="p-3">
        <textarea
          value={nodeData.textValue || ""}
          onChange={handleChange}
          placeholder="Enter your text here..."
          rows={3}
          className="w-full resize-none rounded-lg border border-krea-border bg-krea-bg px-3 py-2 text-xs text-white placeholder:text-krea-text-dim outline-none focus:border-krea-accent"
        />
      </div>

      <Handle
        type="source"
        position={Position.Right}
        id="output"
        className="!h-3 !w-3 !border-2 !border-krea-surface !bg-krea-accent"
      />
    </div>
  );
}
