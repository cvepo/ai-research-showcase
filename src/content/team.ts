export interface TeamMember {
  name: string;
  role?: string;
}

// Add only confirmed names and, when supplied, each person's contribution.
// Leave roles out rather than inferring responsibilities.
export const teamMembers: TeamMember[] = [
  { name: "Junghoon Kim" },
  { name: "Joshua Dirga", role: "Computer Science" },
  { name: "Chimdi Ejiogu", role: "Computer Science" },
  { name: "Enzo Hiu" },
];
