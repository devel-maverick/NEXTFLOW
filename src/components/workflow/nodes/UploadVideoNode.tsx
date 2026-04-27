"use client";

import { useCallback, useRef } from "react";
import { Handle, Position, type NodeProps } from "@xyflow/react";
import { VideoIcon, Trash2, Upload, Loader2 } from "lucide-react";
import { useWorkflowStore } from "@/store/workflowStore";
import type { UploadVideoNodeData } from "@/types/workflow";
import { cn } from "@/lib/utils";

export default function UploadVideoNode({ id, data, selected }: NodeProps) {
  const nodeData = data as unknown as UploadVideoNodeData;
  const updateNodeData = useWorkflowStore((s) => s.updateNodeData);
  const deleteNode = useWorkflowStore((s) => s.deleteNode);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;

      updateNodeData(id, {
        isUploading: true,
        fileName: file.name,
      } as Partial<UploadVideoNodeData>);

      try {
        const authKey = process.env.NEXT_PUBLIC_TRANSLOADIT_AUTH_KEY;

        if (authKey) {
          const formData = new FormData();
          formData.append("file", file);
          formData.append("params", JSON.stringify({
            auth: { key: authKey },
            steps: {
              encode: { robot: "/video/encode", use: ":original", preset: "webm" },
            },
          }));

          const res = await fetch("https://api2.transloadit.com/assemblies", {
            method: "POST",
            body: formData,
          });

          if (!res.ok) throw new Error("Upload failed");
          let result = await res.json();
          if (result.error) throw new Error(result.error);

          const pollUrl = result.assembly_ssl_url || result.assembly_url;
          if (pollUrl) {
            for (let i = 0; i < 60; i++) {
              await new Promise((r) => setTimeout(r, 2000));
              const poll = await fetch(pollUrl);
              result = await poll.json();
              if (result.ok === "ASSEMBLY_COMPLETED") break;
              if (result.error) throw new Error(result.error);
            }
          }

          const encoded = result.results?.encode?.[0];
          const uploaded = result.uploads?.[0];
          const url = encoded?.ssl_url || uploaded?.ssl_url || uploaded?.url;
          if (!url) throw new Error("No URL returned");

          updateNodeData(id, {
            videoUrl: url,
            isUploading: false,
            output: url,
          } as Partial<UploadVideoNodeData>);
        } else {
          const formData = new FormData();
          formData.append("file", file);
          const res = await fetch("/api/upload", { method: "POST", body: formData });
          if (!res.ok) throw new Error("Upload failed");
          const result = await res.json();
          updateNodeData(id, {
            videoUrl: result.url,
            isUploading: false,
            output: result.url,
          } as Partial<UploadVideoNodeData>);
        }
      } catch (err) {
        updateNodeData(id, {
          isUploading: false,
          error: "Upload failed. Please try again.",
        } as Partial<UploadVideoNodeData>);
      }
    },
    [id, updateNodeData]
  );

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
          <VideoIcon size={14} className="text-pink-400" />
          <span className="text-xs font-semibold text-white">Upload Video</span>
        </div>
        <button
          onClick={() => deleteNode(id)}
          className="rounded p-1 text-krea-text-dim hover:bg-red-500/20 hover:text-red-400"
        >
          <Trash2 size={12} />
        </button>
      </div>

      <div className="p-3">
        {nodeData.videoUrl ? (
          <div>
            <video
              src={nodeData.videoUrl}
              controls
              className="w-full rounded-lg"
              style={{ maxHeight: 150 }}
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              className="mt-2 w-full rounded-lg border border-krea-border py-1.5 text-xs text-krea-text-dim hover:bg-krea-hover"
            >
              Replace Video
            </button>
          </div>
        ) : (
          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={nodeData.isUploading}
            className="flex w-full flex-col items-center gap-2 rounded-lg border border-dashed border-krea-border py-6 text-krea-text-dim hover:border-krea-accent hover:text-white transition-colors"
          >
            {nodeData.isUploading ? (
              <Loader2 size={20} className="animate-spin" />
            ) : (
              <Upload size={20} />
            )}
            <span className="text-xs">
              {nodeData.isUploading ? "Uploading..." : "Click to upload video"}
            </span>
            <span className="text-[10px] text-krea-text-dim">
              mp4, mov, webm, m4v
            </span>
          </button>
        )}

        <input
          ref={fileInputRef}
          type="file"
          accept=".mp4,.mov,.webm,.m4v"
          onChange={handleFileChange}
          className="hidden"
        />

        {nodeData.error && (
          <p className="mt-2 text-xs text-red-400">{nodeData.error}</p>
        )}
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
