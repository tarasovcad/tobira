import type {Metadata} from "next";
import Image from "next/image";
import {notFound} from "next/navigation";
import {CenteredPageLayout} from "@/components/ui/app/page/CenteredPageLayout";
import {PageHeader} from "@/components/ui/app/page/PageHeader";
import {cn} from "@/lib/utils";
import {FAKE_CONNECTED_ACCOUNTS, getFakeConnectedAccount} from "../../_lib/connected-accounts";
import {getProviderByName, getProviderImage} from "../../_lib/sync-providers";
import {syncModeLabel} from "../../_components/SyncModeTooltipContent";
import {getFakeSyncActivity} from "../../_components/SyncActivityDataWrapper";
import {ConnectionContentSources} from "./ConnectionContentSources";
import {ConnectionRecentSyncs} from "./ConnectionRecentSyncs";

const connectionDescription =
  "Control what this connection imports into Tobira and how it stays in sync.";
const numberFormatter = new Intl.NumberFormat("en-US");

type ConnectionPageProps = {
  params: Promise<{connectionId: string}>;
};

export function generateStaticParams() {
  return FAKE_CONNECTED_ACCOUNTS.map((connection) => ({connectionId: connection.id}));
}

export async function generateMetadata({params}: ConnectionPageProps): Promise<Metadata> {
  const {connectionId} = await params;
  const connection = getFakeConnectedAccount(connectionId);

  if (!connection) {
    return {
      title: "Connection – Tobira",
      description: connectionDescription,
    };
  }

  const connectionName = [connection.provider, connection.account].filter(Boolean).join(" ");

  return {
    title: `${connectionName} connection – Tobira`,
    description: getConnectionDescription(connection.provider, connection.account),
  };
}

export default async function ConnectionPage({params}: ConnectionPageProps) {
  const {connectionId} = await params;
  const connection = getFakeConnectedAccount(connectionId);

  if (!connection) notFound();

  const provider = getProviderByName(connection.provider);
  const providerImage = provider ? getProviderImage(provider, connection.provider) : null;
  const description = getConnectionDescription(connection.provider, connection.account);
  const recentSyncs = getFakeSyncActivity().filter((run) => run.accountId === connection.id);

  return (
    <CenteredPageLayout viewportProps={{tabIndex: -1}} className="px-4">
      <div className="space-y-16">
        <div>
          <PageHeader
            title={
              <span className="inline-flex flex-wrap items-center gap-1.5">
                <span>Manage</span>
                <span className="bg-background inline-flex items-center gap-1 rounded-full border px-1.5 py-px text-lg">
                  {providerImage ? (
                    <Image
                      src={providerImage}
                      alt=""
                      width={20}
                      height={20}
                      className={cn("size-5 shrink-0", provider?.invertOnDark && "dark:invert")}
                    />
                  ) : null}
                  <span>{connection.provider}</span>
                </span>
                <span>connection</span>
              </span>
            }
            description={description}
          />

          <ConnectionStats
            itemsImported={connection.itemsImported}
            lastSync={connection.lastSync}
            mode={syncModeLabel(connection.mode)}
          />
        </div>

        {connection.provider === "Chrome" ? <ConnectionContentSources /> : null}

        <ConnectionRecentSyncs initialSyncs={recentSyncs} />
      </div>
    </CenteredPageLayout>
  );
}

function getConnectionDescription(provider: string, account: string) {
  return account
    ? `Control what Tobira imports from ${account} on ${provider} and how it stays in sync.`
    : `Control what Tobira imports from ${provider} and how it stays in sync.`;
}

function ConnectionStats({
  itemsImported,
  lastSync,
  mode,
}: {
  itemsImported: number;
  lastSync: string;
  mode: string;
}) {
  const stats = [
    {label: "Status", value: "Connected"},
    {label: "Imported items", value: numberFormatter.format(itemsImported)},
    {label: "Last sync", value: lastSync},
    {label: "Sync mode", value: mode},
  ];

  return (
    <section
      className="border-border mt-4 flex flex-wrap items-center gap-5.5 border-t pt-4"
      aria-label="Connection summary">
      {stats.map((stat, index) => (
        <div key={stat.label} className="contents">
          {index > 0 ? <div className="bg-border h-7 w-px" aria-hidden /> : null}
          <Stat label={stat.label} value={stat.value} />
        </div>
      ))}
    </section>
  );
}

function Stat({label, value}: {label: string; value: string}) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-muted-foreground text-[12px] font-medium tracking-wide uppercase">
        {label}
      </span>
      <span className="text-foreground font-mono text-sm font-medium">{value}</span>
    </div>
  );
}
