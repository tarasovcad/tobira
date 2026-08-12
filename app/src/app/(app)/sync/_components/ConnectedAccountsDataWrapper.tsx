import {ConnectedAccountsSection, type ConnectedAccount} from "./ConnectedAccountsSection";

export const ConnectedAccountsSkeleton = () => {
  return (
    <div className="mb-16 space-y-4">
      <div className="divide-border divide-y">
        {Array.from({length: 4}).map((_, i) => (
          <div key={i} className="flex items-center gap-3 py-3">
            <div className="bg-muted size-[18px] animate-pulse rounded-full" />
            <div className="flex flex-1 flex-col gap-1.5">
              <div className="bg-muted h-4 w-32 animate-pulse rounded" />
            </div>
            <div className="bg-muted hidden h-5 w-20 animate-pulse rounded-full sm:block" />
            <div className="bg-muted hidden h-4 w-20 animate-pulse rounded md:block" />
            <div className="bg-muted hidden h-4 w-20 animate-pulse rounded lg:block" />
            <div className="bg-muted h-7 w-20 animate-pulse rounded" />
          </div>
        ))}
      </div>
    </div>
  );
};

export const FAKE_CONNECTED_ACCOUNTS: ConnectedAccount[] = [
  {
    id: "acc_1",
    provider: "X",
    account: "@alex_design",
    mode: "automatic",
    lastSync: "12m ago",
    itemsImported: 1247,
  },
  {
    id: "acc_2",
    provider: "YouTube",
    account: "Tech & Manga Library",
    mode: "automatic",
    lastSync: "Just now",
    itemsImported: 384,
  },
  {
    id: "acc_3",
    provider: "Reddit",
    account: "u/curious_reader",
    mode: "automatic",
    lastSync: "3d ago",
    itemsImported: 92,
  },
  {
    id: "acc_4",
    provider: "Chrome",
    account: "Bookmarks",
    mode: "automatic",
    lastSync: "1h ago",
    itemsImported: 3412,
  },
  {
    id: "acc_5",
    provider: "Arc",
    account: "Current open tabs",
    mode: "once",
    lastSync: "4h ago",
    itemsImported: 890,
  },
  {
    id: "acc_6",
    provider: "Dribbble",
    account: "sarah_illustrations",
    mode: "once",
    lastSync: "5h ago",
    itemsImported: 320,
  },
  {
    id: "acc_7",
    provider: "Pinterest",
    account: "@ui_design_inspiration",
    mode: "automatic",
    lastSync: "5d ago",
    itemsImported: 2105,
  },
  {
    id: "acc_8",
    provider: "Firefox",
    account: "Bookmarks",
    mode: "automatic",
    lastSync: "Yesterday",
    itemsImported: 1540,
  },
  {
    id: "acc_9",
    provider: "Dia",
    account: "Tab groups",
    mode: "once",
    lastSync: "2d ago",
    itemsImported: 145,
  },
  {
    id: "acc_10",
    provider: "Safari",
    account: "Reading List",
    mode: "automatic",
    lastSync: "6d ago",
    itemsImported: 620,
  },
];

export const ConnectedAccountsDataWrapper = ({userId}: {userId: string}) => {
  void userId;

  return <ConnectedAccountsSection initialAccounts={FAKE_CONNECTED_ACCOUNTS} />;
};
