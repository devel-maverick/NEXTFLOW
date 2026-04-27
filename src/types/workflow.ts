export type NodeType =
  | "text"
  | "uploadImage"
  | "uploadVideo"
  | "llm"
  | "cropImage"
  | "extractFrame";

export type HandleDataType = "text" | "imageUrl" | "videoUrl";

export interface BaseNodeData {
  [key: string]: unknown;
  label: string;
  type: NodeType;
  isRunning?: boolean;
  output?: string;
  error?: string;
}

export interface TextNodeData extends BaseNodeData {
  type: "text";
  textValue: string;
}

export interface UploadImageNodeData extends BaseNodeData {
  type: "uploadImage";
  imageUrl?: string;
  fileName?: string;
  isUploading?: boolean;
}

export interface UploadVideoNodeData extends BaseNodeData {
  type: "uploadVideo";
  videoUrl?: string;
  fileName?: string;
  isUploading?: boolean;
}

export interface LLMNodeData extends BaseNodeData {
  type: "llm";
  model: string;
  systemPrompt: string;
  userMessage: string;
  imageUrls: string[];
  response?: string;
}

export interface CropImageNodeData extends BaseNodeData {
  type: "cropImage";
  imageUrl: string;
  xPercent: number;
  yPercent: number;
  widthPercent: number;
  heightPercent: number;
  croppedUrl?: string;
}

export interface ExtractFrameNodeData extends BaseNodeData {
  type: "extractFrame";
  videoUrl: string;
  timestamp: string;
  frameUrl?: string;
}

export type WorkflowNodeData =
  | TextNodeData
  | UploadImageNodeData
  | UploadVideoNodeData
  | LLMNodeData
  | CropImageNodeData
  | ExtractFrameNodeData;

export interface HandleDef {
  id: string;
  label: string;
  dataType: HandleDataType;
  position: "left" | "right";
}

export const NODE_HANDLE_MAP: Record<NodeType, { inputs: HandleDef[]; outputs: HandleDef[] }> = {
  text: {
    inputs: [],
    outputs: [{ id: "output", label: "Text", dataType: "text", position: "right" }],
  },
  uploadImage: {
    inputs: [],
    outputs: [{ id: "output", label: "Image URL", dataType: "imageUrl", position: "right" }],
  },
  uploadVideo: {
    inputs: [],
    outputs: [{ id: "output", label: "Video URL", dataType: "videoUrl", position: "right" }],
  },
  llm: {
    inputs: [
      { id: "system_prompt", label: "System Prompt", dataType: "text", position: "left" },
      { id: "user_message", label: "User Message", dataType: "text", position: "left" },
      { id: "images", label: "Images", dataType: "imageUrl", position: "left" },
    ],
    outputs: [{ id: "output", label: "Output", dataType: "text", position: "right" }],
  },
  cropImage: {
    inputs: [
      { id: "image_url", label: "Image URL", dataType: "imageUrl", position: "left" },
      { id: "x_percent", label: "X %", dataType: "text", position: "left" },
      { id: "y_percent", label: "Y %", dataType: "text", position: "left" },
      { id: "width_percent", label: "Width %", dataType: "text", position: "left" },
      { id: "height_percent", label: "Height %", dataType: "text", position: "left" },
    ],
    outputs: [{ id: "output", label: "Cropped Image", dataType: "imageUrl", position: "right" }],
  },
  extractFrame: {
    inputs: [
      { id: "video_url", label: "Video URL", dataType: "videoUrl", position: "left" },
      { id: "timestamp", label: "Timestamp", dataType: "text", position: "left" },
    ],
    outputs: [{ id: "output", label: "Frame Image", dataType: "imageUrl", position: "right" }],
  },
};

export const VALID_CONNECTIONS: Record<HandleDataType, HandleDataType[]> = {
  text: ["text"],
  imageUrl: ["imageUrl"],
  videoUrl: ["videoUrl"],
};

export const GEMINI_MODELS = [
  { id: "gemini-2.0-flash", label: "Gemini 2.0 Flash" },
  { id: "gemini-1.5-flash", label: "Gemini 1.5 Flash" },
  { id: "gemini-1.5-pro", label: "Gemini 1.5 Pro" },
] as const;
