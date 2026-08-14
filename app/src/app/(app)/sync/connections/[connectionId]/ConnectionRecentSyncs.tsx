"use client";

import {useMemo, useState} from "react";
import {Tabs, TabsList, TabsTab} from "@/components/ui/coss/tabs";
import {SyncActivityRow, type SyncActivityItem} from "../../_components/SyncActivitySection";

type SyncFilter = "all" | "completed" | "running" | "needs-review" | "issues";

function matchesFilter(run: SyncActivityItem, filter: SyncFilter) {
  if (filter === "all") return true;
  if (filter === "completed") return run.status === "success";
  if (filter === "issues") return run.status === "warning" || run.status === "error";
  return run.status === filter;
}

export function ConnectionRecentSyncs({initialSyncs}: {initialSyncs: SyncActivityItem[]}) {
  const [selectedFilter, setSelectedFilter] = useState<SyncFilter>("all");
  const visibleSyncs = useMemo(
    () => initialSyncs.filter((run) => matchesFilter(run, selectedFilter)),
    [initialSyncs, selectedFilter],
  );

  return (
    <section className="space-y-4" aria-labelledby="connection-recent-syncs-title">
      <h2 id="connection-recent-syncs-title" className="text-foreground/95 text-base font-[550]">
        Recent syncs
        <span className="text-muted-foreground/90 ml-1 font-medium tracking-wide">
          ({initialSyncs.length})
        </span>
      </h2>

      <Tabs
        value={selectedFilter}
        onValueChange={(value) => setSelectedFilter(value as SyncFilter)}>
        <TabsList variant="underline" className="flex-wrap">
          <TabsTab value="all" className="hit-area-2">
            All
          </TabsTab>
          <TabsTab value="completed" className="hit-area-2">
            Completed
          </TabsTab>
          <TabsTab value="running" className="hit-area-2">
            Running
          </TabsTab>
          <TabsTab value="needs-review" className="hit-area-2">
            Needs review
          </TabsTab>
          <TabsTab value="issues" className="hit-area-2">
            Issues
          </TabsTab>
        </TabsList>
      </Tabs>

      {visibleSyncs.length > 0 ? (
        <div>
          {visibleSyncs.map((run) => (
            <SyncActivityRow key={run.id} item={run} />
          ))}
        </div>
      ) : (
        <p className="text-muted-foreground py-8 text-center text-sm">
          No syncs match this filter.
        </p>
      )}
    </section>
  );
}
