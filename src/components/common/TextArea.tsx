/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useRef } from "react";
import dynamic from "next/dynamic";
import "react-quill-new/dist/quill.snow.css";
import { formats, TextAreaModules } from "@/lib/TextAreaModule";

// Next.js App Router में client-side editor load करने के लिए dynamic import
const ReactQuill = dynamic(() => import("react-quill-new"), {
  ssr: false,
  loading: () => (
    <div
      className="flex h-36 items-center justify-center rounded-lg border text-sm"
      style={{
        backgroundColor: "var(--bg-surface)",
        borderColor: "var(--border-subtle)",
        color: "var(--text-secondary)",
      }}
    >
      Loading editor...
    </div>
  ),
});

export interface SimpleTextAreaProps {
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  label?: string;
  name?: string;
  placeholder?: string;
  className?: string;
  isRequired?: boolean;
  error?: string;
  height?: string;
}

export function isRichTextEmpty(html?: string): boolean {
  if (!html) return true;
  const plainText = html
    .replace(/<[^>]*>/g, "")
    .replace(/&nbsp;/g, "")
    .trim();
  return plainText.length === 0;
}

const TextArea = ({
  value,
  onChange,
  onBlur,
  label,
  name = "description",
  placeholder = "Write description here...",
  className = "",
  isRequired = false,
  error,
  height = "150px",
}: SimpleTextAreaProps) => {
  const quillRef = useRef<any>(null);

  // Image upload handler (base64 insert)
  const imageHandler = () => {
    const input = document.createElement("input");
    input.setAttribute("type", "file");
    input.setAttribute("accept", "image/*");
    input.click();

    input.onchange = () => {
      const file = input.files?.[0];
      if (!file || !quillRef.current) return;

      const reader = new FileReader();
      reader.onload = () => {
        const quill = quillRef.current?.getEditor?.();
        if (!quill || typeof reader.result !== "string") return;

        const selection = quill.getSelection(true);
        const index = selection ? selection.index : 0;
        quill.insertEmbed(index, "image", reader.result);
      };

      reader.readAsDataURL(file);
    };
  };

  const enhancedModules = {
    ...TextAreaModules,
    toolbar: {
      container: TextAreaModules.toolbar,
      handlers: {
        image: imageHandler,
      },
    },
  };

  return (
    <div
      data-field={name}
      className={`quill-textarea space-y-1.5 ${className}`}
      style={{ color: "var(--text-primary)" }}
    >
      {label && (
        <label
          htmlFor={name}
          className="block text-sm font-medium"
          style={{ color: "var(--text-primary)" }}
        >
          {label}{" "}
          {isRequired && (
            <span style={{ color: "var(--brand-danger, #E62214)" }}>*</span>
          )}
        </label>
      )}

      <div
        className="overflow-hidden rounded-lg border"
        style={{
          backgroundColor: "var(--bg-card)",
          borderColor: error
            ? "var(--brand-danger, #E62214)"
            : "var(--border-subtle)",
        }}
      >
        <ReactQuill
          // @ts-expect-error - react-quill-new ref is runtime-available
          ref={(el: any) => {
            quillRef.current = el;
          }}
          id={name}
          theme="snow"
          value={value}
          formats={formats}
          modules={enhancedModules}
          placeholder={placeholder}
          onChange={(content: string) => onChange(content)}
          onBlur={onBlur}
          style={{ height }}
        />
      </div>

      {error && (
        <p
          className="text-sm font-medium"
          style={{ color: "var(--brand-danger, #E62214)" }}
        >
          {error}
        </p>
      )}

      <style jsx global>{`
        .quill-textarea {
          display: block;
          direction: ltr;
          writing-mode: horizontal-tb !important;
        }

        .quill-textarea .ql-toolbar.ql-snow {
          display: flex !important;
          flex-flow: row wrap !important;
          align-items: center;
          direction: ltr;
          writing-mode: horizontal-tb !important;
          background: var(--bg-surface, var(--bg-card));
          border: 0;
          border-bottom: 1px solid var(--border-subtle);
          color: var(--text-primary);
        }

        .quill-textarea .ql-toolbar.ql-snow .ql-formats {
          display: inline-flex !important;
          flex-flow: row nowrap !important;
          align-items: center;
          float: none !important;
          margin-right: 8px;
          writing-mode: horizontal-tb !important;
        }

        .quill-textarea .ql-toolbar.ql-snow button,
        .quill-textarea .ql-toolbar.ql-snow .ql-picker {
          display: inline-flex;
          flex: 0 0 auto;
          align-items: center;
          justify-content: center;
          float: none;
          writing-mode: horizontal-tb !important;
        }

        .quill-textarea .ql-container.ql-snow {
          display: flex;
          min-width: 0;
          flex-direction: column;
          direction: ltr;
          writing-mode: horizontal-tb !important;
          background: var(--bg-card);
          border: 0;
          color: var(--text-primary);
        }

        .quill-textarea .ql-editor {
          display: block;
          min-height: 140px;
          direction: ltr;
          writing-mode: horizontal-tb !important;
          background: var(--bg-card);
          color: var(--text-primary);
        }

        .quill-textarea .ql-editor.ql-blank::before {
          color: var(--text-secondary);
          font-style: normal;
          writing-mode: horizontal-tb !important;
        }

        .quill-textarea .ql-snow .ql-picker-options {
          background: var(--bg-card);
          border-color: var(--border-subtle);
          color: var(--text-primary);
          writing-mode: horizontal-tb !important;
        }

        .quill-textarea .ql-snow .ql-stroke {
          stroke: var(--text-secondary);
        }

        .quill-textarea .ql-snow .ql-fill {
          fill: var(--text-secondary);
        }

        .quill-textarea .ql-snow button:hover .ql-stroke,
        .quill-textarea .ql-snow button.ql-active .ql-stroke,
        .quill-textarea .ql-snow .ql-picker-label:hover .ql-stroke,
        .quill-textarea .ql-snow .ql-picker-label.ql-active .ql-stroke {
          stroke: var(--brand-primary);
        }

        .quill-textarea .ql-snow button:hover .ql-fill,
        .quill-textarea .ql-snow button.ql-active .ql-fill,
        .quill-textarea .ql-snow .ql-picker-label:hover .ql-fill,
        .quill-textarea .ql-snow .ql-picker-label.ql-active .ql-fill {
          fill: var(--brand-primary);
        }
      `}</style>
    </div>
  );
};

export default TextArea;
