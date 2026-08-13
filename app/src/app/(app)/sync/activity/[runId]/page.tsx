import type {Metadata} from "next";
import {CenteredPageLayout} from "@/components/ui/app/page/CenteredPageLayout";
import {ActivityRunClient} from "./ActivityRunClient";
import {fakeActivityRun} from "./activity-data";

export const metadata: Metadata = {
  title: "Chrome sync activity – Tobira",
  description: "Follow a Chrome bookmark sync run and review its results.",
};

export default async function SyncActivityPage({params}: {params: Promise<{runId: string}>}) {
  const {runId} = await params;

  return (
    <CenteredPageLayout viewportProps={{tabIndex: -1}} className="px-4">
      <ActivityRunClient run={{...fakeActivityRun, id: runId}} />
    </CenteredPageLayout>
  );
}
