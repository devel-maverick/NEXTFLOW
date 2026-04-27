import { schemaTask } from "@trigger.dev/sdk/v3";
import { z } from "zod";
import { GoogleGenerativeAI } from "@google/generative-ai";

export const llmGeminiTask = schemaTask({
  id: "llm-gemini-task",
  schema: z.object({
    model: z.string().default("gemini-2.0-flash"),
    systemPrompt: z.string().optional().default(""),
    userMessage: z.string().min(1),
    imageUrls: z.array(z.string()).optional().default([]),
  }),
  maxDuration: 120,
  retry: {
    maxAttempts: 2,
    minTimeoutInMs: 1000,
    maxTimeoutInMs: 5000,
    factor: 2,
  },
  run: async (payload) => {
    const apiKey = process.env.GOOGLE_AI_API_KEY;
    if (!apiKey) throw new Error("GOOGLE_AI_API_KEY not set");

    const genAI = new GoogleGenerativeAI(apiKey);
    const genModel = genAI.getGenerativeModel({
      model: payload.model,
      ...(payload.systemPrompt ? { systemInstruction: payload.systemPrompt } : {}),
    });

    const parts: Array<{ text: string } | { inlineData: { mimeType: string; data: string } }> = [];
    parts.push({ text: payload.userMessage });

    for (const url of payload.imageUrls) {
      if (!url) continue;
      try {
        const imgRes = await fetch(url);
        const buffer = await imgRes.arrayBuffer();
        const base64 = Buffer.from(buffer).toString("base64");
        const mimeType = imgRes.headers.get("content-type") || "image/jpeg";
        parts.push({ inlineData: { mimeType, data: base64 } });
      } catch (e) {
        console.warn("Failed to fetch image:", url);
      }
    }

    const result = await genModel.generateContent(parts);
    const response = result.response.text();
    return { response };
  },
});

export const cropImageTask = schemaTask({
  id: "crop-image-task",
  schema: z.object({
    imageUrl: z.string().min(1),
    xPercent: z.number().min(0).max(100).default(0),
    yPercent: z.number().min(0).max(100).default(0),
    widthPercent: z.number().min(1).max(100).default(100),
    heightPercent: z.number().min(1).max(100).default(100),
  }),
  maxDuration: 60,
  retry: { maxAttempts: 2 },
  run: async (payload) => {
    console.log(`Crop: ${payload.imageUrl} at (${payload.xPercent}%, ${payload.yPercent}%) size ${payload.widthPercent}%x${payload.heightPercent}%`);
    return { croppedUrl: payload.imageUrl };
  },
});

export const extractFrameTask = schemaTask({
  id: "extract-frame-task",
  schema: z.object({
    videoUrl: z.string().min(1),
    timestamp: z.string().default("0"),
  }),
  maxDuration: 60,
  retry: { maxAttempts: 2 },
  run: async (payload) => {
    console.log(`Extract frame: ${payload.videoUrl} at ${payload.timestamp}`);
    return { frameUrl: payload.videoUrl };
  },
});
