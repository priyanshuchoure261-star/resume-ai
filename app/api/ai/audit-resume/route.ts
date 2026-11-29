import { NextRequest, NextResponse } from "next/server";
import { auditAndEnhanceOldResume } from "@/lib/ai-service";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  try {
    const { rawResumeText, targetJobRole, targetCompany } = await req.json();

    if (!rawResumeText || rawResumeText.trim().length < 20) {
      return NextResponse.json(
        { error: "Resume text must be at least 20 characters long to audit." },
        { status: 400 }
      );
    }

    const auditResult = await auditAndEnhanceOldResume(
      rawResumeText,
      targetJobRole || "Software Engineer",
      targetCompany || "General"
    );

    return NextResponse.json({
      success: true,
      audit: auditResult,
    });
  } catch (error: unknown) {
    console.error("Audit-resume API error:", error);
    const message = error instanceof Error ? error.message : "Failed to audit resume";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
