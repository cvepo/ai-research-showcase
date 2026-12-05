import { site } from "@/content/research";
import { teamMembers } from "@/content/team";
import "./team-section.css";

export function TeamSection() {
  return (
    <section className="report-section team-section" id="team" aria-labelledby="team-title">
      <h2 id="team-title">7. Team</h2>
      <p>
        {site.name} · {site.event}
      </p>
      {teamMembers.length > 0 ? (
        <ul className="team-members" role="list">
          {teamMembers.map((member) => (
            <li key={member.name}>
              <h3>{member.name}</h3>
              {member.role && <p>{member.role}</p>}
            </li>
          ))}
        </ul>
      ) : (
        <p className="team-pending">Team member details will be added here.</p>
      )}
    </section>
  );
}
