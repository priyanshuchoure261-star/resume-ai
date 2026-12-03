"use client";

import type { TemplateProps } from "../types";
import {
  ListSection,
  ExperienceSection,
  ProjectsSection,
  EducationBlock,
  InternshipBlock,
  CertificationBlock,
  SimpleListBlock,
} from "../ResumeBlocks";

/**
 * 01 CLASSIC — Harvard / Ivy-League ATS Gold Standard
 * Centered serif masthead, inline bulleted contact line, clean horizontal rules,
 * monochrome palette, and academic-first / experience flow.
 */
export default function ClassicTemplate(props: TemplateProps) {
  return (
    <div className="resume-inner classic-shell">
      <header className="classic-header">
        {props.profile.profileImage && (
          <img
            src={props.profile.profileImage}
            alt=""
            className="profile-image classic-avatar"
          />
        )}
        <h1>{props.name.toUpperCase()}</h1>
        {(props.position || props.company) && (
          <div className="classic-subtitle">
            {props.position}
            {props.position && props.company ? " · " : ""}
            {props.company}
          </div>
        )}
        <div className="classic-contact">
          {props.contactItems.join("  •  ")}
        </div>
      </header>

      <div className="classic-double-rule" />

      {props.summary && (
        <ListSection title="SUMMARY">
          <p>{props.summary}</p>
        </ListSection>
      )}

      {props.education.length > 0 && (
        <EducationBlock items={props.education} />
      )}

      <ExperienceSection props={props} />

      {props.internships.length > 0 && (
        <InternshipBlock items={props.internships} />
      )}

      <ProjectsSection props={props} />

      {props.skills.length > 0 && (
        <ListSection title="SKILLS & COMPETENCIES">
          <p className="classic-inline-skills">
            {props.skills.join("  •  ")}
          </p>
        </ListSection>
      )}

      {props.certifications.length > 0 && (
        <CertificationBlock items={props.certifications} />
      )}

      {props.achievements.length > 0 && (
        <SimpleListBlock title="HONORS & ACHIEVEMENTS" items={props.achievements} />
      )}

      {props.languages.length > 0 && (
        <SimpleListBlock title="LANGUAGES" items={props.languages} />
      )}
    </div>
  );
}
