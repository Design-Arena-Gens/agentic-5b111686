"use client";

import Image from "next/image";
import { ChangeEvent } from "react";

type UploaderProps = {
  label: string;
  hint?: string;
  accept?: string;
  onFile(content: string, file: File): void;
  id: string;
  preview?: string | null;
};

export function Uploader({
  label,
  hint,
  accept = "image/*",
  onFile,
  id,
  preview
}: UploaderProps) {
  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        onFile(reader.result, file);
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <label htmlFor={id} className="uploader">
      <div className="uploader-body">
        <strong>{label}</strong>
        {hint && <span className="uploader-hint">{hint}</span>}
        <span className="uploader-btn">Upload</span>
      </div>
      <input
        id={id}
        hidden
        type="file"
        accept={accept}
        onChange={handleChange}
      />
      {preview && (
        <div className="uploader-preview">
          <Image
            src={preview}
            alt={label}
            width={540}
            height={320}
            style={{ width: "100%", height: "auto", objectFit: "cover" }}
            unoptimized
          />
        </div>
      )}
      <style jsx>{`
        .uploader {
          display: block;
          padding: 16px;
          border-radius: 16px;
          border: 1px dashed rgba(148, 163, 184, 0.35);
          background: rgba(15, 23, 42, 0.45);
          cursor: pointer;
          transition: border-color 0.2s ease, background 0.2s ease;
        }
        .uploader:hover {
          border-color: rgba(59, 130, 246, 0.6);
          background: rgba(30, 41, 59, 0.6);
        }
        .uploader-body {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }
        .uploader-hint {
          font-size: 0.85rem;
          color: rgba(226, 232, 240, 0.75);
        }
        .uploader-btn {
          margin-top: 8px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          background: rgba(96, 165, 250, 0.1);
          color: #60a5fa;
          padding: 8px 14px;
          border-radius: 10px;
          font-size: 0.85rem;
          border: 1px solid rgba(96, 165, 250, 0.35);
        }
        .uploader-preview {
          margin-top: 12px;
          border-radius: 12px;
          overflow: hidden;
          border: 1px solid rgba(148, 163, 184, 0.2);
        }
        .uploader-preview img {
          width: 100%;
          display: block;
          object-fit: cover;
        }
      `}</style>
    </label>
  );
}
