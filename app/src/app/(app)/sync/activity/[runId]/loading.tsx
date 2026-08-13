import {CenteredPageLayout} from "@/components/ui/app/page/CenteredPageLayout";

export default function SyncActivityLoading() {
  return (
    <CenteredPageLayout viewportProps={{tabIndex: -1}} className="px-4">
      <div className="animate-pulse pb-16" aria-label="Loading sync activity">
        <div className="bg-muted mb-6 h-7 w-28 rounded-md" />
        <div className="flex items-start justify-between gap-4">
          <div className="flex flex-col gap-2">
            <div className="bg-muted h-7 w-64 rounded-md" />
            <div className="bg-muted h-4 w-52 rounded-md" />
          </div>
          <div className="bg-muted h-6 w-20 rounded-md" />
        </div>
        <div className="mt-5 border-t pt-4">
          <div className="bg-muted h-4 w-24 rounded-md" />
          <div className="bg-muted mt-2 h-7 w-80 max-w-full rounded-md" />
          <div className="bg-muted mt-3 h-2.5 w-full rounded-full" />
        </div>
        <div className="mt-10 flex flex-col gap-3">
          {Array.from({length: 7}).map((_, index) => (
            <div key={index} className="bg-muted h-12 rounded-md" />
          ))}
        </div>
      </div>
    </CenteredPageLayout>
  );
}
