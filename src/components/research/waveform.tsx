// A decorative language-boundary motif, not a waveform generated from audio.
export function Waveform() {
  return (
    <svg className="waveform" viewBox="0 0 300 55" aria-hidden="true">
      {Array.from({ length: 65 }, (_, i) => {
        const height = 3 + Math.abs(Math.sin(i * 1.7) * Math.cos(i * 0.17)) * 42;
        return (
          <line
            key={i}
            x1={(i * 4.6).toFixed(3)}
            x2={(i * 4.6).toFixed(3)}
            y1={((55 - height) / 2).toFixed(3)}
            y2={((55 + height) / 2).toFixed(3)}
            stroke="currentColor"
            strokeWidth="1.5"
          />
        );
      })}
    </svg>
  );
}
