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
 * 10 ELEGANT — Luxury Ivory & Burgundy Editorial Serif
 * Warm ivory header band, signature diamond ornament divider,
 * serif section typography, and airy editorial presentation.
 */
export default function ElegantTemplate(props: TemplateProps) {
  return (
    <div className="elegant-shell">
      <header className="elegant-header">
        <div className="identity">
          {props.profile.profileImage && (
            <img
              src={props.profile.profileImage}
              alt=""
              className="profile-image"
            />
          )}
          <h2>{props.name}</h2>
          {props.position && <p>{props.position}</p>}
          {props.company && <small>{props.company}</small>}
        </div>

        <div className="contact-info">
          {props.contactItems.map((item, index) => (
            <span key={index}>{item}</span>
          ))}
        </div>
      </header>

      <div className="elegant-ornament-rule">
        <span />
        <b>◆</b>
        <span />
      </div>

      <div className="elegant-content">
        {props.summary && (
          <ListSection title="EDITORIAL PROFILE">
            <p className="elegant-quote">{props.summary}</p>
          </ListSection>
        )}

        <ExperienceSection props={props} title="CAREER CHRONOLOGY" />

        {props.internships.length > 0 && (
          <InternshipBlock items={props.internships} />
        )}

        <ProjectsSection props={props} title="NOTABLE PROJECTS" />

        <div className="elegant-two-col">
          {props.education.length > 0 && (
            <EducationBlock items={props.education} />
          )}

          <div>
            {props.skills.length > 0 && (
              <ListSection title="AREAS OF EXPERTISE">
                <div className="skills-grid">
                  {props.skills.map((skill) => (
                    <span key={skill}>{skill}</span>
                  ))}
                </div>
              </ListSection>
            )}

            {props.certifications.length > 0 && (
              <CertificationBlock items={props.certifications} />
            )}
          </div>
        </div>

        {props.achievements.length > 0 && (
          <SimpleListBlock title="DISTINCTIONS" items={props.achievements} />
        )}
      </div>
    </div>
  );
}
