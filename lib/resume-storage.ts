export interface TrackerSavedResume {
  id: string;
  title: string;
  targetCompany: string;
  targetPosition: string;
  template: string;
  score: number;
  updatedAt: string;
  profileData: Record<string, unknown>;
  analysisData?: Record<string, unknown> | null;
}

const STORAGE_SAVED_RESUMES = "resumeAI_saved_resumes";
const AUTH_STORAGE_KEY = "resumeAI_auth_user";

export function saveResumeToTracker(
  profile: Record<string, unknown>,
  analysis?: Record<string, unknown> | null
): TrackerSavedResume | null {
  if (typeof window === "undefined" || !profile) return null;

  try {
    const company = String(
      profile.targetCompany || profile.selectedCompany || profile.company || "General"
    ).trim() || "General";

    const position = String(
      profile.targetPosition || profile.position || "General Resume"
    ).trim() || "General Resume";

    const template = String(profile.templateId || profile.template || "classic").trim() || "classic";
    const fullName = String(profile.fullName || profile.name || "").trim();
    const rawScore = analysis && typeof analysis.overallScore === "number" ? analysis.overallScore : undefined;

    const storedRaw = localStorage.getItem(STORAGE_SAVED_RESUMES);
    const list: TrackerSavedResume[] = storedRaw ? JSON.parse(storedRaw) : [];

    // Match existing entry by (company + position) or existing tracker id
    const existingIndex = list.findIndex(
      (item) =>
        item.targetCompany.toLowerCase() === company.toLowerCase() &&
        item.targetPosition.toLowerCase() === position.toLowerCase()
    );

    const entryId =
      existingIndex >= 0 ? list[existingIndex].id : "res_" + Date.now().toString(36);

    const score =
      rawScore !== undefined
        ? Math.max(0, Math.min(100, Math.round(rawScore)))
        : existingIndex >= 0
        ? list[existingIndex].score
        : 80;

    const nextEntry: TrackerSavedResume = {
      id: entryId,
      title: position !== "General Resume" ? `${position} Resume` : fullName ? `${fullName} — Resume` : "General Resume",
      targetCompany: company,
      targetPosition: position,
      template,
      score,
      updatedAt: new Date().toISOString(),
      profileData: profile,
      analysisData: analysis ?? (existingIndex >= 0 ? list[existingIndex].analysisData : null),
    };

    const nextList =
      existingIndex >= 0
        ? [nextEntry, ...list.filter((_, idx) => idx !== existingIndex)]
        : [nextEntry, ...list];

    localStorage.setItem(STORAGE_SAVED_RESUMES, JSON.stringify(nextList));

    // Sync to cloud /api/resumes if signed in
    const authRaw = localStorage.getItem(AUTH_STORAGE_KEY);
    if (authRaw) {
      const user = JSON.parse(authRaw);
      if (user?.email) {
        fetch("/api/resumes", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            userId: user.id,
            userEmail: user.email,
            title: nextEntry.title,
            targetCompany: nextEntry.targetCompany,
            targetRole: nextEntry.targetPosition,
            templateId: nextEntry.template,
            matchScore: nextEntry.score,
            analysis: nextEntry.analysisData || {},
            resumeData: profile,
          }),
        }).catch(() => {});
      }
    }

    return nextEntry;
  } catch {
    return null;
  }
}
