"use client";

import * as React from "react";
import {Checkbox} from "@/components/ui/coss/checkbox";
import {cn} from "@/lib/utils";

const selectionModeCheckboxClass =
  "group-data-[selection-mode=true]/bookmark-row:grid-cols-[1fr] group-data-[selection-mode=true]/bookmark-row:opacity-100";

const selectionModeOverlayClass =
  "group-data-[selection-mode=true]/bookmark-row:scale-100 group-data-[selection-mode=true]/bookmark-row:opacity-100";

type BookmarkSelectionCheckboxSize = "default" | "large";

interface BookmarkSelectionControlProps {
  itemId: string;
  title: string;
  checked: boolean;
  selectionIndex: number;
  onCheckedChange?: (id: string, checked: boolean) => void;
  selectionMode?: boolean;
  variant?: "inline" | "overlay";
  size?: BookmarkSelectionCheckboxSize;
  className?: string;
  innerClassName?: string;
  paddingClassName?: string;
  maxDelayMs?: number;
  delayStepMs?: number;
}

function getSelectionCheckboxSizeClass(size: BookmarkSelectionCheckboxSize): string {
  if (size === "large") {
    return "size-4.5 sm:size-4.5 [&_svg]:size-3";
  }

  return "";
}

export default function BookmarkSelectionCheckbox({
  itemId,
  title,
  checked,
  selectionIndex,
  onCheckedChange,
  selectionMode,
  variant = "inline",
  size = "default",
  className,
  innerClassName,
  paddingClassName,
  maxDelayMs = 120,
  delayStepMs = 20,
}: BookmarkSelectionControlProps) {
  const delay = Math.min(selectionIndex * delayStepMs, maxDelayMs);
  const sizeClass = getSelectionCheckboxSizeClass(size);

  if (variant === "overlay") {
    return (
      <div
        className={cn(
          "pointer-events-none absolute top-2 left-2 z-20 scale-90 opacity-0 transition-[transform,opacity] duration-200 ease-out",
          selectionModeOverlayClass,
          className,
        )}
        style={{transitionDelay: `${delay}ms`}}>
        <Checkbox
          checked={checked}
          tabIndex={selectionMode === undefined ? undefined : selectionMode ? 0 : -1}
          aria-hidden={selectionMode === false ? true : undefined}
          onCheckedChange={(next) => onCheckedChange?.(itemId, next === true)}
          onClick={(e) => e.stopPropagation()}
          aria-label={`Select ${title}`}
          className={cn(sizeClass, innerClassName)}
        />
      </div>
    );
  }

  return (
    <div
      className={cn(
        "grid shrink-0 grid-cols-[0fr] items-center opacity-0 transition-[grid-template-columns,opacity] duration-200 ease-out",
        selectionModeCheckboxClass,
        className,
      )}
      style={{transitionDelay: `${delay}ms`}}>
      <div className="min-w-0 overflow-hidden">
        <div className={cn("flex items-center px-1 py-1", paddingClassName)}>
          <Checkbox
            checked={checked}
            tabIndex={selectionMode === undefined ? undefined : selectionMode ? 0 : -1}
            aria-hidden={selectionMode === false ? true : undefined}
            onCheckedChange={(next) => onCheckedChange?.(itemId, next === true)}
            onClick={(e) => e.stopPropagation()}
            aria-label={`Select ${title}`}
            className={cn(sizeClass, innerClassName)}
          />
        </div>
      </div>
    </div>
  );
}
