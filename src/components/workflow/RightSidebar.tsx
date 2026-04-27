"use client";

import { useState, useEffect } from "react";
import {
  History,
  ChevronRight,
  ChevronDown,
  CheckCircle2,
  XCircle,
  Loader2,
  Clock,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { formatDuration, formatDate } from "@/lib/utils";
import { useWorkflowStore } from "@/store/workflowStore";

interface NodeResultItem {
  id: string;
  nodeId: string;
  nodeType: string;
  status: "RUNNING" | "SUCCESS" | "FAILED";
  output?: string | null;
  error?: string | null;
  duration?: number | null;
}

interface WorkflowRunItem {
  id: string;
  status: "RUNNING" | "SUCCESS" | "FAILED";
  scope: "FULL" | "PARTIAL" | "SINGLE";
  duration?: number | null;
  createdAt: string;
  nodeResults: NodeResultItem[];
}

export default function RightSidebar() {
  const [runs, setRuns] = useState<WorkflowRunItem[]>([]);
  const [expandedRun, setExpandedRun] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const workflowId = useWorkflowStore((s) => s.workflowId);

  useEffect(() => {
    if (!workflowId) return;

    const fetchRuns = async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/workflow-runs?workflowId=${workflowId}`);
        if (res.ok) {
          const data = await res.json();
          setRuns(data.runs || []);
        }
      } catch (err) {
        console.error("Failed to fetch runs:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchRuns();
    const interval = setInterval(fetchRuns, 5000);
    return () => clearInterval(interval);
  }, [workflowId]);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "SUCCESS":
        return <CheckCircle2 size={14} className="text-krea-success" />;
      case "FAILED":
        return <XCircle size={14} className="text-krea-error" />;
      case "RUNNING":
        return <Loader2 size={14} className="animate-spin text-krea-warning" />;
      default:
        return <Clock size={14} className="text-krea-text-dim" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "SUCCESS": return "border-krea-success/30 bg-krea-success/5";
      case "FAILED": return "border-krea-error/30 bg-krea-error/5";
      case "RUNNING": return "border-krea-warning/30 bg-krea-warning/5";
      default: return "border-krea-border";
    }
  };

  const getScopeLabel = (scope: string) => {
    switch (scope) {
      case "FULL": return "Full Workflow";
      case "PARTIAL": return "Selected Nodes";
      case "SINGLE": return "Single Node";
      default: return scope;
    }
  };

  return (
    <div className="flex h-full w-72 flex-col border-l border-krea-border bg-krea-surface">
      <div className="flex items-center gap-2 border-b border-krea-border px-4 py-3">
        <History size={16} className="text-krea-accent" />
        <h2 className="text-sm font-semibold text-white">Run History</h2>
      </div>

      <div className="flex-1 overflow-y-auto p-3">
        {!workflowId || (!loading && runs.length === 0) ? (
          <div className="py-8 text-center">
            <History size={24} className="mx-auto mb-2 text-krea-text-dim" />
            <p className="text-xs text-krea-text-dim">No runs yet</p>
            <p className="text-[10px] text-krea-text-dim">
              Run your workflow to see history
            </p>
          </div>
        ) : loading && runs.length === 0 ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 size={20} className="animate-spin text-krea-text-dim" />
          </div>
        ) : null}

        <div className="space-y-2">
          {runs.map((run, index) => (
            <div key={run.id} className={cn("rounded-lg border", getStatusColor(run.status))}>
              <button
                onClick={() =>
                  setExpandedRun(expandedRun === run.id ? null : run.id)
                }
                className="flex w-full items-center gap-2 px-3 py-2 text-left"
              >
                {expandedRun === run.id ? (
                  <ChevronDown size={12} className="text-krea-text-dim" />
                ) : (
                  <ChevronRight size={12} className="text-krea-text-dim" />
                )}
                {getStatusIcon(run.status)}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-medium text-white">
                      Run #{runs.length - index}
                    </span>
                    <span className="text-[10px] text-krea-text-dim">
                      {getScopeLabel(run.scope)}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-[10px] text-krea-text-dim">
                    <span>{formatDate(run.createdAt)}</span>
                    {run.duration && <span>• {formatDuration(run.duration)}</span>}
                  </div>
                </div>
              </button>

              {expandedRun === run.id && (
                <div className="border-t border-krea-border/50 px-3 py-2">
                  {run.nodeResults.length === 0 && (
                    <p className="text-[10px] text-krea-text-dim">No node results</p>
                  )}
                  {run.nodeResults.map((nr) => (
                    <div key={nr.id} className="mb-2 last:mb-0">
                      <div className="flex items-center gap-2">
                        <div className="h-px flex-1 border-t border-dashed border-krea-border/50" />
                        {getStatusIcon(nr.status)}
                        <span className="text-[10px] font-medium text-white">
                          {nr.nodeType} ({nr.nodeId.slice(0, 8)}...)
                        </span>
                        {nr.duration && (
                          <span className="text-[10px] text-krea-text-dim">
                            {formatDuration(nr.duration)}
                          </span>
                        )}
                      </div>
                      {nr.output && (
                        <p className="ml-6 mt-0.5 truncate text-[10px] text-krea-text-dim">
                          Output: {nr.output.length > 60 ? nr.output.slice(0, 60) + "..." : nr.output}
                        </p>
                      )}
                      {nr.error && (
                        <p className="ml-6 mt-0.5 text-[10px] text-red-400">
                          Error: {nr.error}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
