import {SyncActivitySection, type SyncActivityItem} from "./SyncActivitySection";

export const SyncActivitySkeleton = () => {
  return (
    <div className="divide-border divide-y">
      {Array.from({length: 6}).map((_, i) => (
        <div key={i} className="flex items-center gap-3 py-4">
          <div className="bg-muted size-5 animate-pulse rounded-full" />
          <div className="bg-muted size-5 animate-pulse rounded-full" />
          <div className="flex flex-1 flex-col gap-1.5">
            <div className="bg-muted h-4 w-48 animate-pulse rounded" />
          </div>
          <div className="bg-muted h-4 w-16 animate-pulse rounded" />
        </div>
      ))}
    </div>
  );
};

export const SyncActivityDataWrapper = ({userId}: {userId: string}) => {
  void userId;

  return <SyncActivitySection initialActivity={getFakeSyncActivity()} />;
};

function getFakeSyncActivity(): SyncActivityItem[] {
  const now = Date.now();
  const minutesAgo = (minutes: number) => new Date(now - minutes * 60_000).toISOString();

  return [
    {
      id: "fake_sync_1",
      accountId: "acc_2",
      provider: "YouTube",
      account: "Tech & Manga Library",
      status: "running",
      time: minutesAgo(2),
      duration: "Live",
      items: "486 checked",
      summary: "Sync in progress",
      details: "Scanning and importing items. New items will appear as the run continues.",
      color: "#FF0000",
    },
    {
      id: "fake_sync_2",
      accountId: "acc_1",
      provider: "X",
      account: "@alex_design",
      status: "success",
      time: minutesAgo(12),
      duration: "1m 24s",
      items: "128 imported",
      summary: "Import completed",
      details: "128 items imported, 14 duplicates skipped.",
      color: "#000000",
    },
    {
      id: "fake_sync_3",
      accountId: "acc_3",
      provider: "Reddit",
      account: "u/curious_reader",
      status: "warning",
      time: minutesAgo(47),
      duration: "42s",
      items: "31 imported",
      summary: "Partial import",
      details: "31 items imported, 3 skipped, 2 failed.",
      color: "#FF4500",
    },
    {
      id: "fake_sync_4",
      accountId: "acc_4",
      provider: "Chrome",
      account: "Bookmarks",
      status: "success",
      time: minutesAgo(95),
      duration: "18s",
      items: "64 imported",
      summary: "Import completed",
      details: "64 items imported, 7 duplicates skipped.",
      color: "#4285F4",
    },
    {
      id: "fake_sync_5",
      accountId: "acc_7",
      provider: "Pinterest",
      account: "@ui_design_inspiration",
      status: "error",
      time: minutesAgo(180),
      duration: "9s",
      items: "12 failed",
      summary: "Sync failed",
      details: "The connection expired. Reconnect Pinterest and try the sync again.",
      color: "#E60023",
    },
    {
      id: "fake_sync_6",
      accountId: "acc_6",
      provider: "Dribbble",
      account: "sarah_illustrations",
      status: "success",
      time: minutesAgo(310),
      duration: "36s",
      items: "86 imported",
      summary: "Import completed",
      details: "86 items imported, 11 duplicates skipped.",
      color: "#EA4C89",
    },
    {
      id: "fake_sync_7",
      accountId: "acc_5",
      provider: "Arc",
      account: "Current open tabs",
      status: "success",
      time: minutesAgo(1_500),
      duration: "54s",
      items: "214 imported",
      summary: "Import completed",
      details: "214 items imported, 28 duplicates skipped.",
      color: "#4285F4",
    },
    {
      id: "fake_sync_8",
      accountId: "acc_2",
      provider: "YouTube",
      account: "Tech & Manga Library",
      status: "error",
      time: minutesAgo(1_640),
      duration: "4s",
      items: "0 imported",
      summary: "Sync cancelled",
      details: "The sync run was cancelled before it completed.",
      color: "#FF0000",
    },
    {
      id: "fake_sync_9",
      accountId: "acc_8",
      provider: "Firefox",
      account: "Bookmarks",
      status: "success",
      time: minutesAgo(3_100),
      duration: "1m 08s",
      items: "342 imported",
      summary: "Import completed",
      details: "342 items imported, 39 duplicates skipped.",
      color: "#4285F4",
    },
    {
      id: "fake_sync_10",
      accountId: "acc_1",
      provider: "X",
      account: "@alex_design",
      status: "warning",
      time: minutesAgo(4_700),
      duration: "1m 12s",
      items: "97 imported",
      summary: "Partial import",
      details: "97 items imported, 8 skipped, 1 failed.",
      color: "#000000",
    },
    {
      id: "fake_sync_11",
      accountId: "acc_10",
      provider: "Safari",
      account: "Reading List",
      status: "success",
      time: minutesAgo(6_200),
      duration: "27s",
      items: "53 imported",
      summary: "Import completed",
      details: "53 items imported, 6 duplicates skipped.",
      color: "#4285F4",
    },
    {
      id: "fake_sync_12",
      accountId: "acc_3",
      provider: "Reddit",
      account: "u/curious_reader",
      status: "error",
      time: minutesAgo(8_800),
      duration: "15s",
      items: "6 failed",
      summary: "Sync failed",
      details: "Reddit temporarily rejected the request. Try again in a few minutes.",
      color: "#FF4500",
    },
  ];
}
