"use client";

import { useEffect, useRef, useState } from "react";
import { Ratio } from "./ratio-selector";
import { generatePalette } from "@/lib/color-utils";
import { ThumbnailSettings } from "@/lib/instruction-parser";

type ThumbnailCanvasProps = {
  title: string | null;
  ratio: Ratio;
  faceImage?: string | null;
  styleImage?: string | null;
  settings: ThumbnailSettings;
  onRender(dataUrl: string | null): void;
};

const baseWidth = 1280;

function getDimensions(ratio: Ratio) {
  const width = baseWidth;
  const height = Math.round((width * ratio.height) / ratio.width);
  return { width, height };
}

function ensureCase(text: string, mode: ThumbnailSettings["textCase"]) {
  if (mode === "uppercase") {
    return text.toUpperCase();
  }
  if (mode === "title") {
    return text.replace(/\w\S*/g, (word) => {
      return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
    });
  }
  if (mode === "sentence") {
    return text.charAt(0).toUpperCase() + text.slice(1).toLowerCase();
  }
  return text;
}

function loadImage(src?: string | null) {
  if (!src) return Promise.resolve<undefined>(undefined);
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = (error) => reject(error);
    img.src = src;
  });
}

function drawText(
  ctx: CanvasRenderingContext2D,
  text: string,
  width: number,
  height: number,
  settings: ThumbnailSettings
) {
  const safeArea = {
    x: width * 0.08,
    y: height * 0.16,
    w: width * 0.5,
    h: height * 0.7
  };

  const fontBase = Math.max(48, Math.min(width, height) / 7);
  ctx.font = `${Math.round(fontBase)}px ${settings.fontFamily}`;
  ctx.textBaseline = "top";
  ctx.fillStyle = settings.textColor;
  ctx.textAlign = settings.textAlign;

  const words = text.split(" ");
  const lines: string[] = [];
  let current = "";
  const measure = (line: string) => ctx.measureText(line).width;
  const maxWidth =
    settings.textAlign === "center"
      ? safeArea.w
      : settings.textAlign === "left"
      ? safeArea.w
      : safeArea.w;

  for (const word of words) {
    const testLine = current ? `${current} ${word}` : word;
    if (measure(testLine) > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = testLine;
    }
  }
  if (current) lines.push(current);

  const textX =
    settings.textAlign === "center"
      ? safeArea.x + safeArea.w / 2
      : settings.textAlign === "left"
      ? safeArea.x
      : safeArea.x + safeArea.w;

  lines.forEach((line, index) => {
    const y = safeArea.y + index * (fontBase * 1.05);
    if (settings.outline) {
      ctx.strokeStyle = "rgba(15, 23, 42, 0.9)";
      ctx.lineWidth = 8;
      ctx.strokeText(line, textX, y);
    }
    if (settings.addGlow) {
      ctx.shadowColor = settings.accentColor;
      ctx.shadowBlur = 24;
    } else {
      ctx.shadowBlur = 0;
    }
    ctx.fillText(line, textX, y);
  });
  ctx.shadowBlur = 0;
}

function drawFace(
  ctx: CanvasRenderingContext2D,
  face: HTMLImageElement | undefined,
  width: number,
  height: number
) {
  if (!face) return;
  const faceSize = Math.min(width, height) * 0.55;
  const x = width - faceSize - width * 0.07;
  const y = height - faceSize - height * 0.12;

  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, faceSize, faceSize, faceSize * 0.12);
  ctx.clip();
  ctx.drawImage(face, x, y, faceSize, faceSize);
  ctx.restore();

  const outlineGradient = ctx.createLinearGradient(x, y, x + faceSize, y + faceSize);
  outlineGradient.addColorStop(0, "rgba(255,255,255,0.6)");
  outlineGradient.addColorStop(1, "rgba(251,191,36,0.5)");

  ctx.lineWidth = faceSize * 0.04;
  ctx.strokeStyle = outlineGradient;
  ctx.beginPath();
  ctx.roundRect(x, y, faceSize, faceSize, faceSize * 0.12);
  ctx.stroke();
}

function drawStyleOverlay(
  ctx: CanvasRenderingContext2D,
  style: HTMLImageElement | undefined,
  width: number,
  height: number,
  accentColor: string
) {
  if (!style) return;
  const ratio = Math.max(width / style.width, height / style.height);
  const drawWidth = style.width * ratio;
  const drawHeight = style.height * ratio;
  const offsetX = (width - drawWidth) / 2;
  const offsetY = (height - drawHeight) / 2;
  ctx.globalAlpha = 0.45;
  ctx.drawImage(style, offsetX, offsetY, drawWidth, drawHeight);
  ctx.globalAlpha = 1;

  const gradient = ctx.createLinearGradient(0, 0, width, height);
  gradient.addColorStop(0, `${accentColor}33`);
  gradient.addColorStop(1, "rgba(15,23,42,0.75)");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);
}

export function ThumbnailCanvas({
  title,
  ratio,
  faceImage,
  styleImage,
  settings,
  onRender
}: ThumbnailCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isRendering, setIsRendering] = useState(false);

  useEffect(() => {
    let aborted = false;
    if (!title) {
      onRender(null);
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;

    const context = canvas.getContext("2d");
    if (!context) return;

    const { width, height } = getDimensions(ratio);
    canvas.width = width;
    canvas.height = height;

    setIsRendering(true);

    Promise.all([loadImage(faceImage), loadImage(styleImage)])
      .then(([face, style]) => {
        if (aborted) return;

        const ctx = context;
        ctx.clearRect(0, 0, width, height);

        let derivedBackground = settings.backgroundColor;
        let derivedAccent = settings.accentColor;

        if (style) {
          const palette = generatePalette(style);
          derivedBackground = settings.backgroundColor || palette.dominant;
          derivedAccent = settings.accentColor || palette.accent;
        }

        const backgroundGradient = ctx.createLinearGradient(0, 0, width, height);
        backgroundGradient.addColorStop(0, derivedBackground || "#1e293b");
        backgroundGradient.addColorStop(
          1,
          derivedAccent ? `${derivedAccent}88` : "rgba(2,6,23,0.95)"
        );
        ctx.fillStyle = backgroundGradient;
        ctx.fillRect(0, 0, width, height);

        drawStyleOverlay(ctx, style, width, height, derivedAccent || "#fbbf24");

        const processedTitle = ensureCase(title, settings.textCase);
        drawText(ctx, processedTitle, width, height, {
          ...settings,
          backgroundColor: derivedBackground || settings.backgroundColor,
          accentColor: derivedAccent || settings.accentColor
        });

        const faceImageEl = face ?? undefined;
        drawFace(ctx, faceImageEl, width, height);

        const flare = ctx.createRadialGradient(
          width * 0.2,
          height * 0.2,
          Math.min(width, height) * 0.05,
          width * 0.2,
          height * 0.2,
          Math.min(width, height) * 0.5
        );
        flare.addColorStop(0, `${derivedAccent || "#fbbf24"}55`);
        flare.addColorStop(1, "rgba(255,255,255,0)");
        ctx.fillStyle = flare;
        ctx.fillRect(0, 0, width, height);

        const dataUrl = canvas.toDataURL("image/png");
        onRender(dataUrl);
      })
      .catch(() => {
        if (!aborted) {
          onRender(null);
        }
      })
      .finally(() => {
        if (!aborted) {
          setIsRendering(false);
        }
      });

    return () => {
      aborted = true;
    };
  }, [title, ratio, faceImage, styleImage, settings, onRender]);

  return (
    <div className="canvas-shell">
      <div className="canvas-wrapper">
        <canvas ref={canvasRef} />
        {(!title || isRendering) && (
          <div className="canvas-overlay">
            <span>{isRendering ? "Crafting thumbnail..." : "Select a title to preview"}</span>
          </div>
        )}
      </div>
      <style jsx>{`
        .canvas-shell {
          position: relative;
          border-radius: 24px;
          border: 1px solid rgba(148, 163, 184, 0.15);
          background: rgba(15, 23, 42, 0.4);
          overflow: hidden;
        }
        .canvas-wrapper {
          position: relative;
          display: flex;
          justify-content: center;
          align-items: center;
          width: 100%;
        }
        canvas {
          width: 100%;
          height: auto;
          display: block;
          background: #0f172a;
        }
        .canvas-overlay {
          position: absolute;
          inset: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          background: rgba(2, 6, 23, 0.6);
          backdrop-filter: blur(6px);
          font-weight: 600;
          color: rgba(226, 232, 240, 0.8);
        }
      `}</style>
    </div>
  );
}
