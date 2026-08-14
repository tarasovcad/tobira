import {FAKE_CONNECTED_ACCOUNTS} from "../_lib/connected-accounts";
import {ConnectedAccountsSection} from "./ConnectedAccountsSection";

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

export const ConnectedAccountsDataWrapper = ({userId}: {userId: string}) => {
  void userId;

  return <ConnectedAccountsSection initialAccounts={FAKE_CONNECTED_ACCOUNTS} />;
};
