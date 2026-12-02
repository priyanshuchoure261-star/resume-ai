"use client";

import React, { useState } from "react";

export interface CustomizerExperience {
  id: string;
  role: string;
  company: string;
  startDate: string;
  endDate: string;
  location: string;
  details: string;
}

export interface CustomizerProject {
  id: string;
  name: string;
  role: string;
  link: string;
  details: string;
}

export interface CustomizerProfile {
  name?: string;
  fullName?: string;
  email?: string;
  phone?: string;
  location?: string;
  linkedin?: string;
  github?: string;
  portfolio?: string;
  targetPosition?: string;
  position?: string;
  targetCompany?: string;
  selectedCompany?: string;
  company?: string;
  summary?: string;
  skills?: string;
  technicalSkills?: string;
  softSkills?: string;
  languages?: string;
  experience?: string | CustomizerExperience[];
  experienceItems?: CustomizerExperience[];
  experienceList?: CustomizerExperience[];
  projects?: CustomizerProject[];
  [key: string]: unknown;
}

interface RewriteVariations {
  impactVersion: string;
  conciseVersion: string;
  metricVersion: string;
}

interface LiveCustomizerModalProps {
  profile: CustomizerProfile;
  currentSummary: string;
  currentSkills: string[];
  onClose: () => void;
  onSave: (updated: CustomizerProfile) => void;
}

export default function LiveCustomizerModal({
  profile,
  currentSummary,
  currentSkills,
  onClose,
  onSave,
}: LiveCustomizerModalProps) {
  const [fullName, setFullName] = useState(
    (profile.fullName || profile.name || "").trim()
  );
  const [targetRole, setTargetRole] = useState(
    (profile.targetPosition || profile.position || "").trim()
  );
  const [targetCompany, setTargetCompany] = useState(
    (profile.targetCompany || profile.selectedCompany || profile.company || "").trim()
  );
  const [email, setEmail] = useState((profile.email || "").trim());
  const [phone, setPhone] = useState((profile.phone || "").trim());
  const [location, setLocation] = useState((profile.location || "").trim());
  const [summary, setSummary] = useState(currentSummary || "");
  const [skills, setSkills] = useState(
    currentSkills.length > 0
      ? currentSkills.join(", ")
      : (profile.technicalSkills || profile.skills || "").trim()
  );

  const initialExperiences: CustomizerExperience[] = Array.isArray(profile.experience)
    ? profile.experience
    : Array.isArray(profile.experienceItems)
    ? profile.experienceItems
    : Array.isArray(profile.experienceList)
    ? profile.experienceList
    : [];

  const [experiences, setExperiences] = useState<CustomizerExperience[]>(
    initialExperiences.map((exp, idx) => ({
      id: exp.id || `exp_${idx}`,
      role: exp.role || "",
      company: exp.company || "",
      startDate: exp.startDate || "",
      endDate: exp.endDate || "",
      location: exp.location || "",
      details: exp.details || "",
    }))
  );

  const [projects, setProjects] = useState<CustomizerProject[]>(
    Array.isArray(profile.projects)
      ? profile.projects.map((p, idx) => ({
          id: p.id || `proj_${idx}`,
          name: p.name || "",
          role: p.role || "",
          link: p.link || "",
          details: p.details || "",
        }))
      : []
  );

  const [rewritingKey, setRewritingKey] = useState<string | null>(null);
  const [variationsMap, setVariationsMap] = useState<Record<string, RewriteVariations>>({});

  const handleMagicRewrite = async (
    key: string,
    text: string
  ) => {
    if (!text.trim()) {
      alert("Please enter a short note or bullet first so AI can rewrite it.");
      return;
    }

    setRewritingKey(key);
    try {
      const res = await fetch("/api/ai/magic-rewrite", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bulletText: text,
          targetRole: targetRole || "Software Engineer",
        }),
      });
      const data = await res.json();
      if (data.success && data.variations) {
        setVariationsMap((prev) => ({
          ...prev,
          [key]: data.variations,
        }));
      } else {
        alert(data.error || "Could not rewrite text right now.");
      }
    } catch {
      alert("Network error contacting AI rewrite service.");
    } finally {
      setRewritingKey(null);
    }
  };

  const applyExperienceVariation = (idx: number, newText: string) => {
    setExperiences((prev) =>
      prev.map((item, i) =>
        i === idx
          ? {
              ...item,
              details: item.details.trim()
                ? `${item.details.trim()}\n• ${newText.replace(/^•\s*/, "")}`
                : `• ${newText.replace(/^•\s*/, "")}`,
            }
          : item
      )
    );
  };

  const replaceExperienceWithVariation = (idx: number, newText: string) => {
    setExperiences((prev) =>
      prev.map((item, i) =>
        i === idx ? { ...item, details: `• ${newText.replace(/^•\s*/, "")}` } : item
      )
    );
  };

  const replaceProjectWithVariation = (idx: number, newText: string) => {
    setProjects((prev) =>
      prev.map((item, i) =>
        i === idx ? { ...item, details: `• ${newText.replace(/^•\s*/, "")}` } : item
      )
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const updated: CustomizerProfile = {
      ...profile,
      name: fullName,
      fullName,
      targetPosition: targetRole,
      position: targetRole,
      targetCompany,
      selectedCompany: targetCompany,
      company: targetCompany,
      email,
      phone,
      location,
      summary,
      skills,
      technicalSkills: skills,
      experience: experiences,
      experienceItems: experiences,
      experienceList: experiences,
      projects,
    };
    onSave(updated);
  };

  return (
    <div style={modalStyles.overlay}>
      <div style={modalStyles.dialog}>
        <div style={modalStyles.header}>
          <div>
            <h2 style={modalStyles.title}>✏️ Live Resume Customizer & AI Magic Wand</h2>
            <p style={modalStyles.subtitle}>
              Edit any detail or use Groq AI (500ms) to upgrade weak lines into Google XYZ bullet points.
            </p>
          </div>
          <button type="button" onClick={onClose} style={modalStyles.closeBtn}>
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} style={modalStyles.form}>
          {/* BASIC INFO */}
          <div style={modalStyles.section}>
            <h3 style={modalStyles.sectionTitle}>Basic Details</h3>
            <div style={modalStyles.grid2}>
              <div>
                <label style={modalStyles.label}>Full Name</label>
                <input
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  style={modalStyles.input}
                />
              </div>
              <div>
                <label style={modalStyles.label}>Target Role</label>
                <input
                  value={targetRole}
                  onChange={(e) => setTargetRole(e.target.value)}
                  style={modalStyles.input}
                />
              </div>
              <div>
                <label style={modalStyles.label}>Target Company</label>
                <input
                  value={targetCompany}
                  onChange={(e) => setTargetCompany(e.target.value)}
                  style={modalStyles.input}
                />
              </div>
              <div>
                <label style={modalStyles.label}>Location</label>
                <input
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  style={modalStyles.input}
                />
              </div>
              <div>
                <label style={modalStyles.label}>Email</label>
                <input
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  style={modalStyles.input}
                />
              </div>
              <div>
                <label style={modalStyles.label}>Phone</label>
                <input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  style={modalStyles.input}
                />
              </div>
            </div>
          </div>

          {/* SUMMARY & SKILLS */}
          <div style={modalStyles.section}>
            <h3 style={modalStyles.sectionTitle}>Summary & Core Skills</h3>
            <div style={{ marginBottom: 14 }}>
              <label style={modalStyles.label}>Professional Summary</label>
              <textarea
                rows={3}
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                style={modalStyles.textarea}
              />
            </div>
            <div>
              <label style={modalStyles.label}>Technical Skills (comma-separated)</label>
              <input
                value={skills}
                onChange={(e) => setSkills(e.target.value)}
                style={modalStyles.input}
              />
            </div>
          </div>

          {/* EXPERIENCE */}
          {experiences.length > 0 && (
            <div style={modalStyles.section}>
              <h3 style={modalStyles.sectionTitle}>Experience & AI Bullet Enhancer</h3>
              <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                {experiences.map((exp, idx) => {
                  const key = `exp_${idx}`;
                  const vars = variationsMap[key];
                  return (
                    <div key={exp.id} style={modalStyles.itemBox}>
                      <div style={modalStyles.grid2}>
                        <input
                          value={exp.role}
                          onChange={(e) =>
                            setExperiences((prev) =>
                              prev.map((it, i) =>
                                i === idx ? { ...it, role: e.target.value } : it
                              )
                            )
                          }
                          placeholder="Role"
                          style={modalStyles.input}
                        />
                        <input
                          value={exp.company}
                          onChange={(e) =>
                            setExperiences((prev) =>
                              prev.map((it, i) =>
                                i === idx ? { ...it, company: e.target.value } : it
                              )
                            )
                          }
                          placeholder="Company"
                          style={modalStyles.input}
                        />
                      </div>

                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 10, marginBottom: 6 }}>
                        <label style={modalStyles.label}>Bullet Points / Description</label>
                        <button
                          type="button"
                          onClick={() => handleMagicRewrite(key, exp.details || `${exp.role} at ${exp.company}`)}
                          disabled={rewritingKey === key}
                          style={modalStyles.magicBtn}
                        >
                          {rewritingKey === key ? "⚡ Rewriting..." : "✨ AI Magic Rewrite"}
                        </button>
                      </div>

                      <textarea
                        rows={4}
                        value={exp.details}
                        onChange={(e) =>
                          setExperiences((prev) =>
                            prev.map((it, i) =>
                              i === idx ? { ...it, details: e.target.value } : it
                            )
                          )
                        }
                        style={modalStyles.textarea}
                      />

                      {vars && (
                        <div style={modalStyles.variationsBox}>
                          <div style={{ fontSize: 11, fontWeight: 700, color: "#c4b5fd", marginBottom: 8 }}>
                            ✨ Click any AI suggestion to replace or append:
                          </div>
                          {[
                            { label: "🔥 Impact & Leadership", text: vars.impactVersion },
                            { label: "📊 Metric-Heavy (XYZ)", text: vars.metricVersion },
                            { label: "✂️ Concise (1-Page Fit)", text: vars.conciseVersion },
                          ].map((option) => (
                            <div key={option.label} style={modalStyles.optionRow}>
                              <div style={{ flex: 1 }}>
                                <strong style={{ fontSize: 11, color: "#86efac" }}>{option.label}</strong>
                                <p style={{ fontSize: 12, color: "#e2e8f0", margin: "2px 0 0" }}>{option.text}</p>
                              </div>
                              <div style={{ display: "flex", gap: 6 }}>
                                <button
                                  type="button"
                                  onClick={() => replaceExperienceWithVariation(idx, option.text)}
                                  style={modalStyles.useBtn}
                                >
                                  Replace
                                </button>
                                <button
                                  type="button"
                                  onClick={() => applyExperienceVariation(idx, option.text)}
                                  style={modalStyles.appendBtn}
                                >
                                  + Add
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* PROJECTS */}
          {projects.length > 0 && (
            <div style={modalStyles.section}>
              <h3 style={modalStyles.sectionTitle}>Projects</h3>
              <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                {projects.map((proj, idx) => {
                  const key = `proj_${idx}`;
                  const vars = variationsMap[key];
                  return (
                    <div key={proj.id} style={modalStyles.itemBox}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10 }}>
                        <input
                          value={proj.name}
                          onChange={(e) =>
                            setProjects((prev) =>
                              prev.map((it, i) =>
                                i === idx ? { ...it, name: e.target.value } : it
                              )
                            )
                          }
                          placeholder="Project Title"
                          style={{ ...modalStyles.input, flex: 1 }}
                        />
                        <button
                          type="button"
                          onClick={() => handleMagicRewrite(key, proj.details || proj.name)}
                          disabled={rewritingKey === key}
                          style={modalStyles.magicBtn}
                        >
                          {rewritingKey === key ? "⚡ Rewriting..." : "✨ AI Magic Rewrite"}
                        </button>
                      </div>
                      <textarea
                        rows={3}
                        value={proj.details}
                        onChange={(e) =>
                          setProjects((prev) =>
                            prev.map((it, i) =>
                              i === idx ? { ...it, details: e.target.value } : it
                            )
                          )
                        }
                        style={{ ...modalStyles.textarea, marginTop: 8 }}
                      />
                      {vars && (
                        <div style={modalStyles.variationsBox}>
                          {[
                            { label: "🔥 Impact", text: vars.impactVersion },
                            { label: "📊 Metric (XYZ)", text: vars.metricVersion },
                          ].map((option) => (
                            <div key={option.label} style={modalStyles.optionRow}>
                              <div style={{ flex: 1 }}>
                                <strong style={{ fontSize: 11, color: "#86efac" }}>{option.label}</strong>
                                <p style={{ fontSize: 12, color: "#e2e8f0", margin: "2px 0 0" }}>{option.text}</p>
                              </div>
                              <button
                                type="button"
                                onClick={() => replaceProjectWithVariation(idx, option.text)}
                                style={modalStyles.useBtn}
                              >
                                Use
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <div style={modalStyles.footer}>
            <button type="button" onClick={onClose} style={modalStyles.cancelBtn}>
              Cancel
            </button>
            <button type="submit" style={modalStyles.saveBtn}>
              💾 Save & Apply Live Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

const modalStyles: Record<string, React.CSSProperties> = {
  overlay: {
    position: "fixed",
    inset: 0,
    backgroundColor: "rgba(0, 0, 0, 0.82)",
    backdropFilter: "blur(8px)",
    zIndex: 9999,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
  },
  dialog: {
    backgroundColor: "#0c0617",
    border: "1px solid rgba(139, 92, 246, 0.4)",
    borderRadius: 20,
    width: "100%",
    maxWidth: 780,
    maxHeight: "90vh",
    display: "flex",
    flexDirection: "column",
    overflow: "hidden",
    boxShadow: "0 25px 60px rgba(0, 0, 0, 0.8)",
  },
  header: {
    padding: "20px 24px",
    borderBottom: "1px solid rgba(255, 255, 255, 0.08)",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },
  title: {
    margin: 0,
    fontSize: 18,
    fontWeight: 800,
    color: "white",
  },
  subtitle: {
    margin: "4px 0 0",
    fontSize: 12,
    color: "#94a3b8",
  },
  closeBtn: {
    background: "none",
    border: "none",
    color: "#94a3b8",
    fontSize: 20,
    cursor: "pointer",
  },
  form: {
    padding: 24,
    overflowY: "auto",
    display: "flex",
    flexDirection: "column",
    gap: 20,
  },
  section: {
    backgroundColor: "rgba(255, 255, 255, 0.025)",
    border: "1px solid rgba(255, 255, 255, 0.07)",
    borderRadius: 14,
    padding: 16,
  },
  sectionTitle: {
    margin: "0 0 12px",
    fontSize: 13,
    fontWeight: 700,
    color: "#c4b5fd",
    textTransform: "uppercase",
    letterSpacing: "0.5px",
  },
  grid2: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: 12,
  },
  label: {
    display: "block",
    fontSize: 12,
    fontWeight: 600,
    color: "#cbd5e1",
    marginBottom: 4,
  },
  input: {
    width: "100%",
    padding: "9px 12px",
    backgroundColor: "rgba(0, 0, 0, 0.45)",
    border: "1px solid rgba(255, 255, 255, 0.12)",
    borderRadius: 8,
    color: "white",
    fontSize: 13,
    outline: "none",
  },
  textarea: {
    width: "100%",
    padding: "10px 12px",
    backgroundColor: "rgba(0, 0, 0, 0.45)",
    border: "1px solid rgba(255, 255, 255, 0.12)",
    borderRadius: 8,
    color: "white",
    fontSize: 13,
    lineHeight: 1.5,
    resize: "vertical",
    outline: "none",
  },
  itemBox: {
    padding: 14,
    backgroundColor: "rgba(0, 0, 0, 0.3)",
    border: "1px solid rgba(255, 255, 255, 0.06)",
    borderRadius: 12,
  },
  magicBtn: {
    padding: "6px 12px",
    borderRadius: 8,
    border: "1px solid rgba(168, 85, 247, 0.45)",
    background: "linear-gradient(135deg, rgba(124, 58, 237, 0.25), rgba(59, 130, 246, 0.2))",
    color: "#e9d5ff",
    fontSize: 12,
    fontWeight: 700,
    cursor: "pointer",
  },
  variationsBox: {
    marginTop: 10,
    padding: 10,
    backgroundColor: "rgba(124, 58, 237, 0.08)",
    border: "1px solid rgba(124, 58, 237, 0.28)",
    borderRadius: 10,
    display: "flex",
    flexDirection: "column",
    gap: 8,
  },
  optionRow: {
    display: "flex",
    alignItems: "center",
    gap: 10,
    padding: 8,
    backgroundColor: "rgba(0, 0, 0, 0.35)",
    borderRadius: 8,
  },
  useBtn: {
    padding: "5px 10px",
    borderRadius: 6,
    border: "none",
    backgroundColor: "#22c55e",
    color: "#052e16",
    fontSize: 11,
    fontWeight: 800,
    cursor: "pointer",
  },
  appendBtn: {
    padding: "5px 10px",
    borderRadius: 6,
    border: "1px solid rgba(255,255,255,0.2)",
    backgroundColor: "rgba(255,255,255,0.08)",
    color: "white",
    fontSize: 11,
    fontWeight: 700,
    cursor: "pointer",
  },
  footer: {
    display: "flex",
    justifyContent: "flex-end",
    gap: 12,
    paddingTop: 8,
    borderTop: "1px solid rgba(255, 255, 255, 0.08)",
  },
  cancelBtn: {
    padding: "10px 18px",
    borderRadius: 10,
    border: "1px solid rgba(255, 255, 255, 0.14)",
    backgroundColor: "rgba(255, 255, 255, 0.06)",
    color: "#cbd5e1",
    fontSize: 13,
    fontWeight: 600,
    cursor: "pointer",
  },
  saveBtn: {
    padding: "10px 22px",
    borderRadius: 10,
    border: "none",
    background: "linear-gradient(135deg, #7c3aed, #2563eb)",
    color: "white",
    fontSize: 13,
    fontWeight: 700,
    cursor: "pointer",
    boxShadow: "0 6px 18px rgba(124, 58, 237, 0.4)",
  },
};
