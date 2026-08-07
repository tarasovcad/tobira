"use client";

import {useMemo} from "react";

import {useCollectionsQuery} from "@/features/home/hooks/use-home-metadata-query";
import {
  Accordion,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
} from "@/components/ui/coss/accordion";
import {Separator} from "@/components/ui/legacy-shadcn/separator";
import {cn} from "@/lib/utils";
import {
  isBrowserAutoSyncSource,
  isBrowserBookmarksSource,
  useBrowserSetupStore,
  type BrowserBookmarkFolder,
  type BrowserSourceId,
  type DeletedItemBehavior,
  type FolderOrganization,
} from "./use-browser-setup-store";

type SourceInfo = {
  id: BrowserSourceId;
  label: string;
  mode: "Import once" | "Auto sync";
};

const SOURCES: SourceInfo[] = [
  {id: "import-bookmarks", label: "Bookmarks", mode: "Import once"},
  {id: "import-open-tabs", label: "Current open tabs", mode: "Import once"},
  {id: "import-tab-groups", label: "Tab groups", mode: "Import once"},
  {id: "import-reading-list", label: "Reading List", mode: "Import once"},
  {id: "import-pinned-tabs", label: "Pinned tabs", mode: "Import once"},
  {id: "sync-bookmarks", label: "Bookmarks", mode: "Auto sync"},
  {id: "sync-reading-list", label: "Reading List", mode: "Auto sync"},
];

interface ReviewRowProps {
  label: string;
  value: React.ReactNode;
  last?: boolean;
}

function ReviewRow({label, value, last}: ReviewRowProps) {
  return (
    <div
      className={cn(
        "flex items-center justify-between gap-4 px-3.5 py-2.5",
        !last && "border-border border-b",
      )}>
      <span className="text-muted-foreground">{label}</span>
      <span className="text-foreground text-right font-medium">{value}</span>
    </div>
  );
}

type Row =
  | {key: "folders"; kind: "accordion"}
  | {key: string; kind: "row"; label: string; value: string};

function ConnectionSection({sourceInfo}: {sourceInfo: SourceInfo}) {
  return (
    <div className="px-6 py-5">
      <div className="text-foreground mb-3 text-[15px] font-[550]">Connection</div>

      <div className="border-border divide-border divide-y overflow-hidden rounded-[10px] border">
        <div className="flex items-center gap-3 px-3.5 py-2.5">
          <span className="text-muted-foreground">Method</span>
          <span className="text-foreground ml-auto text-sm font-medium">Browser</span>
        </div>

        <div className="flex items-center gap-3 px-3.5 py-2.5">
          <span className="text-muted-foreground shrink-0">Source</span>
          <div className="ml-auto flex items-center gap-1 text-right text-sm font-medium">
            <p className="text-foreground">{sourceInfo.label} -</p>
            <p className="text-muted-foreground">{sourceInfo.mode}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function FoldersAccordion({
  foldersValue,
  selectedFolders,
}: {
  foldersValue: string;
  selectedFolders: BrowserBookmarkFolder[];
}) {
  return (
    <Accordion defaultValue={[]}>
      <AccordionItem value="folders" className="border-border border-b!">
        <AccordionTrigger className="relative z-10 items-center gap-3 px-3.5 py-2.5 focus-visible:ring-2">
          <span className="text-muted-foreground font-normal">Folders</span>
          <span className="text-foreground ml-auto font-medium">{foldersValue}</span>
        </AccordionTrigger>
        <AccordionPanel className="p-0">
          <div className="border-border border-t py-0.5">
            {selectedFolders.map((folder) => (
              <div key={folder.id} className="flex items-center justify-between gap-4 px-3.5 py-2">
                <span className="text-foreground text-sm font-medium">{folder.label}</span>
                <span className="text-muted-foreground">
                  {folder.directCount} item{folder.directCount === 1 ? "" : "s"}
                </span>
              </div>
            ))}
          </div>
        </AccordionPanel>
      </AccordionItem>
    </Accordion>
  );
}

function PreferencesSection({
  rows,
  foldersValue,
  selectedFolders,
}: {
  rows: Row[];
  foldersValue: string;
  selectedFolders: BrowserBookmarkFolder[];
}) {
  return (
    <div className="px-6 py-5">
      <div className="text-foreground mb-3 text-[15px] font-[550]">Preferences</div>

      <div className="border-border rounded-[10px] border">
        {rows.map((row, index) => {
          const isLast = index === rows.length - 1;

          if (row.kind === "accordion") {
            return (
              <FoldersAccordion
                key={row.key}
                foldersValue={foldersValue}
                selectedFolders={selectedFolders}
              />
            );
          }

          return <ReviewRow key={row.key} label={row.label} value={row.value} last={isLast} />;
        })}
      </div>
    </div>
  );
}

export function BrowserReviewStep({userId}: {userId?: string | null}) {
  const selectedSource = useBrowserSetupStore((state) => state.selectedSource);
  const preferences = useBrowserSetupStore((state) => state.preferences);
  const bookmarkFolders = useBrowserSetupStore((state) => state.bookmarkFolders);

  const isBookmarks = isBrowserBookmarksSource(selectedSource);
  const isAutoSync = isBrowserAutoSyncSource(selectedSource);
  const showCollectionPicker =
    !isBookmarks || preferences.folderOrganization === "single-collection";

  const sourceInfo = SOURCES.find((s) => s.id === selectedSource) ?? SOURCES[0];

  const {data: collections = []} = useCollectionsQuery({userId, enabled: !!userId});
  const collectionName = useMemo(
    () => collections.find((c) => c.id === preferences.defaultCollectionId)?.name ?? null,
    [collections, preferences.defaultCollectionId],
  );

  const selectedFolders = bookmarkFolders.filter((folder) =>
    preferences.selectedFolderIds.includes(folder.id),
  );
  const totalItems = getSelectedBookmarkCount(bookmarkFolders, preferences.selectedFolderIds);

  const rows = buildRows({
    isBookmarks,
    isAutoSync,
    showCollectionPicker,
    collectionName,
    totalItems,
    folderOrganization: preferences.folderOrganization,
    deletedItemBehavior: preferences.deletedItemBehavior,
  });

  const allFoldersSelected =
    bookmarkFolders.length > 0 && selectedFolders.length === bookmarkFolders.length;
  const foldersValue = allFoldersSelected
    ? `All ${selectedFolders.length} folders`
    : `${selectedFolders.length} folder${selectedFolders.length === 1 ? "" : "s"} selected`;

  return (
    <div className="flex flex-col text-[14px]">
      <div className="px-6 pb-6">
        <p className="text-muted-foreground leading-relaxed">
          Review your setup before starting the sync. Everything below reflects the choices you made
          in the previous steps.
        </p>
      </div>

      <Separator />

      <ConnectionSection sourceInfo={sourceInfo} />

      <Separator />

      <PreferencesSection
        rows={rows}
        foldersValue={foldersValue}
        selectedFolders={selectedFolders}
      />
    </div>
  );
}

function buildRows({
  isBookmarks,
  isAutoSync,
  showCollectionPicker,
  collectionName,
  totalItems,
  folderOrganization,
  deletedItemBehavior,
}: {
  isBookmarks: boolean;
  isAutoSync: boolean;
  showCollectionPicker: boolean;
  collectionName: string | null;
  totalItems: number;
  folderOrganization: FolderOrganization;
  deletedItemBehavior: DeletedItemBehavior;
}): Row[] {
  const rows: Row[] = [];

  if (isBookmarks) {
    rows.push({
      key: "total-items",
      kind: "row",
      label: "Total items",
      value: `${totalItems.toLocaleString("en-US")} items`,
    });
    rows.push({key: "folders", kind: "accordion"});
    rows.push({
      key: "organization",
      kind: "row",
      label: "Organization",
      value: getOrganizationLabel(folderOrganization),
    });
  }

  if (showCollectionPicker) {
    rows.push({
      key: "collection",
      kind: "row",
      label: isBookmarks ? "Destination collection" : "Default collection",
      value: collectionName ?? "None",
    });
  }

  if (isAutoSync) {
    rows.push({
      key: "deleted",
      kind: "row",
      label: "Removed from browser",
      value: getDeletedItemBehaviorLabel(deletedItemBehavior),
    });
  }

  return rows;
}

function getOrganizationLabel(value: FolderOrganization) {
  return value === "preserve" ? "Preserve browser folders" : "Add everything to one collection";
}

function getDeletedItemBehaviorLabel(value: DeletedItemBehavior) {
  return value === "keep" ? "Keep it in Tobira" : "Remove it from Tobira";
}

function getSelectedBookmarkCount(
  folders: BrowserBookmarkFolder[],
  selectedFolderIds: string[],
): number {
  let total = 0;
  let coveredDepth: number | null = null;

  for (const folder of folders) {
    if (coveredDepth !== null && folder.depth <= coveredDepth) coveredDepth = null;
    if (!selectedFolderIds.includes(folder.id)) continue;
    if (coveredDepth !== null && folder.depth > coveredDepth) continue;

    total += folder.count;
    coveredDepth = folder.depth;
  }

  return total;
}
