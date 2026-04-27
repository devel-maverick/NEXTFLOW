import type { Node, Edge } from "@xyflow/react";

export const sampleNodes: Node[] = [

  {
    id: "upload-image-1",
    type: "uploadImage",
    position: { x: 50, y: 100 },
    data: {
      label: "Upload Image",
      type: "uploadImage",
    },
  },

  {
    id: "crop-image-1",
    type: "cropImage",
    position: { x: 350, y: 80 },
    data: {
      label: "Crop Image",
      type: "cropImage",
      imageUrl: "",
      xPercent: 10,
      yPercent: 10,
      widthPercent: 80,
      heightPercent: 80,
    },
  },

  {
    id: "text-system-1",
    type: "text",
    position: { x: 350, y: 300 },
    data: {
      label: "Text",
      type: "text",
      textValue:
        "You are a professional marketing copywriter. Generate a compelling one-paragraph product description.",
    },
  },

  {
    id: "text-product-1",
    type: "text",
    position: { x: 350, y: 470 },
    data: {
      label: "Text",
      type: "text",
      textValue:
        "Product: Wireless Bluetooth Headphones. Features: Noise cancellation, 30-hour battery, foldable design.",
    },
  },

  {
    id: "llm-1",
    type: "llm",
    position: { x: 700, y: 200 },
    data: {
      label: "Run LLM",
      type: "llm",
      model: "gemini-2.0-flash",
      systemPrompt: "",
      userMessage: "",
      imageUrls: [],
    },
  },

  {
    id: "upload-video-1",
    type: "uploadVideo",
    position: { x: 50, y: 600 },
    data: {
      label: "Upload Video",
      type: "uploadVideo",
    },
  },

  {
    id: "extract-frame-1",
    type: "extractFrame",
    position: { x: 350, y: 620 },
    data: {
      label: "Extract Frame",
      type: "extractFrame",
      videoUrl: "",
      timestamp: "50%",
    },
  },

  {
    id: "text-system-2",
    type: "text",
    position: { x: 700, y: 500 },
    data: {
      label: "Text",
      type: "text",
      textValue:
        "You are a social media manager. Create a tweet-length marketing post based on the product image and video frame.",
    },
  },

  {
    id: "llm-2",
    type: "llm",
    position: { x: 1050, y: 350 },
    data: {
      label: "Run LLM",
      type: "llm",
      model: "gemini-2.0-flash",
      systemPrompt: "",
      userMessage: "",
      imageUrls: [],
    },
  },
];

export const sampleEdges: Edge[] = [
  {
    id: "e-upload-crop",
    source: "upload-image-1",
    target: "crop-image-1",
    sourceHandle: "output",
    targetHandle: "image_url",
    animated: true,
    style: { stroke: "#7c3aed", strokeWidth: 2 },
  },
  {
    id: "e-crop-llm1",
    source: "crop-image-1",
    target: "llm-1",
    sourceHandle: "output",
    targetHandle: "images",
    animated: true,
    style: { stroke: "#7c3aed", strokeWidth: 2 },
  },
  {
    id: "e-text1-llm1",
    source: "text-system-1",
    target: "llm-1",
    sourceHandle: "output",
    targetHandle: "system_prompt",
    animated: true,
    style: { stroke: "#7c3aed", strokeWidth: 2 },
  },
  {
    id: "e-text2-llm1",
    source: "text-product-1",
    target: "llm-1",
    sourceHandle: "output",
    targetHandle: "user_message",
    animated: true,
    style: { stroke: "#7c3aed", strokeWidth: 2 },
  },

  {
    id: "e-video-extract",
    source: "upload-video-1",
    target: "extract-frame-1",
    sourceHandle: "output",
    targetHandle: "video_url",
    animated: true,
    style: { stroke: "#7c3aed", strokeWidth: 2 },
  },

  {
    id: "e-text3-llm2",
    source: "text-system-2",
    target: "llm-2",
    sourceHandle: "output",
    targetHandle: "system_prompt",
    animated: true,
    style: { stroke: "#7c3aed", strokeWidth: 2 },
  },
  {
    id: "e-llm1-llm2",
    source: "llm-1",
    target: "llm-2",
    sourceHandle: "output",
    targetHandle: "user_message",
    animated: true,
    style: { stroke: "#7c3aed", strokeWidth: 2 },
  },
  {
    id: "e-extract-llm2",
    source: "extract-frame-1",
    target: "llm-2",
    sourceHandle: "output",
    targetHandle: "images",
    animated: true,
    style: { stroke: "#7c3aed", strokeWidth: 2 },
  },
];
