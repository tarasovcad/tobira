"use client";

import {type ComponentType} from "react";

import {InfoTooltip} from "@/components/ui/app/info-tooltip";
import {cn} from "@/lib/utils";
import {SyncModeTooltipContent, type SyncMode} from "../../SyncModeTooltipContent";
import {
  BookmarksIcon,
  OpenTabsIcon,
  PinnedTabsIcon,
  ReadingListIcon,
  TabGroupsIcon,
} from "./BrowserSourceIcons";
import {useBrowserSetupStore, type BrowserSourceId} from "./use-browser-setup-store";

interface BrowserSource {
  id: BrowserSourceId;
  label: string;
  icon: ComponentType<{className?: string}>;
  badge?: string;
  disabled?: boolean;
}

const IMPORT_SOURCES: BrowserSource[] = [
  {id: "import-bookmarks", label: "Bookmarks", icon: BookmarksIcon},
  {id: "import-open-tabs", label: "Current open tabs", disabled: true, icon: OpenTabsIcon},
  {id: "import-tab-groups", label: "Tab groups", disabled: true, icon: TabGroupsIcon},
  {id: "import-reading-list", label: "Reading List", disabled: true, icon: ReadingListIcon},
  {id: "import-pinned-tabs", label: "Pinned tabs", disabled: true, icon: PinnedTabsIcon},
];

const AUTO_SYNC_SOURCES: BrowserSource[] = [
  {id: "sync-bookmarks", label: "Bookmarks", disabled: true, icon: BookmarksIcon},
  {id: "sync-reading-list", label: "Reading List", disabled: true, icon: ReadingListIcon},
];

export function BrowserContentStep() {
  const selectedSource = useBrowserSetupStore((state) => state.selectedSource);
  const setSelectedSource = useBrowserSetupStore((state) => state.setSelectedSource);

  return (
    <div
      className="flex flex-col gap-6 px-6 pb-2"
      role="radiogroup"
      aria-label="Choose browser content to connect">
      <SourceSection
        title="Import once"
        mode="once"
        sources={IMPORT_SOURCES}
        selected={selectedSource}
        onSelectionChange={setSelectedSource}
      />

      <SourceSection
        title="Auto sync"
        mode="automatic"
        sources={AUTO_SYNC_SOURCES}
        selected={selectedSource}
        onSelectionChange={setSelectedSource}
      />
    </div>
  );
}

function SourceSection({
  title,
  mode,
  sources,
  selected,
  onSelectionChange,
}: {
  title: string;
  mode: SyncMode;
  sources: BrowserSource[];
  selected: BrowserSourceId;
  onSelectionChange: (sourceId: BrowserSourceId) => void;
}) {
  return (
    <section>
      <h3 className="text-foreground mb-3 flex items-center gap-1 text-[15px] font-[550]">
        {title}
        <InfoTooltip
          label={`${title} information`}
          popupClassName={mode === "automatic" ? "max-w-[260px]" : "max-w-[230px]"}>
          <SyncModeTooltipContent mode={mode} />
        </InfoTooltip>
      </h3>

      <div className="border-border divide-border divide-y overflow-hidden rounded-[10px] border">
        {sources.map((source) => (
          <SourceRow
            key={source.id}
            source={source}
            isSelected={selected === source.id}
            onSelect={() => !source.disabled && onSelectionChange(source.id)}
          />
        ))}
      </div>
    </section>
  );
}

function SourceRow({
  source,
  isSelected,
  onSelect,
}: {
  source: BrowserSource;
  isSelected: boolean;
  onSelect: () => void;
}) {
  const Icon = source.icon;

  return (
    <button
      type="button"
      role="radio"
      aria-checked={isSelected}
      disabled={source.disabled}
      onClick={onSelect}
      className={cn(
        "flex w-full cursor-pointer items-center gap-3 px-3.5 py-2.5 text-left transition-none!",
        isSelected
          ? "bg-muted-strong text-foreground"
          : "text-secondary hover:bg-muted hover:text-foreground",
        source.disabled &&
          "hover:text-secondary cursor-not-allowed opacity-70 select-none hover:bg-transparent",
      )}>
      <div
        className={cn(
          "flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full border-[1.5px] transition-none!",
          isSelected ? "border-highlight bg-highlight" : "border-muted-foreground/35",
        )}>
        {isSelected ? <div className="h-1 w-1 rounded-full bg-white" /> : null}
      </div>
      <Icon className="size-4 shrink-0 opacity-65" aria-hidden="true" />
      <span className="flex-1 text-sm font-medium">{source.label}</span>
      {source.badge ? (
        <span
          className={cn(
            "shrink-0 rounded-full px-1.5 py-0.5 text-[10px] font-[550] tracking-wide uppercase",
            source.badge === "Recommended"
              ? "bg-highlight/12 text-blue-400"
              : "bg-muted text-muted-foreground/70",
          )}>
          {source.badge}
        </span>
      ) : null}
    </button>
  );
}
