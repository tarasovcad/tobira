"use client";

import type {ReactNode} from "react";

import {SearchIcon} from "lucide-react";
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
import {cn} from "@/lib/utils";
import {BrowserFolderList} from "./BrowserFolderList";
import {useBrowserPreferences} from "./use-browser-preferences";
import type {DeletedItemBehavior, FolderOrganization} from "./use-browser-setup-store";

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
    <div className={cn("px-6", className)}>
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

export function BrowserPreferencesStep({userId}: {userId?: string | null}) {
  const {
    isBookmarks,
    isAutoSync,
    showCollectionPicker,
    preferences,
    setPreference,
    toggleFolder,
    bookmarkFolders,
    collectionItems,
    selectedCollection,
    isLoadingFolders,
    folderLoadState,
    folderError,
    retryFolderLoad,
  } = useBrowserPreferences(userId);

  return (
    <div className="flex flex-col gap-6">
      {isBookmarks ? (
        <>
          <PreferenceSection
            title="Bookmark folders"
            description="Choose which browser folders to include. ">
            <BrowserFolderList
              folders={bookmarkFolders}
              selectedFolderIds={preferences.selectedFolderIds}
              isLoading={isLoadingFolders}
              loadState={folderLoadState}
              error={folderError}
              onToggleFolder={toggleFolder}
              onToggleAll={(folderIds) => setPreference("selectedFolderIds", folderIds)}
              onRetry={retryFolderLoad}
            />
          </PreferenceSection>

          <PreferenceSection
            title="Organization"
            description="Decide whether browser folders become Tobira collections.">
            <div
              className="border-border divide-border divide-y overflow-hidden rounded-[10px] border"
              role="radiogroup"
              aria-label="Folder organization">
              <OrganizationOption
                value="preserve"
                selected={preferences.folderOrganization === "preserve"}
                label="Preserve browser folders"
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
              : "Imported items from this browser source will be added to this collection."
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
            title="When an item is removed from the browser"
            description="Choose what happens in Tobira if a synced item disappears from the browser.">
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
              Sync is one-way from the browser to Tobira. Changes in Tobira never modify the
              browser.
            </p>
          </div>
        </>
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
