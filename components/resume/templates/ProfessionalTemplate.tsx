"use client";

import type { TemplateProps } from "../types";
import {
  StandardHeader,
  ListSection,
  ExperienceSection,
  ProjectsSection,
  InternshipBlock,
  EducationBlock,
  SimpleListBlock,
  CertificationBlock,
} from "../ResumeBlocks";

/**
 * 05 PROFESSIONAL — Corporate Royal Blue Right-Sidebar Layout
 * Ice-blue top header strip, Left Main Content (65%), Shaded Right Sidebar (35%)
 * housing Skills, Education, Strengths, Languages & Certifications.
 */
export default function ProfessionalTemplate(props: TemplateProps) {
  return (
    <div>
      <div className="professional-header">
        <StandardHeader {...props} />
      </div>

      <div className="resume-inner">
        <div className="professional-columns">
          <div className="professional-main">
            {props.summary && (
              <ListSection title="PROFESSIONAL SUMMARY">
                <p>{props.summary}</p>
              </ListSection>
            )}

            <ExperienceSection props={props} />

            {props.internships.length > 0 && (
              <InternshipBlock items={props.internships} />
            )}

            <ProjectsSection props={props} />

            {props.achievements.length > 0 && (
              <SimpleListBlock title="KEY ACHIEVEMENTS" items={props.achievements} />
            )}
          </div>

          <aside className="professional-side">
            {props.skills.length > 0 && (
              <ListSection title="TECHNICAL SKILLS">
                <div className="skills-grid">
                  {props.skills.map((skill) => (
                    <span key={skill}>{skill}</span>
                  ))}
                </div>
              </ListSection>
            )}

            {props.education.length > 0 && (
              <EducationBlock items={props.education} />
            )}

            {props.softSkills.length > 0 && (
              <SimpleListBlock title="STRENGTHS" items={props.softSkills} />
            )}

            {props.languages.length > 0 && (
              <SimpleListBlock title="LANGUAGES" items={props.languages} />
            )}

            {props.certifications.length > 0 && (
              <CertificationBlock items={props.certifications} />
            )}
          </aside>
        </div>
      </div>
    </div>
  );
}
