"use client";

import { FormEvent, useState } from "react";

export type Ratio = {
  width: number;
  height: number;
};

const presets: { label: string; ratio: Ratio }[] = [
  { label: "YouTube Standard 16:9", ratio: { width: 16, height: 9 } },
  { label: "Square 1:1", ratio: { width: 1, height: 1 } },
  { label: "Vertical 9:16", ratio: { width: 9, height: 16 } },
  { label: "Cinematic 21:9", ratio: { width: 21, height: 9 } }
];

type RatioSelectorProps = {
  value: Ratio;
  onChange(ratio: Ratio): void;
};

function parseRatio(input: string): Ratio | null {
  const match = input.trim().match(/^(\d+)\s*[:/]\s*(\d+)$/);
  if (!match) return null;
  const width = Number(match[1]);
  const height = Number(match[2]);
  if (!width || !height) return null;
  return { width, height };
}

export function RatioSelector({ value, onChange }: RatioSelectorProps) {
  const [custom, setCustom] = useState("");

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const parsed = parseRatio(custom);
    if (parsed) {
      onChange(parsed);
      setCustom("");
    }
  };

  return (
    <div className="ratio-panel">
      <span className="ratio-title">Thumbnail Ratio</span>
      <div className="preset-grid">
        {presets.map((preset) => {
          const isActive =
            preset.ratio.width === value.width &&
            preset.ratio.height === value.height;
          return (
            <button
              key={preset.label}
              type="button"
              className={`preset ${isActive ? "active" : ""}`}
              onClick={() => onChange(preset.ratio)}
            >
              <span>{preset.label}</span>
              <small>
                {preset.ratio.width}:{preset.ratio.height}
              </small>
            </button>
          );
        })}
      </div>
      <form className="ratio-form" onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Custom (e.g. 4:5)"
          value={custom}
          onChange={(event) => setCustom(event.target.value)}
        />
        <button type="submit">Set</button>
      </form>
      <p className="ratio-current">
        Current: {value.width}:{value.height}
      </p>
      <style jsx>{`
        .ratio-panel {
          padding: 18px;
          border-radius: 18px;
          border: 1px solid rgba(148, 163, 184, 0.2);
          background: rgba(15, 23, 42, 0.6);
          display: flex;
          flex-direction: column;
          gap: 14px;
        }
        .ratio-title {
          font-weight: 600;
        }
        .preset-grid {
          display: grid;
          gap: 10px;
        }
        @media (min-width: 640px) {
          .preset-grid {
            grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
          }
        }
        .preset {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 12px 14px;
          border-radius: 12px;
          border: 1px solid rgba(96, 165, 250, 0.25);
          background: rgba(37, 99, 235, 0.12);
          color: inherit;
          transition: transform 0.15s ease, border-color 0.2s ease,
            background 0.2s ease;
        }
        .preset:hover {
          transform: translateY(-2px);
        }
        .preset.active {
          border-color: rgba(250, 204, 21, 0.8);
          background: rgba(250, 204, 21, 0.2);
        }
        .ratio-form {
          display: flex;
          gap: 8px;
          flex-wrap: wrap;
        }
        .ratio-form input {
          flex: 1;
          min-width: 140px;
          padding: 10px 12px;
          border-radius: 10px;
          border: 1px solid rgba(148, 163, 184, 0.2);
          background: rgba(15, 23, 42, 0.6);
          color: inherit;
        }
        .ratio-form button {
          padding: 10px 16px;
          border-radius: 10px;
          background: linear-gradient(135deg, #38bdf8, #0284c7);
          color: #0f172a;
          font-weight: 600;
        }
        .ratio-current {
          font-size: 0.85rem;
          color: rgba(226, 232, 240, 0.75);
        }
      `}</style>
    </div>
  );
}
