"use client";

import { FormEvent, useState } from "react";

type InstructionPanelProps = {
  onApply(text: string): void;
  history: string[];
};

export function InstructionPanel({ onApply, history }: InstructionPanelProps) {
  const [value, setValue] = useState("");

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!value.trim()) return;
    onApply(value.trim());
    setValue("");
  };

  return (
    <div className="instruction-panel">
      <form onSubmit={handleSubmit}>
        <label htmlFor="instructions">Adjust Thumbnail with Natural Language</label>
        <textarea
          id="instructions"
          placeholder="e.g. make the background red and align text to the left"
          value={value}
          onChange={(event) => setValue(event.target.value)}
        />
        <button type="submit">Apply Changes</button>
      </form>
      {history.length > 0 && (
        <div className="history">
          <span>Applied Instructions</span>
          <ul>
            {history.slice(-5).map((entry, idx) => (
              <li key={`${entry}-${idx}`}>{entry}</li>
            ))}
          </ul>
        </div>
      )}
      <style jsx>{`
        .instruction-panel {
          display: flex;
          flex-direction: column;
          gap: 16px;
          padding: 18px;
          border-radius: 18px;
          border: 1px solid rgba(148, 163, 184, 0.15);
          background: rgba(15, 23, 42, 0.55);
        }
        form {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        textarea {
          min-height: 96px;
          padding: 12px;
          background: rgba(15, 23, 42, 0.6);
          border: 1px solid rgba(148, 163, 184, 0.2);
          color: inherit;
          resize: vertical;
        }
        button {
          align-self: flex-start;
          background: linear-gradient(135deg, #22d3ee, #0ea5e9);
          color: #0f172a;
          border-radius: 12px;
          padding: 10px 18px;
          font-weight: 600;
        }
        .history {
          display: flex;
          flex-direction: column;
          gap: 8px;
          font-size: 0.85rem;
          color: rgba(226, 232, 240, 0.8);
        }
        ul {
          margin: 0;
          padding-left: 18px;
          display: flex;
          flex-direction: column;
          gap: 4px;
        }
      `}</style>
    </div>
  );
}
