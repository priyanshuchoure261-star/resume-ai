"use client";

import type { TemplateProps } from "../types";
import {
  StandardHeader,
  ListSection,
  EducationBlock,
  ProjectsSection,
  InternshipBlock,
  ExperienceSection,
  SimpleListBlock,
  CertificationBlock,
} from "../ResumeBlocks";

/**
 * 08 STUDENT — Sky-Blue Campus & Fresher Card Grid
 * Designed specifically for students, fresh graduates & interns:
 * Prominent Education Card FIRST, followed by 2-Column Projects & Internships grid,
 * then Technical Skills & Campus Achievements.
 */
export default function StudentTemplate(props: TemplateProps) {
  return (
    <div className="student-shell">
      <header className="student-header">
        <StandardHeader {...props} />
      </header>

      <div className="resume-inner">
        {props.summary && (
          <ListSection title="CAREER OBJECTIVE">
            <p>{props.summary}</p>
          </ListSection>
        )}

        {props.education.length > 0 && (
          <div className="student-edu-highlight">
            <EducationBlock items={props.education} />
          </div>
        )}

        <div className="student-grid">
          <div className="student-col-card">
            <ProjectsSection props={props} title="ACADEMIC & PERSONAL PROJECTS" />
            {props.certifications.length > 0 && (
              <CertificationBlock items={props.certifications} />
            )}
          </div>

          <div className="student-col-card">
            {props.internships.length > 0 && (
              <InternshipBlock items={props.internships} />
            )}
            <ExperienceSection props={props} title="WORK & VOLUNTEER EXPERIENCE" />
            {props.achievements.length > 0 && (
              <SimpleListBlock title="CAMPUS ACHIEVEMENTS" items={props.achievements} />
            )}
          </div>
        </div>

        <div className="student-bottom-band">
          {props.skills.length > 0 && (
            <ListSection title="TECHNICAL SKILLS">
              <div className="skills-grid">
                {props.skills.map((skill) => (
                  <span key={skill}>{skill}</span>
                ))}
              </div>
            </ListSection>
          )}

          {props.languages.length > 0 && (
            <SimpleListBlock title="LANGUAGES" items={props.languages} />
          )}
        </div>
      </div>
    </div>
  );
}
