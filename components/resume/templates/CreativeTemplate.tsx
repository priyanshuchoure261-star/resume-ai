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
 * 07 CREATIVE — Warm Coral Asymmetric Editorial Layout
 * Bold Coral-Orange top banner, followed by an Asymmetric 2-Column Body:
 * Left Warm Highlight Rail (33%) for Skills/Achievements/Languages,
 * Right Story Column (67%) for Profile, Experience, Projects, Education.
 */
export default function CreativeTemplate(props: TemplateProps) {
  return (
    <div className="creative-shell">
      <header className="creative-top">
        <div className="creative-top-inner">
          <div className="identity">
            {props.profile.profileImage && (
              <img
                src={props.profile.profileImage}
                alt=""
                className="profile-image"
              />
            )}
            <div>
              <h2>{props.name}</h2>
              {props.position && <p>{props.position}</p>}
              {props.company && <small>{props.company}</small>}
            </div>
          </div>

          <div className="creative-contact-card">
            {props.contactItems.map((item, index) => (
              <span key={index}>{item}</span>
            ))}
          </div>
        </div>
      </header>

      <div className="creative-body-grid">
        <aside className="creative-left-rail">
          {props.skills.length > 0 && (
            <ListSection title="TOOLKIT & SKILLS">
              <div className="skills-grid">
                {props.skills.map((skill) => (
                  <span key={skill}>{skill}</span>
                ))}
              </div>
            </ListSection>
          )}

          {props.softSkills.length > 0 && (
            <SimpleListBlock title="STRENGTHS" items={props.softSkills} />
          )}

          {props.achievements.length > 0 && (
            <SimpleListBlock title="HIGHLIGHTS" items={props.achievements} />
          )}

          {props.languages.length > 0 && (
            <SimpleListBlock title="LANGUAGES" items={props.languages} />
          )}

          {props.certifications.length > 0 && (
            <CertificationBlock items={props.certifications} />
          )}
        </aside>

        <div className="creative-right-story">
          {props.summary && (
            <ListSection title="CREATIVE BRIEF">
              <p>{props.summary}</p>
            </ListSection>
          )}

          <ExperienceSection props={props} />

          {props.internships.length > 0 && (
            <InternshipBlock items={props.internships} />
          )}

          <ProjectsSection props={props} title="SELECTED WORK & PROJECTS" />

          {props.education.length > 0 && (
            <EducationBlock items={props.education} />
          )}
        </div>
      </div>
    </div>
  );
}
