"use client";

import {useDeferredValue, useEffect, useState} from "react";
import {SelectionModeButton} from "@/components/bookmark/SelectionModeButton";
import {Button} from "@/components/ui/coss/button";
import {InputGroup, InputGroupAddon, InputGroupInput} from "@/components/ui/coss/input-group";
import {ReviewStats} from "./ReviewStats";
import {ReviewBookmarkTree} from "./ReviewBookmarkTree";
import {ReviewImportActionBar} from "./ReviewImportActionBar";
import {ReviewImportDialog} from "./ReviewImportDialog";
import {
  buildReviewFolderTree,
  readyBookmarkIds,
  reviewBookmarks,
  reviewFolderTree,
  selectableBookmarkIdsByFolderId,
  selectablePreviewBookmarkIds,
  unavailableBookmarkCount,
} from "./review-data";

export function ReviewBookmarksSection({userId}: {userId?: string}) {
  const [query, setQuery] = useState("");
  const [selectionMode, setSelectionMode] = useState(true);
  const [selectedIds, setSelectedIds] = useState(() => new Set(readyBookmarkIds));
  const [importDialogOpen, setImportDialogOpen] = useState(false);
  const [expandedRootFolderIds, setExpandedRootFolderIds] = useState<string[]>(() =>
    reviewFolderTree.map((folder) => folder.id),
  );
  const deferredQuery = useDeferredValue(query.trim().toLowerCase());
  const selectedCount = selectedIds.size;

  useEffect(() => {
    if (!selectionMode) return;

    function handleEscape(event: KeyboardEvent) {
      if (event.key !== "Escape") return;

      event.preventDefault();
      setSelectionMode(false);
    }

    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [selectionMode]);

  const visibleBookmarks = deferredQuery
    ? reviewBookmarks.filter((bookmark) => {
        const searchableText = [bookmark.title, bookmark.url, bookmark.folder, bookmark.reason]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();

        return searchableText.includes(deferredQuery);
      })
    : reviewBookmarks;
  const visibleFolderTree = deferredQuery
    ? buildReviewFolderTree(visibleBookmarks)
    : reviewFolderTree;

  function setBookmarksSelected(bookmarkIds: string[], checked: boolean) {
    setSelectedIds((current) => {
      const next = new Set(current);

      for (const bookmarkId of bookmarkIds) {
        if (checked) next.add(bookmarkId);
        else next.delete(bookmarkId);
      }

      return next;
    });
  }

  function setFolderSelected(folderId: string, checked: boolean) {
    setBookmarksSelected(selectableBookmarkIdsByFolderId.get(folderId) ?? [], checked);
  }

  function openImportDialog() {
    setImportDialogOpen(true);
  }

  return (
    <>
      <ReviewStats
        selectedCount={selectedCount}
        totalCount={reviewBookmarks.length}
        unavailableCount={unavailableBookmarkCount}
      />

      <section className="mt-8 pb-20" aria-label="Bookmarks to review">
        <ReviewToolbar
          query={query}
          selectionMode={selectionMode}
          onQueryChange={setQuery}
          onSelectionModeChange={setSelectionMode}
        />

        {visibleBookmarks.length > 0 ? (
          <ReviewBookmarkTree
            folders={visibleFolderTree}
            selectedIds={selectedIds}
            selectionMode={selectionMode}
            hasSearchQuery={Boolean(deferredQuery)}
            expandedFolderIds={expandedRootFolderIds}
            selectableBookmarkIdsByFolderId={selectableBookmarkIdsByFolderId}
            onExpandedFolderIdsChange={setExpandedRootFolderIds}
            onBookmarkSelected={(id, checked) => setBookmarksSelected([id], checked)}
            onFolderSelected={setFolderSelected}
          />
        ) : (
          <div className="text-muted-foreground -mx-4 mt-3 px-4 py-12 text-center text-sm">
            No bookmarks match &quot;{query.trim()}&quot;.
          </div>
        )}
      </section>

      <ReviewImportActionBar
        visible={selectionMode}
        selectedCount={selectedCount}
        allSelected={selectedCount === selectablePreviewBookmarkIds.length}
        onSelectAll={() => setSelectedIds(new Set(selectablePreviewBookmarkIds))}
        onClear={() => setSelectedIds(new Set())}
        onImport={openImportDialog}
      />

      <ReviewImportDialog
        open={importDialogOpen}
        selectedIds={selectedIds}
        userId={userId}
        onOpenChange={setImportDialogOpen}
      />
    </>
  );
}

function ReviewToolbar({
  query,
  selectionMode,
  onQueryChange,
  onSelectionModeChange,
}: {
  query: string;
  selectionMode: boolean;
  onQueryChange: (query: string) => void;
  onSelectionModeChange: (enabled: boolean) => void;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <InputGroup className="min-w-48 flex-1">
        <InputGroupInput
          aria-label="Search bookmarks"
          placeholder="Search bookmarks"
          type="search"
          autoComplete="off"
          value={query}
          className="w-full"
          onChange={(event) => onQueryChange(event.target.value)}
        />
        <InputGroupAddon>
          <SearchIcon />
        </InputGroupAddon>
      </InputGroup>

      <SelectionModeButton
        selectionMode={selectionMode}
        onSelectionEnabledChange={onSelectionModeChange}
      />

      <Button variant="outline" disabled>
        <FilterIcon />
        Filter
      </Button>
    </div>
  );
}

function SearchIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true">
      <path
        d="M13.3333 13.3333L10.751 10.751M10.751 10.751C11.6257 9.87633 12.1667 8.668 12.1667 7.33333C12.1667 4.66396 10.0027 2.5 7.33333 2.5C4.66396 2.5 2.5 4.66396 2.5 7.33333C2.5 10.0027 4.66396 12.1667 7.33333 12.1667C8.668 12.1667 9.87633 11.6257 10.751 10.751Z"
        stroke="currentColor"
        strokeWidth="1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function FilterIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true">
      <path
        d="M4.55229 2C3.1427 2 2 3.1427 2 4.55229C2 5.22919 2.2689 5.87837 2.74755 6.35702L5.60947 9.21893C5.85953 9.469 6 9.80813 6 10.1617V13.3713C6 14.3023 6.9298 14.9467 7.80147 14.6198L9.1348 14.1198C9.65527 13.9246 10 13.4271 10 12.8713V10.1617C10 9.80813 10.1405 9.469 10.3905 9.21893L13.2525 6.35702C13.7311 5.87837 14 5.22919 14 4.55229C14 3.1427 12.8573 2 11.4477 2H4.55229Z"
        fill="currentColor"
      />
    </svg>
  );
}
