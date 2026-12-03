"use client";

import type { TemplateProps } from "../types";
import {
  ExperienceSection,
  ProjectsSection,
  EducationBlock,
  InternshipBlock,
  CertificationBlock,
} from "../ResumeBlocks";

/**
 * 04 MINIMAL — Swiss Typography Grid (Left-Label Rail)
 * Clean Zurich-style asymmetric grid: 145px muted uppercase label on the left,
 * crisp single-column content on the right. Maximum breathing room.
 */
export default function MinimalTemplate(props: TemplateProps) {
  return (
    <div className="resume-inner swiss-shell">
      <header className="minimal-header">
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
          </div>
        </div>

        <div className="minimal-contact-line">
          {props.contactItems.join("  /  ")}
        </div>
      </header>

      <div className="swiss-rows">
        {props.summary && (
          <div className="swiss-row">
            <div className="swiss-label">ABOUT</div>
            <div className="swiss-content">
              <p className="swiss-p">{props.summary}</p>
            </div>
          </div>
        )}

        {(props.experience.length > 0 || props.optimizedExperience.length > 0 || props.plainExperience) && (
          <div className="swiss-row">
            <div className="swiss-label">EXPERIENCE</div>
            <div className="swiss-content">
              <ExperienceSection props={props} title="" />
            </div>
          </div>
        )}

        {props.internships.length > 0 && (
          <div className="swiss-row">
            <div className="swiss-label">INTERNSHIPS</div>
            <div className="swiss-content">
              <InternshipBlock items={props.internships} />
            </div>
          </div>
        )}

        {(props.projects.length > 0 || props.optimizedProjects.length > 0) && (
          <div className="swiss-row">
            <div className="swiss-label">PROJECTS</div>
            <div className="swiss-content">
              <ProjectsSection props={props} title="" />
            </div>
          </div>
        )}

        {props.skills.length > 0 && (
          <div className="swiss-row">
            <div className="swiss-label">SKILLS</div>
            <div className="swiss-content">
              <div className="skills-grid">
                {props.skills.map((skill) => (
                  <span key={skill}>{skill}</span>
                ))}
              </div>
            </div>
          </div>
        )}

        {props.education.length > 0 && (
          <div className="swiss-row">
            <div className="swiss-label">EDUCATION</div>
            <div className="swiss-content">
              <EducationBlock items={props.education} />
            </div>
          </div>
        )}

        {props.certifications.length > 0 && (
          <div className="swiss-row">
            <div className="swiss-label">CERTIFICATES</div>
            <div className="swiss-content">
              <CertificationBlock items={props.certifications} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
