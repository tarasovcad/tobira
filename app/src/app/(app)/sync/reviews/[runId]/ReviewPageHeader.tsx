import Image from "next/image";
import {PageHeader} from "@/components/ui/app/page/PageHeader";
import {cn} from "@/lib/utils";

const reviewDescription =
  "Review the items synced from this account and choose what to add to your library. Nothing is added until you approve it.";

type ReviewProvider = {
  displayName: string;
  image: string | null;
  invertOnDark?: boolean;
};

export function ReviewPageHeader({provider}: {provider: ReviewProvider}) {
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
