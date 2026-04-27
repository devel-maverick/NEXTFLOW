"use client";

import { useState, useCallback } from "react";
import { UserButton } from "@clerk/nextjs";
import {
  Save,
  Play,
  Undo2,
  Redo2,
  Download,
  Upload,
  Loader2,
  Sparkles,
} from "lucide-react";
import { useWorkflowStore } from "@/store/workflowStore";
import { sampleNodes, sampleEdges } from "@/lib/sampleWorkflow";

export default function TopBar() {
  const {
    workflowId,
    workflowName,
    setWorkflowName,
    setWorkflowId,
    nodes,
    edges,
    undo,
    redo,
    loadWorkflow,
    updateNodeData,
  } = useWorkflowStore();

  const [saving, setSaving] = useState(false);
  const [running, setRunning] = useState(false);

  const handleSave = useCallback(async (): Promise<string | null> => {
    setSaving(true);
    try {
      const body = {
        id: workflowId,
        name: workflowName,
        nodes: JSON.parse(JSON.stringify(nodes)),
        edges: JSON.parse(JSON.stringify(edges)),
      };

      const res = await fetch("/api/workflows", {
        method: workflowId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (!res.ok) throw new Error("Save failed");
      const data = await res.json();

      const savedId = workflowId || data.id;
      if (!workflowId && data.id) {
        setWorkflowId(data.id);
      }
      return savedId;
    } catch (err) {
      console.error("Save failed:", err);
      return null;
    } finally {
      setSaving(false);
    }
  }, [workflowId, workflowName, nodes, edges, setWorkflowId]);

  const handleRunAll = useCallback(async () => {
    if (nodes.length === 0) return;
    setRunning(true);

    try {
      const savedId = await handleSave();
      if (!savedId) throw new Error("Save failed, can't run");

      const res = await fetch("/api/execute", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          workflowId: savedId,
          scope: "FULL",
          nodeIds: nodes.map((n: any) => n.id),
        }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        console.error("Execute error:", errData);
        throw new Error("Execution failed");
      }

      const result = await res.json();
      console.log("Workflow run result:", result);

      if (result.nodeOutputs) {
        for (const [nodeId, output] of Object.entries(result.nodeOutputs)) {
          const node = nodes.find((n: any) => n.id === nodeId);
          if (node?.type === "llm") {
            updateNodeData(nodeId, { response: output, isRunning: false } as any);
          }
        }
      }
    } catch (err) {
      console.error("Run failed:", err);
    } finally {
      setRunning(false);
    }
  }, [nodes, handleSave, updateNodeData]);

  const handleExport = useCallback(() => {
    const data = {
      name: workflowName,
      nodes: JSON.parse(JSON.stringify(nodes)),
      edges: JSON.parse(JSON.stringify(edges)),
      exportedAt: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${workflowName.replace(/\s+/g, "_")}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }, [workflowName, nodes, edges]);

  const handleImport = useCallback(() => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".json";
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;

      try {
        const text = await file.text();
        const data = JSON.parse(text);
        if (data.nodes && data.edges) {
          loadWorkflow("", data.name || "Imported Workflow", data.nodes, data.edges);
        }
      } catch (err) {
        console.error("Import failed:", err);
      }
    };
    input.click();
  }, [loadWorkflow]);

  return (
    <div className="flex h-12 items-center justify-between border-b border-krea-border bg-krea-surface px-4">
      <div className="flex items-center gap-4">
        <h1 className="text-sm font-bold text-white">
          Next<span className="text-krea-accent">Flow</span>
        </h1>
        <div className="h-4 w-px bg-krea-border" />
        <input
          type="text"
          value={workflowName}
          onChange={(e) => setWorkflowName(e.target.value)}
          className="bg-transparent text-sm text-white outline-none placeholder:text-krea-text-dim hover:bg-krea-hover rounded px-2 py-1"
          placeholder="Workflow name..."
        />
      </div>

      <div className="flex items-center gap-1">
        <button
          onClick={undo}
          className="rounded-lg p-2 text-krea-text-dim hover:bg-krea-hover hover:text-white transition-colors"
          title="Undo (Ctrl+Z)"
        >
          <Undo2 size={16} />
        </button>

        <button
          onClick={redo}
          className="rounded-lg p-2 text-krea-text-dim hover:bg-krea-hover hover:text-white transition-colors"
          title="Redo (Ctrl+Y)"
        >
          <Redo2 size={16} />
        </button>

        <div className="mx-2 h-4 w-px bg-krea-border" />

        <button
          onClick={handleSave}
          disabled={saving}
          className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-krea-text-dim hover:bg-krea-hover hover:text-white transition-colors disabled:opacity-50"
        >
          {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
          Save
        </button>

        <button
          onClick={handleExport}
          className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-krea-text-dim hover:bg-krea-hover hover:text-white transition-colors"
        >
          <Download size={14} />
          Export
        </button>

        <button
          onClick={handleImport}
          className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-krea-text-dim hover:bg-krea-hover hover:text-white transition-colors"
        >
          <Upload size={14} />
          Import
        </button>

        <div className="mx-2 h-4 w-px bg-krea-border" />

        <button
          onClick={() => loadWorkflow("", "Product Marketing Kit", sampleNodes as any, sampleEdges)}
          className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-krea-text-dim hover:bg-krea-hover hover:text-white transition-colors"
        >
          <Sparkles size={14} />
          Sample
        </button>

        <div className="mx-2 h-4 w-px bg-krea-border" />

        <button
          onClick={handleRunAll}
          disabled={running || nodes.length === 0}
          className="flex items-center gap-1.5 rounded-lg bg-krea-accent px-4 py-1.5 text-xs font-medium text-white hover:bg-krea-accent-light transition-colors disabled:opacity-50"
        >
          {running ? (
            <Loader2 size={14} className="animate-spin" />
          ) : (
            <Play size={14} />
          )}
          Run All
        </button>
      </div>

      <div className="flex items-center">
        <UserButton
          afterSignOutUrl="/"
          appearance={{
            elements: {
              avatarBox: "w-8 h-8",
            },
          }}
        />
      </div>
    </div>
  );
}
