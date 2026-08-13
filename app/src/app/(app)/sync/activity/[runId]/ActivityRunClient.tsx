"use client";

import NumberFlow from "@number-flow/react";
import Image from "next/image";
import Link from "next/link";
import {useEffect, useMemo, useState} from "react";
import BookmarkFavicon from "@/components/bookmark/_components/website/BookmarkFavicon";
import {Badge} from "@/components/ui/coss/badge";
import {Button} from "@/components/ui/coss/button";
import {PreviewCard, PreviewCardPopup, PreviewCardTrigger} from "@/components/ui/coss/preview-card";
import {cn} from "@/lib/utils";
import {CircularSpinnerIcon} from "../../_components/SyncActivityIcons";
import type {ActivityBookmark, ActivityBookmarkOutcome, ActivityRun} from "./activity-data";

type ActivityFilter = "all" | ActivityBookmarkOutcome;

const outcomeOrder = ["ready", "failed"] as const;

export function ActivityRunClient({run}: {run: ActivityRun}) {
  const [processedCount, setProcessedCount] = useState(run.initialProcessed);
  const [filter, setFilter] = useState<ActivityFilter>("all");
  const isComplete = processedCount >= run.total;
  // const isComplete = true;

  useEffect(() => {
    if (isComplete) return;

    const interval = window.setInterval(() => {
      setProcessedCount((current) => Math.min(current + 1, run.total));
    }, 1600);

    return () => window.clearInterval(interval);
  }, [isComplete, run.total]);

  const processedBookmarks = run.bookmarks.slice(0, processedCount);
  const outcomeCounts = useMemo(() => countOutcomes(processedBookmarks), [processedBookmarks]);
  const visibleBookmarks = processedBookmarks
    .filter((bookmark) => filter === "all" || bookmark.outcome === filter)
    .slice(-10)
    .reverse();
  return (
    <div className="pb-16">
      <ActivityHeader run={run} processedCount={processedCount} isComplete={isComplete} />
      <ActivityProgress
        processedCount={processedCount}
        totalCount={run.total}
        outcomeCounts={outcomeCounts}
        currentFilter={filter}
        isComplete={isComplete}
        onFilterChange={setFilter}
      />
      <ActivityBookmarks bookmarks={visibleBookmarks} filter={filter} />
    </div>
  );
}

function ActivityHeader({
  run,
  processedCount,
  isComplete,
}: {
  run: ActivityRun;
  processedCount: number;
  isComplete: boolean;
}) {
  return (
    <header>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-foreground flex flex-wrap items-center gap-1.5 text-xl font-[550]">
            <span>{isComplete ? "Synced" : "Syncing"}</span>
            <span className="bg-background inline-flex items-center gap-1 rounded-full border px-1.5 py-px text-lg">
              <Image src={run.providerImage} alt="" width={20} height={20} className="size-5" />
              <span>{run.provider}</span>
            </span>
            <span>bookmarks</span>
          </h1>
          <p className="text-muted-foreground mt-0.5 text-sm">
            Review everything that happened during this sync run.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Badge variant={isComplete ? "success" : "info"} size="lg" className="">
            {isComplete ? (
              <SuccessIcon />
            ) : (
              <CircularSpinnerIcon
                className="text-info size-4 shrink-0 motion-safe:animate-spin"
                aria-hidden
              />
            )}
            {isComplete ? "Complete" : "Running"}
          </Badge>
          <RunDetailsPreview run={run} processedCount={processedCount} isComplete={isComplete} />
        </div>
      </div>
    </header>
  );
}

function RunDetailsPreview({
  run,
  processedCount,
  isComplete,
}: {
  run: ActivityRun;
  processedCount: number;
  isComplete: boolean;
}) {
  return (
    <PreviewCard>
      <PreviewCardTrigger
        aria-label="View sync run details"
        delay={200}
        render={<Button variant="outline" size="icon" className="w-fit" />}>
        <svg
          className="size-4.5"
          width="18"
          height="18"
          viewBox="0 0 18 18"
          fill="none"
          xmlns="http://www.w3.org/2000/svg">
          <path
            d="M8.25 7.125C9.07845 7.125 9.75 7.79655 9.75 8.625V13.5H10.5C10.9142 13.5 11.25 13.8358 11.25 14.25C11.25 14.6642 10.9142 15 10.5 15H7.5C7.08579 15 6.75 14.6642 6.75 14.25C6.75 13.8358 7.08579 13.5 7.5 13.5H8.25V8.625H7.5C7.08579 8.625 6.75 8.28922 6.75 7.875C6.75 7.46079 7.08579 7.125 7.5 7.125H8.25Z"
            fill="currentColor"
          />
          <path
            d="M9 3C9.6213 3 10.125 3.50368 10.125 4.125C10.125 4.74632 9.6213 5.25 9 5.25C8.3787 5.25 7.875 4.74632 7.875 4.125C7.875 3.50368 8.3787 3 9 3Z"
            fill="currentColor"
          />
        </svg>
      </PreviewCardTrigger>
      <PreviewCardPopup align="end" className="w-80 flex-col gap-3 p-3.5 text-left text-sm">
        <div>
          <p className="text-foreground font-[550]">Run details</p>
          <p className="text-muted-foreground">Technical information about this sync run</p>
        </div>
        <dl className="grid gap-2 border-t pt-3">
          <RunDetail label="Status" value={isComplete ? "Completed" : "Running"} />
          <RunDetail label="Started" value={run.startedAt} />
          <RunDetail label="Source" value={run.source} />
          <RunDetail label="Destination" value={run.destination} />
          <RunDetail label="Trigger" value={run.trigger} />
          <RunDetail label="Checkpoint" value={`${processedCount} of ${run.total}`} />
          <RunDetail label="Run ID" value={run.id} mono />
        </dl>
      </PreviewCardPopup>
    </PreviewCard>
  );
}

function RunDetail({label, value, mono = false}: {label: string; value: string; mono?: boolean}) {
  return (
    <div className="grid grid-cols-[5.5rem_minmax(0,1fr)] gap-3">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className={cn("text-foreground min-w-0 truncate text-right", mono && "font-mono")}>
        {value}
      </dd>
    </div>
  );
}

function ActivityProgress({
  processedCount,
  totalCount,
  outcomeCounts,
  currentFilter,
  isComplete,
  onFilterChange,
}: {
  processedCount: number;
  totalCount: number;
  outcomeCounts: Record<ActivityBookmarkOutcome, number>;
  currentFilter: ActivityFilter;
  isComplete: boolean;
  onFilterChange: (filter: ActivityFilter) => void;
}) {
  const remainingCount = Math.max(totalCount - processedCount, 0);

  return (
    <section className="border-border mt-5 border-t pt-4" aria-labelledby="sync-progress-title">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p
            id="sync-progress-title"
            className="text-muted-foreground text-xs font-medium tracking-wide uppercase">
            {isComplete ? "Sync complete" : "Sync progress"}
          </p>
          <p className="text-foreground/95 text-[22px] font-[550] tracking-tight tabular-nums">
            <NumberFlow value={processedCount} respectMotionPreference /> of{" "}
            {totalCount.toLocaleString()} bookmarks processed
          </p>
        </div>
        <p className="text-muted-foreground text-sm tabular-nums">
          <NumberFlow
            value={Math.round((processedCount / Math.max(totalCount, 1)) * 100)}
            suffix="%"
            respectMotionPreference
          />
        </p>
      </div>

      <div
        className="bg-muted mt-3 flex h-2.5 w-full overflow-hidden rounded-full"
        role="progressbar"
        aria-label={`${processedCount} of ${totalCount} bookmarks processed`}
        aria-valuemin={0}
        aria-valuemax={totalCount}
        aria-valuenow={processedCount}>
        {outcomeOrder.map((outcome) => (
          <div
            key={outcome}
            className={cn(
              "h-full transition-[width] duration-300 ease-out motion-reduce:transition-none",
              getOutcomeBarClassName(outcome),
            )}
            style={{
              width: `${(getOutcomeCount(outcomeCounts, outcome) / Math.max(totalCount, 1)) * 100}%`,
            }}
            aria-hidden="true"
          />
        ))}
      </div>

      <div
        className="mt-3 flex flex-wrap gap-x-1 gap-y-1 tabular-nums"
        aria-label="Filter by sync outcome">
        {outcomeOrder.map((outcome) => (
          <OutcomeFilterButton
            key={outcome}
            label={getOutcomeLabel(outcome)}
            value={getOutcomeCount(outcomeCounts, outcome)}
            colorClassName={getOutcomeBarClassName(outcome)}
            active={currentFilter === outcome}
            onClick={() => onFilterChange(currentFilter === outcome ? "all" : outcome)}
          />
        ))}
        {remainingCount > 0 ? (
          <OutcomeStat
            label="Remaining"
            value={remainingCount}
            colorClassName="bg-muted-foreground/20"
          />
        ) : null}
      </div>
    </section>
  );
}

function OutcomeStat({
  label,
  value,
  colorClassName,
}: {
  label: string;
  value: number;
  colorClassName: string;
}) {
  return (
    <div className="text-muted-foreground flex items-center gap-1 px-2 py-1.5 text-[13px]">
      <span className={cn("size-2 rounded-[2px]", colorClassName)} aria-hidden="true" />
      <NumberFlow value={value} respectMotionPreference /> {label.toLowerCase()}
    </div>
  );
}

function OutcomeFilterButton({
  label,
  value,
  colorClassName,
  active,
  onClick,
}: {
  label: string;
  value: number;
  colorClassName: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "focus-visible:ring-ring flex cursor-pointer items-center gap-1 rounded-md px-2 py-1.5 text-[13px] outline-none focus-visible:ring-2",
        active
          ? "bg-accent text-foreground"
          : "text-muted-foreground hover:bg-muted/60 hover:text-foreground",
      )}>
      <span className={cn("size-2 rounded-[2px]", colorClassName)} aria-hidden="true" />
      <NumberFlow value={value} respectMotionPreference /> {label.toLowerCase()}
    </button>
  );
}

function ActivityBookmarks({
  bookmarks,
  filter,
}: {
  bookmarks: ActivityBookmark[];
  filter: ActivityFilter;
}) {
  return (
    <section className="mt-6" aria-labelledby="run-bookmarks-title">
      {bookmarks.length > 0 ? (
        <ul className="-mx-4" aria-label="Processed bookmarks">
          {bookmarks.map((bookmark, index) => (
            <ActivityBookmarkRow key={bookmark.id} bookmark={bookmark} newest={index === 0} />
          ))}
        </ul>
      ) : (
        <div className="text-muted-foreground -mx-4 mt-4 px-4 py-12 text-center text-sm">
          {getEmptyBookmarksMessage(filter)}
        </div>
      )}
    </section>
  );
}

function ActivityBookmarkRow({bookmark, newest}: {bookmark: ActivityBookmark; newest: boolean}) {
  return (
    <li
      className={cn(
        newest && "motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-top-2",
      )}>
      <Link
        href={bookmark.url}
        target="_blank"
        rel="noreferrer"
        draggable={false}
        className="border-border/80 hover:bg-muted/80 focus-visible:ring-ring flex w-full items-center gap-3 border-b px-4 py-2.5 transition-none! outline-none last:border-b-0 focus-visible:ring-2 focus-visible:ring-inset">
        <BookmarkFavicon
          url={bookmark.favicon?.key ?? ""}
          bookmarkUrl={bookmark.url}
          variant="compact"
          status={bookmark.favicon?.key ? "ready" : "missing"}
          fetchedAt={bookmark.favicon?.fetchedAt}
        />

        <p className="text-foreground min-w-0 flex-1 truncate text-[13.5px]" title={bookmark.title}>
          {bookmark.title}
        </p>

        <div className="flex shrink-0 items-center gap-3">
          <OutcomeBadge outcome={bookmark.outcome} />

          <span className="text-muted-foreground w-20 text-right text-sm tabular-nums">
            {formatCompactTimeRelative(bookmark.time)}
          </span>
        </div>
      </Link>
    </li>
  );
}

function OutcomeBadge({outcome}: {outcome: ActivityBookmarkOutcome}) {
  const variant = outcome === "ready" ? "success" : "error";

  return (
    <Badge variant={variant} className="shrink-0">
      {/*{outcome === "ready" ? <SuccessIcon /> : null}*/}
      {outcome === "ready" ? "Ready" : "Failed"}
    </Badge>
  );
}

function countOutcomes(bookmarks: ActivityBookmark[]) {
  const counts: Record<ActivityBookmarkOutcome, number> = {
    ready: 0,
    failed: 0,
  };

  for (const bookmark of bookmarks) {
    if (bookmark.outcome === "ready") counts.ready += 1;
    else counts.failed += 1;
  }
  return counts;
}

function getOutcomeCount(
  counts: Record<ActivityBookmarkOutcome, number>,
  outcome: ActivityBookmarkOutcome,
) {
  if (outcome === "ready") return counts.ready;
  return counts.failed;
}

function getOutcomeLabel(outcome: ActivityBookmarkOutcome) {
  if (outcome === "ready") return "Ready in Tobira";
  return "Failed";
}

function getOutcomeBarClassName(outcome: ActivityBookmarkOutcome) {
  if (outcome === "ready") return "bg-highlight";
  return "bg-destructive/80";
}

function getEmptyBookmarksMessage(filter: ActivityFilter) {
  if (filter === "ready") return "No bookmarks are ready in Tobira yet.";
  if (filter === "failed") return "No bookmarks have failed.";
  return "No bookmarks have been processed yet.";
}

function getActivityTimestamp(time: string) {
  const normalized = time.replace(" ", "T").replace(/\+00$/, "Z");
  const parsed = Date.parse(normalized);

  return Number.isNaN(parsed) ? 0 : parsed;
}

function formatCompactTimeRelative(time: string) {
  const timestamp = getActivityTimestamp(time);
  if (!timestamp) return "Unknown";

  const diffSeconds = Math.max(0, Math.floor((Date.now() - timestamp) / 1000));
  if (diffSeconds < 60) return "Just now";

  const diffMinutes = Math.floor(diffSeconds / 60);
  if (diffMinutes < 60) return `${diffMinutes}m ago`;

  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `${diffHours}h ago`;

  return `${Math.floor(diffHours / 24)}d ago`;
}

function SuccessIcon({className}: {className?: string}) {
  return (
    <svg className={className} viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d="m3.333 8.333 2.834 2.834 6.5-6.5"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
