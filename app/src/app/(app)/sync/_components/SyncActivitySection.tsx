"use client";

import {useMemo, useState} from "react";
import {cn} from "@/lib/utils";
import Image from "next/image";
import Link from "next/link";
import {motion} from "motion/react";
import {Button} from "@/components/ui/coss/button";
import {InputGroup, InputGroupAddon, InputGroupInput} from "@/components/ui/coss/input-group";
import {Tabs, TabsList, TabsTab} from "@/components/ui/coss/tabs";
import {getProviderByName, getProviderImage} from "../_lib/sync-providers";
import {CircularSpinnerIcon} from "./SyncActivityIcons";

export type SyncActivityStatus = "success" | "running" | "needs-review" | "warning" | "error";
type SyncActivityTag = "all" | "completed" | "running" | "needs-review" | "issues";
const OVERVIEW_ROW_LIMIT = 10;

export type SyncActivityItem = {
  id: string;
  accountId: string;
  provider: string;
  account: string;
  summary: string;
  details: string;
  status: SyncActivityStatus;
  time: string;
  duration: string;
  items: string;
  color: string;
};

function SuccessCheckIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 20 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M10.0003 1.66666C14.6027 1.66666 18.3337 5.39761 18.3337 9.99999C18.3337 14.6023 14.6027 18.3333 10.0003 18.3333C5.39795 18.3333 1.66699 14.6023 1.66699 9.99999C1.66699 5.39761 5.39795 1.66666 10.0003 1.66666ZM12.9658 6.80907C12.5841 6.55216 12.0665 6.65295 11.8094 7.0345L8.72758 11.6113L7.25618 10.14C6.93075 9.81449 6.40323 9.81449 6.0778 10.14C5.75236 10.4654 5.75236 10.9929 6.0778 11.3183L8.2653 13.5058C8.44141 13.6819 8.68724 13.7699 8.93508 13.7459C9.18266 13.7218 9.40641 13.5885 9.54541 13.3822L13.1912 7.96548C13.4482 7.58378 13.3474 7.06613 12.9658 6.80907Z"
        fill="currentColor"
      />
    </svg>
  );
}

function TriangleAlertIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 20 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M7.16851 3.3924C8.47276 1.29433 11.5262 1.29433 12.8304 3.3924L17.916 11.5737C19.2963 13.7941 17.6996 16.6667 15.0851 16.6667H4.91383C2.29936 16.6667 0.702612 13.7941 2.08288 11.5737L7.16851 3.3924ZM9.99967 6.66666C10.4599 6.66666 10.833 7.03976 10.833 7.5V10C10.833 10.4602 10.4599 10.8333 9.99967 10.8333C9.53942 10.8333 9.16634 10.4602 9.16634 10V7.5C9.16634 7.03976 9.53942 6.66666 9.99967 6.66666ZM8.95801 12.5C8.95801 11.9247 9.42434 11.4583 9.99967 11.4583C10.575 11.4583 11.0413 11.9247 11.0413 12.5C11.0413 13.0753 10.575 13.5417 9.99967 13.5417C9.42434 13.5417 8.95801 13.0753 8.95801 12.5Z"
        fill="currentColor"
      />
    </svg>
  );
}

function CircleXIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 20 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M10 1.66666C5.39762 1.66666 1.66667 5.39761 1.66667 9.99999C1.66667 14.6023 5.39762 18.3333 10 18.3333C14.6024 18.3333 18.3333 14.6023 18.3333 9.99999C18.3333 5.39761 14.6024 1.66666 10 1.66666ZM13.0892 6.91074C13.4147 7.23618 13.4147 7.76382 13.0892 8.08926L11.1785 10L13.0892 11.9107C13.4147 12.2362 13.4147 12.7638 13.0892 13.0893C12.7638 13.4147 12.2362 13.4147 11.9107 13.0893L10 11.1785L8.08926 13.0893C7.76382 13.4147 7.23618 13.4147 6.91074 13.0893C6.5853 12.7638 6.5853 12.2362 6.91074 11.9107L8.82149 10L6.91074 8.08926C6.5853 7.76382 6.5853 7.23618 6.91074 6.91074C7.23618 6.5853 7.76382 6.5853 8.08926 6.91074L10 8.82149L11.9107 6.91074C12.2362 6.5853 12.7638 6.5853 13.0892 6.91074Z"
        fill="currentColor"
      />
    </svg>
  );
}

function NeedsReviewIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 20 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M10 3.33333C13.1194 3.33336 16.1635 5.13396 18.2622 8.579C18.7928 9.45 18.7928 10.55 18.2622 11.421C16.1635 14.8661 13.1194 16.6667 10 16.6666C6.88055 16.6666 3.8364 14.866 1.73778 11.4209C1.2072 10.5499 1.20719 9.44991 1.73779 8.57891C3.8364 5.13387 6.88055 3.33331 10 3.33333ZM6.97914 10C6.97914 8.33164 8.33161 6.97917 10 6.97917C11.6683 6.97917 13.0208 8.33164 13.0208 10C13.0208 11.6683 11.6683 13.0208 10 13.0208C8.33161 13.0208 6.97914 11.6683 6.97914 10Z"
        fill="currentColor"
      />
    </svg>
  );
}

function getSyncActivityTimestamp(time: string) {
  const normalized = time.replace(" ", "T").replace(/\+00$/, "Z");
  const parsed = Date.parse(normalized);

  return Number.isNaN(parsed) ? 0 : parsed;
}

function getProviderIcon(provider: string): {src: string; invertOnDark?: boolean} | null {
  const p = provider.trim().toLowerCase();

  const match = getProviderByName(p);
  if (!match) return null;

  const image = getProviderImage(match, provider);
  return image ? {src: image, invertOnDark: match.invertOnDark} : null;
}

function matchesSyncTag(item: SyncActivityItem, tag: SyncActivityTag) {
  if (tag === "all") return true;
  if (tag === "completed") return item.status === "success";
  if (tag === "issues") return item.status === "warning" || item.status === "error";
  return item.status === tag;
}

function matchesSyncQuery(item: SyncActivityItem, rawQuery: string) {
  const query = rawQuery.trim().toLowerCase();
  if (!query) return true;

  return [
    item.provider,
    item.account,
    item.summary,
    item.details,
    item.items,
    item.duration,
    formatCompactTimeRelative(item.time),
  ].some((value) => value.toLowerCase().includes(query));
}

function formatCompactTimeRelative(time: string) {
  const timestamp = getSyncActivityTimestamp(time);
  if (!timestamp) return "Unknown";

  const diffSeconds = Math.max(0, Math.floor((Date.now() - timestamp) / 1000));
  if (diffSeconds < 60) return "Just now";

  const diffMinutes = Math.floor(diffSeconds / 60);
  if (diffMinutes < 60) return `${diffMinutes}m ago`;

  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `${diffHours}h ago`;

  return `${Math.floor(diffHours / 24)}d ago`;
}

export function SyncActivitySection({initialActivity}: {initialActivity: SyncActivityItem[]}) {
  const [activityCollapsed, setActivityCollapsed] = useState(false);
  const [selectedTag, setSelectedTag] = useState<SyncActivityTag>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const filteredActivity = useMemo(
    () =>
      initialActivity.filter(
        (item) => matchesSyncTag(item, selectedTag) && matchesSyncQuery(item, searchQuery),
      ),
    [initialActivity, searchQuery, selectedTag],
  );
  const totalCount = filteredActivity.length;
  const visibleActivity = filteredActivity.slice(0, OVERVIEW_ROW_LIMIT);
  const hasMoreActivity = totalCount > OVERVIEW_ROW_LIMIT;

  return (
    <div className="space-y-4">
      <h4 className="text-base font-[550]">
        <button
          type="button"
          onClick={() => setActivityCollapsed((v) => !v)}
          aria-expanded={!activityCollapsed}
          className="text-foreground/95 group hit-area-5 [&>svg]:text-muted-foreground relative inline-flex cursor-pointer items-center">
          <motion.svg
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className={cn(
              "absolute top-1/2 left-[-21px] -translate-y-1/2 opacity-0 transition-opacity duration-150 ease-out will-change-transform group-hover:opacity-100",
              activityCollapsed && "opacity-100",
            )}
            style={{transformOrigin: "50% 50%"}}
            initial={false}
            animate={{rotate: activityCollapsed ? 90 : 0}}
            transition={{duration: 0.22, ease: [0.22, 1, 0.36, 1]}}
            aria-hidden>
            <path
              d="M6.80473 3.52859C6.5444 3.26824 6.1224 3.26824 5.862 3.52859C5.60167 3.78894 5.60167 4.21095 5.862 4.4713L9.39067 7.99993L5.862 11.5286C5.60167 11.7889 5.60167 12.2109 5.862 12.4713C6.1224 12.7317 6.5444 12.7317 6.80473 12.4713L10.8047 8.47133C11.0651 8.21093 11.0651 7.78893 10.8047 7.5286L6.80473 3.52859Z"
              fill="currentColor"
            />
          </motion.svg>
          Recent syncs
          <span className="text-muted-foreground/90 ml-1 font-medium tracking-wide">
            ({initialActivity.length})
          </span>
        </button>
      </h4>

      <div className="">
        <motion.div
          initial={false}
          animate={activityCollapsed ? "collapsed" : "expanded"}
          variants={{
            expanded: {height: "auto", opacity: 1},
            collapsed: {height: 0, opacity: 0},
          }}
          transition={{
            height: {duration: 0.2, ease: [0.22, 1, 0.36, 1]},
            opacity: {duration: 0.12, ease: [0.22, 1, 0.36, 1]},
          }}
          className={cn(
            activityCollapsed ? "pointer-events-none overflow-hidden" : "overflow-visible",
          )}>
          <div className="pt-0.5">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <Tabs
                value={selectedTag}
                onValueChange={(value) => setSelectedTag(value as SyncActivityTag)}>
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

              <InputGroup className="w-full max-w-[320px]">
                <InputGroupInput
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  aria-label="Search recent syncs"
                  placeholder="Search recent syncs"
                  type="search"
                  autoComplete="off"
                />
                <InputGroupAddon>
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 16 16"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg">
                    <path
                      d="M13.3333 13.3333L10.751 10.751M10.751 10.751C11.6257 9.87633 12.1667 8.668 12.1667 7.33333C12.1667 4.66396 10.0027 2.5 7.33333 2.5C4.66396 2.5 2.5 4.66396 2.5 7.33333C2.5 10.0027 4.66396 12.1667 7.33333 12.1667C8.668 12.1667 9.87633 11.6257 10.751 10.751Z"
                      stroke="currentColor"
                      strokeWidth="1"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </InputGroupAddon>
              </InputGroup>
            </div>

            {totalCount === 0 ? (
              <p className="text-muted-foreground py-8 text-center text-sm">
                {initialActivity.length === 0
                  ? "No recent syncs yet"
                  : "No recent syncs match your filters."}
              </p>
            ) : null}

            <div>
              {visibleActivity.map((item) => (
                <SyncActivityRow key={item.id} item={item} />
              ))}
            </div>

            {hasMoreActivity ? (
              <div className="flex justify-center pt-3">
                <Button type="button" variant="ghost" size="sm">
                  Show more
                </Button>
              </div>
            ) : null}
          </div>
        </motion.div>
      </div>
    </div>
  );
}

export function SyncActivityRow({
  item,
  showProviderIcon = true,
}: {
  item: SyncActivityItem;
  showProviderIcon?: boolean;
}) {
  const providerIcon = getProviderIcon(item.provider);
  const itemLabelMatch = item.items.match(/^([\d,]+)\s+(.+)$/);
  const itemCount = itemLabelMatch?.[1] ?? "";
  const itemLabel = itemLabelMatch?.[2] ?? item.items;
  const href =
    item.status === "needs-review" ? `/sync/reviews/${item.id}` : `/sync/activity/${item.id}`;
  const connectionLabel = [item.provider, item.account].filter(Boolean).join(" ");
  const rowLabel = `${connectionLabel}: ${item.summary}. ${item.items}. ${formatCompactTimeRelative(item.time)}`;

  return (
    <div
      className={cn(
        "border-border/80 hover:bg-muted/80 focus-within:bg-muted/80 relative -mx-4 grid min-h-10 grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 border-b px-4 transition-none! last:border-b-0 sm:grid-cols-[minmax(0,1fr)_8rem_5rem]",
        item.status === "needs-review" ? "py-2" : "py-2.5",
      )}>
      <Link
        href={href}
        aria-label={rowLabel}
        className="focus-visible:ring-ring absolute inset-0 outline-none focus-visible:ring-2 focus-visible:ring-inset"
      />

      <div className="pointer-events-none col-start-1 row-start-1 flex min-w-0 items-center gap-3">
        {showProviderIcon ? (
          providerIcon ? (
            <Image
              src={providerIcon.src}
              alt=""
              width={20}
              height={20}
              className={cn("shrink-0", providerIcon.invertOnDark && "dark:invert")}
            />
          ) : (
            <div className="size-5 shrink-0" aria-hidden />
          )
        ) : null}

        <ActivityStatusIcon status={item.status} />

        <div className="flex min-w-0 items-center gap-1.5 text-sm">
          <span className="text-foreground truncate font-medium">{item.provider}</span>
          {item.account ? (
            <span className="text-muted-foreground truncate">{item.account}</span>
          ) : null}
        </div>
      </div>

      <span
        className={cn(
          "text-muted-foreground pointer-events-none col-start-1 row-start-2 grid w-32 grid-cols-[4rem_minmax(0,1fr)] gap-x-1 text-sm sm:col-start-2 sm:row-start-1 sm:ml-0 sm:w-full",
          showProviderIcon ? "ml-14" : "ml-8",
        )}>
        <span className="text-right tabular-nums">{itemCount}</span>
        <span className="truncate">{itemLabel}</span>
      </span>

      {item.status === "needs-review" ? (
        <Button
          variant="outline"
          size="xs"
          className="text-sm!"
          render={
            <Link
              href={href}
              aria-label={`Review ${item.provider} ${item.account}`}
              className="relative z-10 col-start-2 row-start-1 justify-self-end sm:col-start-3"
            />
          }>
          Review
        </Button>
      ) : (
        <span className="text-muted-foreground pointer-events-none col-start-2 row-start-1 shrink-0 text-right text-sm tabular-nums sm:col-start-3">
          {formatCompactTimeRelative(item.time)}
        </span>
      )}
    </div>
  );
}

function ActivityStatusIcon({status}: {status: SyncActivityStatus}) {
  if (status === "success") {
    return <SuccessCheckIcon className="text-success size-5 shrink-0" aria-hidden />;
  }

  if (status === "running") {
    return (
      <CircularSpinnerIcon
        className="text-info size-5 shrink-0 motion-safe:animate-spin"
        aria-hidden
      />
    );
  }

  if (status === "needs-review") {
    return <NeedsReviewIcon className="text-highlight size-5 shrink-0" aria-hidden />;
  }

  if (status === "warning") {
    return <TriangleAlertIcon className="text-warning size-5 shrink-0" aria-hidden />;
  }

  return <CircleXIcon className="text-destructive size-5 shrink-0" aria-hidden />;
}
