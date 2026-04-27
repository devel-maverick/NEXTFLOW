import { task } from "@trigger.dev/sdk/v3";
import { llmGeminiTask, cropImageTask, extractFrameTask } from "./tasks";

export const workflowRunTask = task({
  id: "workflow-run",
  maxDuration: 300,
  retry: { maxAttempts: 1 },
  run: async (payload: { workflowId: string; nodeId: string; nodeType: string; inputs: Record<string, unknown> }) => {
    const { nodeType, inputs } = payload;

    switch (nodeType) {
      case "llm": {
        const result = await llmGeminiTask.triggerAndWait({
          model: (inputs.model as string) || "gemini-2.0-flash",
          systemPrompt: (inputs.systemPrompt as string) || "",
          userMessage: (inputs.userMessage as string) || "",
          imageUrls: (inputs.imageUrls as string[]) || [],
        });
        if (result.ok) return { output: result.output.response };
        throw new Error("LLM task failed");
      }
      case "cropImage": {
        const result = await cropImageTask.triggerAndWait({
          imageUrl: (inputs.imageUrl as string) || "",
          xPercent: (inputs.xPercent as number) || 0,
          yPercent: (inputs.yPercent as number) || 0,
          widthPercent: (inputs.widthPercent as number) || 100,
          heightPercent: (inputs.heightPercent as number) || 100,
        });
        if (result.ok) return { output: result.output.croppedUrl };
        throw new Error("Crop task failed");
      }
      case "extractFrame": {
        const result = await extractFrameTask.triggerAndWait({
          videoUrl: (inputs.videoUrl as string) || "",
          timestamp: (inputs.timestamp as string) || "0",
        });
        if (result.ok) return { output: result.output.frameUrl };
        throw new Error("Extract frame task failed");
      }
      default:
        return { output: null };
    }
  },
});
