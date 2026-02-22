import { NextRequest, NextResponse } from "next/server";
import { identifyPlant } from "@/lib/plantid";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { image } = body as { image?: string };

    if (!image || typeof image !== "string") {
      return NextResponse.json(
        { error: "Missing or invalid 'image' field." },
        { status: 400 }
      );
    }

    if (!image.startsWith("data:image/")) {
      return NextResponse.json(
        { error: "Image must be a base64 data URL (data:image/...)." },
        { status: 400 }
      );
    }

    const result = await identifyPlant(image);
    return NextResponse.json(result);
  } catch (err) {
    console.error("[identify] Error:", err);
    const message = err instanceof Error ? err.message : "Identification failed.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
