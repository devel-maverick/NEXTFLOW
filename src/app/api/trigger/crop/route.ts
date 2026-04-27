import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

const cropSchema = z.object({
  imageUrl: z.string().min(1, "Image URL required"),
  xPercent: z.number().min(0).max(100).default(0),
  yPercent: z.number().min(0).max(100).default(0),
  widthPercent: z.number().min(1).max(100).default(100),
  heightPercent: z.number().min(1).max(100).default(100),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = cropSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid input", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { imageUrl, xPercent, yPercent, widthPercent, heightPercent } = parsed.data;

    console.log(`Crop task: ${imageUrl} at (${xPercent}%, ${yPercent}%) size ${widthPercent}%x${heightPercent}%`);

    return NextResponse.json({
      croppedUrl: imageUrl,
      message: "Crop task completed (placeholder - setup Trigger.dev for actual FFmpeg crop)",
    });
  } catch (error) {
    console.error("Crop task error:", error);
    return NextResponse.json({ error: "Crop execution failed" }, { status: 500 });
  }
}
