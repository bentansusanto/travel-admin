"use client";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { IconX } from "@tabler/icons-react";
import React, { useRef, useState } from "react";

export interface TagInputProps {
  value: string[];
  onChange: (tags: string[]) => void;
  placeholder?: string;
  maxTags?: number;
  disabled?: boolean;
  className?: string;
  error?: boolean;
}

export function TagInput({
  value = [],
  onChange,
  placeholder = "Type keyword & press Enter...",
  maxTags = 15,
  disabled = false,
  className,
  error = false,
}: TagInputProps) {
  const [inputValue, setInputValue] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const addTag = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;

    // Check max tags
    if (value.length >= maxTags) return;

    // Check duplicate (case insensitive)
    const exists = value.some(
      (t) => t.toLowerCase() === trimmed.toLowerCase()
    );
    if (exists) {
      setInputValue("");
      return;
    }

    onChange([...value, trimmed]);
    setInputValue("");
  };

  const removeTag = (indexToRemove: number) => {
    if (disabled) return;
    onChange(value.filter((_, idx) => idx !== indexToRemove));
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (disabled) return;

    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      addTag(inputValue);
    } else if (e.key === "Backspace" && !inputValue && value.length > 0) {
      // Remove the last tag when pressing backspace on empty input
      e.preventDefault();
      removeTag(value.length - 1);
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pastedText = e.clipboardData.getData("text");
    if (!pastedText) return;

    // Split by comma or newline
    const items = pastedText
      .split(/[,;\n]/)
      .map((item) => item.trim())
      .filter(Boolean);

    const newTags = [...value];
    for (const item of items) {
      if (newTags.length >= maxTags) break;
      const exists = newTags.some(
        (t) => t.toLowerCase() === item.toLowerCase()
      );
      if (!exists) {
        newTags.push(item);
      }
    }

    onChange(newTags);
    setInputValue("");
  };

  return (
    <div
      onClick={() => inputRef.current?.focus()}
      className={cn(
        "min-h-9 w-full rounded-md border border-slate-200 bg-slate-50/50 p-1.5 flex flex-wrap items-center gap-1.5 text-xs transition-colors cursor-text focus-within:border-blue-500 focus-within:ring-1 focus-within:ring-blue-500 focus-within:bg-white",
        error && "border-rose-500 ring-1 ring-rose-500/30 bg-rose-50/20",
        disabled && "opacity-60 cursor-not-allowed bg-slate-100",
        className
      )}>
      {/* Existing Tags / Chips */}
      {value.map((tag, idx) => (
        <Badge
          key={`${tag}-${idx}`}
          variant="secondary"
          className="h-6 px-2 text-[11px] font-medium bg-blue-50 text-blue-700 hover:bg-blue-100/70 border border-blue-200/80 rounded-md gap-1 shrink-0 flex items-center">
          <span>{tag}</span>
          {!disabled && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                removeTag(idx);
              }}
              className="size-3.5 rounded-full hover:bg-blue-200/60 text-blue-500 hover:text-blue-900 flex items-center justify-center cursor-pointer transition-colors">
              <IconX className="size-2.5" />
            </button>
          )}
        </Badge>
      ))}

      {/* Input Field for adding new tag */}
      {value.length < maxTags ? (
        <input
          ref={inputRef}
          type="text"
          value={inputValue}
          disabled={disabled}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={handleKeyDown}
          onPaste={handlePaste}
          onBlur={() => {
            if (inputValue.trim()) {
              addTag(inputValue);
            }
          }}
          placeholder={value.length === 0 ? placeholder : "Add more..."}
          className="flex-1 min-w-[100px] h-6 bg-transparent text-xs text-slate-800 placeholder:text-slate-400 outline-none border-none p-0 focus:ring-0"
        />
      ) : null}

      {/* Tag counter indicator */}
      {value.length > 0 && (
        <span className="text-[10px] text-slate-400 ml-auto shrink-0 pr-1 select-none font-mono">
          {value.length}/{maxTags}
        </span>
      )}
    </div>
  );
}

export default TagInput;
