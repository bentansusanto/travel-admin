"use client";

import { Loader2 } from "lucide-react";
import dynamic from "next/dynamic";
import React from "react";
import type { RichTextEditorCoreProps } from "./rich-text-editor-core";

const RichTextEditorCore = dynamic(
  () => import("./rich-text-editor-core"),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-72 w-full flex-col items-center justify-center gap-2.5 rounded-lg border border-slate-200 bg-slate-50/60 text-slate-400">
        <Loader2 className="size-6 animate-spin text-blue-600" />
        <span className="text-xs font-medium">Loading rich text editor...</span>
      </div>
    ),
  }
);

export interface RichTextEditorProps extends RichTextEditorCoreProps {}

export function RichTextEditor(props: RichTextEditorProps) {
  return <RichTextEditorCore {...props} />;
}

export default RichTextEditor;
