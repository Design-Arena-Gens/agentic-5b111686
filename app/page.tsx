"use client";

import { useCallback, useMemo, useState } from "react";
import { TitleGrid } from "@/components/title-grid";
import { generateTitles } from "@/lib/title-generator";
import {
  parseInstruction,
  ThumbnailSettings
} from "@/lib/instruction-parser";
import { ThumbnailCanvas } from "@/components/thumbnail-canvas";
import { Ratio, RatioSelector } from "@/components/ratio-selector";
import { InstructionPanel } from "@/components/instruction-panel";
import { Uploader } from "@/components/uploader";
import { useTheme } from "@/components/theme-provider";

const defaultSettings: ThumbnailSettings = {
  backgroundColor: "#1e1b4b",
  accentColor: "#facc15",
  textColor: "#f8fafc",
  fontFamily: "Impact, Haettenschweiler, 'Arial Black', sans-serif",
  textCase: "uppercase",
  textAlign: "left",
  addGlow: true,
  outline: true
};

const defaultRatio: Ratio = { width: 16, height: 9 };

export default function HomePage() {
  const [idea, setIdea] = useState("");
  const [titles, setTitles] = useState<string[]>([]);
  const [selectedTitle, setSelectedTitle] = useState<string | null>(null);
  const [faceImage, setFaceImage] = useState<string | null>(null);
  const [styleImage, setStyleImage] = useState<string | null>(null);
  const [settings, setSettings] = useState<ThumbnailSettings>(defaultSettings);
  const [ratio, setRatio] = useState<Ratio>(defaultRatio);
  const [instructionHistory, setInstructionHistory] = useState<string[]>([]);
  const [renderedDataUrl, setRenderedDataUrl] = useState<string | null>(null);
  const { theme, setTheme } = useTheme();

  const handleGenerate = useCallback(() => {
    if (!idea.trim()) return;
    const results = generateTitles(idea, 20);
    setTitles(results);
    setSelectedTitle(null);
  }, [idea]);

  const handleInstruction = useCallback(
    (instruction: string) => {
      const { updates, messages } = parseInstruction(instruction);
      setSettings((prev) => ({ ...prev, ...updates }));
      setInstructionHistory((prev) => [...prev, instruction, ...messages]);
    },
    []
  );

  const resetSettings = useCallback(() => {
    setSettings(defaultSettings);
    setInstructionHistory((prev) => [...prev, "Settings reset to default"]);
  }, []);

  const downloadThumbnail = useCallback(() => {
    if (!renderedDataUrl) return;
    const link = document.createElement("a");
    link.href = renderedDataUrl;
    link.download = `${selectedTitle || "thumbnail"}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }, [renderedDataUrl, selectedTitle]);

  const canDownload = useMemo(
    () => Boolean(renderedDataUrl && selectedTitle),
    [renderedDataUrl, selectedTitle]
  );

  return (
    <main className="page">
      <header className="hero">
        <div>
          <h1>YouTube Title & Thumbnail Builder</h1>
          <p>
            Explode ideas into high-performing titles, craft thumbnails with your face,
            remix styles you love, and tweak everything with plain language.
          </p>
        </div>
        <button
          type="button"
          className="theme-toggle"
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
        >
          {theme === "dark" ? "Switch to Light" : "Switch to Dark"}
        </button>
      </header>

      <section className="panel">
        <div className="panel-left">
          <label htmlFor="idea">Title Idea</label>
          <textarea
            id="idea"
            placeholder="Drop your seed idea here..."
            value={idea}
            onChange={(event) => setIdea(event.target.value)}
          />
          <div className="action-row">
            <button type="button" onClick={handleGenerate}>
              Generate 20 Titles
            </button>
            <button type="button" onClick={resetSettings} className="outline-btn">
              Reset Styling
            </button>
          </div>
          <TitleGrid
            titles={titles}
            selected={selectedTitle}
            onSelect={setSelectedTitle}
          />
        </div>
        <div className="panel-right">
          <div className="upload-grid">
            <Uploader
              id="face"
              label="Upload Your Face"
              hint="PNG or JPG with clear face for cutout"
              onFile={(data) => setFaceImage(data)}
              preview={faceImage}
            />
            <Uploader
              id="style"
              label="Style Reference Thumbnail"
              hint="We will mimic the vibe and palette"
              onFile={(data) => setStyleImage(data)}
              preview={styleImage}
            />
          </div>
          <RatioSelector value={ratio} onChange={setRatio} />
          <InstructionPanel onApply={handleInstruction} history={instructionHistory} />
        </div>
      </section>

      <section className="preview-section">
        <div className="preview-header">
          <h2>Thumbnail Preview</h2>
          <div className="preview-actions">
            <button
              type="button"
              className="download-btn"
              onClick={downloadThumbnail}
              disabled={!canDownload}
            >
              Download Thumbnail
            </button>
          </div>
        </div>
        <ThumbnailCanvas
          title={selectedTitle}
          ratio={ratio}
          faceImage={faceImage}
          styleImage={styleImage}
          settings={settings}
          onRender={setRenderedDataUrl}
        />
        {!selectedTitle && (
          <p className="preview-hint">
            Pick a generated title to render your custom thumbnail.
          </p>
        )}
      </section>

      <style jsx>{`
        .page {
          display: flex;
          flex-direction: column;
          gap: 32px;
          padding: 48px clamp(16px, 4vw, 64px);
          max-width: 1200px;
          margin: 0 auto;
        }
        .hero {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 24px;
        }
        h1 {
          font-size: clamp(2.2rem, 6vw, 3.4rem);
          letter-spacing: -0.04em;
        }
        p {
          color: rgba(226, 232, 240, 0.85);
          max-width: 680px;
        }
        .theme-toggle {
          padding: 10px 16px;
          border-radius: 12px;
          background: rgba(148, 163, 184, 0.1);
          color: inherit;
        }
        .panel {
          display: grid;
          gap: 24px;
        }
        @media (min-width: 960px) {
          .panel {
            grid-template-columns: 7fr 5fr;
          }
        }
        .panel-left,
        .panel-right {
          display: flex;
          flex-direction: column;
          gap: 16px;
          padding: 24px;
          border-radius: 24px;
          border: 1px solid rgba(148, 163, 184, 0.15);
          background: rgba(15, 23, 42, 0.5);
        }
        textarea#idea {
          min-height: 120px;
          padding: 14px;
          border-radius: 16px;
          background: rgba(15, 23, 42, 0.65);
          border: 1px solid rgba(148, 163, 184, 0.2);
          color: inherit;
          resize: vertical;
        }
        .action-row {
          display: flex;
          flex-wrap: wrap;
          gap: 12px;
        }
        .action-row button {
          padding: 12px 20px;
          border-radius: 14px;
          border: none;
          background: linear-gradient(135deg, #f97316, #facc15);
          color: #0f172a;
          font-weight: 700;
        }
        .outline-btn {
          background: rgba(96, 165, 250, 0.12);
          color: #bfdbfe;
          border: 1px solid rgba(96, 165, 250, 0.35);
        }
        .upload-grid {
          display: grid;
          gap: 16px;
        }
        @media (min-width: 640px) {
          .upload-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }
        .preview-section {
          display: flex;
          flex-direction: column;
          gap: 16px;
          padding: 24px;
          border-radius: 24px;
          border: 1px solid rgba(148, 163, 184, 0.15);
          background: rgba(15, 23, 42, 0.45);
        }
        .preview-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
        }
        .preview-actions {
          display: flex;
          gap: 12px;
        }
        .download-btn {
          padding: 10px 18px;
          border-radius: 12px;
          background: linear-gradient(135deg, #34d399, #22c55e);
          color: #022c22;
          font-weight: 600;
          border: none;
        }
        .download-btn:disabled {
          opacity: 0.4;
          cursor: not-allowed;
        }
        .preview-hint {
          font-size: 0.9rem;
          color: rgba(226, 232, 240, 0.75);
        }
      `}</style>
    </main>
  );
}
