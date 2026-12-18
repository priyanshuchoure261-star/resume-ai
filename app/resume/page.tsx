"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import CareerChatbot from "@/components/chat/CareerChatbot";
import ResumeRenderer from "@/components/resume/ResumeRenderer";
import AuthGuard from "@/components/auth/AuthGuard";
import PromotionSlot from "@/components/ads/PromotionSlot";
import LiveCustomizerModal, { CustomizerProfile } from "@/components/resume/LiveCustomizerModal";
import { saveResumeToTracker } from "@/lib/resume-storage";

type Education = {
  id: string;
  degree: string;
  institution: string;
  startYear: string;
  endYear: string;
  grade: string;
  details: string;
};

type Experience = {
  id: string;
  role: string;
  company: string;
  startDate: string;
  endDate: string;
  location: string;
  details: string;
};

type Internship = {
  id: string;
  role: string;
  company: string;
  startDate: string;
  endDate: string;
  details: string;
};

type Project = {
  id: string;
  name: string;
  role: string;
  link: string;
  details: string;
};

type Certification = {
  id: string;
  name: string;
  issuer: string;
  date: string;
  link: string;
};

type ResumeProfile = {
  selectedCompany?: string;
  company?: string;
  position?: string;
  experience?: string | Experience[];
  skills?: string;
  resumeText?: string;
  fileName?: string;
  profileImage?: string;

  name?: string;
  fullName?: string;
  email?: string;
  phone?: string;
  location?: string;
  portfolio?: string;
  linkedin?: string;
  github?: string;
  targetCompany?: string;
  targetPosition?: string;
  jobDescription?: string;
  summary?: string;
  technicalSkills?: string;
  softSkills?: string;
  languages?: string;
  existingResumeName?: string;
  education?: Education[];
  experienceItems?: Experience[];
  experienceList?: Experience[];
  internships?: Internship[];
  projects?: Project[];
  certifications?: Certification[];
  achievements?: string[];

  templateId?: string;
  template?: string;
};

type OptimizedResume = {
  professionalSummary?: string;
  skills?: string[];
  experience?: string[];
  projects?: string[];
};

type AnalysisResult = {
  overallScore?: number;
  summary?: string;
  verdict?: string;
  keywords?: string[];
  recommendations?: string[];
  optimizedResume?: OptimizedResume;
};

const PROFILE_STORAGE_KEY = "resumeAI_profile";
const DRAFT_STORAGE_KEY = "resumeAI_create_draft";
const ANALYSIS_STORAGE_KEY = "resumeAI_analysis";

const templateNames: Record<string, string> = {
  classic: "Classic",
  modern: "Modern",
  executive: "Executive",
  minimal: "Minimal",
  professional: "Professional",
  tech: "Tech",
  creative: "Creative",
  student: "Student",
  "two-column": "Two Column",
  elegant: "Elegant",
};

const normalizeTemplate = (value?: string) =>
  value && templateNames[value] ? value : "classic";

function clean(value?: string) {
  return typeof value === "string" ? value.trim() : "";
}

function splitValues(value?: string) {
  return clean(value)
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

function ListSection({
  title,
  children,
  className = "",
}: {
  title: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={`resume-section ${className}`}>
      <h3>{title}</h3>
      {children}
    </section>
  );
}

export default function ResumePage() {
  const [profile, setProfile] = useState<ResumeProfile | null>(null);
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [showCustomizer, setShowCustomizer] = useState(false);
  const [hidePhotoForATS, setHidePhotoForATS] = useState(false);

  useEffect(() => {
    try {
      const savedProfile =
        sessionStorage.getItem(PROFILE_STORAGE_KEY) ||
        sessionStorage.getItem(DRAFT_STORAGE_KEY);

      const savedAnalysis = sessionStorage.getItem(ANALYSIS_STORAGE_KEY);

      if (savedProfile) {
        setProfile(JSON.parse(savedProfile));
      }

      if (savedAnalysis) {
        setAnalysis(JSON.parse(savedAnalysis));
      }
    } catch (error) {
      console.error("Unable to load resume data:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  const persistProfile = (nextProfile: ResumeProfile) => {
    setProfile(nextProfile);
    try {
      const serialized = JSON.stringify(nextProfile);
      sessionStorage.setItem(PROFILE_STORAGE_KEY, serialized);
      sessionStorage.setItem("resumeAIData", serialized);
      sessionStorage.setItem("resumeProfile", serialized);
      saveResumeToTracker(
        nextProfile as unknown as Record<string, unknown>,
        analysis as unknown as Record<string, unknown> | null
      );
    } catch {
      // ignore storage errors
    }
  };

  const handleTemplateSwitch = (nextTemplateId: string) => {
    if (!profile) return;
    persistProfile({
      ...profile,
      templateId: nextTemplateId,
      template: nextTemplateId,
    });
  };

  const handleSaveCustomization = (updated: CustomizerProfile) => {
    const nextProfile: ResumeProfile = {
      ...(profile || {}),
      ...(updated as unknown as ResumeProfile),
    };
    persistProfile(nextProfile);

    // Also sync analysis overrides if present so user's custom summary/skills/experience show immediately
    if (analysis?.optimizedResume) {
      const updatedSkills = (updated.skills || "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      const nextAnalysis: AnalysisResult = {
        ...analysis,
        optimizedResume: {
          ...analysis.optimizedResume,
          professionalSummary: updated.summary || analysis.optimizedResume.professionalSummary,
          skills: updatedSkills.length > 0 ? updatedSkills : analysis.optimizedResume.skills,
          experience: [], // let structured experience items take priority
          projects: [],
        },
      };
      setAnalysis(nextAnalysis);
      try {
        sessionStorage.setItem(ANALYSIS_STORAGE_KEY, JSON.stringify(nextAnalysis));
      } catch {
        // ignore
      }
    }

    setShowCustomizer(false);
  };

 const template = normalizeTemplate(
  profile?.templateId || profile?.template
);
  const templateName = templateNames[template];

  const name =
    clean(profile?.name || profile?.fullName) || "Candidate";

  const position = clean(
    profile?.targetPosition || profile?.position
  );

  const company = clean(
    profile?.targetCompany ||
      profile?.selectedCompany ||
      profile?.company
  );

  const email = clean(profile?.email);
  const phone = clean(profile?.phone);
  const location = clean(profile?.location);
  const portfolio = clean(profile?.portfolio);
  const linkedin = clean(profile?.linkedin);
  const github = clean(profile?.github);

  const skills = useMemo(() => {
    const optimized =
      analysis?.optimizedResume?.skills || [];

    const raw = splitValues(
      profile?.technicalSkills || profile?.skills
    );

    return Array.from(
      new Set(
        [...optimized, ...raw]
          .map(clean)
          .filter(Boolean)
      )
    );
  }, [profile, analysis]);

  const softSkills = useMemo(
    () => splitValues(profile?.softSkills),
    [profile]
  );

  const languages = useMemo(
    () => splitValues(profile?.languages),
    [profile]
  );

  const education = profile?.education || [];

  const experience = Array.isArray(profile?.experience)
    ? profile.experience
    : profile?.experienceItems ||
      profile?.experienceList ||
      [];

  const internships = profile?.internships || [];
  const projects = profile?.projects || [];
  const certifications = profile?.certifications || [];
  const achievements = profile?.achievements || [];

  const optimizedExperience =
    analysis?.optimizedResume?.experience || [];

  const optimizedProjects =
    analysis?.optimizedResume?.projects || [];

  const summary =
    clean(
      analysis?.optimizedResume?.professionalSummary
    ) || clean(profile?.summary);

  const plainExperience =
    typeof profile?.experience === "string"
      ? profile.experience.trim()
      : "";

  const score =
    typeof analysis?.overallScore === "number"
      ? Math.max(
          0,
          Math.min(
            100,
            Math.round(analysis.overallScore)
          )
        )
      : null;

  const contactItems = [
    email,
    phone,
    location,
    portfolio,
    linkedin,
    github,
  ].filter(Boolean);

  const hasAnyResumeContent = Boolean(
    summary ||
      skills.length ||
      experience.length ||
      internships.length ||
      projects.length ||
      education.length ||
      certifications.length ||
      achievements.length ||
      plainExperience
  );

  if (loading) {
    return (
      <main className="loading-page">
        <div>Loading your resume...</div>

        <style jsx>{`
          .loading-page {
            min-height: 100vh;
            display: grid;
            place-items: center;
            background: #08030d;
            color: white;
            font-family: Arial, sans-serif;
          }
        `}</style>
    </main>
    );
  }

  if (!profile) {
    return (
      <main className="empty-page">
        <div className="empty-box">
          <h1>No resume data found</h1>

          <p>
            Please create your resume profile before
            opening the final resume.
          </p>

          <Link href="/create">
            ← Create your resume
          </Link>
        </div>

        <style jsx>{`
          .empty-page {
            min-height: 100vh;
            display: grid;
            place-items: center;
            background: #08030d;
            color: white;
          }

          .empty-box {
            text-align: center;
            max-width: 500px;
            padding: 40px;
          }

          .empty-box p {
            color: #aaa;
            margin: 12px 0 25px;
          }

          .empty-box a {
            color: #d946ef;
            text-decoration: none;
            font-weight: 700;
          }
        `}</style>
    </main>
    );
  }

  return (
    <AuthGuard fallbackMessage="Please log in to preview, customize, and export your tailored resume.">
      <main className="resume-page">
      {/* TOP BAR */}
      <header className="topbar no-print">
        <Link href="/create" className="brand">
          <span className="brand-mark">
            <span />
            <span />
            <span />
          </span>

          <span className="brand-name">
            Resume<span>AI</span>
          </span>
        </Link>

        <div className="top-actions">
          <Link href="/dashboard" className="back-btn">
            Dashboard
          </Link>
          <Link href="/match" className="back-btn">
            Match Report
          </Link>
          <Link href="/create" className="back-btn">
            ← Full Form
          </Link>

          <button
            type="button"
            className="back-btn"
            style={{
              background: "rgba(124, 58, 237, 0.2)",
              borderColor: "rgba(167, 139, 250, 0.45)",
              color: "#e9d5ff",
              cursor: "pointer",
            }}
            onClick={() => setShowCustomizer(true)}
          >
            ✏️ Live Customize & AI
          </button>

          <button
            className="download-btn"
            type="button"
            onClick={() => window.print()}
          >
            Download / Print
          </button>
        </div>
      </header>

      {/* PAGE HEADER */}
      <section className="resume-container">
        <div className="page-heading no-print">
          <div>
            <span className="eyebrow">
              FINAL RESUME · {templateName.toUpperCase()}
            </span>

            <h1>Your resume is ready.</h1>

            <p>
              {position
                ? `Built from your information${
                    company
                      ? ` for ${position} at ${company}.`
                      : ` for ${position}.`
                  }`
                : "Built from the information you provided."}
            </p>
          </div>

          {score !== null && (
            <div className="match-badge">
              <span>AI MATCH</span>
              <strong>{score}%</strong>
            </div>
          )}
        </div>

        {!analysis && (
          <div className="notice no-print">
            <strong>
              AI analysis is not available.
            </strong>

            <span>
              The resume below contains only information
              supplied in your profile.
            </span>
          </div>
        )}

        {!hasAnyResumeContent && (
          <div className="notice no-print">
            <strong>
              Your profile does not contain enough
              resume content yet.
            </strong>

            <span>
              Add experience, skills, education or
              projects before generating the final resume.
            </span>
          </div>
        )}

        {/* ACTUAL TEMPLATE */}
        <div className="resume-layout">
          <article
            className={`resume-paper template-${template}`}
          >
            <ResumeRenderer
              template={template}
              profile={hidePhotoForATS ? { ...profile, profileImage: "" } : profile}
              name={name}
              position={position}
              company={company}
              contactItems={contactItems}
              summary={summary}
              skills={skills}
              softSkills={softSkills}
              languages={languages}
              experience={experience}
              internships={internships}
              projects={projects}
              education={education}
              certifications={certifications}
              achievements={achievements}
              optimizedExperience={optimizedExperience}
              optimizedProjects={optimizedProjects}
              plainExperience={plainExperience}
            />
          </article>

          {/* RIGHT PANEL */}
          <aside className="side-panel no-print">
            <div className="side-card template-status">
              <span className="card-label">
                CUSTOMIZE & TEMPLATE
              </span>

              <h3>{templateName}</h3>

              <button
                type="button"
                onClick={() => setShowCustomizer(true)}
                style={{
                  width: "100%",
                  marginTop: 10,
                  marginBottom: 14,
                  padding: "10px 12px",
                  borderRadius: 10,
                  border: "1px solid rgba(167, 139, 250, 0.45)",
                  background: "linear-gradient(135deg, rgba(124, 58, 237, 0.35), rgba(37, 99, 235, 0.28))",
                  color: "#f5f3ff",
                  fontSize: 13,
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                ✏️ Edit Text & ✨ AI Magic Rewrite
              </button>

              <div style={{ fontSize: 11, fontWeight: 700, color: "#94a3b8", marginBottom: 8 }}>
                1-CLICK TEMPLATE SWITCHER
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 14 }}>
                {Object.entries(templateNames).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => handleTemplateSwitch(id)}
                    style={{
                      padding: "5px 9px",
                      borderRadius: 6,
                      fontSize: 11,
                      fontWeight: 600,
                      cursor: "pointer",
                      border:
                        template === id
                          ? "1px solid #a78bfa"
                          : "1px solid rgba(255, 255, 255, 0.12)",
                      background:
                        template === id
                          ? "rgba(124, 58, 237, 0.35)"
                          : "rgba(255, 255, 255, 0.04)",
                      color: template === id ? "#fff" : "#cbd5e1",
                    }}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <label
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  fontSize: 12,
                  color: "#cbd5e1",
                  cursor: "pointer",
                  paddingTop: 10,
                  borderTop: "1px solid rgba(255, 255, 255, 0.08)",
                }}
              >
                <input
                  type="checkbox"
                  checked={hidePhotoForATS}
                  onChange={(e) => setHidePhotoForATS(e.target.checked)}
                />
                <span>US/UK Strict ATS (Hide Photo)</span>
              </label>
            </div>

            {analysis && (
              <>
                <div className="side-card">
                  <span className="card-label">
                    AI ANALYSIS
                  </span>

                  <h3>Resume strength</h3>

                  {score !== null && (
                    <>
                      <div className="strength-score">
                        <strong>{score}</strong>
                        <span>/100</span>
                      </div>

                      <div className="strength-bar">
                        <div
                          style={{
                            width: `${score}%`,
                          }}
                        />
                      </div>
                    </>
                  )}

                  {analysis.verdict && (
                    <p>{analysis.verdict}</p>
                  )}
                </div>

                {analysis.keywords &&
                  analysis.keywords.length > 0 && (
                    <div className="side-card">
                      <span className="card-label">
                        ATS KEYWORDS
                      </span>

                      <div className="keyword-list">
                        {analysis.keywords.map(
                          (keyword, index) => (
                            <span
                              key={`${keyword}-${index}`}
                            >
                              {keyword}
                            </span>
                          )
                        )}
                      </div>
                    </div>
                  )}

                {analysis.recommendations &&
                  analysis.recommendations.length >
                    0 && (
                    <div className="side-card">
                      <span className="card-label">
                        RECOMMENDATIONS
                      </span>

                      <ul className="recommendations">
                        {analysis.recommendations.map(
                          (item, index) => (
                            <li
                              key={`recommendation-${index}`}
                            >
                              {item}
                            </li>
                          )
                        )}
                      </ul>
                    </div>
                  )}
              </>
            )}

            <PromotionSlot slot="sidebar" />

            <button
              type="button"
              className="print-side-btn"
              onClick={() => window.print()}
            >
              Print / Save as PDF
            </button>
          </aside>
        </div>
      </section>

      {showCustomizer && profile && (
        <LiveCustomizerModal
          profile={profile as unknown as CustomizerProfile}
          currentSummary={summary}
          currentSkills={skills}
          onClose={() => setShowCustomizer(false)}
          onSave={handleSaveCustomization}
        />
      )}

      <style jsx global>{`
        * {
          box-sizing: border-box;
        }

        body {
          margin: 0;
        }

        .resume-page {
          min-height: 100vh;
          background:
            radial-gradient(
              circle at top,
              #26043b 0,
              #0b0410 45%,
              #050207 100%
            );
          color: #f5eff8;
          padding-bottom: 80px;
          font-family: Arial, Helvetica, sans-serif;
        }

        .topbar {
          height: 76px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0 5%;
          border-bottom: 1px solid
            rgba(255, 255, 255, 0.08);
        }

        .brand {
          display: flex;
          align-items: center;
          gap: 10px;
          color: white;
          text-decoration: none;
        }

        .brand-mark {
          width: 28px;
          height: 28px;
          display: flex;
          align-items: flex-end;
          gap: 3px;
        }

        .brand-mark span {
          width: 6px;
          border-radius: 4px;
          background: #d946ef;
        }

        .brand-mark span:nth-child(1) {
          height: 12px;
        }

        .brand-mark span:nth-child(2) {
          height: 20px;
        }

        .brand-mark span:nth-child(3) {
          height: 28px;
        }

        .brand-name {
          font-size: 20px;
          font-weight: 800;
        }

        .brand-name span {
          color: #d946ef;
        }

        .top-actions {
          display: flex;
          gap: 12px;
          align-items: center;
        }

        .back-btn,
        .download-btn,
        .print-side-btn {
          border: 1px solid
            rgba(255, 255, 255, 0.12);
          background: rgba(255, 255, 255, 0.04);
          color: white;
          border-radius: 10px;
          padding: 11px 16px;
          text-decoration: none;
          cursor: pointer;
          font-size: 13px;
          font-weight: 700;
        }

        .download-btn,
        .print-side-btn {
          background: #a21caf;
          border-color: #c026d3;
        }

        .resume-container {
          width: min(1180px, 92%);
          margin: 0 auto;
          padding-top: 60px;
        }

        .page-heading {
          display: flex;
          justify-content: space-between;
          align-items: flex-end;
          gap: 30px;
          margin-bottom: 28px;
        }

        .eyebrow,
        .card-label {
          color: #d946ef;
          font-size: 11px;
          font-weight: 800;
          letter-spacing: 0.16em;
        }

        .page-heading h1 {
          margin: 8px 0;
          font-size: clamp(30px, 4vw, 48px);
        }

        .page-heading p {
          margin: 0;
          color: #aaa1b0;
          max-width: 700px;
          line-height: 1.6;
        }

        .match-badge {
          min-width: 130px;
          padding: 18px;
          border: 1px solid
            rgba(217, 70, 239, 0.35);
          border-radius: 16px;
          background: rgba(217, 70, 239, 0.08);
          text-align: center;
        }

        .match-badge span {
          display: block;
          color: #aaa1b0;
          font-size: 10px;
          letter-spacing: 0.14em;
        }

        .match-badge strong {
          display: block;
          margin-top: 5px;
          font-size: 34px;
          color: #e879f9;
        }

        .notice {
          display: flex;
          flex-direction: column;
          gap: 5px;
          margin-bottom: 22px;
          padding: 16px 18px;
          border: 1px solid
            rgba(217, 70, 239, 0.25);
          border-radius: 12px;
          background: rgba(217, 70, 239, 0.06);
        }

        .notice span {
          color: #aaa1b0;
          font-size: 13px;
        }

        .resume-layout {
          display: grid;
          grid-template-columns:
            minmax(0, 1fr) 310px;
          gap: 24px;
          align-items: start;
        }

        .resume-paper {
          background: white;
          color: #17131a;
          border-radius: 4px;
          min-height: 1120px;
          box-shadow:
            0 30px 80px rgba(0, 0, 0, 0.35);
          overflow: hidden;
        }

        .resume-inner {
          padding: 52px;
        }

        .resume-header {
          display: flex;
          justify-content: space-between;
          gap: 30px;
        }

        .identity {
          display: flex;
          gap: 16px;
          align-items: center;
        }

        .identity h2 {
          margin: 0;
          font-size: 30px;
        }

        .identity p {
          margin: 6px 0 0;
          color: #5e5662;
          font-size: 14px;
        }

        .identity small {
          display: block;
          margin-top: 4px;
          color: #756d79;
          font-size: 11px;
        }

        .profile-image {
          width: 68px;
          height: 68px;
          border-radius: 50%;
          object-fit: cover;
        }

        .contact-info {
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          gap: 5px;
          color: #5e5662;
          font-size: 11px;
          text-align: right;
          max-width: 280px;
          overflow-wrap: anywhere;
        }

        .resume-divider {
          height: 1px;
          background: #ddd7df;
          margin: 25px 0;
        }

        .resume-section {
          margin-bottom: 27px;
        }

        .resume-section h3 {
          margin: 0 0 11px;
          font-size: 12px;
          letter-spacing: 0.12em;
        }

        .resume-section > p {
          margin: 0;
          color: #403944;
          line-height: 1.7;
          font-size: 13px;
          white-space: pre-line;
        }

        .skills-grid {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
        }

        .skills-grid span {
          border: 1px solid #d8d1db;
          border-radius: 999px;
          padding: 7px 10px;
          font-size: 12px;
          color: #39313e;
        }

        .text-list p {
          margin: 0 0 10px;
          color: #403944;
          line-height: 1.7;
          font-size: 13px;
          white-space: pre-line;
        }

        .timeline-item {
          margin-bottom: 18px;
        }

        .timeline-top {
          display: flex;
          justify-content: space-between;
          gap: 15px;
        }

        .timeline-title {
          font-size: 14px;
          font-weight: 800;
          color: #1d1720;
        }

        .timeline-company {
          font-size: 12px;
          color: #6b626e;
          margin-top: 3px;
        }

        .timeline-date {
          font-size: 11px;
          color: #756d79;
          white-space: nowrap;
        }

        .timeline-details {
          margin-top: 7px;
          color: #403944;
          line-height: 1.65;
          font-size: 12.5px;
          white-space: pre-line;
        }

        .timeline-link {
          color: #8b159d;
          text-decoration: none;
          font-size: 11px;
        }

        .truth-note {
          margin-top: 45px;
          padding-top: 15px;
          border-top: 1px solid #e1dce3;
          color: #77707a;
          font-size: 10px;
          line-height: 1.5;
        }

        /* ======================================================
           01 CLASSIC — Harvard / Ivy-League ATS Standard
        ====================================================== */

        .template-classic {
          font-family: Georgia, "Times New Roman", serif;
          color: #111827;
        }

        .template-classic .classic-shell {
          padding: 48px 54px;
        }

        .template-classic .classic-header {
          text-align: center;
          margin-bottom: 14px;
        }

        .template-classic .classic-avatar {
          margin: 0 auto 10px;
          display: block;
          border: 1px solid #d1d5db;
        }

        .template-classic .classic-header h1 {
          margin: 0;
          font-size: 28px;
          letter-spacing: 0.08em;
          color: #000;
        }

        .template-classic .classic-subtitle {
          margin-top: 5px;
          font-size: 13px;
          font-style: italic;
          color: #374151;
        }

        .template-classic .classic-contact {
          margin-top: 8px;
          font-family: Arial, sans-serif;
          font-size: 11px;
          color: #4b5563;
          line-height: 1.5;
        }

        .template-classic .classic-double-rule {
          height: 4px;
          border-top: 1.5px solid #111;
          border-bottom: 1px solid #111;
          margin: 14px 0 24px;
        }

        .template-classic .resume-section h3 {
          font-family: Georgia, serif;
          font-size: 12px;
          letter-spacing: 0.14em;
          color: #000;
          border-bottom: 1px solid #111;
          padding-bottom: 4px;
          margin-bottom: 10px;
        }

        .template-classic .classic-inline-skills {
          font-family: Arial, sans-serif;
          font-size: 12.5px;
          color: #1f2937;
          line-height: 1.7;
        }

        /* ======================================================
           02 MODERN — Contemporary Teal Split-Overview
        ====================================================== */

        .template-modern {
          font-family: "Inter", Arial, Helvetica, sans-serif;
          border-top: 10px solid #0d9488;
        }

        .template-modern .modern-shell {
          padding: 44px 48px;
        }

        .template-modern .modern-header {
          border-left: 6px solid #0d9488;
          padding-left: 18px;
          padding-bottom: 18px;
          border-bottom: 1px solid #e2e8f0;
        }

        .template-modern .identity h2 {
          font-size: 36px;
          letter-spacing: -0.04em;
          color: #0f172a;
        }

        .template-modern .identity p {
          color: #0d9488;
          font-weight: 700;
        }

        .template-modern .modern-overview-grid {
          display: grid;
          grid-template-columns: 1.15fr 0.85fr;
          gap: 20px;
          margin: 22px 0 26px;
        }

        .template-modern .modern-summary-box,
        .template-modern .modern-skills-box {
          background: #f0fdfa;
          border: 1px solid #ccfbf1;
          border-radius: 10px;
          padding: 16px;
          margin-bottom: 0;
        }

        .template-modern .resume-section h3 {
          color: #0f766e;
          font-size: 11px;
          letter-spacing: 0.16em;
        }

        .template-modern .skills-grid span {
          border-radius: 6px;
          background: #ffffff;
          border-color: #99f6e4;
          color: #115e59;
          font-weight: 600;
        }

        .template-modern .timeline-item {
          padding-left: 14px;
          border-left: 2px solid #99f6e4;
        }

        /* ======================================================
           03 EXECUTIVE — Wall Street Navy & Gold
        ====================================================== */

        .template-executive {
          font-family: Georgia, "Times New Roman", serif;
        }

        .template-executive .executive-masthead {
          background: #0f172a;
          color: #ffffff;
          padding: 36px 52px;
          border-bottom: 4px solid #d97706;
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 24px;
        }

        .template-executive .executive-masthead-left {
          display: flex;
          align-items: center;
          gap: 16px;
        }

        .template-executive .executive-masthead h2 {
          margin: 0;
          font-size: 32px;
          letter-spacing: 0.03em;
          color: #ffffff;
        }

        .template-executive .executive-masthead p {
          margin: 5px 0 0;
          color: #fbbf24;
          font-family: Arial, sans-serif;
          font-size: 13px;
          font-weight: 700;
          letter-spacing: 0.08em;
          text-transform: uppercase;
        }

        .template-executive .executive-masthead small {
          display: block;
          margin-top: 4px;
          color: #94a3b8;
          font-family: Arial, sans-serif;
          font-size: 11px;
        }

        .template-executive .executive-masthead-contact {
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          gap: 4px;
          font-family: Arial, sans-serif;
          font-size: 11px;
          color: #cbd5e1;
          text-align: right;
        }

        .template-executive .resume-inner {
          padding: 42px 52px;
        }

        .template-executive .resume-section h3 {
          font-family: Arial, sans-serif;
          font-size: 11px;
          color: #0f172a;
          letter-spacing: 0.18em;
          border-bottom: 2px solid #d97706;
          padding-bottom: 5px;
        }

        .template-executive .executive-competency-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 8px 16px;
          font-family: Arial, sans-serif;
          font-size: 12px;
          color: #1e293b;
        }

        .template-executive .executive-competency-cell {
          padding: 4px 0;
          border-bottom: 1px solid #e2e8f0;
          font-weight: 600;
        }

        /* ======================================================
           04 MINIMAL — Swiss Typography Grid (Left-Label Rail)
        ====================================================== */

        .template-minimal {
          font-family: "Helvetica Neue", Arial, sans-serif;
          color: #0f172a;
        }

        .template-minimal .swiss-shell {
          padding: 58px 54px;
        }

        .template-minimal .minimal-header {
          padding-bottom: 22px;
          border-bottom: 1.5px solid #0f172a;
          margin-bottom: 26px;
        }

        .template-minimal .minimal-header .identity h2 {
          font-size: 38px;
          font-weight: 400;
          letter-spacing: -0.03em;
          color: #0f172a;
        }

        .template-minimal .minimal-header .identity p {
          color: #475569;
          font-size: 14px;
        }

        .template-minimal .minimal-contact-line {
          margin-top: 12px;
          font-size: 11px;
          color: #64748b;
          letter-spacing: 0.02em;
        }

        .template-minimal .swiss-rows {
          display: flex;
          flex-direction: column;
          gap: 22px;
        }

        .template-minimal .swiss-row {
          display: grid;
          grid-template-columns: 135px minmax(0, 1fr);
          gap: 24px;
          align-items: start;
          padding-bottom: 18px;
          border-bottom: 1px solid #e2e8f0;
        }

        .template-minimal .swiss-row:last-child {
          border-bottom: 0;
        }

        .template-minimal .swiss-label {
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 0.18em;
          color: #64748b;
          padding-top: 3px;
        }

        .template-minimal .swiss-content .resume-section {
          margin-bottom: 0;
        }

        .template-minimal .swiss-content .resume-section h3 {
          display: none;
        }

        .template-minimal .swiss-p {
          margin: 0;
          color: #334155;
          line-height: 1.7;
          font-size: 13px;
        }

        .template-minimal .skills-grid span {
          border: 0;
          border-bottom: 1px solid #94a3b8;
          padding: 3px 0;
          margin-right: 10px;
          border-radius: 0;
          color: #1e293b;
        }

        /* ======================================================
           05 PROFESSIONAL — Corporate Royal Blue Right-Sidebar
        ====================================================== */

        .template-professional {
          font-family: Arial, sans-serif;
        }

        .template-professional .professional-header {
          background: #eff6ff;
          border-bottom: 4px solid #1d4ed8;
          padding: 34px 48px;
        }

        .template-professional .professional-header .identity h2 {
          color: #1e3a8a;
        }

        .template-professional .professional-header .identity p {
          color: #1d4ed8;
          font-weight: 700;
        }

        .template-professional .resume-inner {
          padding: 34px 48px;
        }

        .template-professional .professional-columns {
          display: grid;
          grid-template-columns: minmax(0, 1fr) 235px;
          gap: 30px;
          align-items: start;
        }

        .template-professional .professional-side {
          background: #f8fafc;
          border: 1px solid #e2e8f0;
          border-radius: 10px;
          padding: 18px;
        }

        .template-professional .resume-section h3 {
          color: #1d4ed8;
          border-bottom: 1.5px solid #bfdbfe;
          padding-bottom: 6px;
        }

        .template-professional .timeline-item {
          padding-left: 14px;
          border-left: 3px solid #3b82f6;
        }

        .template-professional .skills-grid span {
          background: #ffffff;
          border-color: #bfdbfe;
          color: #1e40af;
          font-size: 11px;
        }

        /* ======================================================
           06 TECH — Silicon Valley Dark Terminal + Emerald
        ====================================================== */

        .template-tech {
          font-family: Arial, sans-serif;
          background: #ffffff;
          border-top: 6px solid #10b981;
        }

        .template-tech .tech-shell {
          padding: 40px 46px;
        }

        .template-tech .tech-header {
          background: #0f172a;
          color: white;
          border-radius: 10px;
          overflow: hidden;
          margin-bottom: 26px;
        }

        .template-tech .tech-terminal-dots {
          background: #1e293b;
          padding: 8px 16px;
          display: flex;
          align-items: center;
          gap: 6px;
        }

        .template-tech .tech-terminal-dots span {
          width: 9px;
          height: 9px;
          border-radius: 50%;
          background: #ef4444;
          display: inline-block;
        }

        .template-tech .tech-terminal-dots span:nth-child(2) {
          background: #f59e0b;
        }

        .template-tech .tech-terminal-dots span:nth-child(3) {
          background: #10b981;
        }

        .template-tech .tech-terminal-dots small {
          margin-left: 8px;
          color: #94a3b8;
          font-family: "Courier New", monospace;
          font-size: 11px;
        }

        .template-tech .tech-header-body {
          padding: 22px 24px;
        }

        .template-tech .tech-header .identity h2 {
          font-family: "Courier New", monospace;
          color: #ffffff;
          font-size: 28px;
        }

        .template-tech .tech-header .identity h2::before {
          content: "> ";
          color: #10b981;
        }

        .template-tech .tech-header .identity p {
          font-family: "Courier New", monospace;
          color: #34d399;
          font-size: 13px;
        }

        .template-tech .tech-header .identity small {
          font-family: "Courier New", monospace;
          color: #94a3b8;
        }

        .template-tech .tech-header .contact-info {
          margin-top: 14px;
          flex-direction: row;
          flex-wrap: wrap;
          align-items: flex-start;
          max-width: 100%;
          gap: 6px 10px;
        }

        .template-tech .tech-contact-pill {
          background: rgba(16, 185, 129, 0.14);
          border: 1px solid rgba(16, 185, 129, 0.35);
          color: #a7f3d0;
          padding: 3px 8px;
          border-radius: 4px;
          font-family: "Courier New", monospace;
          font-size: 10.5px;
        }

        .template-tech .resume-section h3 {
          font-family: "Courier New", monospace;
          color: #047857;
          font-size: 13px;
          letter-spacing: 0.06em;
        }

        .template-tech .skills-grid span {
          border: 1px solid #10b981;
          background: #ecfdf5;
          color: #065f46;
          border-radius: 4px;
          font-family: "Courier New", monospace;
          font-weight: 700;
        }

        .template-tech .timeline-item {
          border-left: 2px solid #a7f3d0;
          padding-left: 12px;
        }

        /* ======================================================
           07 CREATIVE — Warm Coral Asymmetric Editorial
        ====================================================== */

        .template-creative {
          font-family: Arial, sans-serif;
        }

        .template-creative .creative-top {
          background: linear-gradient(135deg, #c2410c, #f97316);
          color: white;
          padding: 36px 46px;
        }

        .template-creative .creative-top-inner {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 24px;
        }

        .template-creative .creative-top .identity h2 {
          color: white;
          font-size: 36px;
          margin: 0;
        }

        .template-creative .creative-top .identity p {
          color: #ffedd5;
          font-weight: 700;
        }

        .template-creative .creative-top .identity small {
          color: #fed7aa;
        }

        .template-creative .creative-contact-card {
          background: rgba(255, 255, 255, 0.16);
          border: 1px solid rgba(255, 255, 255, 0.25);
          border-radius: 10px;
          padding: 12px 16px;
          display: flex;
          flex-direction: column;
          gap: 4px;
          font-size: 11px;
          color: #fff;
          max-width: 240px;
          overflow-wrap: anywhere;
        }

        .template-creative .creative-body-grid {
          display: grid;
          grid-template-columns: 240px minmax(0, 1fr);
          min-height: 920px;
        }

        .template-creative .creative-left-rail {
          background: #fff7ed;
          border-right: 1px solid #fed7aa;
          padding: 34px 24px;
        }

        .template-creative .creative-right-story {
          padding: 34px 40px;
        }

        .template-creative .resume-section h3 {
          color: #c2410c;
          letter-spacing: 0.14em;
        }

        .template-creative .skills-grid span {
          background: #ea580c;
          color: white;
          border-color: #ea580c;
          font-size: 11px;
        }

        /* ======================================================
           08 STUDENT — Sky-Blue Campus & Fresher Card Grid
        ====================================================== */

        .template-student {
          font-family: Arial, sans-serif;
        }

        .template-student .student-header {
          padding: 36px 48px;
          background: #f0f9ff;
          border-bottom: 5px solid #0284c7;
        }

        .template-student .student-header .identity h2 {
          color: #0c4a6e;
          font-size: 32px;
        }

        .template-student .student-header .identity p {
          color: #0284c7;
          font-weight: 700;
        }

        .template-student .resume-inner {
          padding: 36px 48px;
        }

        .template-student .student-edu-highlight {
          background: #f8fafc;
          border: 1px solid #bae6fd;
          border-left: 5px solid #0284c7;
          border-radius: 10px;
          padding: 18px 20px;
          margin-bottom: 24px;
        }

        .template-student .student-edu-highlight .resume-section {
          margin-bottom: 0;
        }

        .template-student .student-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 24px;
          margin-bottom: 20px;
        }

        .template-student .student-col-card {
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 10px;
          padding: 18px;
        }

        .template-student .resume-section h3 {
          color: #0369a1;
          border-bottom: 2px solid #e0f2fe;
          padding-bottom: 6px;
        }

        .template-student .student-bottom-band {
          background: #f0f9ff;
          border-radius: 10px;
          padding: 18px 20px;
        }

        .template-student .student-bottom-band .resume-section:last-child {
          margin-bottom: 0;
        }

        .template-student .skills-grid span {
          background: #ffffff;
          border-color: #7dd3fc;
          color: #0369a1;
          font-weight: 600;
        }

        /* ======================================================
           09 TWO COLUMN — Deep Slate-Indigo Dark Sidebar
        ====================================================== */

        .template-two-column {
          padding: 0;
        }

        .two-column-shell {
          display: grid;
          grid-template-columns: 245px minmax(0, 1fr);
          min-height: 1120px;
        }

        .template-sidebar {
          background: linear-gradient(180deg, #1e293b, #0f172a);
          color: white;
          padding: 42px 26px;
        }

        .sidebar-avatar {
          width: 78px;
          height: 78px;
          border-radius: 16px;
          background: #4f46e5;
          display: grid;
          place-items: center;
          overflow: hidden;
          margin-bottom: 16px;
        }

        .sidebar-avatar img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .sidebar-avatar span {
          font-size: 26px;
          font-weight: 800;
        }

        .template-sidebar h2 {
          font-size: 22px;
          margin: 0;
        }

        .sidebar-role {
          color: #a5b4fc;
          font-size: 12px;
          line-height: 1.5;
          margin-top: 4px;
        }

        .sidebar-block {
          margin-top: 24px;
          display: flex;
          flex-direction: column;
          gap: 7px;
        }

        .sidebar-block b {
          font-size: 9px;
          letter-spacing: 0.16em;
          color: #818cf8;
          margin-bottom: 3px;
        }

        .sidebar-block span {
          font-size: 10.5px;
          line-height: 1.45;
          color: #e2e8f0;
          overflow-wrap: anywhere;
        }

        .sidebar-tags {
          display: flex;
          flex-wrap: wrap;
          gap: 5px;
        }

        .sidebar-tag {
          background: rgba(99, 102, 241, 0.25);
          border: 1px solid rgba(129, 140, 248, 0.35);
          padding: 3px 7px;
          border-radius: 5px;
          font-size: 10px !important;
        }

        .template-main {
          padding: 44px 40px;
        }

        .template-main .resume-section h3 {
          color: #4338ca;
          border-bottom: 1.5px solid #e0e7ff;
          padding-bottom: 5px;
        }

        /* ======================================================
           10 ELEGANT — Luxury Ivory & Burgundy Editorial Serif
        ====================================================== */

        .template-elegant {
          font-family: Georgia, "Times New Roman", serif;
          background: #fffdfb;
        }

        .template-elegant .elegant-header {
          background: #faf5ef;
          text-align: center;
          padding: 48px 54px 30px;
        }

        .template-elegant .elegant-header .identity {
          display: block;
        }

        .template-elegant .elegant-header .identity h2 {
          font-size: 38px;
          font-weight: 500;
          letter-spacing: 0.06em;
          color: #291818;
        }

        .template-elegant .elegant-header .identity p {
          font-style: italic;
          color: #881337;
          font-size: 15px;
        }

        .template-elegant .elegant-header .contact-info {
          margin: 14px auto 0;
          align-items: center;
          text-align: center;
          flex-direction: row;
          justify-content: center;
          flex-wrap: wrap;
          max-width: 100%;
          gap: 5px 14px;
          font-family: Arial, sans-serif;
          color: #57534e;
        }

        .template-elegant .elegant-ornament-rule {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 0 54px;
          margin: 18px 0 28px;
        }

        .template-elegant .elegant-ornament-rule span {
          flex: 1;
          height: 1px;
          background: #d6c5b8;
        }

        .template-elegant .elegant-ornament-rule b {
          color: #881337;
          font-size: 12px;
        }

        .template-elegant .elegant-content {
          padding: 0 54px 52px;
        }

        .template-elegant .elegant-quote {
          font-style: italic;
          text-align: center;
          color: #44403c;
          max-width: 640px;
          margin: 0 auto;
        }

        .template-elegant .resume-section h3 {
          color: #881337;
          font-weight: 600;
          letter-spacing: 0.18em;
          border-bottom: 1px solid #eadfd6;
          padding-bottom: 5px;
        }

        .template-elegant .elegant-two-col {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 28px;
          margin-top: 8px;
        }

        .template-elegant .skills-grid span {
          border: 0;
          border-bottom: 1px solid #d6c5b8;
          border-radius: 0;
          padding: 4px 6px;
          font-style: italic;
          color: #44403c;
        }

        /* SIDE PANEL */

        .side-panel {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .side-card {
          padding: 22px;
          border: 1px solid
            rgba(255, 255, 255, 0.08);
          border-radius: 16px;
          background: rgba(
            255,
            255,
            255,
            0.035
          );
        }

        .side-card h3 {
          margin: 10px 0;
          font-size: 18px;
        }

        .side-card p {
          color: #aaa1b0;
          font-size: 13px;
          line-height: 1.55;
        }

        .strength-score {
          display: flex;
          align-items: baseline;
          gap: 5px;
        }

        .strength-score strong {
          font-size: 48px;
        }

        .strength-score span {
          color: #8e8593;
        }

        .strength-bar {
          height: 7px;
          margin: 12px 0 16px;
          border-radius: 10px;
          overflow: hidden;
          background: #291d30;
        }

        .strength-bar div {
          height: 100%;
          background: #d946ef;
        }

        .keyword-list {
          display: flex;
          flex-wrap: wrap;
          gap: 7px;
          margin-top: 12px;
        }

        .keyword-list span {
          border: 1px solid
            rgba(217, 70, 239, 0.25);
          border-radius: 999px;
          padding: 7px 10px;
          font-size: 11px;
          color: #e9d5ff;
          background: rgba(
            217,
            70,
            239,
            0.06
          );
        }

        .recommendations {
          margin: 12px 0 0;
          padding-left: 18px;
          color: #b8aebd;
          font-size: 13px;
          line-height: 1.6;
        }

        .recommendations li {
          margin-bottom: 10px;
        }

        .print-side-btn {
          width: 100%;
        }

        /* RESPONSIVE */

        @media (max-width: 900px) {
          .resume-layout {
            grid-template-columns: 1fr;
          }

          .side-panel {
            display: grid;
            grid-template-columns: repeat(2, 1fr);
          }

          .professional-columns {
            grid-template-columns: 1fr;
          }
        }

        @media (max-width: 650px) {
          .topbar {
            padding: 0 4%;
          }

          .back-btn {
            display: none;
          }

          .resume-container {
            width: 94%;
            padding-top: 35px;
          }

          .page-heading {
            flex-direction: column;
            align-items: flex-start;
          }

          .match-badge {
            width: 100%;
          }

          .resume-paper {
            min-height: auto;
          }

          .resume-inner {
            padding: 30px 22px !important;
          }

          .resume-header {
            flex-direction: column;
          }

          .contact-info {
            align-items: flex-start;
            text-align: left;
          }

          .side-panel {
            display: flex;
          }

          .two-column-shell {
            grid-template-columns: 1fr;
          }

          .template-sidebar {
            padding: 30px;
          }

          .template-main {
            padding: 30px 22px;
          }

          .professional-columns,
          .student-grid,
          .modern-overview-grid,
          .creative-body-grid,
          .elegant-two-col,
          .swiss-row,
          .executive-competency-grid {
            grid-template-columns: 1fr;
          }

          .creative-top-inner,
          .executive-masthead {
            flex-direction: column;
            align-items: flex-start;
          }

          .professional-side {
            border-left: 0 !important;
            border-top: 1px solid #ddd4e0;
            padding-left: 0 !important;
            padding-top: 25px;
          }

          .timeline-top {
            flex-direction: column;
            gap: 4px;
          }

          .timeline-date {
            white-space: normal;
          }

          .template-elegant
            .elegant-header {
            padding: 35px 22px 25px;
          }

          .template-elegant
            .elegant-content {
            padding: 0 22px 30px;
          }

          .template-executive
            .resume-inner {
            padding: 30px 22px !important;
          }

          .template-minimal
            .resume-inner {
            padding: 35px 22px !important;
          }

          .template-professional
            .professional-header {
            padding: 30px 22px;
          }

          .template-creative
            .creative-top {
            padding: 35px 22px;
          }

          .template-creative
            .creative-content {
            padding: 30px 22px;
          }

          .template-student
            .student-header {
            padding: 30px 22px;
          }

          .template-tech .resume-inner {
            padding: 25px 20px !important;
          }

          .template-modern .resume-inner {
            padding: 30px 22px !important;
          }

          .template-modern
            .identity
            h2 {
            font-size: 32px;
          }

          .template-creative
            .identity
            h2 {
            font-size: 34px;
          }

          .template-elegant
            .identity
            h2 {
            font-size: 32px;
          }
        }

        /* PRINT */

        @media print {
          body {
            margin: 0;
            background: white;
          }

          .no-print {
            display: none !important;
          }

          .resume-page {
            background: white;
            color: #111;
            padding: 0;
          }

          .resume-container {
            width: 100%;
            padding: 0;
            margin: 0;
          }

          .resume-layout {
            display: block;
          }

          .resume-paper {
            box-shadow: none;
            border-radius: 0;
            width: 100%;
            min-height: auto;
            overflow: visible;
          }

          .resume-inner {
            min-height: auto;
          }

          .template-sidebar {
            print-color-adjust: exact;
            -webkit-print-color-adjust: exact;
          }

          .creative-top,
          .creative-left-rail,
          .student-header,
          .student-edu-highlight,
          .student-bottom-band,
          .professional-header,
          .professional-side,
          .executive-masthead,
          .elegant-header,
          .modern-summary-box,
          .modern-skills-box,
          .tech-header {
            print-color-adjust: exact;
            -webkit-print-color-adjust: exact;
          }

          .resume-section {
            break-inside: avoid;
          }

          .timeline-item {
            break-inside: avoid;
          }

          .skills-grid {
            break-inside: avoid;
          }

          @page {
            size: A4;
            margin: 0;
          }
        }
      `}</style>
      <CareerChatbot
        company={company}
        role={position}
        jobType={template}
        jobDescription={profile?.jobDescription}
        resumeText={profile?.resumeText}
        jobAnalysis={analysis}
      />
      </main>
    </AuthGuard>
  );
}
