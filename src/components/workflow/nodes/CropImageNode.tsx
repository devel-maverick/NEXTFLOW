"use client";

import { Handle, Position, type NodeProps, useEdges } from "@xyflow/react";
import { Crop, Trash2, Loader2 } from "lucide-react";
import { useWorkflowStore } from "@/store/workflowStore";
import type { CropImageNodeData } from "@/types/workflow";
import { cn } from "@/lib/utils";

export default function CropImageNode({ id, data, selected }: NodeProps) {
  const nodeData = data as unknown as CropImageNodeData;
  const updateNodeData = useWorkflowStore((s) => s.updateNodeData);
  const deleteNode = useWorkflowStore((s) => s.deleteNode);
  const edges = useEdges();

  const isConnected = (handleId: string) =>
    edges.some((e) => e.target === id && e.targetHandle === handleId);

  const handleNumChange = (field: string, value: string) => {
    const num = Math.min(100, Math.max(0, Number(value) || 0));
    updateNodeData(id, { [field]: num } as Partial<CropImageNodeData>);
  };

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
          <Crop size={14} className="text-yellow-400" />
          <span className="text-xs font-semibold text-white">Crop Image</span>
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
            Image URL
          </label>
          <input
            type="text"
            value={nodeData.imageUrl || ""}
            onChange={(e) =>
              updateNodeData(id, { imageUrl: e.target.value } as Partial<CropImageNodeData>)
            }
            disabled={isConnected("image_url")}
            placeholder={isConnected("image_url") ? "Connected" : "Paste image URL..."}
            className={cn(
              "w-full rounded-lg border border-krea-border px-3 py-1.5 text-xs outline-none",
              isConnected("image_url")
                ? "bg-krea-border/50 text-krea-text-dim cursor-not-allowed"
                : "bg-krea-bg text-white"
            )}
          />
        </div>

        <div className="grid grid-cols-2 gap-2">
          {[
            { field: "xPercent", label: "X %", handle: "x_percent", val: nodeData.xPercent },
            { field: "yPercent", label: "Y %", handle: "y_percent", val: nodeData.yPercent },
            { field: "widthPercent", label: "Width %", handle: "width_percent", val: nodeData.widthPercent },
            { field: "heightPercent", label: "Height %", handle: "height_percent", val: nodeData.heightPercent },
          ].map((param) => (
            <div key={param.field}>
              <label className="mb-0.5 block text-[10px] text-krea-text-dim">
                {param.label}
              </label>
              <input
                type="number"
                min={0}
                max={100}
                value={param.val ?? 0}
                onChange={(e) => handleNumChange(param.field, e.target.value)}
                disabled={isConnected(param.handle)}
                className={cn(
                  "w-full rounded-lg border border-krea-border px-2 py-1 text-xs outline-none",
                  isConnected(param.handle)
                    ? "bg-krea-border/50 text-krea-text-dim cursor-not-allowed"
                    : "bg-krea-bg text-white"
                )}
              />
            </div>
          ))}
        </div>

        {nodeData.isRunning && (
          <div className="flex items-center gap-2 rounded-lg bg-krea-accent/10 px-3 py-2">
            <Loader2 size={14} className="animate-spin text-krea-accent" />
            <span className="text-xs text-krea-accent">Cropping...</span>
          </div>
        )}

        {nodeData.croppedUrl && !nodeData.isRunning && (
          <div>
            <p className="mb-1 text-[10px] font-medium uppercase text-krea-text-dim">
              Result
            </p>
            <img
              src={nodeData.croppedUrl}
              alt="Cropped"
              className="w-full rounded-lg"
              style={{ maxHeight: 100 }}
            />
          </div>
        )}

        {nodeData.error && (
          <p className="text-xs text-red-400">{nodeData.error}</p>
        )}
      </div>

      <Handle type="target" position={Position.Left} id="image_url" style={{ top: "20%" }}
        className="!h-3 !w-3 !border-2 !border-krea-surface !bg-green-400" />
      <Handle type="target" position={Position.Left} id="x_percent" style={{ top: "35%" }}
        className="!h-3 !w-3 !border-2 !border-krea-surface !bg-blue-400" />
      <Handle type="target" position={Position.Left} id="y_percent" style={{ top: "50%" }}
        className="!h-3 !w-3 !border-2 !border-krea-surface !bg-blue-400" />
      <Handle type="target" position={Position.Left} id="width_percent" style={{ top: "65%" }}
        className="!h-3 !w-3 !border-2 !border-krea-surface !bg-blue-400" />
      <Handle type="target" position={Position.Left} id="height_percent" style={{ top: "80%" }}
        className="!h-3 !w-3 !border-2 !border-krea-surface !bg-blue-400" />

      <Handle type="source" position={Position.Right} id="output"
        className="!h-3 !w-3 !border-2 !border-krea-surface !bg-krea-accent" />
    </div>
  );
}
