"use client";

import NumberFlow from "@number-flow/react";
import {createPortal} from "react-dom";
import {Button} from "@/components/ui/coss/button";
import {useHasMounted} from "@/lib/hooks/use-has-mounted";

export function ReviewImportActionBar({
  visible,
  selectedCount,
  allSelected,
  onSelectAll,
  onClear,
  onImport,
}: {
  visible: boolean;
  selectedCount: number;
  allSelected: boolean;
  onSelectAll: () => void;
  onClear: () => void;
  onImport: () => void;
}) {
  const hasMounted = useHasMounted();

  if (!hasMounted || !visible) return null;

  return createPortal(
    <div className="pointer-events-auto fixed inset-x-0 bottom-6 z-30 mx-auto flex w-fit max-w-[calc(100vw-2rem)] justify-center">
      <div
        className="bg-background/90 ring-border flex flex-wrap items-center justify-center gap-1 rounded-xl p-1.5 shadow-lg ring-1 backdrop-blur"
        role="toolbar"
        aria-label="Bookmark import actions">
        <div className="flex items-center gap-0.5">
          <span
            className="text-foreground flex items-center gap-1 pl-2 text-sm font-medium tabular-nums"
            aria-live="polite">
            <span className="min-w-[1ch] text-right">
              <NumberFlow value={selectedCount} />
            </span>
            selected
          </span>
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={onClear}
            disabled={selectedCount === 0}
            aria-label="Clear selection">
            <CloseIcon />
          </Button>
        </div>
        <div className="bg-foreground/30 mx-1 h-5 w-px" aria-hidden />
        <Button variant="outline" size="sm" onClick={onSelectAll} disabled={allSelected}>
          <SelectAllIcon />
          Select all
        </Button>
        <Button
          size="sm"
          disabled={selectedCount === 0}
          className="tabular-nums"
          onClick={onImport}>
          <ImportIcon />
          Import <NumberFlow value={selectedCount} />
        </Button>
      </div>
    </div>,
    document.body,
  );
}

function SelectAllIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M7.00033 1.16667C3.77866 1.16667 1.16699 3.77834 1.16699 7.00001C1.16699 10.2216 3.77866 12.8333 7.00033 12.8333C10.222 12.8333 12.8337 10.2216 12.8337 7.00001C12.8337 3.77834 10.222 1.16667 7.00033 1.16667ZM9.08895 5.81871C9.24196 5.6317 9.21437 5.35607 9.02735 5.20306C8.84033 5.05006 8.56471 5.07762 8.4117 5.26463L6.09283 8.09883L5.26802 7.274C5.09717 7.10314 4.82015 7.10314 4.6493 7.274C4.47845 7.44486 4.47845 7.72182 4.6493 7.89268L5.81597 9.05935C5.90337 9.14679 6.02365 9.19379 6.14714 9.18698C6.27058 9.1808 6.38567 9.1227 6.46395 9.02703L9.08895 5.81871Z"
        fill="currentColor"
      />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
      <path
        d="M3.64551 3.64583L10.3538 10.3542M10.3538 3.64583L3.64551 10.3542"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
    </svg>
  );
}

function ImportIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true">
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M2.66667 9.33333C3.03485 9.33333 3.33333 9.6318 3.33333 10V11.3333C3.33333 12.0697 3.93029 12.6667 4.66667 12.6667H11.3333C12.0697 12.6667 12.6667 12.0697 12.6667 11.3333V10C12.6667 9.6318 12.9651 9.33333 13.3333 9.33333C13.7015 9.33333 14 9.6318 14 10V11.3333C14 12.8061 12.8061 14 11.3333 14H4.66667C3.19391 14 2 12.8061 2 11.3333V10C2 9.6318 2.29848 9.33333 2.66667 9.33333Z"
        fill="currentColor"
      />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M8 10.3333C8.1768 10.3333 8.3464 10.2631 8.4714 10.1381L10.8047 7.80473C11.0651 7.5444 11.0651 7.12227 10.8047 6.86193C10.5444 6.60158 10.1223 6.60158 9.86193 6.86193L8.66667 8.0572V2.66667C8.66667 2.29847 8.3682 2 8 2C7.6318 2 7.33333 2.29847 7.33333 2.66667V8.0572L6.13807 6.86193C5.87772 6.60158 5.45561 6.60158 5.19526 6.86193C4.93491 7.12227 4.93491 7.5444 5.19526 7.80473L7.5286 10.1381C7.6536 10.2631 7.8232 10.3333 8 10.3333Z"
        fill="currentColor"
      />
    </svg>
  );
}
