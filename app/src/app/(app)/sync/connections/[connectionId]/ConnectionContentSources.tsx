"use client";

import type {ComponentType, SVGProps} from "react";

import {Badge} from "@/components/ui/coss/badge";
import {Tooltip, TooltipPopup, TooltipProvider, TooltipTrigger} from "@/components/ui/coss/tooltip";
import {cn} from "@/lib/utils";
import {
  syncModeBadgeClass,
  syncModeLabel,
  SyncModeTooltipContent,
  type SyncMode,
} from "../../_components/SyncModeTooltipContent";
import {
  BookmarksIcon,
  OpenTabsIcon,
  ReadingListIcon,
} from "../../_components/_providers/browser/BrowserSourceIcons";

type ContentSource = {
  id: string;
  name: string;
  mode: SyncMode;
  items: number;
  lastActivity: string;
  icon: ComponentType<SVGProps<SVGSVGElement>>;
};

const CHROME_CONTENT_SOURCES: ContentSource[] = [
  {
    id: "bookmarks",
    name: "Bookmarks",
    mode: "automatic",
    items: 3_196,
    lastActivity: "12m ago",
    icon: BookmarksIcon,
  },
  {
    id: "reading-list",
    name: "Reading list",
    mode: "automatic",
    items: 184,
    lastActivity: "1h ago",
    icon: ReadingListIcon,
  },
  {
    id: "open-tabs",
    name: "Open tabs",
    mode: "once",
    items: 32,
    lastActivity: "Yesterday",
    icon: OpenTabsIcon,
  },
];

const numberFormatter = new Intl.NumberFormat("en-US");

export function ConnectionContentSources() {
  return (
    <section className="flex flex-col gap-4" aria-labelledby="connection-content-sources-title">
      <h2 id="connection-content-sources-title" className="text-foreground/95 text-base font-[550]">
        Content sources
        <span className="text-muted-foreground/90 ml-1 font-medium tracking-wide">
          ({CHROME_CONTENT_SOURCES.length})
        </span>
      </h2>

      <TooltipProvider delay={150}>
        <div>
          {CHROME_CONTENT_SOURCES.map((source) => (
            <ContentSourceRow key={source.id} source={source} />
          ))}
        </div>
      </TooltipProvider>
    </section>
  );
}

function ContentSourceRow({source}: {source: ContentSource}) {
  const Icon = source.icon;
  const isAutoSync = source.mode === "automatic";

  return (
    <div className="border-border/80 -mx-4 grid min-h-10 grid-cols-[minmax(0,1fr)] items-center gap-x-3 border-b px-4 py-2 transition-none! last:border-b-0 sm:grid-cols-[13rem_minmax(0,1fr)_5.25rem] md:grid-cols-[13rem_minmax(0,1fr)_5.25rem_5rem] lg:grid-cols-[13rem_minmax(0,1fr)_5.25rem_5rem_4.5rem]">
      <div className="col-start-1 flex min-w-0 items-center gap-3">
        <Icon className="text-muted-foreground size-4 shrink-0 opacity-65" aria-hidden="true" />
        <span className="text-foreground truncate text-sm font-medium">{source.name}</span>
      </div>

      <div className="relative z-10 hidden items-center justify-self-end sm:col-start-3 sm:flex">
        <Tooltip>
          <TooltipTrigger
            render={
              <Badge
                variant="outline"
                size="md"
                className={cn(
                  "hit-area-2 hit-area-y-4 cursor-pointer font-normal",
                  syncModeBadgeClass(source.mode),
                )}
              />
            }>
            {syncModeLabel(source.mode)}
          </TooltipTrigger>
          <TooltipPopup
            sideOffset={6}
            size="md"
            className={cn("shadow-none!", isAutoSync ? "max-w-[260px]" : "max-w-[230px]")}>
            <SyncModeTooltipContent mode={source.mode} />
          </TooltipPopup>
        </Tooltip>
      </div>

      <div className="text-muted-foreground hidden text-right text-sm md:col-start-4 md:block">
        {numberFormatter.format(source.items)} items
      </div>

      <div className="text-muted-foreground hidden text-right text-sm lg:col-start-5 lg:block">
        {source.lastActivity}
      </div>
    </div>
  );
}
