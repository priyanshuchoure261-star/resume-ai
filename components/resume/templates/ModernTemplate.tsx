"use client";

import type { TemplateProps } from "../types";
import {
  StandardHeader,
  ListSection,
  ExperienceAndRest,
} from "../ResumeBlocks";

/**
 * 02 MODERN — Contemporary Teal Split-Header
 * Accent left-bar header + top 2-column overview (Profile left, Core Skills box right),
 * followed by sleek timeline experience & projects.
 */
export default function ModernTemplate(props: TemplateProps) {
  return (
    <div className="resume-inner modern-shell">
      <div className="modern-header">
        <StandardHeader {...props} />
      </div>

      <div className="modern-overview-grid">
        {props.summary && (
          <ListSection title="PROFILE" className="modern-summary-box">
            <p>{props.summary}</p>
          </ListSection>
        )}

        {props.skills.length > 0 && (
          <ListSection title="CORE STACK" className="modern-skills-box">
            <div className="skills-grid">
              {props.skills.map((skill) => (
                <span key={skill}>{skill}</span>
              ))}
            </div>
          </ListSection>
        )}
      </div>

      <div className="modern-body">
        <ExperienceAndRest {...props} />
      </div>
    </div>
  );
}
