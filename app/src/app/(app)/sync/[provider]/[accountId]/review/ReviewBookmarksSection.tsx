"use client";

import Link from "next/link";
import {useDeferredValue, useState} from "react";
import BookmarkFavicon from "@/components/bookmark/_components/website/BookmarkFavicon";
import BookmarkSelectionCheckbox from "@/components/bookmark/_components/shared/BookmarkSelectionCheckbox";
import {getDomainName} from "@/components/bookmark/_components/website/WebsiteBookmarkTitle";
import {SelectionModeButton} from "@/components/bookmark/SelectionModeButton";
import {
  Accordion,
  AccordionItem,
  AccordionPanel,
  AccordionPrimitive,
} from "@/components/ui/coss/accordion";
import {Badge} from "@/components/ui/coss/badge";
import {Button} from "@/components/ui/coss/button";
import {Checkbox} from "@/components/ui/coss/checkbox";
import {InputGroup, InputGroupAddon, InputGroupInput} from "@/components/ui/coss/input-group";
import {cn} from "@/lib/utils";
import {reviewTotals} from "./ReviewStats";

type ReviewBookmarkStatus = "ready" | "existing" | "unavailable";

type ReviewBookmark = {
  id: string;
  title: string;
  url: string;
  favicon: {
    key: string;
    status: "ready";
    fetchedAt?: string;
  };
  folderId: string;
  folder: string;
  status: ReviewBookmarkStatus;
  reason?: string;
};

type ReviewFolder = {
  id: string;
  label: string;
  parentId: string | null;
};

type ReviewFolderNode = ReviewFolder & {
  bookmarks: ReviewBookmark[];
  children: ReviewFolderNode[];
  itemCount: number;
  selectableBookmarkIds: string[];
};

const reviewFolders: ReviewFolder[] = [
  {id: "bookmarks-bar", label: "Bookmarks bar", parentId: null},
  {id: "work", label: "Work", parentId: "bookmarks-bar"},
  {id: "design", label: "Design", parentId: "work"},
  {id: "development", label: "Development", parentId: "work"},
  {id: "other-bookmarks", label: "Other bookmarks", parentId: null},
  {id: "read-later", label: "Read later", parentId: "other-bookmarks"},
  {id: "archive", label: "Archive", parentId: "other-bookmarks"},
];

const reviewBookmarks: ReviewBookmark[] = [
  {
    id: "02a90bf6-91fc-42e1-82eb-7e8aa25c4a8e",
    title: "Axiom — Observability, re-invented.",
    url: "https://axiom.co/",
    favicon: {
      key: "media/kQGrGNejL6yfojB",
      status: "ready",
    },
    folderId: "bookmarks-bar",
    folder: "Bookmarks bar",
    status: "ready",
  },
  {
    id: "047b75cc-451c-449b-8329-015808200463",
    title: "Superset - Run 10+ parallel coding agents on your machine",
    url: "https://superset.sh/",
    favicon: {
      key: "media/kwxCupK3-UyFa5Nt6PCCPmPx2UIGoPMVM-9yirY55AU",
      status: "ready",
    },
    folderId: "work",
    folder: "Work",
    status: "ready",
  },
  {
    id: "0091a082-f042-4dfc-bd89-cf41fc8f7ca6",
    title: "The best way to design and develop your home in the country – Huts",
    url: "https://huts.com/?ref=siteinspire",
    favicon: {
      key: "media/ChFpbC0ARGFjR4cja1af_Js9hWeTCO7tWR2KGHw8a1Y",
      status: "ready",
      fetchedAt: "2026-08-05T17:45:40.050Z",
    },
    folderId: "design",
    folder: "Design",
    status: "ready",
  },
  {
    id: "0d12c0f3-939e-4e18-b717-f0bc3495e55f",
    title: "Deck.gallery · Beautifully designed decks, curated",
    url: "https://deck.gallery/",
    favicon: {
      key: "media/KlAJ-bp8BQGQJkTkk2g75n1pqdQvpBgqJphg_Bgr9ms",
      status: "ready",
      fetchedAt: "2026-07-25T01:20:38.668Z",
    },
    folderId: "design",
    folder: "Design",
    status: "ready",
  },
  {
    id: "00fa391d-b022-45cf-ab44-1fd89dd13909",
    title: "PGlite",
    url: "https://pglite.dev/",
    favicon: {
      key: "media/77c0J7ShmBdsRciseBImpU83S-BFRplwjm3-RL9YYu4",
      status: "ready",
      fetchedAt: "2026-07-23T02:52:36.295Z",
    },
    folderId: "development",
    folder: "Development",
    status: "ready",
  },
  {
    id: "10bdb99c-a9d6-4165-9c42-e0f670baf80b",
    title: "Dot Grid Spotlight – Chánh Đại",
    url: "https://chanhdai.com/components/dot-grid-spotlight",
    favicon: {
      key: "media/ynbLF6UwaCHZQmb02bq0b6aL2e7VSWnuVnnCG8WMgHg",
      status: "ready",
    },
    folderId: "development",
    folder: "Development",
    status: "ready",
  },
  {
    id: "0bbefafe-02a4-4c2a-97c7-eecb2aaafba0",
    title: "Create personalized web apps with Vercel",
    url: "https://vercel.com/solutions/web-apps",
    favicon: {
      key: "media/6g1E3u4G_i_8hty47JDa3FSiKGHqs8FwAUy7du1h_rQ",
      status: "ready",
      fetchedAt: "2026-08-06T00:08:18.792Z",
    },
    folderId: "read-later",
    folder: "Read later",
    status: "existing",
  },
  {
    id: "16c5b753-c0bb-4f27-bcfe-47289611d1a7",
    title: "Home | Parlant",
    url: "https://www.parlant.io/",
    favicon: {
      key: "media/NcHodNcLnc9NCUhxsVbyr6q7lBr3jhDXfb1HBu_7HQU",
      status: "ready",
    },
    folderId: "read-later",
    folder: "Read later",
    status: "existing",
  },
  {
    id: "0def5de6-106f-4aa2-aabf-86ba619112bc",
    title: "VaultShield — Ironclad Password Security",
    url: "https://vaultshield-athrix.lovable.app/",
    favicon: {
      key: "media/xLpyIdwASK0hJ7_aQf91XZmiZsRTIIpTw4rj-s_CRYE",
      status: "ready",
      fetchedAt: "2026-07-03T04:48:18.468Z",
    },
    folderId: "archive",
    folder: "Archive",
    status: "unavailable",
    reason: "Page couldn't be reached",
  },
];

const readyBookmarkIds = reviewBookmarks
  .filter((bookmark) => bookmark.status === "ready")
  .map((bookmark) => bookmark.id);
const existingBookmarkIds = reviewBookmarks
  .filter((bookmark) => bookmark.status === "existing")
  .map((bookmark) => bookmark.id);

const reviewFolderTree = buildReviewFolderTree(reviewBookmarks);
const selectableBookmarkIdsByFolderId = indexSelectableBookmarkIds(reviewFolderTree);

export function ReviewBookmarksSection() {
  const [query, setQuery] = useState("");
  const [selectionMode, setSelectionMode] = useState(true);
  const [selectedIds, setSelectedIds] = useState(() => new Set(readyBookmarkIds));
  const deferredQuery = useDeferredValue(query.trim().toLowerCase());

  const visibleBookmarks = deferredQuery
    ? reviewBookmarks.filter((bookmark) => {
        const searchableText = [bookmark.title, bookmark.url, bookmark.folder, bookmark.reason]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();

        return searchableText.includes(deferredQuery);
      })
    : reviewBookmarks;

  const selectedReadyCount = readyBookmarkIds.reduce(
    (count, id) => count + (selectedIds.has(id) ? 1 : 0),
    0,
  );
  const selectedExistingCount = existingBookmarkIds.reduce(
    (count, id) => count + (selectedIds.has(id) ? 1 : 0),
    0,
  );
  const importCount =
    reviewTotals.importing - (readyBookmarkIds.length - selectedReadyCount) + selectedExistingCount;
  const visibleFolderTree = deferredQuery
    ? buildReviewFolderTree(visibleBookmarks)
    : reviewFolderTree;

  function setSelected(id: string, checked: boolean) {
    setSelectedIds((current) => {
      const next = new Set(current);
      if (checked) next.add(id);
      else next.delete(id);
      return next;
    });
  }

  function setFolderSelected(folderId: string, checked: boolean) {
    const folderBookmarkIds = selectableBookmarkIdsByFolderId.get(folderId) ?? [];

    setSelectedIds((current) => {
      const next = new Set(current);

      for (const bookmarkId of folderBookmarkIds) {
        if (checked) next.add(bookmarkId);
        else next.delete(bookmarkId);
      }

      return next;
    });
  }

  return (
    <section className="mt-8" aria-label="Bookmarks to review">
      <div className="flex flex-wrap items-center gap-2">
        <InputGroup className="min-w-48 flex-1">
          <InputGroupInput
            aria-label="Search bookmarks"
            placeholder="Search bookmarks"
            type="search"
            autoComplete="off"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          <InputGroupAddon>
            <SearchIcon />
          </InputGroupAddon>
        </InputGroup>

        <SelectionModeButton
          selectionMode={selectionMode}
          onSelectionEnabledChange={setSelectionMode}
        />

        <Button variant="outline" disabled>
          <FilterIcon />
          Filter
        </Button>

        <Button disabled={importCount === 0}>
          <ImportIcon />
          Import {importCount.toLocaleString()}
        </Button>
      </div>

      {visibleBookmarks.length > 0 ? (
        <Accordion
          multiple
          defaultValue={visibleFolderTree.map((folder) => folder.id)}
          className="-mx-4 mt-6"
          aria-label="Chrome bookmark folders">
          {visibleFolderTree.map((folder) => (
            <ReviewFolderGroup
              key={folder.id}
              folder={folder}
              depth={0}
              selectionMode={selectionMode}
              selectedIds={selectedIds}
              setSelected={setSelected}
              setFolderSelected={setFolderSelected}
            />
          ))}
        </Accordion>
      ) : (
        <div className="text-muted-foreground -mx-4 mt-3 px-4 py-12 text-center text-sm">
          No bookmarks match &quot;{query.trim()}&quot;.
        </div>
      )}
    </section>
  );
}

function ReviewFolderGroup({
  folder,
  depth,
  selectionMode,
  selectedIds,
  setSelected,
  setFolderSelected,
}: {
  folder: ReviewFolderNode;
  depth: number;
  selectionMode: boolean;
  selectedIds: Set<string>;
  setSelected: (id: string, checked: boolean) => void;
  setFolderSelected: (folderId: string, checked: boolean) => void;
}) {
  const selectableBookmarkIds = selectableBookmarkIdsByFolderId.get(folder.id) ?? [];
  const selectedBookmarkCount = selectableBookmarkIds.reduce(
    (count, bookmarkId) => count + (selectedIds.has(bookmarkId) ? 1 : 0),
    0,
  );
  const isFolderSelected =
    selectableBookmarkIds.length > 0 && selectedBookmarkCount === selectableBookmarkIds.length;
  const isFolderIndeterminate = selectedBookmarkCount > 0 && !isFolderSelected;

  return (
    <AccordionItem value={folder.id} className="border-b-0">
      <AccordionPrimitive.Header
        className={cn(
          "border-border hover:bg-muted/65 flex w-full cursor-pointer items-center gap-2 border-b pr-4 transition-colors",
        )}
        style={{paddingLeft: `${16 + depth * 14}px`}}>
        <AccordionPrimitive.Trigger className="group/folder focus-visible:ring-ring flex min-w-0 flex-1 cursor-pointer items-center gap-2 rounded-sm py-2 text-left outline-none focus-visible:ring-[3px]">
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
          onCheckedChange={(checked) => setFolderSelected(folder.id, checked)}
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
                setSelected={setSelected}
              />
            ))}
          </ul>
        ) : null}
        {folder.children.length > 0 ? (
          <Accordion
            multiple
            defaultValue={folder.children.map((child) => child.id)}
            aria-label={`${folder.label} folders`}>
            {folder.children.map((child) => (
              <ReviewFolderGroup
                key={child.id}
                folder={child}
                depth={depth + 1}
                selectionMode={selectionMode}
                selectedIds={selectedIds}
                setSelected={setSelected}
                setFolderSelected={setFolderSelected}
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
  setSelected,
}: {
  bookmark: ReviewBookmark;
  depth: number;
  selectionIndex: number;
  selectionMode: boolean;
  isSelected: boolean;
  setSelected: (id: string, checked: boolean) => void;
}) {
  const isSelectable = bookmark.status !== "unavailable";
  const domainName = getDomainName(bookmark.url);
  const metadata = bookmark.reason ?? `${domainName} / ${bookmark.folder}`;
  const canOpenWebsite = !selectionMode && bookmark.status !== "unavailable";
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
          bookmark.status !== "unavailable" && "hover:bg-muted/80",
          selectionMode && isSelectable && isSelected && "bg-muted",
          selectionMode && isSelectable && "cursor-pointer",
          canOpenWebsite && "cursor-pointer",
        )}
        style={{paddingLeft: `${16 + depth * 14}px`}}
        onClick={
          selectionMode && isSelectable ? () => setSelected(bookmark.id, !isSelected) : undefined
        }>
        {canOpenWebsite ? (
          <Link
            href={bookmark.url}
            target="_blank"
            rel="noopener noreferrer"
            prefetch={false}
            className="focus-visible:ring-ring absolute inset-0 z-10 cursor-pointer rounded-sm outline-none focus-visible:ring-2">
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
              onCheckedChange={setSelected}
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

function buildReviewFolderTree(bookmarks: ReviewBookmark[]): ReviewFolderNode[] {
  const foldersByParentId = new Map<string | null, ReviewFolder[]>();
  const bookmarksByFolderId = new Map<string, ReviewBookmark[]>();

  for (const folder of reviewFolders) {
    const siblings = foldersByParentId.get(folder.parentId) ?? [];
    siblings.push(folder);
    foldersByParentId.set(folder.parentId, siblings);
  }

  for (const bookmark of bookmarks) {
    const folderBookmarks = bookmarksByFolderId.get(bookmark.folderId) ?? [];
    folderBookmarks.push(bookmark);
    bookmarksByFolderId.set(bookmark.folderId, folderBookmarks);
  }

  function buildChildren(parentId: string | null): ReviewFolderNode[] {
    return (foldersByParentId.get(parentId) ?? []).flatMap((folder) => {
      const folderBookmarks = bookmarksByFolderId.get(folder.id) ?? [];
      const children = buildChildren(folder.id);
      const itemCount =
        folderBookmarks.length + children.reduce((total, child) => total + child.itemCount, 0);
      const selectableBookmarkIds = [
        ...folderBookmarks
          .filter((bookmark) => bookmark.status !== "unavailable")
          .map((bookmark) => bookmark.id),
        ...children.flatMap((child) => child.selectableBookmarkIds),
      ];

      return itemCount > 0
        ? [{...folder, bookmarks: folderBookmarks, children, itemCount, selectableBookmarkIds}]
        : [];
    });
  }

  return buildChildren(null);
}

function indexSelectableBookmarkIds(folders: ReviewFolderNode[]): Map<string, string[]> {
  const result = new Map<string, string[]>();

  function visit(folder: ReviewFolderNode) {
    result.set(folder.id, folder.selectableBookmarkIds);
    for (const child of folder.children) visit(child);
  }

  for (const folder of folders) visit(folder);
  return result;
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
        "hit-area-4 z-10 grid shrink-0 cursor-pointer grid-cols-[0fr] items-center opacity-0",
        selectionMode && "grid-cols-[1fr] opacity-100",
      )}
      onClick={(event) => {
        event.stopPropagation();
        if (isSelectable) onCheckedChange(!checked);
      }}>
      <div className="min-w-0 overflow-hidden">
        <div className="flex w-6 items-center justify-center">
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
            className="cursor-pointer focus-visible:ring-0 focus-visible:ring-offset-0"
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
        d="M3.99967 2C2.52691 2 1.33301 3.19391 1.33301 4.66667V11.7061C1.33301 12.6048 2.06152 13.3333 2.96018 13.3333H12.0194C12.0227 13.3333 12.0264 13.3333 12.0297 13.3333C12.0421 13.3333 12.0544 13.3331 12.0667 13.3328C12.9221 13.3129 13.6725 12.7499 13.9288 11.9299L15.0326 8.39767C15.2764 7.6176 14.7691 6.82607 13.9997 6.68787V6C13.9997 4.89543 13.1043 4 11.9997 4H8.71327C8.49034 4 8.28221 3.8886 8.15854 3.70313L7.81474 3.18747C7.32021 2.4456 6.48758 2 5.59597 2H3.99967ZM12.6663 6.66667V6C12.6663 5.63181 12.3679 5.33333 11.9997 5.33333H8.71327C8.04454 5.33333 7.42007 4.99913 7.04914 4.44273L6.70534 3.92707C6.45809 3.55613 6.04178 3.33333 5.59597 3.33333H3.99967C3.26329 3.33333 2.66634 3.93029 2.66634 4.66667V11.7061C2.66634 11.8685 2.7979 12 2.96018 12C3.08871 12 3.20231 11.9165 3.24065 11.7938L4.4043 8.07013C4.66523 7.23513 5.43849 6.66667 6.31326 6.66667H12.6663Z"
        fill="currentColor"
      />
    </svg>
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
