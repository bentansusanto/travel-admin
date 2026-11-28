"use client";

import {
  BlockTypeSelect,
  BoldItalicUnderlineToggles,
  CreateLink,
  headingsPlugin,
  imagePlugin,
  InsertTable,
  linkDialogPlugin,
  linkPlugin,
  listsPlugin,
  ListsToggle,
  markdownShortcutPlugin,
  MDXEditor,
  type MDXEditorMethods,
  quotePlugin,
  tablePlugin,
  thematicBreakPlugin,
  toolbarPlugin,
  UndoRedo,
} from "@mdxeditor/editor";
import "@mdxeditor/editor/style.css";
import {
  IconArrowsMaximize,
  IconCheck,
  IconInfoCircle,
  IconPhoto,
  IconUpload,
  IconX,
} from "@tabler/icons-react";
import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import { toast } from "sonner";

export interface RichTextEditorCoreProps {
  markdown: string;
  onChange: (markdown: string) => void;
  placeholder?: string;
  className?: string;
}

const RichTextEditorCore = forwardRef<MDXEditorMethods, RichTextEditorCoreProps>(
  (
    {
      markdown,
      onChange,
      placeholder = "Start typing your article content...",
      className,
    },
    ref
  ) => {
    const editorRef = useRef<MDXEditorMethods>(null);
    const containerRef = useRef<HTMLDivElement>(null);
    useImperativeHandle(ref, () => editorRef.current!);

    // Quick image insert states
    const [imageUrlInput, setImageUrlInput] = useState("");
    const [imageWidthPreset, setImageWidthPreset] = useState<string>("auto");
    const [isDragging, setIsDragging] = useState(false);
    const [isImageBarExpanded, setIsImageBarExpanded] = useState(true);

    // Image upload handler converts local files to base64 DataURL
    const handleImageUpload = useCallback(async (image: File): Promise<string> => {
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          if (typeof reader.result === "string") {
            resolve(reader.result);
          } else {
            reject(new Error("Failed to read image as data URL"));
          }
        };
        reader.onerror = (error) => reject(error);
        reader.readAsDataURL(image);
      });
    }, []);

    // Core helper to insert an image into the editor (with deduplication guard)
    const lastInsertedRef = useRef<{ url: string; time: number }>({
      url: "",
      time: 0,
    });

    const insertImageIntoEditor = useCallback(
      (src: string, width?: string, alt: string = "Article image") => {
        if (!src || !src.trim()) return;
        const cleanSrc = src.trim();

        // Prevent duplicate insertion of the same image within 800ms
        const now = Date.now();
        if (
          lastInsertedRef.current.url === cleanSrc &&
          now - lastInsertedRef.current.time < 800
        ) {
          return;
        }
        lastInsertedRef.current = { url: cleanSrc, time: now };

        let imageSnippet = "";
        if (width && width !== "auto") {
          imageSnippet = `\n\n<img src="${cleanSrc}" width="${width}" alt="${alt}" />\n\n`;
        } else {
          imageSnippet = `\n\n![${alt}](${cleanSrc})\n\n`;
        }

        if (editorRef.current) {
          try {
            editorRef.current.focus(() => {
              editorRef.current?.insertMarkdown(imageSnippet);
            });
          } catch {
            editorRef.current?.insertMarkdown(imageSnippet);
          }
        }
      },
      []
    );

    // Native capture listener on editor container to prevent raw link text from being pasted into the editor
    useEffect(() => {
      const container = containerRef.current;
      if (!container) return;

      const onNativePaste = (e: ClipboardEvent) => {
        // If the paste target is the Quick Image input itself, its own onPaste handles it
        if ((e.target as HTMLElement)?.tagName === "INPUT") return;

        const pastedText = e.clipboardData?.getData("text")?.trim();
        const hasImageFiles =
          e.clipboardData?.files &&
          Array.from(e.clipboardData.files).some((f) =>
            f.type.startsWith("image/")
          );

        // If a file was pasted (e.g. screenshot)
        if (hasImageFiles && e.clipboardData?.files) {
          e.preventDefault();
          e.stopImmediatePropagation();
          const files = Array.from(e.clipboardData.files).filter((f) =>
            f.type.startsWith("image/")
          );
          for (const file of files) {
            handleImageUpload(file).then((dataUrl) => {
              insertImageIntoEditor(dataUrl, imageWidthPreset, "Pasted image");
              toast.success("Pasted image inserted into article!");
            });
          }
          return;
        }

        // If text was pasted, check if it's an image link
        if (pastedText) {
          const isUrl =
            pastedText.startsWith("http://") ||
            pastedText.startsWith("https://") ||
            pastedText.startsWith("data:image/");

          const isImageLink =
            isUrl &&
            (/\.(jpg|jpeg|png|webp|gif|svg|avif)(\?.*)?$/i.test(pastedText) ||
              pastedText.includes("unsplash.com") ||
              pastedText.includes("cloudinary.com") ||
              pastedText.includes("britannica.com") ||
              pastedText.includes("imgur.com") ||
              pastedText.includes("/images/") ||
              pastedText.includes("/img/"));

          if (isImageLink) {
            // STOP Lexical from pasting the raw text link!
            e.preventDefault();
            e.stopImmediatePropagation();
            insertImageIntoEditor(pastedText, imageWidthPreset, "Article image");
            toast.success("Image link rendered as visual image!");
          }
        }
      };

      container.addEventListener("paste", onNativePaste, { capture: true });
      return () => {
        container.removeEventListener("paste", onNativePaste, {
          capture: true,
        });
      };
    }, [handleImageUpload, imageWidthPreset, insertImageIntoEditor]);

    // Insert from URL input
    const handleInsertUrl = useCallback(() => {
      const url = imageUrlInput.trim();
      if (!url) {
        toast.error("Please enter a valid image URL first.");
        return;
      }
      insertImageIntoEditor(url, imageWidthPreset, "Article visual");
      setImageUrlInput("");
      toast.success("Image inserted into article!");
    }, [imageUrlInput, imageWidthPreset, insertImageIntoEditor]);

    // Handle file input upload
    const handleFileInputChange = useCallback(
      async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files.length > 0) {
          const files = Array.from(e.target.files);
          for (const file of files) {
            try {
              const dataUrl = await handleImageUpload(file);
              insertImageIntoEditor(
                dataUrl,
                imageWidthPreset,
                file.name.replace(/\.[^/.]+$/, "")
              );
              toast.success(`Image "${file.name}" uploaded and inserted!`);
            } catch {
              toast.error(`Failed to load image "${file.name}"`);
            }
          }
          e.target.value = "";
        }
      },
      [handleImageUpload, imageWidthPreset, insertImageIntoEditor]
    );

    // Drag & drop handlers
    const handleDragOver = useCallback((e: React.DragEvent) => {
      if (
        e.dataTransfer.types &&
        Array.from(e.dataTransfer.types).includes("Files")
      ) {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(true);
      }
    }, []);

    const handleDragLeave = useCallback((e: React.DragEvent) => {
      if (e.currentTarget.contains(e.relatedTarget as Node)) return;
      setIsDragging(false);
    }, []);

    const handleDrop = useCallback(
      async (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);

        if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
          const imageFiles = Array.from(e.dataTransfer.files).filter((file) =>
            file.type.startsWith("image/")
          );

          if (imageFiles.length > 0) {
            for (const file of imageFiles) {
              try {
                const dataUrl = await handleImageUpload(file);
                insertImageIntoEditor(
                  dataUrl,
                  imageWidthPreset,
                  file.name.replace(/\.[^/.]+$/, "")
                );
                toast.success(`Image "${file.name}" inserted!`);
              } catch {
                toast.error(`Failed to process "${file.name}"`);
              }
            }
          }
        }
      },
      [handleImageUpload, imageWidthPreset, insertImageIntoEditor]
    );

    // Direct paste handler (e.g. pasted screenshots or copied image URLs)
    const handlePaste = useCallback(
      async (e: React.ClipboardEvent) => {
        // 1. Pasted image file from clipboard (e.g. screenshot)
        if (e.clipboardData.files && e.clipboardData.files.length > 0) {
          const imageFiles = Array.from(e.clipboardData.files).filter((file) =>
            file.type.startsWith("image/")
          );
          if (imageFiles.length > 0) {
            e.preventDefault();
            for (const file of imageFiles) {
              try {
                const dataUrl = await handleImageUpload(file);
                insertImageIntoEditor(
                  dataUrl,
                  imageWidthPreset,
                  "Pasted screenshot"
                );
                toast.success("Pasted image inserted into article!");
              } catch {
                toast.error("Failed to insert pasted image");
              }
            }
            return;
          }
        }

        // 2. Pasted raw image URL
        const pastedText = e.clipboardData.getData("text").trim();
        const isImageUrl =
          /^https?:\/\/.+\.(jpg|jpeg|png|webp|gif|svg|avif)(\?.*)?$/i.test(
            pastedText
          ) ||
          (pastedText.startsWith("http") &&
            (pastedText.includes("images.unsplash.com") ||
              pastedText.includes("cloudinary.com") ||
              pastedText.includes("imgur.com")));

        if (isImageUrl) {
          e.preventDefault();
          insertImageIntoEditor(pastedText, imageWidthPreset, "Article image");
          toast.success("Image link inserted as inline image!");
        }
      },
      [handleImageUpload, imageWidthPreset, insertImageIntoEditor]
    );

    return (
      <div
        ref={containerRef}
        className={`rich-text-editor-container relative overflow-hidden rounded-lg border border-slate-200 bg-white shadow-2xs transition-all focus-within:border-blue-500 focus-within:ring-1 focus-within:ring-blue-500 ${
          className || ""
        }`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onPaste={handlePaste}>
        {/* Drag & Drop Visual Target Overlay */}
        {isDragging && (
          <div className="absolute inset-0 z-50 flex flex-col items-center justify-center gap-2 rounded-lg bg-blue-600/10 border-2 border-dashed border-blue-600 backdrop-blur-2xs transition-all pointer-events-none">
            <div className="flex size-14 items-center justify-center rounded-full bg-white shadow-md text-blue-600 animate-bounce">
              <IconUpload className="size-7" />
            </div>
            <p className="text-sm font-bold text-blue-900">
              Drop image here to insert
            </p>
            <p className="text-xs text-blue-700 font-medium">
              Image will immediately appear right inside your article content
            </p>
          </div>
        )}

        {/* Quick Image Insertion Bar (Drag & Drop, Auto-paste, Direct Width) */}
        {isImageBarExpanded ? (
          <div className="flex flex-wrap items-center justify-between gap-2 p-2 bg-slate-50 border-b border-slate-200 text-xs">
            <div className="flex flex-wrap items-center gap-2 flex-1 min-w-[280px]">
              <div className="flex items-center gap-1.5 text-blue-700 font-semibold shrink-0">
                <IconPhoto className="size-4 text-blue-600" />
                <span className="hidden sm:inline">Image:</span>
              </div>

              {/* Paste URL field - Auto displays immediately on paste */}
              <div className="relative flex-1 min-w-[220px]">
                <input
                  type="text"
                  placeholder="Paste image link here (immediately displays image)..."
                  value={imageUrlInput}
                  onPaste={(e) => {
                    const pasted = e.clipboardData.getData("text").trim();
                    if (
                      pasted &&
                      (pasted.startsWith("http://") ||
                        pasted.startsWith("https://") ||
                        pasted.startsWith("data:image/"))
                    ) {
                      e.preventDefault();
                      setImageUrlInput("");
                      insertImageIntoEditor(
                        pasted,
                        imageWidthPreset,
                        "Article visual"
                      );
                      toast.success("Image displayed successfully!");
                    }
                  }}
                  onChange={(e) => setImageUrlInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleInsertUrl();
                    }
                  }}
                  className="h-7.5 w-full rounded-md border border-slate-200 bg-white px-2.5 pr-16 text-xs text-slate-800 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
                <button
                  type="button"
                  onClick={handleInsertUrl}
                  disabled={!imageUrlInput.trim()}
                  className="absolute right-1 top-1 h-5.5 px-2 rounded bg-blue-600 text-[10px] font-semibold text-white hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors flex items-center gap-1">
                  <span>Insert</span>
                </button>
              </div>

              {/* Width Preset selector */}
              <div className="flex items-center gap-1 shrink-0">
                <span className="text-[11px] text-slate-500 font-medium hidden md:inline">
                  Width:
                </span>
                <select
                  value={imageWidthPreset}
                  onChange={(e) => setImageWidthPreset(e.target.value)}
                  className="h-7.5 rounded-md border border-slate-200 bg-white px-2 text-[11px] font-medium text-slate-700 focus:border-blue-500 focus:outline-none">
                  <option value="auto">Auto (Full)</option>
                  <option value="800">800px (Wide)</option>
                  <option value="600">600px (Medium)</option>
                  <option value="400">400px (Compact)</option>
                  <option value="250">250px (Small)</option>
                </select>
              </div>
            </div>

            {/* Direct File Upload & Toggle */}
            <div className="flex items-center gap-1.5 shrink-0">
              <label className="h-7.5 px-2.5 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-[11px] font-semibold flex items-center gap-1.5 cursor-pointer shadow-2xs transition-colors">
                <IconUpload className="size-3.5 text-blue-600" />
                <span>Upload File</span>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={handleFileInputChange}
                />
              </label>

              <button
                type="button"
                onClick={() => setIsImageBarExpanded(false)}
                title="Hide image bar"
                className="size-7 rounded text-slate-400 hover:text-slate-600 hover:bg-slate-100 flex items-center justify-center cursor-pointer">
                <IconX className="size-3.5" />
              </button>
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-between px-3 py-1 bg-slate-50/60 border-b border-slate-100 text-[11px] text-slate-500">
            <span className="flex items-center gap-1">
              <IconPhoto className="size-3.5 text-blue-600" />
              <span>Drag & drop images anywhere, or paste an image link directly into the editor</span>
            </span>
            <button
              type="button"
              onClick={() => setIsImageBarExpanded(true)}
              className="text-blue-600 font-semibold hover:underline flex items-center gap-0.5 cursor-pointer">
              <span>+ Image Toolbar</span>
            </button>
          </div>
        )}

        <MDXEditor
          ref={editorRef}
          markdown={markdown}
          onChange={onChange}
          placeholder={placeholder}
          contentEditableClassName="editor-content-area max-w-none p-5 min-h-[350px] text-slate-800 focus:outline-none"
          plugins={[
            headingsPlugin(),
            listsPlugin(),
            quotePlugin(),
            thematicBreakPlugin(),
            markdownShortcutPlugin(),
            linkPlugin(),
            linkDialogPlugin(),
            tablePlugin(),
            imagePlugin({
              imageUploadHandler: handleImageUpload,
              allowSetImageDimensions: true,
              disableImageResize: false,
              disableImageSettingsButton: true, // Suppress gear button that opened the old ugly modal
              ImageDialog: () => null, // Suppress the ugly modal dialog completely
            }),
            toolbarPlugin({
              toolbarContents: () => (
                <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-50/80 border-b border-slate-100 text-xs">
                  <UndoRedo />
                  <span className="w-px h-4 bg-slate-200 mx-0.5" />
                  <BlockTypeSelect />
                  <span className="w-px h-4 bg-slate-200 mx-0.5" />
                  <BoldItalicUnderlineToggles />
                  <span className="w-px h-4 bg-slate-200 mx-0.5" />
                  <ListsToggle />
                  <span className="w-px h-4 bg-slate-200 mx-0.5" />
                  <CreateLink />
                  <button
                    type="button"
                    onClick={() => setIsImageBarExpanded((prev) => !prev)}
                    title="Insert or upload image"
                    className={`h-7 px-2 rounded flex items-center gap-1 text-xs font-semibold cursor-pointer transition-colors ${
                      isImageBarExpanded
                        ? "bg-blue-100 text-blue-700"
                        : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                    }`}>
                    <IconPhoto className="size-3.5 text-blue-600" />
                    <span>Image</span>
                  </button>
                  <InsertTable />
                </div>
              ),
            }),
          ]}
        />

        {/* Bottom Helper Bar */}
        <div className="flex items-center justify-between px-3 py-1.5 bg-slate-50/50 border-t border-slate-100 text-[10px] text-slate-500">
          <div className="flex items-center gap-1.5">
            <IconInfoCircle className="size-3.5 text-blue-600 shrink-0" />
            <span>
              <strong>Resize Image:</strong> Click any image to customize height & width with interactive corner handles.
            </span>
          </div>
          <span className="hidden sm:inline text-slate-400">
            Drag & drop files or paste URLs supported
          </span>
        </div>

        {/* Global CSS for In-Editor Visual Image Resize Handles, Floating Controls & Typography */}
        <style>{`
          /* ─── Typography & Block Types inside ContentEditable ───────────────── */
          .rich-text-editor-container .editor-content-area,
          .rich-text-editor-container [contenteditable="true"] {
            outline: none !important;
            font-size: 0.9375rem !important; /* 15px */
            line-height: 1.7 !important;
            color: #1e293b !important;
            font-family: inherit !important;
          }

          /* Paragraphs */
          .rich-text-editor-container [contenteditable="true"] p {
            margin-top: 0 !important;
            margin-bottom: 0.85rem !important;
            font-size: 0.9375rem !important;
            line-height: 1.7 !important;
            color: #334155 !important;
          }

          /* Headings: Clear visual hierarchy & prominent sizing */
          .rich-text-editor-container [contenteditable="true"] h1 {
            display: block !important;
            font-size: 2rem !important; /* 32px */
            font-weight: 800 !important;
            line-height: 1.25 !important;
            color: #0f172a !important;
            margin-top: 1.75rem !important;
            margin-bottom: 0.85rem !important;
            letter-spacing: -0.025em !important;
            border-bottom: 1px solid #f1f5f9 !important;
            padding-bottom: 0.35rem !important;
          }

          .rich-text-editor-container [contenteditable="true"] h2 {
            display: block !important;
            font-size: 1.5rem !important; /* 24px */
            font-weight: 700 !important;
            line-height: 1.3 !important;
            color: #0f172a !important;
            margin-top: 1.5rem !important;
            margin-bottom: 0.65rem !important;
            letter-spacing: -0.02em !important;
          }

          .rich-text-editor-container [contenteditable="true"] h3 {
            display: block !important;
            font-size: 1.25rem !important; /* 20px */
            font-weight: 600 !important;
            line-height: 1.35 !important;
            color: #1e293b !important;
            margin-top: 1.25rem !important;
            margin-bottom: 0.5rem !important;
          }

          .rich-text-editor-container [contenteditable="true"] h4 {
            display: block !important;
            font-size: 1.125rem !important; /* 18px */
            font-weight: 600 !important;
            line-height: 1.4 !important;
            color: #1e293b !important;
            margin-top: 1rem !important;
            margin-bottom: 0.35rem !important;
          }

          .rich-text-editor-container [contenteditable="true"] h5 {
            display: block !important;
            font-size: 1rem !important; /* 16px */
            font-weight: 600 !important;
            line-height: 1.45 !important;
            color: #334155 !important;
            margin-top: 0.85rem !important;
            margin-bottom: 0.25rem !important;
          }

          .rich-text-editor-container [contenteditable="true"] h6 {
            display: block !important;
            font-size: 0.875rem !important; /* 14px */
            font-weight: 600 !important;
            line-height: 1.45 !important;
            text-transform: uppercase !important;
            letter-spacing: 0.05em !important;
            color: #64748b !important;
            margin-top: 0.85rem !important;
            margin-bottom: 0.25rem !important;
          }

          /* Blockquote */
          .rich-text-editor-container [contenteditable="true"] blockquote {
            display: block !important;
            border-left: 4px solid #2563eb !important;
            padding: 0.65rem 1rem !important;
            margin: 1.25rem 0 !important;
            font-style: italic !important;
            font-size: 0.9375rem !important;
            line-height: 1.65 !important;
            color: #475569 !important;
            background-color: #f8fafc !important;
            border-radius: 0 0.5rem 0.5rem 0 !important;
          }

          /* Bullet & Numbered Lists */
          .rich-text-editor-container [contenteditable="true"] ul {
            display: block !important;
            list-style-type: disc !important;
            margin: 0.85rem 0 !important;
            padding-left: 1.65rem !important;
          }

          .rich-text-editor-container [contenteditable="true"] ol {
            display: block !important;
            list-style-type: decimal !important;
            margin: 0.85rem 0 !important;
            padding-left: 1.65rem !important;
          }

          .rich-text-editor-container [contenteditable="true"] li {
            display: list-item !important;
            margin: 0.25rem 0 !important;
            padding-left: 0.25rem !important;
            line-height: 1.65 !important;
            color: #334155 !important;
          }

          /* Inline text elements */
          .rich-text-editor-container [contenteditable="true"] strong,
          .rich-text-editor-container [contenteditable="true"] b {
            font-weight: 700 !important;
            color: #0f172a !important;
          }

          .rich-text-editor-container [contenteditable="true"] em,
          .rich-text-editor-container [contenteditable="true"] i {
            font-style: italic !important;
          }

          .rich-text-editor-container [contenteditable="true"] u {
            text-decoration: underline !important;
            text-underline-offset: 2px !important;
          }

          .rich-text-editor-container [contenteditable="true"] a {
            color: #2563eb !important;
            text-decoration: underline !important;
            text-underline-offset: 2px !important;
          }

          /* Inline code & Code Blocks */
          .rich-text-editor-container [contenteditable="true"] code {
            background-color: #f1f5f9 !important;
            color: #0f172a !important;
            padding: 0.15rem 0.35rem !important;
            border-radius: 0.25rem !important;
            font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace !important;
            font-size: 0.8125rem !important;
            border: 1px solid #e2e8f0 !important;
          }

          /* Tables */
          .rich-text-editor-container [contenteditable="true"] table {
            width: 100% !important;
            border-collapse: collapse !important;
            margin: 1.25rem 0 !important;
            font-size: 0.875rem !important;
          }

          .rich-text-editor-container [contenteditable="true"] th,
          .rich-text-editor-container [contenteditable="true"] td {
            border: 1px solid #cbd5e1 !important;
            padding: 0.5rem 0.75rem !important;
            text-align: left !important;
          }

          .rich-text-editor-container [contenteditable="true"] th {
            background-color: #f1f5f9 !important;
            font-weight: 600 !important;
            color: #1e293b !important;
          }

          /* Thematic Break (hr) */
          .rich-text-editor-container [contenteditable="true"] hr {
            border: none !important;
            border-top: 2px solid #e2e8f0 !important;
            margin: 2rem 0 !important;
          }

          /* ─── Dropdown Item Styling in Block Type Menu ─────────────────────── */
          .mdxeditor-select-content [class*="selectItem"] {
            padding: 6px 12px !important;
            border-radius: 4px !important;
            cursor: pointer !important;
            display: flex !important;
            align-items: center !important;
            transition: background-color 0.1s ease !important;
          }

          .mdxeditor-select-content [class*="selectItem"]:hover,
          .mdxeditor-select-content [class*="selectItem"][data-highlighted] {
            background-color: #eff6ff !important;
            color: #2563eb !important;
          }

          /* ─── Image Canvas Styling & Resize Handles ────────────────────────── */
          .rich-text-editor-container [data-editor-block-type="image"] {
            display: inline-block !important;
            position: relative !important;
            margin: 0.75rem 0 !important;
            max-width: 100% !important;
          }

          .rich-text-editor-container [data-editor-block-type="image"] img {
            border-radius: 0.5rem !important;
            max-width: 100% !important;
            height: auto;
            display: block !important;
            transition: box-shadow 0.15s ease !important;
            cursor: pointer !important;
          }

          .rich-text-editor-container [data-editor-block-type="image"] img[class*="focusedImage"],
          .rich-text-editor-container [data-editor-block-type="image"]:has([class*="imageResizer"]) img {
            outline: 2px solid #2563eb !important;
            outline-offset: 3px !important;
            box-shadow: 0 4px 20px -2px rgba(37, 99, 235, 0.25) !important;
          }

          /* Circular 8-direction Image Resize Handles */
          .rich-text-editor-container [data-editor-block-type="image"] [class*="imageResizer"] {
            display: block !important;
            width: 12px !important;
            height: 12px !important;
            border-radius: 9999px !important;
            background-color: #2563eb !important;
            border: 2px solid #ffffff !important;
            box-shadow: 0 2px 6px rgba(0, 0, 0, 0.35) !important;
            z-index: 50 !important;
            transition: transform 0.15s ease, background-color 0.15s ease !important;
          }

          .rich-text-editor-container [data-editor-block-type="image"] [class*="imageResizer"]:hover {
            transform: scale(1.4) !important;
            background-color: #1d4ed8 !important;
          }

          /* Direction Cursors */
          .rich-text-editor-container [data-editor-block-type="image"] [class*="imageResizerN"] { top: -6px !important; left: 50% !important; transform: translateX(-50%) !important; cursor: ns-resize !important; }
          .rich-text-editor-container [data-editor-block-type="image"] [class*="imageResizerNe"] { top: -6px !important; right: -6px !important; cursor: nesw-resize !important; }
          .rich-text-editor-container [data-editor-block-type="image"] [class*="imageResizerE"] { top: 50% !important; right: -6px !important; transform: translateY(-50%) !important; cursor: ew-resize !important; }
          .rich-text-editor-container [data-editor-block-type="image"] [class*="imageResizerSe"] { bottom: -6px !important; right: -6px !important; cursor: nwse-resize !important; }
          .rich-text-editor-container [data-editor-block-type="image"] [class*="imageResizerS"] { bottom: -6px !important; left: 50% !important; transform: translateX(-50%) !important; cursor: ns-resize !important; }
          .rich-text-editor-container [data-editor-block-type="image"] [class*="imageResizerSw"] { bottom: -6px !important; left: -6px !important; cursor: nesw-resize !important; }
          .rich-text-editor-container [data-editor-block-type="image"] [class*="imageResizerW"] { top: 50% !important; left: -6px !important; transform: translateY(-50%) !important; cursor: ew-resize !important; }
          .rich-text-editor-container [data-editor-block-type="image"] [class*="imageResizerNw"] { top: -6px !important; left: -6px !important; cursor: nwse-resize !important; }

          /* Sleek Floating Image Delete Toolbar */
          .rich-text-editor-container [data-editor-block-type="image"] [class*="editImageToolbar"] {
            display: flex !important;
            align-items: center !important;
            gap: 4px !important;
            background-color: #0f172a !important;
            border-radius: 9999px !important;
            padding: 3px 8px !important;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3) !important;
            position: absolute !important;
            top: 8px !important;
            right: 8px !important;
            z-index: 60 !important;
          }

          .rich-text-editor-container [data-editor-block-type="image"] [class*="editImageToolbar"] button {
            background: transparent !important;
            color: #f1f5f9 !important;
            border: none !important;
            padding: 4px !important;
            border-radius: 6px !important;
            cursor: pointer !important;
            display: flex !important;
            align-items: center !important;
            justify-content: center !important;
            transition: all 0.15s ease !important;
          }

          .rich-text-editor-container [data-editor-block-type="image"] [class*="editImageToolbar"] button:hover {
            background: #ef4444 !important;
            color: #ffffff !important;
          }
        `}</style>
      </div>
    );
  }
);

RichTextEditorCore.displayName = "RichTextEditorCore";

export default RichTextEditorCore;
