import type {Metadata} from "next";
import Image from "next/image";
import {notFound} from "next/navigation";
import {CenteredPageLayout} from "@/components/ui/app/page/CenteredPageLayout";
import {PageHeader} from "@/components/ui/app/page/PageHeader";
import {cn} from "@/lib/utils";
import {getProviderByName, getProviderImage, getProviderSlug} from "../../../_lib/sync-providers";
import {ReviewBookmarksSection} from "./ReviewBookmarksSection";
import {ReviewStats} from "./ReviewStats";

const reviewDescription =
  "Review the items synced from this account and choose what to add to your library. Nothing is added until you approve it.";

type ReviewPageProps = {
  params: Promise<{provider: string; accountId: string}>;
};

function resolveReviewProvider(providerSlug: string) {
  const provider = getProviderByName(providerSlug);
  if (!provider) return null;

  const normalizedSlug = providerSlug.trim().toLowerCase();
  const displayName =
    [provider.name, ...(provider.aliases ?? [])].find(
      (name) => getProviderSlug(name) === normalizedSlug,
    ) ?? provider.name;

  return {
    displayName,
    image: getProviderImage(provider, displayName),
    invertOnDark: provider.invertOnDark,
  };
}

export async function generateMetadata({params}: ReviewPageProps): Promise<Metadata> {
  const {provider: providerSlug} = await params;
  const provider = resolveReviewProvider(providerSlug);

  if (!provider) {
    return {
      title: "Review sync items – Tobira",
      description: "Review items from a connected sync account before adding them to Tobira.",
    };
  }

  return {
    title: `Review ${provider.displayName} bookmarks – Tobira`,
    description: `Review bookmarks from ${provider.displayName} before adding them to your Tobira library.`,
  };
}

export default async function SyncReviewPage({params}: ReviewPageProps) {
  const {provider: providerSlug} = await params;
  const provider = resolveReviewProvider(providerSlug);

  if (!provider) notFound();

  return (
    <CenteredPageLayout viewportProps={{tabIndex: -1}} className="px-4">
      <div>
        <ReviewPageHeader provider={provider} />
        <ReviewStats />
        <ReviewBookmarksSection />
      </div>
    </CenteredPageLayout>
  );
}

type ReviewProvider = NonNullable<ReturnType<typeof resolveReviewProvider>>;

function ReviewPageHeader({provider}: {provider: ReviewProvider}) {
  return (
    <PageHeader
      title={
        <span className="inline-flex flex-wrap items-center gap-1.5">
          <span>Review</span>
          <span className="bg-background inline-flex items-center gap-1 rounded-full border px-1.5 py-px text-lg">
            {provider.image ? (
              <Image
                src={provider.image}
                alt=""
                width={20}
                height={20}
                className={cn("size-5 shrink-0", provider.invertOnDark && "dark:invert")}
              />
            ) : null}
            <span>{provider.displayName}</span>
          </span>
          <span>bookmarks</span>
        </span>
      }
      description={reviewDescription}
    />
  );
}
