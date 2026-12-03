"use client";

import type { TemplateProps } from "../types";
import {
  ListSection,
  ExperienceSection,
  ProjectsSection,
  InternshipBlock,
  EducationBlock,
  CertificationBlock,
  SimpleListBlock,
} from "../ResumeBlocks";

/**
 * 06 TECH — Silicon Valley Terminal & Engineering Spec
 * Dark terminal masthead with emerald green syntax accent, monospace badges,
 * and Engineering Stack + Projects + Experience prioritized at the top.
 */
export default function TechTemplate(props: TemplateProps) {
  return (
    <div className="resume-inner tech-shell">
      <header className="tech-header">
        <div className="tech-terminal-dots">
          <span /><span /><span />
          <small>resume.config.ts</small>
        </div>

        <div className="tech-header-body">
          <div className="identity">
            <div>
              <h2>{props.name}</h2>
              {props.position && <p>$ role: {props.position}</p>}
              {props.company && <small>// targeting {props.company}</small>}
            </div>
          </div>

          <div className="contact-info">
            {props.contactItems.map((item, index) => (
              <span key={index} className="tech-contact-pill">{item}</span>
            ))}
          </div>
        </div>
      </header>

      {props.skills.length > 0 && (
        <ListSection title="// TECH_STACK">
          <div className="skills-grid">
            {props.skills.map((skill) => (
              <span key={skill}>{skill}</span>
            ))}
          </div>
        </ListSection>
      )}

      {props.summary && (
        <ListSection title="// SYSTEM_PROFILE">
          <p>{props.summary}</p>
        </ListSection>
      )}

      <ExperienceSection props={props} title="// ENGINEERING_EXPERIENCE" />

      <ProjectsSection props={props} title="// FEATURED_SYSTEMS_&_PROJECTS" />

      {props.internships.length > 0 && (
        <InternshipBlock items={props.internships} />
      )}

      {props.education.length > 0 && (
        <EducationBlock items={props.education} />
      )}

      {props.certifications.length > 0 && (
        <CertificationBlock items={props.certifications} />
      )}

      {props.achievements.length > 0 && (
        <SimpleListBlock title="// ACHIEVEMENTS" items={props.achievements} />
      )}
    </div>
  );
}
