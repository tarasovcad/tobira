"use client";

import Link from "next/link";
import {useState} from "react";
import BookmarkSelectionCheckbox from "@/components/bookmark/_components/shared/BookmarkSelectionCheckbox";
import BookmarkFavicon from "@/components/bookmark/_components/website/BookmarkFavicon";
import {getDomainName} from "@/components/bookmark/_components/website/WebsiteBookmarkTitle";
import {
  Accordion,
  AccordionItem,
  AccordionPanel,
  AccordionPrimitive,
} from "@/components/ui/coss/accordion";
import {Badge} from "@/components/ui/coss/badge";
import {Checkbox} from "@/components/ui/coss/checkbox";
import {cn} from "@/lib/utils";
import type {ReviewBookmark, ReviewFolderNode} from "./review-data";

type ReviewBookmarkTreeProps = {
  folders: ReviewFolderNode[];
  selectedIds: Set<string>;
  selectionMode: boolean;
  hasSearchQuery: boolean;
  expandedFolderIds: string[];
  selectableBookmarkIdsByFolderId: Map<string, string[]>;
  onExpandedFolderIdsChange: (folderIds: string[]) => void;
  onBookmarkSelected: (id: string, checked: boolean) => void;
  onFolderSelected: (folderId: string, checked: boolean) => void;
};

export function ReviewBookmarkTree({
  folders,
  selectedIds,
  selectionMode,
  hasSearchQuery,
  expandedFolderIds,
  selectableBookmarkIdsByFolderId,
  onBookmarkSelected,
  onExpandedFolderIdsChange,
  onFolderSelected,
}: ReviewBookmarkTreeProps) {
  return (
    <Accordion
      multiple
      value={hasSearchQuery ? folders.map((folder) => folder.id) : expandedFolderIds}
      onValueChange={(value) => onExpandedFolderIdsChange(value as string[])}
      className="-mx-4 mt-6 [&_[data-slot=accordion-panel][data-open]:not([data-starting-style])]:overflow-visible"
      aria-label="Chrome bookmark folders">
      {folders.map((folder) => (
        <ReviewFolderGroup
          key={folder.id}
          folder={folder}
          depth={0}
          selectionMode={selectionMode}
          selectedIds={selectedIds}
          selectableBookmarkIdsByFolderId={selectableBookmarkIdsByFolderId}
          onBookmarkSelected={onBookmarkSelected}
          onFolderSelected={onFolderSelected}
          hasSearchQuery={hasSearchQuery}
        />
      ))}
    </Accordion>
  );
}

function ReviewFolderGroup({
  folder,
  depth,
  selectionMode,
  selectedIds,
  selectableBookmarkIdsByFolderId,
  onBookmarkSelected,
  onFolderSelected,
  hasSearchQuery,
}: {
  folder: ReviewFolderNode;
  depth: number;
  selectionMode: boolean;
  selectedIds: Set<string>;
  selectableBookmarkIdsByFolderId: Map<string, string[]>;
  onBookmarkSelected: (id: string, checked: boolean) => void;
  onFolderSelected: (folderId: string, checked: boolean) => void;
  hasSearchQuery: boolean;
}) {
  const selectableBookmarkIds = selectableBookmarkIdsByFolderId.get(folder.id) ?? [];
  const selectedBookmarkCount = selectableBookmarkIds.reduce(
    (count, bookmarkId) => count + (selectedIds.has(bookmarkId) ? 1 : 0),
    0,
  );
  const isFolderSelected =
    selectableBookmarkIds.length > 0 && selectedBookmarkCount === selectableBookmarkIds.length;
  const isFolderIndeterminate = selectedBookmarkCount > 0 && !isFolderSelected;
  const childFolderIds = folder.children.map((child) => child.id);
  const [expandedChildFolderIds, setExpandedChildFolderIds] = useState<string[]>(childFolderIds);

  return (
    <AccordionItem value={folder.id} className="border-b-0">
      <AccordionPrimitive.Header
        className="border-border hover:bg-muted/65 flex w-full cursor-pointer items-center gap-2 border-b pr-4 transition-colors"
        style={{paddingLeft: `${16 + depth * 14}px`}}>
        <AccordionPrimitive.Trigger className="group/folder focus-visible:border-ring focus-visible:ring-ring/24 relative flex min-w-0 flex-1 cursor-pointer items-center gap-2 rounded-sm border border-transparent py-2 text-left transition-shadow outline-none focus-visible:z-20 focus-visible:ring-[3px]">
          <FolderChevronIcon />
          <FolderIcon />
          <span className="text-foreground min-w-0 flex-1 truncate text-[14px] font-[550]">
            {folder.label}
          </span>
        </AccordionPrimitive.Trigger>
        <FolderSelectionCheckbox
          folderLabel={folder.label}
          selectableCount={selectableBookmarkIds.length}
          checked={isFolderSelected}
          indeterminate={isFolderIndeterminate}
          selectionMode={selectionMode}
          onCheckedChange={(checked) => onFolderSelected(folder.id, checked)}
        />
        <span className="text-muted-foreground shrink-0 cursor-pointer text-[13px] font-normal">
          {folder.itemCount.toLocaleString()} {folder.itemCount === 1 ? "item" : "items"}
        </span>
      </AccordionPrimitive.Header>

      <AccordionPanel className="p-0">
        {folder.bookmarks.length > 0 ? (
          <ul aria-label={`${folder.label} bookmarks`}>
            {folder.bookmarks.map((bookmark, index) => (
              <ReviewBookmarkRow
                key={bookmark.id}
                bookmark={bookmark}
                depth={depth + 1}
                selectionIndex={index}
                selectionMode={selectionMode}
                isSelected={selectedIds.has(bookmark.id)}
                onBookmarkSelected={onBookmarkSelected}
              />
            ))}
          </ul>
        ) : null}
        {folder.children.length > 0 ? (
          <Accordion
            multiple
            value={hasSearchQuery ? childFolderIds : expandedChildFolderIds}
            onValueChange={(value) => setExpandedChildFolderIds(value as string[])}
            aria-label={`${folder.label} folders`}>
            {folder.children.map((child) => (
              <ReviewFolderGroup
                key={child.id}
                folder={child}
                depth={depth + 1}
                selectionMode={selectionMode}
                selectedIds={selectedIds}
                selectableBookmarkIdsByFolderId={selectableBookmarkIdsByFolderId}
                onBookmarkSelected={onBookmarkSelected}
                onFolderSelected={onFolderSelected}
                hasSearchQuery={hasSearchQuery}
              />
            ))}
          </Accordion>
        ) : null}
      </AccordionPanel>
    </AccordionItem>
  );
}

function ReviewBookmarkRow({
  bookmark,
  depth,
  selectionIndex,
  selectionMode,
  isSelected,
  onBookmarkSelected,
}: {
  bookmark: ReviewBookmark;
  depth: number;
  selectionIndex: number;
  selectionMode: boolean;
  isSelected: boolean;
  onBookmarkSelected: (id: string, checked: boolean) => void;
}) {
  const isSelectable = bookmark.status !== "unavailable";
  const domainName = getDomainName(bookmark.url);
  const metadata = bookmark.reason ?? `${domainName} / ${bookmark.folder}`;
  const canOpenWebsite = !selectionMode && isSelectable;
  const bookmarkContent = (
    <>
      <div className="flex min-w-0 flex-1 items-center gap-2">
        <span
          className={cn(
            "text-foreground min-w-0 truncate text-[13.5px]",
            bookmark.status === "unavailable" && "opacity-60",
          )}
          title={bookmark.title}>
          {bookmark.title}
        </span>
        {bookmark.status === "existing" ? (
          <Badge variant="warning" size="default">
            <span className="sm:hidden">Saved</span>
            <span className="hidden sm:inline">Already in Tobira</span>
          </Badge>
        ) : null}
        {bookmark.status === "unavailable" ? (
          <Badge variant="error" size="default">
            {"Can't import"}
          </Badge>
        ) : null}
      </div>

      <span
        className={cn(
          "text-muted-foreground hidden max-w-52 shrink-0 truncate text-[12px] sm:block",
          bookmark.status === "unavailable" && "text-destructive-foreground",
        )}
        title={metadata}>
        {domainName}
      </span>
    </>
  );

  return (
    <li
      className="group/bookmark-row relative border-b last:border-b-0"
      data-selection-mode={selectionMode}
      data-status={bookmark.status}>
      <div
        className={cn(
          "group relative flex w-full items-center gap-3 py-2.5 pr-4 text-left transition-none!",
          isSelectable && "hover:bg-muted/80",
          selectionMode && isSelected && "bg-muted",
          "focus-within:bg-muted",
          selectionMode && isSelectable && "cursor-pointer",
          canOpenWebsite && "cursor-pointer",
        )}
        style={{paddingLeft: `${16 + depth * 14}px`}}
        onClick={
          selectionMode && isSelectable
            ? () => onBookmarkSelected(bookmark.id, !isSelected)
            : undefined
        }>
        {canOpenWebsite ? (
          <Link
            href={bookmark.url}
            target="_blank"
            rel="noopener noreferrer"
            prefetch={false}
            className="absolute inset-0 z-10 cursor-pointer rounded-sm outline-none">
            <span className="sr-only">Open {bookmark.title} in a new tab</span>
          </Link>
        ) : null}

        <div className="flex shrink-0 items-center self-stretch">
          {isSelectable ? (
            <BookmarkSelectionCheckbox
              itemId={bookmark.id}
              title={bookmark.title}
              checked={isSelected}
              selectionIndex={selectionIndex}
              selectionMode={selectionMode}
              onCheckedChange={onBookmarkSelected}
              paddingClassName="pr-2"
            />
          ) : (
            <SelectionPlaceholder />
          )}
          <span className={bookmark.status === "unavailable" ? "opacity-60" : undefined}>
            <BookmarkFavicon
              url={bookmark.favicon.key}
              bookmarkUrl={bookmark.url}
              variant="compact"
              status={bookmark.favicon.status}
              fetchedAt={bookmark.favicon.fetchedAt}
            />
          </span>
        </div>

        <div className="flex min-w-0 flex-1 items-center gap-3">{bookmarkContent}</div>
      </div>
    </li>
  );
}

function SelectionPlaceholder() {
  return (
    <div className="grid shrink-0 grid-cols-[0fr] items-center opacity-0 transition-[grid-template-columns,opacity] duration-200 ease-out group-data-[selection-mode=true]/bookmark-row:grid-cols-[1fr] group-data-[selection-mode=true]/bookmark-row:opacity-100">
      <div className="min-w-0 overflow-hidden">
        <div className="w-6" aria-hidden />
      </div>
    </div>
  );
}

function FolderSelectionCheckbox({
  folderLabel,
  selectableCount,
  checked,
  indeterminate,
  selectionMode,
  onCheckedChange,
}: {
  folderLabel: string;
  selectableCount: number;
  checked: boolean;
  indeterminate: boolean;
  selectionMode: boolean;
  onCheckedChange: (checked: boolean) => void;
}) {
  const isSelectable = selectableCount > 0;
  const action = checked ? "Deselect" : "Select";
  const bookmarkLabel = selectableCount === 1 ? "bookmark" : "bookmarks";

  return (
    <div
      className={cn(
        "hit-area-4 relative z-20 grid shrink-0 cursor-pointer grid-cols-[0fr] items-center opacity-0",
        selectionMode && "grid-cols-[1fr] opacity-100",
      )}
      onClick={(event) => {
        event.stopPropagation();
        if (isSelectable) onCheckedChange(!checked);
      }}>
      <div className="min-w-0 overflow-hidden">
        <div className="flex w-6 items-center justify-center py-1">
          <Checkbox
            checked={checked}
            indeterminate={indeterminate}
            disabled={!isSelectable}
            onCheckedChange={() => onCheckedChange(!checked)}
            onClick={(event) => event.stopPropagation()}
            tabIndex={selectionMode ? 0 : -1}
            aria-hidden={!selectionMode}
            aria-label={
              isSelectable
                ? `${action} ${selectableCount} selectable ${bookmarkLabel} in ${folderLabel}`
                : `No selectable bookmarks in ${folderLabel}`
            }
            className="cursor-pointer"
          />
        </div>
      </div>
    </div>
  );
}

function FolderChevronIcon() {
  return (
    <svg
      className="text-muted-foreground size-4 shrink-0 transition-transform duration-200 ease-in-out group-data-[panel-open]/folder:rotate-180"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true">
      <path
        d="M12.4717 6.80473C12.7321 6.5444 12.7321 6.1224 12.4717 5.862C12.2114 5.60167 11.7894 5.60167 11.529 5.862L8.00039 9.39067L4.47173 5.862C4.21139 5.60167 3.78939 5.60167 3.52899 5.862C3.26866 6.1224 3.26866 6.5444 3.52899 6.80473L7.52899 10.8047C7.78939 11.0651 8.21139 11.0651 8.47173 10.8047L12.4717 6.80473Z"
        fill="currentColor"
      />
    </svg>
  );
}

function FolderIcon() {
  return (
    <svg
      className="text-foreground/85 size-4 shrink-0"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true">
      <path
        className="group-data-[panel-open]/folder:hidden"
        d="M3.99967 2C2.52691 2 1.33301 3.19391 1.33301 4.66667V10.6667C1.33301 12.1394 2.52691 13.3333 3.99967 13.3333H11.9997C13.4724 13.3333 14.6663 12.1394 14.6663 10.6667V6.66667C14.6663 5.19391 13.4724 4 11.9997 4H8.71327C8.49034 4 8.28221 3.8886 8.15854 3.70313L7.61687 2.8906C7.24594 2.3342 6.62147 2 5.95276 2H3.99967Z"
        fill="currentColor"
      />
      <path
        className="hidden group-data-[panel-open]/folder:block"
        fillRule="evenodd"
        clipRule="evenodd"
        d="M3.99967 2C2.52691 2 1.33301 3.19391 1.33301 4.66667V11.7061C1.33301 12.6048 2.06152 13.3333 2.96018 13.3333H12.0194C12.0227 13.3333 12.0267 13.3333 12.0297 13.3333C12.0421 13.3333 12.0544 13.3331 12.0667 13.3328C12.9221 13.3129 13.6725 12.7499 13.9288 11.9299L15.0326 8.39767C15.2764 7.6176 14.7691 6.82607 13.9997 6.68787V6C13.9997 4.89543 13.1043 4 11.9997 4H8.71327C8.49034 4 8.28221 3.8886 8.15854 3.70313L7.81474 3.18747C7.32021 2.4456 6.48758 2 5.59597 2H3.99967ZM12.6663 6.66667V6C12.6663 5.63181 12.3679 5.33333 11.9997 5.33333H8.71327C8.04454 5.33333 7.42007 4.99913 7.04914 4.44273L6.70534 3.92707C6.45809 3.55613 6.04178 3.33333 5.59597 3.33333H3.99967C3.26329 3.33333 2.66634 3.93029 2.66634 4.66667V11.7061C2.66634 11.8685 2.7979 12 2.96018 12C3.08871 12 3.20231 11.9165 3.24065 11.7938L4.4043 8.07013C4.66523 7.23513 5.43849 6.66667 6.31326 6.66667H12.6663Z"
        fill="currentColor"
      />
    </svg>
  );
}
