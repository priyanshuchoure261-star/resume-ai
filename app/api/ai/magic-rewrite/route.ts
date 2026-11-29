import { NextRequest, NextResponse } from "next/server";
import { rewriteBulletPoint } from "@/lib/ai-service";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  try {
    const { bulletText, targetRole } = await req.json();

    if (!bulletText || !bulletText.trim()) {
      return NextResponse.json(
        { error: "Bullet point text is required." },
        { status: 400 }
      );
    }

    const variations = await rewriteBulletPoint(bulletText, targetRole || "Software Developer");

    return NextResponse.json({
      success: true,
      variations,
    });
  } catch (error: unknown) {
    console.error("Magic-rewrite API error:", error);
    const message = error instanceof Error ? error.message : "Failed to rewrite bullet point";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
