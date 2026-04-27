import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

const extractSchema = z.object({
  videoUrl: z.string().min(1, "Video URL required"),
  timestamp: z.string().default("0"),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = extractSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid input", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { videoUrl, timestamp } = parsed.data;

    console.log(`Extract frame: ${videoUrl} at timestamp ${timestamp}`);

    return NextResponse.json({
      frameUrl: videoUrl,
      message: "Frame extraction completed (placeholder - setup Trigger.dev for actual FFmpeg)",
    });
  } catch (error) {
    console.error("Extract frame error:", error);
    return NextResponse.json({ error: "Frame extraction failed" }, { status: 500 });
  }
}
