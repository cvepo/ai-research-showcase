import type { Finding as FindingData } from "@/content/findings";

export function Finding({ finding }: { finding: FindingData }) {
  const { example } = finding;
  return (
    <p className="results-finding" id={`finding-${finding.id}`} data-finding={finding.key}>
      <strong>
        {finding.id}. {finding.title}.
      </strong>{" "}
      {finding.body}
      {example && (
        <>
          {" "}
          For example,{" "}
          <span lang={example.sentenceLang ?? "en"}>
            “{example.before}
            <span lang={example.lang}>{example.target}</span>
            {example.after}”
          </span>{" "}
          was transcribed as “{example.outputBefore}
          <strong>{example.output}</strong>
          {example.outputAfter}”{example.model ? ` (${example.model})` : ""}.
        </>
      )}
    </p>
  );
}
