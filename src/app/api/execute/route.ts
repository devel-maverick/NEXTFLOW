import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

export const maxDuration = 60;

const executeSchema = z.object({
  workflowId: z.string(),
  scope: z.enum(["FULL", "PARTIAL", "SINGLE"]),
  nodeIds: z.array(z.string()),
});

function topologicalSort(
  nodeIds: string[],
  edges: Array<{ source: string; target: string }>
): string[][] {
  const inDegree: Record<string, number> = {};
  const adjList: Record<string, string[]> = {};
  const nodeSet = new Set(nodeIds);

  for (const id of nodeIds) {
    inDegree[id] = 0;
    adjList[id] = [];
  }

  for (const edge of edges) {
    if (nodeSet.has(edge.source) && nodeSet.has(edge.target)) {
      adjList[edge.source].push(edge.target);
      inDegree[edge.target] = (inDegree[edge.target] || 0) + 1;
    }
  }

  const levels: string[][] = [];
  let queue = nodeIds.filter((id) => inDegree[id] === 0);

  while (queue.length > 0) {
    levels.push([...queue]);
    const nextQueue: string[] = [];

    for (const nodeId of queue) {
      for (const neighbor of adjList[nodeId] || []) {
        inDegree[neighbor]--;
        if (inDegree[neighbor] === 0) {
          nextQueue.push(neighbor);
        }
      }
    }

    queue = nextQueue;
  }

  return levels;
}

async function executeNode(
  nodeId: string,
  nodeData: Record<string, unknown>,
  nodeType: string,
  inputs: Record<string, unknown>,
  runId: string
): Promise<{ output: string | null; error: string | null }> {
  const startTime = Date.now();

  try {
    let output: string | null = null;

    switch (nodeType) {
      case "text": {
        output = (nodeData.textValue as string) || "";
        break;
      }
      case "uploadImage": {
        output = (nodeData.imageUrl as string) || (inputs.imageUrl as string) || "";
        break;
      }
      case "uploadVideo": {
        output = (nodeData.videoUrl as string) || (inputs.videoUrl as string) || "";
        break;
      }
      case "llm": {
        const systemPrompt = (inputs.system_prompt as string) || (nodeData.systemPrompt as string) || "";
        const userMessage = (inputs.user_message as string) || (nodeData.userMessage as string) || "";
        const imageUrls = inputs.images ? [inputs.images as string] : (nodeData.imageUrls as string[]) || [];
        const model = (nodeData.model as string) || "gemini-2.0-flash";

        const res = await fetch(`${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/api/trigger/llm`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ model, systemPrompt, userMessage, imageUrls }),
        });

        if (!res.ok) {
          const errData = await res.json().catch(() => ({}));
          throw new Error((errData as Record<string, string>).error || "LLM execution failed");
        }

        const result = await res.json();
        output = (result as Record<string, string>).response || "";
        break;
      }
      case "cropImage": {
        const imageUrl = (inputs.image_url as string) || (nodeData.imageUrl as string) || "";
        const xPercent = Number(inputs.x_percent ?? nodeData.xPercent ?? 0);
        const yPercent = Number(inputs.y_percent ?? nodeData.yPercent ?? 0);
        const widthPercent = Number(inputs.width_percent ?? nodeData.widthPercent ?? 100);
        const heightPercent = Number(inputs.height_percent ?? nodeData.heightPercent ?? 100);

        console.log(`[Crop] imageUrl: "${imageUrl}", x:${xPercent}, y:${yPercent}, w:${widthPercent}, h:${heightPercent}`);

        const res = await fetch(`${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/api/trigger/crop`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ imageUrl, xPercent, yPercent, widthPercent, heightPercent }),
        });

        if (!res.ok) {
          const errData = await res.json().catch(() => ({}));
          console.error("[Crop] API error:", errData);
          throw new Error((errData as Record<string, string>).error || "Crop execution failed");
        }
        const result = await res.json();
        output = (result as Record<string, string>).croppedUrl || "";
        break;
      }
      case "extractFrame": {
        const videoUrl = (inputs.video_url as string) || (nodeData.videoUrl as string) || "";
        const timestamp = (inputs.timestamp as string) || (nodeData.timestamp as string) || "0";

        console.log(`[ExtractFrame] videoUrl: "${videoUrl}", timestamp: "${timestamp}"`);

        const res = await fetch(`${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/api/trigger/extract-frame`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ videoUrl, timestamp }),
        });

        if (!res.ok) {
          const errData = await res.json().catch(() => ({}));
          console.error("[ExtractFrame] API error:", errData);
          throw new Error((errData as Record<string, string>).error || "Frame extraction failed");
        }
        const result = await res.json();
        output = (result as Record<string, string>).frameUrl || "";
        break;
      }
    }

    const duration = Date.now() - startTime;

    await prisma.nodeResult.create({
      data: {
        runId,
        nodeId,
        nodeType,
        status: "SUCCESS",
        output,
        duration,
        inputs: JSON.parse(JSON.stringify(inputs)),
      },
    });

    return { output, error: null };
  } catch (err) {
    const duration = Date.now() - startTime;
    const errorMsg = err instanceof Error ? err.message : "Unknown error";

    await prisma.nodeResult.create({
      data: {
        runId,
        nodeId,
        nodeType,
        status: "FAILED",
        error: errorMsg,
        duration,
        inputs: JSON.parse(JSON.stringify(inputs)),
      },
    });

    return { output: null, error: errorMsg };
  }
}

export async function POST(req: NextRequest) {
  let run: { id: string } | null = null;
  let startTime = Date.now();

  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const parsed = executeSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid data", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { workflowId, scope, nodeIds } = parsed.data;

    const workflow = await prisma.workflow.findFirst({
      where: { id: workflowId, userId },
    });

    if (!workflow) {
      return NextResponse.json({ error: "Workflow not found" }, { status: 404 });
    }

    const allNodes = workflow.nodes as Array<{ id: string; type: string; data: Record<string, unknown> }>;
    const allEdges = workflow.edges as Array<{ source: string; target: string; sourceHandle?: string; targetHandle?: string }>;

    run = await prisma.workflowRun.create({
      data: {
        workflowId,
        status: "RUNNING",
        scope: scope as "FULL" | "PARTIAL" | "SINGLE",
      },
    });

    startTime = Date.now();

    const levels = topologicalSort(nodeIds, allEdges);

    const nodeOutputs: Record<string, string> = {};
    let hasFailure = false;

    for (const level of levels) {
      const results = await Promise.all(
        level.map(async (nodeId) => {
          const node = allNodes.find((n) => n.id === nodeId);
          if (!node) return;

          const inputs: Record<string, unknown> = {};
          for (const edge of allEdges) {
            if (edge.target === nodeId && edge.targetHandle) {
              const sourceOutput = nodeOutputs[edge.source];
              if (sourceOutput !== undefined) {
                inputs[edge.targetHandle] = sourceOutput;
              }
            }
          }

          const result = await executeNode(
            nodeId,
            node.data,
            node.type,
            inputs,
            run!.id
          );

          if (result.output !== null) {
            nodeOutputs[nodeId] = result.output;
          }
          if (result.error) {
            hasFailure = true;
          }
        })
      );
    }

    const duration = Date.now() - startTime;

    await prisma.workflowRun.update({
      where: { id: run!.id },
      data: {
        status: hasFailure ? "FAILED" : "SUCCESS",
        duration,
      },
    });

    return NextResponse.json({
      runId: run!.id,
      status: hasFailure ? "FAILED" : "SUCCESS",
      duration,
      nodeOutputs,
    });
  } catch (error) {
    console.error("POST /api/execute error:", error);

    if (run?.id) {
      await prisma.workflowRun.update({
        where: { id: run.id },
        data: { status: "FAILED", duration: Date.now() - startTime },
      }).catch(() => {});
    }

    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
