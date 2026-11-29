import { NextRequest, NextResponse } from "next/server";
import { generateSmartResume, MinimalProfileInput } from "@/lib/ai-service";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  try {
    const body: MinimalProfileInput = await req.json();

    if (!body.fullName || !body.targetRole) {
      return NextResponse.json(
        { error: "Full name and target role are required." },
        { status: 400 }
      );
    }

    const generatedResume = await generateSmartResume(body);

    return NextResponse.json({
      success: true,
      message: "Resume successfully drafted with international ATS standards.",
      resumeData: generatedResume,
    });
  } catch (error: unknown) {
    console.error("Auto-generate API error:", error);
    const message = error instanceof Error ? error.message : "Failed to generate resume";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
