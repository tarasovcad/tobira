"use client";

import {useState} from "react";

import {ScrollArea} from "@/components/ui/coss/scroll-area";
import {cn} from "@/lib/utils";
import {BrowserFolderListLoading} from "./BrowserFolderListLoading";
import type {BrowserBookmarkFolder} from "./use-browser-setup-store";

interface BrowserFolderListProps {
  folders: BrowserBookmarkFolder[];
  selectedFolderIds: string[];
  isLoading: boolean;
  loadState: "loading" | "success" | "error";
  error: string | null;
  onToggleFolder: (folderId: string) => void;
  onToggleAll: (folderIds: string[]) => void;
  onRetry: () => void;
}

export function BrowserFolderList({
  folders,
  selectedFolderIds,
  isLoading,
  loadState,
  error,
  onToggleFolder,
  onToggleAll,
  onRetry,
}: BrowserFolderListProps) {
  const [collapsedRootIds, setCollapsedRootIds] = useState<string[]>([]);

  const selectableFolderIds = folders
    .filter((folder) => isFolderSelectable(folder))
    .map((folder) => folder.id);
  const folderGroups = groupBookmarkFolders(folders);
  const allFoldersSelected =
    selectableFolderIds.length > 0 &&
    selectableFolderIds.every((id) => selectedFolderIds.includes(id));
  const totalBookmarkCount = folders.reduce((total, folder) => total + folder.directCount, 0);

  const handleSelectAllFolders = () => {
    onToggleAll(allFoldersSelected ? [] : selectableFolderIds);
  };

  const toggleRoot = (rootId: string) => {
    setCollapsedRootIds((current) =>
      current.includes(rootId) ? current.filter((id) => id !== rootId) : [...current, rootId],
    );
  };

  if (isLoading) return <BrowserFolderListLoading />;

  if (loadState === "error") {
    return (
      <div className="border-border rounded-[10px] border px-4 py-5 text-center">
        <p className="text-destructive text-sm" role="alert">
          {error}
        </p>
        <button
          type="button"
          onClick={onRetry}
          className="text-foreground mt-2 cursor-pointer text-sm font-medium underline underline-offset-4">
          Try again
        </button>
      </div>
    );
  }

  if (folders.length === 0) {
    return (
      <div className="border-border text-muted-foreground rounded-[10px] border px-4 py-6 text-center text-sm">
        No bookmark folders found in this browser profile.
      </div>
    );
  }

  return (
    <div className="border-border overflow-hidden rounded-[10px] border">
      <button
        type="button"
        onClick={handleSelectAllFolders}
        className={cn(
          "flex w-full cursor-pointer items-center gap-3 border-b py-2.5 pr-5 pl-3.5 text-left transition-none!",
          allFoldersSelected
            ? "bg-muted-strong text-foreground border-border"
            : "text-secondary hover:bg-muted hover:text-foreground border-border",
        )}>
        <FolderCheckmark checked={allFoldersSelected} />
        <span className="min-w-0 flex-1 text-sm font-medium">All folders</span>
        <span className="text-muted-foreground text-[13px]">
          {totalBookmarkCount.toLocaleString()} {totalBookmarkCount === 1 ? "item" : "items"}
        </span>
      </button>

      <ScrollArea
        className="h-auto max-h-64 w-full **:data-[slot=scroll-area-scrollbar]:opacity-100 [&_[data-orientation=horizontal]]:hidden"
        viewportProps={{
          className: "divide-border h-auto max-h-64 divide-y overscroll-contain",
        }}>
        {folderGroups.map(({root, children}) => {
          const isCollapsed = collapsedRootIds.includes(root.id);
          const hasChildren = children.length > 0;

          return (
            <section key={root.id}>
              <FolderRow
                folder={root}
                selected={selectedFolderIds.includes(root.id)}
                onToggle={() => onToggleFolder(root.id)}
                isRoot
                hasChildren={hasChildren}
                isCollapsed={isCollapsed}
                onToggleExpand={() => toggleRoot(root.id)}
              />

              {!isCollapsed && hasChildren ? (
                <div className="border-border divide-border divide-y border-t">
                  {children.map((folder) => (
                    <FolderRow
                      key={folder.id}
                      folder={folder}
                      selected={selectedFolderIds.includes(folder.id)}
                      onToggle={() => onToggleFolder(folder.id)}
                    />
                  ))}
                </div>
              ) : null}
            </section>
          );
        })}
      </ScrollArea>
    </div>
  );
}

function FolderRow({
  folder,
  selected,
  onToggle,
  isRoot = false,
  hasChildren = false,
  isCollapsed = false,
  onToggleExpand,
}: {
  folder: BrowserBookmarkFolder;
  selected: boolean;
  onToggle: () => void;
  isRoot?: boolean;
  hasChildren?: boolean;
  isCollapsed?: boolean;
  onToggleExpand?: () => void;
}) {
  const count = folder.directCount;
  const isSelectable = isFolderSelectable(folder);
  const isSelected = selected && isSelectable;

  if (isRoot && !isSelectable) {
    if (!hasChildren) {
      return (
        <div className="text-secondary flex items-center py-2.5 pr-5 pl-3.5">
          <span className="min-w-0 flex-1 text-sm font-[550] break-words">{folder.label}</span>
        </div>
      );
    }

    return (
      <div className="hover:bg-muted flex items-center pr-5 transition-colors">
        <button
          type="button"
          aria-expanded={!isCollapsed}
          onClick={onToggleExpand}
          className="text-foreground flex min-w-0 flex-1 cursor-pointer items-center gap-2.5 py-2.5 pl-3.5 text-left">
          <ChevronIcon collapsed={isCollapsed} />
          <span className="min-w-0 flex-1 text-sm font-[550] break-words">{folder.label}</span>
        </button>
      </div>
    );
  }

  if (isRoot && hasChildren) {
    return (
      <div
        className={cn(
          "flex items-center pr-5 transition-colors",
          isSelected
            ? "bg-muted-strong text-foreground"
            : "text-secondary hover:bg-muted hover:text-foreground",
        )}>
        <button
          type="button"
          aria-expanded={!isCollapsed}
          onClick={onToggleExpand}
          className="flex min-w-0 flex-1 cursor-pointer items-center gap-2.5 py-2.5 pl-3.5 text-left">
          <ChevronIcon collapsed={isCollapsed} />
          <span className="min-w-0 flex-1 text-sm font-[550] break-words">{folder.label}</span>
        </button>
        <button
          type="button"
          role="checkbox"
          aria-checked={isSelected}
          aria-label={`Select ${folder.label}`}
          onClick={onToggle}
          className="text-foreground hit-area-4 z-10 ml-2 flex shrink-0 cursor-pointer items-center justify-center rounded">
          <FolderCheckmark checked={isSelected} />
        </button>
        <span className="text-muted-foreground shrink-0 pl-2 text-[13px]">
          {count.toLocaleString()} {count === 1 ? "item" : "items"}
        </span>
      </div>
    );
  }

  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={isSelected}
      disabled={!isSelectable}
      onClick={onToggle}
      className={cn(
        "flex w-full cursor-pointer items-center gap-3 py-2.5 pr-5 pl-3.5 text-left transition-none!",
        isSelected
          ? "bg-muted-strong text-foreground"
          : "text-secondary hover:bg-muted hover:text-foreground",
        !isSelectable && "hover:text-secondary cursor-not-allowed opacity-50 hover:bg-transparent",
      )}>
      <FolderCheckmark checked={isSelected} />
      <span
        className="flex min-w-0 flex-1 items-center gap-2"
        style={{paddingLeft: `${folder.depth * 14}px`}}>
        {folder.depth > 0 ? (
          <svg
            width="16"
            height="16"
            viewBox="0 0 16 16"
            className="opacity-90"
            fill="none"
            xmlns="http://www.w3.org/2000/svg">
            <path
              fillRule="evenodd"
              clipRule="evenodd"
              d="M2.66667 2.66667C3.03485 2.66667 3.33333 2.96515 3.33333 3.33334V8C3.33333 8.7364 3.93029 9.33334 4.66667 9.33334H11.7239L10.1953 7.80474C9.93493 7.5444 9.93493 7.12227 10.1953 6.86194C10.4556 6.60158 10.8777 6.60158 11.1381 6.86194L13.8047 9.5286C14.0651 9.78894 14.0651 10.2111 13.8047 10.4714L11.1381 13.1381C10.8777 13.3984 10.4556 13.3984 10.1953 13.1381C9.93493 12.8777 9.93493 12.4556 10.1953 12.1953L11.7239 10.6667H4.66667C3.19391 10.6667 2 9.47274 2 8V3.33334C2 2.96515 2.29848 2.66667 2.66667 2.66667Z"
              fill="currentColor"
            />
          </svg>
        ) : null}
        <span className="text-sm font-medium break-words">{folder.label}</span>
      </span>
      <span className="text-muted-foreground shrink-0 text-[13px]">
        {count.toLocaleString()} {count === 1 ? "item" : "items"}
      </span>
    </button>
  );
}

function ChevronIcon({collapsed}: {collapsed: boolean}) {
  return (
    <svg
      className={cn(
        "text-muted-foreground size-3.5 shrink-0 transition-transform",
        collapsed && "-rotate-90",
      )}
      viewBox="0 0 14 14"
      fill="none"
      aria-hidden="true">
      <path
        d="m3.75 5.25 3.25 3.25 3.25-3.25"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function FolderCheckmark({checked}: {checked: boolean}) {
  return (
    <div
      className={cn(
        "flex size-3.5 shrink-0 items-center justify-center rounded-[3px] border-[1.5px] transition-none!",
        checked ? "border-highlight bg-highlight text-white" : "border-muted-foreground/35",
      )}
      aria-hidden="true">
      {checked ? (
        <svg
          className="size-2.5"
          viewBox="0 0 14 14"
          fill="none"
          xmlns="http://www.w3.org/2000/svg">
          <path
            d="M2.91699 7.4375L5.83366 11.0833L11.0837 2.91667"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      ) : null}
    </div>
  );
}

function groupBookmarkFolders(
  folders: BrowserBookmarkFolder[],
): Array<{root: BrowserBookmarkFolder; children: BrowserBookmarkFolder[]}> {
  const groups: Array<{root: BrowserBookmarkFolder; children: BrowserBookmarkFolder[]}> = [];

  for (const folder of folders) {
    if (folder.depth === 0) groups.push({root: folder, children: []});
    else groups.at(-1)?.children.push(folder);
  }

  return groups;
}

function isFolderSelectable(folder: BrowserBookmarkFolder): boolean {
  return folder.directCount > 0;
}
