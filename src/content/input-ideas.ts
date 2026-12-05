// Shared condition labels, transcribed from the team's experiment whiteboard.
export const inputIdeas = [
  { id: "1a", label: "English + random foreign word", color: "var(--chart-1)" },
  { id: "1b", label: "English + foreign loanword", color: "var(--chart-2)" },
  { id: "2a", label: "Foreign language + random English word", color: "var(--chart-3)" },
  { id: "2b", label: "Foreign language + English loanword", color: "var(--chart-4)" },
  { id: "3", label: "Phrase-level switching", color: "var(--chart-5)" },
] as const;

export const inputIdeaLabel = (id: string) =>
  inputIdeas.find((idea) => idea.id === id)?.label ??
  (id === "unassigned" ? "Unassigned input idea" : id);
