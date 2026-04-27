import { NextRequest, NextResponse } from "next/server";

export const maxDuration = 30;

const MAX_SIZE = 4 * 1024 * 1024;

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    const isVideo = file.type.startsWith("video/");

    if (file.size > MAX_SIZE) {
      return NextResponse.json({
        url: isVideo
          ? `https://placehold.co/640x360/1a1a1a/7c3aed?text=${encodeURIComponent(file.name)}`
          : `https://placehold.co/400x400/1a1a1a/7c3aed?text=${encodeURIComponent(file.name)}`,
        fileName: file.name,
        _placeholder: true,
      });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const base64 = buffer.toString("base64");
    const mimeType = file.type || "application/octet-stream";
    const dataUrl = `data:${mimeType};base64,${base64}`;

    return NextResponse.json({
      url: dataUrl,
      fileName: file.name,
    });
  } catch (error) {
    console.error("Upload error:", error);
    return NextResponse.json({ error: "Upload failed" }, { status: 500 });
  }
}
