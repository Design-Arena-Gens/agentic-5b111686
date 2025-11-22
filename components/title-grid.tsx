"use client";

import { useMemo } from "react";
import clsx from "clsx";

type TitleGridProps = {
  titles: string[];
  selected: string | null;
  onSelect(title: string): void;
};

export function TitleGrid({ titles, selected, onSelect }: TitleGridProps) {
  const slices = useMemo(() => {
    const midpoint = Math.ceil(titles.length / 2);
    return [titles.slice(0, midpoint), titles.slice(midpoint)];
  }, [titles]);

  return (
    <div className="title-grid">
      {slices.map((column, idx) => (
        <div key={idx} className="title-column">
          {column.map((title) => (
            <button
              key={title}
              type="button"
              className={clsx("title-card", selected === title && "selected")}
              onClick={() => onSelect(title)}
            >
              <span>{title}</span>
            </button>
          ))}
        </div>
      ))}
      <style jsx>{`
        .title-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
          gap: 16px;
          margin-top: 16px;
        }
        .title-column {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        .title-card {
          text-align: left;
          padding: 18px 20px;
          background: linear-gradient(135deg, rgba(30, 64, 175, 0.35), transparent);
          border: 1px solid rgba(148, 163, 184, 0.15);
          border-radius: 18px;
          color: inherit;
          transition: transform 0.15s ease, border-color 0.2s ease,
            box-shadow 0.2s ease, background 0.3s ease;
        }
        .title-card:hover {
          transform: translateY(-2px);
          border-color: rgba(96, 165, 250, 0.4);
          background: linear-gradient(135deg, rgba(14, 116, 144, 0.45), transparent);
        }
        .title-card.selected {
          border-color: rgba(250, 204, 21, 0.8);
          box-shadow: 0 0 18px rgba(250, 204, 21, 0.2);
          background: linear-gradient(135deg, rgba(234, 179, 8, 0.45), transparent);
        }
      `}</style>
    </div>
  );
}
