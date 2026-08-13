"use client";

import Link from "next/link";
import {CenteredPageLayout} from "@/components/ui/app/page/CenteredPageLayout";
import {Button} from "@/components/ui/coss/button";

export default function SyncActivityError({reset}: {reset: () => void}) {
  return (
    <CenteredPageLayout viewportProps={{tabIndex: -1}} className="px-4">
      <div className="mx-auto flex max-w-md flex-col items-center py-24 text-center">
        <div className="bg-destructive/10 text-destructive grid size-10 place-items-center rounded-full">
          <span aria-hidden="true">!</span>
        </div>
        <h1 className="text-foreground mt-4 text-xl font-[550]">
          Couldn&apos;t load this sync run
        </h1>
        <p className="text-muted-foreground mt-1 text-sm">
          The activity may be temporarily unavailable. Try loading it again.
        </p>
        <div className="mt-5 flex gap-2">
          <Button variant="outline" render={<Link href="/sync" />}>
            Back to Sync
          </Button>
          <Button onClick={reset}>Try again</Button>
        </div>
      </div>
    </CenteredPageLayout>
  );
}
