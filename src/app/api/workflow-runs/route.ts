import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const workflowId = searchParams.get("workflowId");

    if (!workflowId) {
      return NextResponse.json({ error: "workflowId required" }, { status: 400 });
    }

    const workflow = await prisma.workflow.findFirst({
      where: { id: workflowId, userId },
    });

    if (!workflow) {
      return NextResponse.json({ error: "Workflow not found" }, { status: 404 });
    }

    const runs = await prisma.workflowRun.findMany({
      where: { workflowId },
      orderBy: { createdAt: "desc" },
      include: {
        nodeResults: {
          orderBy: { createdAt: "asc" },
        },
      },
      take: 50,
    });

    return NextResponse.json({ runs });
  } catch (error) {
    console.error("GET /api/workflow-runs error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
