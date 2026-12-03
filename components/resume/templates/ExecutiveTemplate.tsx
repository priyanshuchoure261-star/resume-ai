"use client";

import type { TemplateProps } from "../types";
import {
  ListSection,
  ExperienceAndRest,
} from "../ResumeBlocks";

/**
 * 03 EXECUTIVE — Wall Street / C-Suite Navy & Gold
 * Full-bleed dark navy executive masthead with champagne gold divider,
 * 3-column Core Competencies grid, followed by Leadership Experience.
 */
export default function ExecutiveTemplate(props: TemplateProps) {
  return (
    <div className="executive-shell">
      <header className="executive-masthead">
        <div className="executive-masthead-left">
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
            {props.company && <small>Target: {props.company}</small>}
          </div>
        </div>

        <div className="executive-masthead-contact">
          {props.contactItems.map((item, idx) => (
            <span key={idx}>{item}</span>
          ))}
        </div>
      </header>

      <div className="resume-inner">
        {props.summary && (
          <ListSection title="EXECUTIVE PROFILE">
            <p>{props.summary}</p>
          </ListSection>
        )}

        {props.skills.length > 0 && (
          <ListSection title="CORE COMPETENCIES">
            <div className="executive-competency-grid">
              {props.skills.map((skill) => (
                <div key={skill} className="executive-competency-cell">
                  ▪ {skill}
                </div>
              ))}
            </div>
          </ListSection>
        )}

        <ExperienceAndRest {...props} />
      </div>
    </div>
  );
}
