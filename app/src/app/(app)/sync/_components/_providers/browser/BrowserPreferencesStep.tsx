"use client";

import {useEffect, useMemo, useState, type ReactNode} from "react";

import {SearchIcon} from "lucide-react";
import {useCollectionsQuery} from "@/features/home/hooks/use-home-metadata-query";
import {
  Combobox,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ComboboxPopup,
  ComboboxTrigger,
  ComboboxValue,
} from "@/components/ui/coss/combobox";
import {Select as ComboboxSelect, SelectButton} from "@/components/ui/coss/select";
import {Select, SelectItem, SelectPopup, SelectTrigger} from "@/components/ui/coss/select";
import {ScrollArea} from "@/components/ui/coss/scroll-area";
import {cn} from "@/lib/utils";
import {ChromeFolderListLoading} from "./BrowserFolderListLoading";
import {
  isChromeAutoSyncSource,
  isChromeBookmarksSource,
  useChromeSetupStore,
  type ChromeBookmarkFolder,
  type DeletedItemBehavior,
  type FolderOrganization,
} from "./use-browser-setup-store";

const EXTENSION_GET_BOOKMARK_FOLDERS = "TOBIRA_EXTENSION_GET_BOOKMARK_FOLDERS";
const EXTENSION_BOOKMARK_FOLDERS_RESULT = "TOBIRA_EXTENSION_BOOKMARK_FOLDERS_RESULT";
const EXTENSION_RESPONSE_TIMEOUT_MS = 8_000;

function PreferenceSection({
  title,
  description,
  children,
  className,
}: {
  title: string;
  description: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("px-6 py-4", className)}>
      <div>
        <div className="text-foreground text-[15px] font-[550]">{title}</div>
        <p className="text-secondary text-sm">{description}</p>
      </div>
      <div className="mt-3">{children}</div>
    </div>
  );
}

function OrganizationOption({
  value,
  selected,
  label,
  description,
  badge,
  onSelect,
}: {
  value: FolderOrganization;
  selected: boolean;
  label: string;
  description: string;
  badge?: string;
  onSelect: (value: FolderOrganization) => void;
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={() => onSelect(value)}
      className={cn(
        "flex w-full cursor-pointer items-start gap-3 px-3.5 py-3 text-left transition-none!",
        selected
          ? "bg-muted-strong text-foreground"
          : "text-secondary hover:bg-muted hover:text-foreground",
      )}>
      <div
        className={cn(
          "mt-0.5 flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full border-[1.5px] transition-none!",
          selected ? "border-highlight bg-highlight" : "border-muted-foreground/35",
          description ? "mt-1" : "mt-0.5",
        )}>
        {selected ? <div className="h-1 w-1 rounded-full bg-white" /> : null}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium">{label}</span>
          {badge ? (
            <span className="bg-highlight/12 shrink-0 rounded-full px-1.5 py-0.5 text-[10px] font-[550] tracking-wide text-blue-400 uppercase">
              {badge}
            </span>
          ) : null}
        </div>
        <p className="text-muted-foreground mt-0.5 text-xs leading-snug">{description}</p>
      </div>
    </button>
  );
}

export function ChromePreferencesStep({userId}: {userId?: string | null}) {
  const selectedSource = useChromeSetupStore((state) => state.selectedSource);
  const preferences = useChromeSetupStore((state) => state.preferences);
  const setPreference = useChromeSetupStore((state) => state.setPreference);
  const toggleFolder = useChromeSetupStore((state) => state.toggleFolder);
  const bookmarkFolders = useChromeSetupStore((state) => state.bookmarkFolders);
  const setBookmarkFolders = useChromeSetupStore((state) => state.setBookmarkFolders);
  const [folderLoadAttempt, setFolderLoadAttempt] = useState(0);
  const [folderLoadState, setFolderLoadState] = useState<"loading" | "success" | "error">(
    "loading",
  );
  const [folderError, setFolderError] = useState<string | null>(null);
  const [collapsedRootIds, setCollapsedRootIds] = useState<string[]>([]);

  const isBookmarks = isChromeBookmarksSource(selectedSource);
  const isAutoSync = isChromeAutoSyncSource(selectedSource);
  const showCollectionPicker =
    !isBookmarks || preferences.folderOrganization === "single-collection";

  const {data: collections = []} = useCollectionsQuery({userId, enabled: !!userId});

  const collectionItems = useMemo(
    () => collections.map((c) => ({label: c.name, value: c.id})),
    [collections],
  );

  const selectedCollection = useMemo(
    () => collectionItems.find((ci) => ci.value === preferences.defaultCollectionId) ?? null,
    [collectionItems, preferences.defaultCollectionId],
  );

  useEffect(() => {
    if (!isBookmarks || bookmarkFolders.length > 0) return;

    let isCurrent = true;

    void requestChromeBookmarkFolders()
      .then((folders) => {
        if (!isCurrent) return;

        setBookmarkFolders(folders);
        setFolderLoadState("success");
      })
      .catch((error) => {
        if (!isCurrent) return;
        setFolderLoadState("error");
        setFolderError(
          error instanceof Error ? error.message : "Could not load Chrome bookmark folders.",
        );
      });

    return () => {
      isCurrent = false;
    };
  }, [bookmarkFolders.length, folderLoadAttempt, isBookmarks, setBookmarkFolders]);

  const isLoadingFolders = folderLoadState === "loading" && bookmarkFolders.length === 0;

  const selectableFolderIds = bookmarkFolders
    .filter((folder) => isFolderSelectable(folder))
    .map((folder) => folder.id);
  const folderGroups = groupBookmarkFolders(bookmarkFolders);
  const allFoldersSelected =
    selectableFolderIds.length > 0 &&
    selectableFolderIds.every((id) => preferences.selectedFolderIds.includes(id));
  const totalBookmarkCount = bookmarkFolders.reduce(
    (total, folder) => total + folder.directCount,
    0,
  );

  const handleSelectAllFolders = () => {
    setPreference("selectedFolderIds", allFoldersSelected ? [] : selectableFolderIds);
  };

  const toggleRoot = (rootId: string) => {
    setCollapsedRootIds((current) =>
      current.includes(rootId) ? current.filter((id) => id !== rootId) : [...current, rootId],
    );
  };

  return (
    <div className="flex flex-col">
      {isBookmarks ? (
        <>
          <PreferenceSection
            title="Bookmark folders"
            description="Choose which Chrome folders to include. "
            className="pt-0">
            {isLoadingFolders ? (
              <ChromeFolderListLoading />
            ) : folderLoadState === "error" ? (
              <div className="border-border rounded-[10px] border px-4 py-5 text-center">
                <p className="text-destructive text-sm" role="alert">
                  {folderError}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setFolderLoadState("loading");
                    setFolderError(null);
                    setFolderLoadAttempt((attempt) => attempt + 1);
                  }}
                  className="text-foreground mt-2 cursor-pointer text-sm font-medium underline underline-offset-4">
                  Try again
                </button>
              </div>
            ) : bookmarkFolders.length === 0 ? (
              <div className="border-border text-muted-foreground rounded-[10px] border px-4 py-6 text-center text-sm">
                No bookmark folders found in this Chrome profile.
              </div>
            ) : (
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
                    {totalBookmarkCount.toLocaleString()} items
                  </span>
                </button>

                <ScrollArea
                  className="h-auto max-h-64 w-full **:data-[slot=scroll-area-scrollbar]:opacity-100 [&_[data-orientation=horizontal]]:hidden"
                  viewportProps={{
                    className: "divide-border h-auto max-h-64 divide-y overscroll-contain",
                  }}>
                  {folderGroups.map(({root, children}) => {
                    const isCollapsed = collapsedRootIds.includes(root.id);

                    return (
                      <section key={root.id}>
                        <div className="hover:bg-muted flex items-center pr-5 transition-colors">
                          <button
                            type="button"
                            aria-expanded={!isCollapsed}
                            onClick={() => toggleRoot(root.id)}
                            className="text-foreground flex min-w-0 flex-1 cursor-pointer items-center gap-2.5 py-2.5 pl-3.5 text-left">
                            <ChevronIcon collapsed={isCollapsed} />
                            <span className="min-w-0 flex-1 text-sm font-[550] break-words">
                              {root.label}
                            </span>
                          </button>
                        </div>

                        {!isCollapsed && children.length > 0 ? (
                          <div className="border-border divide-border divide-y border-t">
                            {children.map((folder) => (
                              <BookmarkFolderRow
                                key={folder.id}
                                folder={folder}
                                selected={preferences.selectedFolderIds.includes(folder.id)}
                                onToggle={() => toggleFolder(folder.id)}
                              />
                            ))}
                          </div>
                        ) : null}
                      </section>
                    );
                  })}
                </ScrollArea>
              </div>
            )}
          </PreferenceSection>

          <PreferenceSection
            title="Organization"
            description="Decide whether Chrome folders become Tobira collections.">
            <div
              className="border-border divide-border divide-y overflow-hidden rounded-[10px] border"
              role="radiogroup"
              aria-label="Folder organization">
              <OrganizationOption
                value="preserve"
                selected={preferences.folderOrganization === "preserve"}
                label="Preserve Chrome folders"
                description="Create matching Tobira collections for the folders you selected."
                onSelect={(value) => setPreference("folderOrganization", value)}
              />
              <OrganizationOption
                value="single-collection"
                selected={preferences.folderOrganization === "single-collection"}
                label="Add everything to one collection"
                description="Place all imported bookmarks into a single Tobira collection."
                onSelect={(value) => setPreference("folderOrganization", value)}
              />
            </div>
          </PreferenceSection>
        </>
      ) : null}

      {showCollectionPicker ? (
        <PreferenceSection
          title={isBookmarks ? "Destination collection" : "Default collection"}
          description={
            isBookmarks
              ? "All imported bookmarks will be added to this collection."
              : "Imported items from this Chrome source will be added to this collection."
          }>
          <Combobox
            items={collectionItems}
            value={selectedCollection}
            onValueChange={(val) => setPreference("defaultCollectionId", val?.value ?? null)}>
            <ComboboxSelect>
              <ComboboxTrigger render={<SelectButton />}>
                <ComboboxValue placeholder="Select a collection" />
              </ComboboxTrigger>
            </ComboboxSelect>
            <ComboboxPopup aria-label="Select a collection" className="w-(--anchor-width)">
              <div className="border-b p-2">
                <ComboboxInput
                  className="rounded-md before:rounded-[calc(var(--radius-md)-1px)]"
                  placeholder="Search collections..."
                  showTrigger={false}
                  startAddon={<SearchIcon className="size-4" />}
                />
              </div>
              <ComboboxEmpty>No collections found.</ComboboxEmpty>
              <ComboboxList>
                {(ci) => (
                  <ComboboxItem key={ci.value} value={ci}>
                    {ci.label}
                  </ComboboxItem>
                )}
              </ComboboxList>
            </ComboboxPopup>
          </Combobox>
        </PreferenceSection>
      ) : null}

      {isAutoSync ? (
        <>
          <PreferenceSection
            title="When an item is removed from Chrome"
            description="Choose what happens in Tobira if a synced item disappears from Chrome.">
            <Select
              value={preferences.deletedItemBehavior}
              onValueChange={(value) =>
                setPreference("deletedItemBehavior", value as DeletedItemBehavior)
              }>
              <SelectTrigger aria-label="Deleted item behavior" className="w-full">
                <span className="flex-1 truncate">
                  {getDeletedItemBehaviorLabel(preferences.deletedItemBehavior)}
                </span>
              </SelectTrigger>
              <SelectPopup alignItemWithTrigger={false}>
                <SelectItem value="keep">Keep it in Tobira</SelectItem>
                <SelectItem value="remove">Remove it from Tobira</SelectItem>
              </SelectPopup>
            </Select>
          </PreferenceSection>

          <div className="px-6 pb-5">
            <p className="text-muted-foreground text-xs leading-relaxed">
              Sync is one-way from Chrome to Tobira. Changes in Tobira never modify Chrome.
            </p>
          </div>
        </>
      ) : null}
    </div>
  );
}

function BookmarkFolderRow({
  folder,
  selected,
  onToggle,
}: {
  folder: ChromeBookmarkFolder;
  selected: boolean;
  onToggle: () => void;
}) {
  const count = folder.directCount;
  const isSelectable = isFolderSelectable(folder);
  const isSelected = selected && isSelectable;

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
        style={{paddingLeft: `${Math.max(0, folder.depth - 1) * 14}px`}}>
        {folder.depth > 1 ? (
          // <span className="border-muted-foreground/30 h-3 w-2 shrink-0 rounded-bl border-b border-l" />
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

function groupBookmarkFolders(
  folders: ChromeBookmarkFolder[],
): Array<{root: ChromeBookmarkFolder; children: ChromeBookmarkFolder[]}> {
  const groups: Array<{root: ChromeBookmarkFolder; children: ChromeBookmarkFolder[]}> = [];

  for (const folder of folders) {
    if (folder.depth === 0) groups.push({root: folder, children: []});
    else groups.at(-1)?.children.push(folder);
  }

  return groups;
}

function isFolderSelectable(folder: ChromeBookmarkFolder): boolean {
  return folder.directCount > 0;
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

function getDeletedItemBehaviorLabel(value: DeletedItemBehavior) {
  switch (value) {
    case "keep":
      return "Keep it in Tobira";
    case "remove":
      return "Remove it from Tobira";
  }
}

function requestChromeBookmarkFolders(): Promise<ChromeBookmarkFolder[]> {
  return new Promise((resolve, reject) => {
    const requestId = crypto.randomUUID();
    let timeoutId: number | null = null;

    const finish = (result: {folders?: ChromeBookmarkFolder[]; error?: string}) => {
      window.removeEventListener("message", handleMessage);
      if (timeoutId !== null) window.clearTimeout(timeoutId);

      if (result.folders) resolve(result.folders);
      else reject(new Error(result.error ?? "Could not load Chrome bookmark folders."));
    };

    const handleMessage = (event: MessageEvent<unknown>) => {
      if (
        event.source !== window ||
        event.origin !== window.location.origin ||
        !isRecord(event.data) ||
        event.data.type !== EXTENSION_BOOKMARK_FOLDERS_RESULT ||
        event.data.requestId !== requestId
      ) {
        return;
      }

      const payload = event.data.payload;
      if (!isRecord(payload) || payload.ok !== true || !Array.isArray(payload.folders)) {
        finish({
          error:
            isRecord(payload) && typeof payload.error === "string"
              ? payload.error
              : "The extension returned an invalid bookmark folder response.",
        });
        return;
      }

      const folders = payload.folders.filter(isChromeBookmarkFolder);
      if (folders.length !== payload.folders.length) {
        finish({error: "The extension returned invalid bookmark folder data."});
        return;
      }

      finish({folders});
    };

    window.addEventListener("message", handleMessage);
    timeoutId = window.setTimeout(
      () => finish({error: "The Tobira extension did not respond. Reload it and try again."}),
      EXTENSION_RESPONSE_TIMEOUT_MS,
    );
    window.postMessage({type: EXTENSION_GET_BOOKMARK_FOLDERS, requestId}, window.location.origin);
  });
}

function isChromeBookmarkFolder(value: unknown): value is ChromeBookmarkFolder {
  return (
    isRecord(value) &&
    typeof value.id === "string" &&
    typeof value.label === "string" &&
    typeof value.count === "number" &&
    typeof value.directCount === "number" &&
    typeof value.depth === "number"
  );
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}
