import { create } from "zustand";
import { type Node, type Edge, applyNodeChanges, applyEdgeChanges } from "@xyflow/react";
import type { NodeChange, EdgeChange, Connection } from "@xyflow/react";
import {
  type WorkflowNodeData,
  type NodeType,
  type HandleDataType,
  NODE_HANDLE_MAP,
  VALID_CONNECTIONS,
} from "@/types/workflow";
import { generateNodeId } from "@/lib/utils";

interface HistoryEntry {
  nodes: Node<WorkflowNodeData>[];
  edges: Edge[];
}

interface WorkflowStore {
  workflowId: string | null;
  workflowName: string;
  nodes: Node<WorkflowNodeData>[];
  edges: Edge[];

  history: HistoryEntry[];
  historyIndex: number;

  setWorkflowId: (id: string | null) => void;
  setWorkflowName: (name: string) => void;
  setNodes: (nodes: Node<WorkflowNodeData>[]) => void;
  setEdges: (edges: Edge[]) => void;

  onNodesChange: (changes: NodeChange<Node<WorkflowNodeData>>[]) => void;
  onEdgesChange: (changes: EdgeChange[]) => void;
  onConnect: (connection: Connection) => void;

  addNode: (type: NodeType, position?: { x: number; y: number }) => void;
  updateNodeData: (nodeId: string, data: Partial<WorkflowNodeData>) => void;
  deleteNode: (nodeId: string) => void;

  undo: () => void;
  redo: () => void;
  saveToHistory: () => void;

  loadWorkflow: (id: string, name: string, nodes: Node<WorkflowNodeData>[], edges: Edge[]) => void;
  resetWorkflow: () => void;
}

function getDefaultNodeData(type: NodeType): WorkflowNodeData {
  switch (type) {
    case "text":
      return { label: "Text", type: "text", textValue: "" };
    case "uploadImage":
      return { label: "Upload Image", type: "uploadImage" };
    case "uploadVideo":
      return { label: "Upload Video", type: "uploadVideo" };
    case "llm":
      return {
        label: "Run LLM",
        type: "llm",
        model: "gemini-2.0-flash",
        systemPrompt: "",
        userMessage: "",
        imageUrls: [],
      };
    case "cropImage":
      return {
        label: "Crop Image",
        type: "cropImage",
        imageUrl: "",
        xPercent: 0,
        yPercent: 0,
        widthPercent: 100,
        heightPercent: 100,
      };
    case "extractFrame":
      return {
        label: "Extract Frame",
        type: "extractFrame",
        videoUrl: "",
        timestamp: "0",
      };
  }
}

function isConnectionValid(
  sourceHandleId: string,
  targetHandleId: string,
  sourceNodeType: NodeType,
  targetNodeType: NodeType
): boolean {
  const sourceHandles = NODE_HANDLE_MAP[sourceNodeType].outputs;
  const sourceHandle = sourceHandles.find((h) => h.id === sourceHandleId);

  const targetHandles = NODE_HANDLE_MAP[targetNodeType].inputs;
  const targetHandle = targetHandles.find((h) => h.id === targetHandleId);

  if (!sourceHandle || !targetHandle) return false;

  return VALID_CONNECTIONS[sourceHandle.dataType]?.includes(targetHandle.dataType) ?? false;
}

export const useWorkflowStore = create<WorkflowStore>((set, get) => ({
  workflowId: null,
  workflowName: "Untitled Workflow",
  nodes: [],
  edges: [],
  history: [],
  historyIndex: -1,

  setWorkflowId: (id) => set({ workflowId: id }),
  setWorkflowName: (name) => set({ workflowName: name }),
  setNodes: (nodes) => set({ nodes }),
  setEdges: (edges) => set({ edges }),

  onNodesChange: (changes) => {
    set((state) => ({
      nodes: applyNodeChanges(changes, state.nodes) as Node<WorkflowNodeData>[],
    }));
  },

  onEdgesChange: (changes) => {
    set((state) => ({
      edges: applyEdgeChanges(changes, state.edges),
    }));
  },

  onConnect: (connection) => {
    const { nodes } = get();
    const sourceNode = nodes.find((n) => n.id === connection.source);
    const targetNode = nodes.find((n) => n.id === connection.target);

    if (!sourceNode || !targetNode) return;

    const sourceType = (sourceNode.data as WorkflowNodeData).type;
    const targetType = (targetNode.data as WorkflowNodeData).type;

    if (
      !isConnectionValid(
        connection.sourceHandle || "",
        connection.targetHandle || "",
        sourceType,
        targetType
      )
    ) {
      return;
    }

    const wouldCreateCycle = checkForCycle(
      get().edges,
      connection.source!,
      connection.target!
    );
    if (wouldCreateCycle) return;

    get().saveToHistory();

    const newEdge: Edge = {
      id: `edge_${connection.source}_${connection.sourceHandle}_${connection.target}_${connection.targetHandle}`,
      source: connection.source!,
      target: connection.target!,
      sourceHandle: connection.sourceHandle,
      targetHandle: connection.targetHandle,
      animated: true,
      style: { stroke: "#7c3aed", strokeWidth: 2 },
    };

    set((state) => ({ edges: [...state.edges, newEdge] }));
  },

  addNode: (type, position) => {
    get().saveToHistory();
    const newNode: Node<WorkflowNodeData> = {
      id: generateNodeId(),
      type,
      position: position || { x: 250, y: 200 + get().nodes.length * 100 },
      data: getDefaultNodeData(type),
    };
    set((state) => ({ nodes: [...state.nodes, newNode] }));
  },

  updateNodeData: (nodeId, data) => {
    set((state) => ({
      nodes: state.nodes.map((node) =>
        node.id === nodeId
          ? { ...node, data: { ...node.data, ...data } as WorkflowNodeData }
          : node
      ),
    }));
  },

  deleteNode: (nodeId) => {
    get().saveToHistory();
    set((state) => ({
      nodes: state.nodes.filter((n) => n.id !== nodeId),
      edges: state.edges.filter(
        (e) => e.source !== nodeId && e.target !== nodeId
      ),
    }));
  },

  undo: () => {
    const { historyIndex, history } = get();
    if (historyIndex < 0) return;
    const entry = history[historyIndex];
    set({
      nodes: entry.nodes,
      edges: entry.edges,
      historyIndex: historyIndex - 1,
    });
  },

  redo: () => {
    const { historyIndex, history } = get();
    if (historyIndex >= history.length - 2) return;
    const entry = history[historyIndex + 2];
    if (!entry) return;
    set({
      nodes: entry.nodes,
      edges: entry.edges,
      historyIndex: historyIndex + 1,
    });
  },

  saveToHistory: () => {
    const { nodes, edges, history, historyIndex } = get();
    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push({
      nodes: JSON.parse(JSON.stringify(nodes)),
      edges: JSON.parse(JSON.stringify(edges)),
    });
    if (newHistory.length > 50) newHistory.shift();
    set({ history: newHistory, historyIndex: newHistory.length - 1 });
  },

  loadWorkflow: (id, name, nodes, edges) => {
    set({
      workflowId: id,
      workflowName: name,
      nodes,
      edges,
      history: [],
      historyIndex: -1,
    });
  },

  resetWorkflow: () => {
    set({
      workflowId: null,
      workflowName: "Untitled Workflow",
      nodes: [],
      edges: [],
      history: [],
      historyIndex: -1,
    });
  },
}));

function checkForCycle(edges: Edge[], source: string, target: string): boolean {
  if (source === target) return true;

  const visited = new Set<string>();
  const queue = [target];

  while (queue.length > 0) {
    const current = queue.shift()!;
    if (current === source) return true;
    if (visited.has(current)) continue;
    visited.add(current);

    for (const edge of edges) {
      if (edge.source === current) {
        queue.push(edge.target);
      }
    }
  }

  return false;
}
