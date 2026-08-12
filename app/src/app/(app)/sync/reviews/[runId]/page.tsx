import type {Metadata} from "next";
import {CenteredPageLayout} from "@/components/ui/app/page/CenteredPageLayout";
import {getCurrentUserId} from "@/lib/auth/session";
import {getProviderByName, getProviderImage, getProviderSlug} from "../../_lib/sync-providers";
import {ReviewBookmarksSection} from "./ReviewBookmarksSection";
import {ReviewPageHeader} from "./ReviewPageHeader";

function resolveReviewProvider(providerName: string) {
  const provider = getProviderByName(providerName);
  if (!provider) return null;

  const normalizedName = providerName.trim().toLowerCase();
  const displayName =
    [provider.name, ...(provider.aliases ?? [])].find(
      (name) => getProviderSlug(name) === normalizedName,
    ) ?? provider.name;

  return {
    displayName,
    image: getProviderImage(provider, displayName),
    invertOnDark: provider.invertOnDark,
  };
}

const fakeReviewProvider = resolveReviewProvider("chrome")!;

export function generateMetadata(): Metadata {
  return {
    title: `Review ${fakeReviewProvider.displayName} bookmarks – Tobira`,
    description: `Review bookmarks from ${fakeReviewProvider.displayName} before adding them to your Tobira library.`,
  };
}

export default async function SyncReviewPage() {
  const userId = await getCurrentUserId();

  return (
    <CenteredPageLayout viewportProps={{tabIndex: -1}} className="px-4">
      <div>
        <ReviewPageHeader provider={fakeReviewProvider} />
        <ReviewBookmarksSection userId={userId ?? undefined} />
      </div>
    </CenteredPageLayout>
  );
}
