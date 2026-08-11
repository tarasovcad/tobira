import type {Metadata} from "next";
import {notFound} from "next/navigation";
import {CenteredPageLayout} from "@/components/ui/app/page/CenteredPageLayout";
import {getCurrentUserId} from "@/lib/auth/session";
import {getProviderByName, getProviderImage, getProviderSlug} from "../../../_lib/sync-providers";
import {ReviewBookmarksSection} from "./ReviewBookmarksSection";
import {ReviewPageHeader} from "./ReviewPageHeader";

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
  const [{provider: providerSlug}, userId] = await Promise.all([params, getCurrentUserId()]);
  const provider = resolveReviewProvider(providerSlug);

  if (!provider) notFound();

  return (
    <CenteredPageLayout viewportProps={{tabIndex: -1}} className="px-4">
      <div>
        <ReviewPageHeader provider={provider} />
        <ReviewBookmarksSection userId={userId ?? undefined} />
      </div>
    </CenteredPageLayout>
  );
}
