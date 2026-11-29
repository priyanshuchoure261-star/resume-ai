"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ResumeAuditResult } from "@/lib/ai-service";
import PromotionSlot from "@/components/ads/PromotionSlot";

export default function ResumeAuditPage() {
  const router = useRouter();

  const [rawText, setRawText] = useState("");
  const [targetRole, setTargetRole] = useState("Software Engineer");
  const [targetCompany, setTargetCompany] = useState("");
  const [isAuditing, setIsAuditing] = useState(false);
  const [auditResult, setAuditResult] = useState<ResumeAuditResult | null>(null);
  const [activeTab, setActiveTab] = useState<"overview" | "grammar" | "keywords" | "bullets">("overview");
  const [isUploading, setIsUploading] = useState(false);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch("/api/extract-resume", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (data.text) {
        setRawText(data.text);
      } else {
        alert("Could not extract text. Please paste your resume text manually.");
      }
    } catch {
      alert("Error extracting file. Please paste text directly.");
    } finally {
      setIsUploading(false);
    }
  };

  const handleRunAudit = async () => {
    if (!rawText.trim() || rawText.trim().length < 30) {
      alert("Please upload a resume or paste at least 30 characters of your resume text.");
      return;
    }

    setIsAuditing(true);
    try {
      const res = await fetch("/api/ai/audit-resume", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          rawResumeText: rawText,
          targetJobRole: targetRole,
          targetCompany: targetCompany,
        }),
      });

      const data = await res.json();
      if (data.success && data.audit) {
        setAuditResult(data.audit);
      } else {
        alert(data.error || "Failed to analyze resume. Please try again.");
      }
    } catch {
      alert("Network error while auditing resume.");
    } finally {
      setIsAuditing(false);
    }
  };

  const handleApplyUpgrades = () => {
    if (!auditResult) return;
    const profile = auditResult.enhancedProfile;
    sessionStorage.setItem("resumeAI_profile", JSON.stringify(profile));
    sessionStorage.setItem("resumeAIData", JSON.stringify(profile));
    sessionStorage.setItem("resumeProfile", JSON.stringify(profile));
    router.push("/resume");
  };

  return (
    <div style={styles.page}>
      {/* HEADER */}
      <header style={styles.header}>
        <div style={styles.headerInner}>
          <Link href="/" style={styles.brand}>
            <span style={styles.brandMark}>
              <span /><span /><span />
            </span>
            <span style={styles.brandText}>
              Resume<span style={{ color: "#a78bfa" }}>AI</span>
            </span>
          </Link>
          <nav style={{ display: "flex", gap: 16, alignItems: "center" }}>
            <Link href="/create" style={styles.navLink}>Create New</Link>
            <Link href="/dashboard" style={styles.navLink}>Dashboard</Link>
            <Link href="/pricing" style={styles.navLink}>Pricing</Link>
          </nav>
        </div>
      </header>

      <main style={styles.container}>
        {/* HERO TITLE */}
        <div style={styles.heroSection}>
          <div style={styles.badge}>⚡ AI RESUME DOCTOR & GRAMMAR AUDITOR</div>
          <h1 style={styles.title}>
            Analyze, Fix & <span style={styles.gradientText}>Supercharge Your Old Resume</span>
          </h1>
          <p style={styles.subtitle}>
            Upload your existing resume. Our AI inspects grammar, eliminates weak passive phrases, checks ATS keyword density for your target job, and rewrites your bullets with the Google XYZ formula.
          </p>
        </div>

        {/* INPUT FORM */}
        {!auditResult && (
          <div style={styles.inputCard}>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 20, marginBottom: 24 }}>
              <div>
                <label style={styles.label}>Target Job Role *</label>
                <input
                  type="text"
                  value={targetRole}
                  onChange={(e) => setTargetRole(e.target.value)}
                  placeholder="e.g. Senior Frontend Engineer, Data Analyst"
                  style={styles.input}
                />
              </div>
              <div>
                <label style={styles.label}>Target Company (Optional)</label>
                <input
                  type="text"
                  value={targetCompany}
                  onChange={(e) => setTargetCompany(e.target.value)}
                  placeholder="e.g. Google, Microsoft, TCS, Amazon"
                  style={styles.input}
                />
              </div>
            </div>

            {/* FILE UPLOAD BOX */}
            <div style={styles.dropZone}>
              <div style={{ fontSize: 36, marginBottom: 10 }}>📄</div>
              <strong style={{ color: "#f8fafc", fontSize: 16 }}>Upload your existing Resume (PDF / DOCX)</strong>
              <p style={{ color: "#94a3b8", fontSize: 13, marginTop: 4 }}>
                Instant text extraction & formatting analysis
              </p>
              <label style={styles.uploadBtn}>
                {isUploading ? "Extracting..." : "Choose File"}
                <input
                  type="file"
                  accept=".pdf,.docx,.doc,.txt"
                  onChange={handleFileUpload}
                  style={{ display: "none" }}
                  disabled={isUploading}
                />
              </label>
            </div>

            <div style={{ textAlign: "center", margin: "16px 0", color: "#64748b", fontSize: 12, fontWeight: 700 }}>
              — OR PASTE RESUME TEXT DIRECTLY —
            </div>

            <textarea
              value={rawText}
              onChange={(e) => setRawText(e.target.value)}
              placeholder="Paste your existing resume text here..."
              rows={8}
              style={styles.textarea}
            />

            <button
              onClick={handleRunAudit}
              disabled={isAuditing}
              style={styles.primaryAuditBtn}
            >
              {isAuditing ? "⚡ Auditing Grammar, Tone & ATS Keywords..." : "🔍 Run AI Audit & Fix Sentences →"}
            </button>
          </div>
        )}

        {/* AUDIT RESULTS DASHBOARD */}
        {auditResult && (
          <div style={{ animation: "fadeIn 0.3s ease" }}>
            {/* SCORE SUMMARY CARDS */}
            <div style={styles.metricsRow}>
              <div style={styles.metricCard}>
                <span style={styles.metricLabel}>Overall Readiness</span>
                <span style={{ fontSize: 36, fontWeight: 900, color: "#38bdf8" }}>{auditResult.overallScore}%</span>
                <span style={{ fontSize: 12, color: "#94a3b8" }}>International standard</span>
              </div>
              <div style={styles.metricCard}>
                <span style={styles.metricLabel}>Grammar & Syntax</span>
                <span style={{ fontSize: 36, fontWeight: 900, color: "#4ade80" }}>{auditResult.grammarScore}%</span>
                <span style={{ fontSize: 12, color: "#94a3b8" }}>Tone & spelling check</span>
              </div>
              <div style={styles.metricCard}>
                <span style={styles.metricLabel}>ATS Match Score</span>
                <span style={{ fontSize: 36, fontWeight: 900, color: "#c084fc" }}>{auditResult.atsScore}%</span>
                <span style={{ fontSize: 12, color: "#94a3b8" }}>Target role keywords</span>
              </div>
              <div style={styles.metricCard}>
                <span style={styles.metricLabel}>Impact & Metrics</span>
                <span style={{ fontSize: 36, fontWeight: 900, color: "#facc15" }}>{auditResult.impactScore}%</span>
                <span style={{ fontSize: 12, color: "#94a3b8" }}>Action verbs & results</span>
              </div>
            </div>

            {/* ACTION BANNER */}
            <div style={styles.applyBanner}>
              <div>
                <strong style={{ color: "white", fontSize: 16 }}>Ready to transform your resume?</strong>
                <p style={{ color: "#cbd5e1", fontSize: 13, margin: "4px 0 0" }}>
                  AI has upgraded your weak phrases to Google XYZ formula bullets and filled in missing ATS keywords.
                </p>
              </div>
              <div style={{ display: "flex", gap: 12 }}>
                <button
                  onClick={() => setAuditResult(null)}
                  style={styles.secondaryBtn}
                >
                  Audit Another
                </button>
                <button
                  onClick={handleApplyUpgrades}
                  style={styles.magicApplyBtn}
                >
                  ✨ Apply AI Upgrades & Open in 10 Templates →
                </button>
              </div>
            </div>

            {/* TAB NAVIGATION */}
            <div style={styles.tabNav}>
              <button
                onClick={() => setActiveTab("overview")}
                style={activeTab === "overview" ? styles.activeTab : styles.tab}
              >
                📊 Sentence Enhancements ({auditResult.bulletEnhancements.length})
              </button>
              <button
                onClick={() => setActiveTab("grammar")}
                style={activeTab === "grammar" ? styles.activeTab : styles.tab}
              >
                ✍️ Grammar & Tone Issues ({auditResult.grammarIssues.length})
              </button>
              <button
                onClick={() => setActiveTab("keywords")}
                style={activeTab === "keywords" ? styles.activeTab : styles.tab}
              >
                🎯 ATS Keywords ({auditResult.matchedKeywords.length} Matched / {auditResult.missingKeywords.length} Missing)
              </button>
            </div>

            {/* TAB CONTENT: BULLET ENHANCEMENTS */}
            {activeTab === "overview" && (
              <div style={styles.tabContentCard}>
                <h3 style={{ color: "white", fontSize: 18, marginBottom: 16 }}>
                  Before vs. After: Sentence Rewrites with Google XYZ Formula
                </h3>
                <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                  {auditResult.bulletEnhancements.map((b, i) => (
                    <div key={i} style={styles.diffCard}>
                      <div style={styles.diffRow}>
                        <span style={styles.diffTagBefore}>OLD PHRASE</span>
                        <p style={{ color: "#ef4444", fontSize: 14, margin: "6px 0 0", textDecoration: "line-through" }}>
                          {b.original}
                        </p>
                      </div>
                      <div style={styles.diffRow}>
                        <span style={styles.diffTagAfter}>AI ENHANCED (XYZ FORMULA)</span>
                        <p style={{ color: "#4ade80", fontSize: 14, margin: "6px 0 0", fontWeight: 600 }}>
                          {b.enhanced}
                        </p>
                        <p style={{ color: "#94a3b8", fontSize: 12, marginTop: 4, fontStyle: "italic" }}>
                          💡 {b.reason}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB CONTENT: GRAMMAR & TONE */}
            {activeTab === "grammar" && (
              <div style={styles.tabContentCard}>
                <h3 style={{ color: "white", fontSize: 18, marginBottom: 16 }}>
                  Grammar & Passive Voice Flagged Items
                </h3>
                {auditResult.grammarIssues.length === 0 ? (
                  <p style={{ color: "#86efac" }}>✅ No critical grammatical errors detected!</p>
                ) : (
                  <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                    {auditResult.grammarIssues.map((g, i) => (
                      <div key={i} style={styles.issueCard}>
                        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                          <span style={styles.issueBadge}>{g.type.replace("_", " ").toUpperCase()}</span>
                          <span style={{ color: "#cbd5e1", fontSize: 14 }}>{g.explanation}</span>
                        </div>
                        <div style={{ marginTop: 8, fontSize: 13 }}>
                          <span style={{ color: "#f87171" }}>Original: &quot;{g.original}&quot;</span>
                          <span style={{ color: "#64748b", margin: "0 8px" }}>→</span>
                          <strong style={{ color: "#4ade80" }}>Recommendation: &quot;{g.suggestion}&quot;</strong>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* TAB CONTENT: KEYWORDS */}
            {activeTab === "keywords" && (
              <div style={styles.tabContentCard}>
                <h3 style={{ color: "white", fontSize: 18, marginBottom: 16 }}>
                  ATS Keyword Matching for &quot;{targetRole}&quot;
                </h3>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>
                  <div>
                    <h4 style={{ color: "#86efac", fontSize: 14, marginBottom: 10 }}>
                      ✅ Matched ATS Keywords ({auditResult.matchedKeywords.length})
                    </h4>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                      {auditResult.matchedKeywords.map((k) => (
                        <span key={k} style={styles.chipMatched}>{k}</span>
                      ))}
                    </div>
                  </div>
                  <div>
                    <h4 style={{ color: "#f87171", fontSize: 14, marginBottom: 10 }}>
                      ⚠️ Missing High-Value Keywords ({auditResult.missingKeywords.length})
                    </h4>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                      {auditResult.missingKeywords.map((k) => (
                        <span key={k} style={styles.chipMissing}>+ {k}</span>
                      ))}
                    </div>
                    <p style={{ color: "#94a3b8", fontSize: 12, marginTop: 12 }}>
                      * These missing keywords have been automatically woven into your enhanced resume draft!
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        <div style={{ marginTop: 40 }}>
          <PromotionSlot slot="banner" />
        </div>
      </main>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  page: {
    minHeight: "100vh",
    backgroundColor: "#07030d",
    color: "#f8fafc",
    fontFamily: "Inter, -apple-system, sans-serif",
    paddingBottom: 80,
  },
  header: {
    borderBottom: "1px solid rgba(255, 255, 255, 0.08)",
    backgroundColor: "rgba(10, 4, 18, 0.8)",
    backdropFilter: "blur(12px)",
    position: "sticky",
    top: 0,
    zIndex: 50,
  },
  headerInner: {
    maxWidth: 1200,
    margin: "0 auto",
    padding: "14px 24px",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
  },
  brand: {
    display: "flex",
    alignItems: "center",
    gap: 10,
    textDecoration: "none",
  },
  brandMark: {
    width: 28,
    height: 28,
    borderRadius: 7,
    background: "linear-gradient(135deg, #7c3aed, #4f46e5)",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 2,
  },
  brandText: {
    fontSize: 20,
    fontWeight: 800,
    color: "white",
    letterSpacing: "-0.5px",
  },
  navLink: {
    color: "#94a3b8",
    fontSize: 14,
    fontWeight: 500,
    textDecoration: "none",
  },
  container: {
    maxWidth: 1000,
    margin: "0 auto",
    padding: "40px 24px",
  },
  heroSection: {
    textAlign: "center",
    marginBottom: 36,
  },
  badge: {
    display: "inline-block",
    padding: "6px 14px",
    borderRadius: 20,
    background: "rgba(124, 58, 237, 0.15)",
    border: "1px solid rgba(124, 58, 237, 0.35)",
    color: "#c4b5fd",
    fontSize: 12,
    fontWeight: 700,
    letterSpacing: "0.5px",
    marginBottom: 14,
  },
  title: {
    fontSize: 36,
    fontWeight: 800,
    color: "white",
    lineHeight: 1.2,
    marginBottom: 12,
  },
  gradientText: {
    background: "linear-gradient(135deg, #a78bfa, #38bdf8)",
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent",
  },
  subtitle: {
    color: "#94a3b8",
    fontSize: 16,
    maxWidth: 720,
    margin: "0 auto",
    lineHeight: 1.6,
  },
  inputCard: {
    backgroundColor: "rgba(255, 255, 255, 0.03)",
    border: "1px solid rgba(255, 255, 255, 0.08)",
    borderRadius: 18,
    padding: 32,
    boxShadow: "0 20px 40px rgba(0,0,0,0.4)",
  },
  label: {
    display: "block",
    fontSize: 13,
    fontWeight: 600,
    color: "#cbd5e1",
    marginBottom: 8,
  },
  input: {
    width: "100%",
    padding: "12px 16px",
    backgroundColor: "rgba(0,0,0,0.4)",
    border: "1px solid rgba(255, 255, 255, 0.12)",
    borderRadius: 10,
    color: "white",
    fontSize: 14,
    outline: "none",
  },
  dropZone: {
    border: "2px dashed rgba(124, 58, 237, 0.4)",
    borderRadius: 14,
    backgroundColor: "rgba(124, 58, 237, 0.04)",
    padding: "30px 20px",
    textAlign: "center",
    marginBottom: 16,
  },
  uploadBtn: {
    display: "inline-block",
    marginTop: 14,
    padding: "9px 20px",
    borderRadius: 8,
    background: "linear-gradient(135deg, #7c3aed, #6366f1)",
    color: "white",
    fontSize: 13,
    fontWeight: 600,
    cursor: "pointer",
  },
  textarea: {
    width: "100%",
    padding: 16,
    backgroundColor: "rgba(0,0,0,0.4)",
    border: "1px solid rgba(255, 255, 255, 0.12)",
    borderRadius: 12,
    color: "#f8fafc",
    fontSize: 13,
    lineHeight: 1.5,
    fontFamily: "monospace",
    resize: "vertical",
    outline: "none",
    marginBottom: 20,
  },
  primaryAuditBtn: {
    width: "100%",
    padding: "16px 24px",
    borderRadius: 12,
    background: "linear-gradient(135deg, #7c3aed, #3b82f6)",
    color: "white",
    fontSize: 16,
    fontWeight: 700,
    border: "none",
    cursor: "pointer",
    boxShadow: "0 10px 25px rgba(124, 58, 237, 0.4)",
  },
  metricsRow: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
    gap: 16,
    marginBottom: 24,
  },
  metricCard: {
    backgroundColor: "rgba(255, 255, 255, 0.03)",
    border: "1px solid rgba(255, 255, 255, 0.08)",
    borderRadius: 14,
    padding: "20px 16px",
    textAlign: "center",
    display: "flex",
    flexDirection: "column",
    gap: 4,
  },
  metricLabel: {
    fontSize: 12,
    color: "#94a3b8",
    fontWeight: 600,
    textTransform: "uppercase",
    letterSpacing: "0.5px",
  },
  applyBanner: {
    backgroundColor: "rgba(124, 58, 237, 0.15)",
    border: "1px solid rgba(124, 58, 237, 0.35)",
    borderRadius: 14,
    padding: "20px 24px",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: 16,
    marginBottom: 28,
  },
  magicApplyBtn: {
    padding: "12px 22px",
    borderRadius: 10,
    background: "linear-gradient(135deg, #22c55e, #10b981)",
    color: "white",
    fontSize: 14,
    fontWeight: 700,
    border: "none",
    cursor: "pointer",
    boxShadow: "0 4px 14px rgba(34, 197, 94, 0.3)",
  },
  secondaryBtn: {
    padding: "12px 18px",
    borderRadius: 10,
    background: "rgba(255, 255, 255, 0.08)",
    color: "#cbd5e1",
    fontSize: 14,
    fontWeight: 600,
    border: "1px solid rgba(255, 255, 255, 0.15)",
    cursor: "pointer",
  },
  tabNav: {
    display: "flex",
    gap: 8,
    borderBottom: "1px solid rgba(255, 255, 255, 0.08)",
    paddingBottom: 12,
    marginBottom: 20,
    overflowX: "auto",
  },
  tab: {
    padding: "8px 16px",
    borderRadius: 8,
    background: "none",
    border: "none",
    color: "#94a3b8",
    fontSize: 14,
    fontWeight: 600,
    cursor: "pointer",
  },
  activeTab: {
    padding: "8px 16px",
    borderRadius: 8,
    background: "rgba(124, 58, 237, 0.2)",
    border: "1px solid rgba(124, 58, 237, 0.4)",
    color: "#c4b5fd",
    fontSize: 14,
    fontWeight: 700,
    cursor: "pointer",
  },
  tabContentCard: {
    backgroundColor: "rgba(255, 255, 255, 0.02)",
    border: "1px solid rgba(255, 255, 255, 0.06)",
    borderRadius: 16,
    padding: 24,
  },
  diffCard: {
    backgroundColor: "rgba(0, 0, 0, 0.3)",
    border: "1px solid rgba(255, 255, 255, 0.07)",
    borderRadius: 12,
    padding: 16,
    display: "flex",
    flexDirection: "column",
    gap: 12,
  },
  diffRow: {},
  diffTagBefore: {
    fontSize: 10,
    fontWeight: 700,
    color: "#ef4444",
    backgroundColor: "rgba(239, 68, 68, 0.12)",
    padding: "2px 8px",
    borderRadius: 4,
    letterSpacing: "0.5px",
  },
  diffTagAfter: {
    fontSize: 10,
    fontWeight: 700,
    color: "#22c55e",
    backgroundColor: "rgba(34, 197, 94, 0.12)",
    padding: "2px 8px",
    borderRadius: 4,
    letterSpacing: "0.5px",
  },
  issueCard: {
    backgroundColor: "rgba(0, 0, 0, 0.3)",
    border: "1px solid rgba(255, 255, 255, 0.07)",
    borderRadius: 10,
    padding: 14,
  },
  issueBadge: {
    fontSize: 10,
    fontWeight: 700,
    color: "#f59e0b",
    backgroundColor: "rgba(245, 158, 11, 0.12)",
    padding: "2px 8px",
    borderRadius: 4,
  },
  chipMatched: {
    fontSize: 12,
    fontWeight: 600,
    color: "#86efac",
    backgroundColor: "rgba(34, 197, 94, 0.1)",
    border: "1px solid rgba(34, 197, 94, 0.25)",
    padding: "4px 10px",
    borderRadius: 6,
  },
  chipMissing: {
    fontSize: 12,
    fontWeight: 600,
    color: "#fca5a5",
    backgroundColor: "rgba(239, 68, 68, 0.1)",
    border: "1px solid rgba(239, 68, 68, 0.25)",
    padding: "4px 10px",
    borderRadius: 6,
  },
};
