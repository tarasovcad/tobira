export const SyncStatsSkeleton = () => {
  return (
    <div className="border-border mt-4 flex items-center gap-5.5 border-t pt-4">
      <StatSkeleton maxWidth={152.93} />
      <div className="bg-border h-7 w-px" aria-hidden />
      <StatSkeleton maxWidth={107.09} />
      <div className="bg-border h-7 w-px" aria-hidden />
      <StatSkeleton maxWidth={70.65} />
      <div className="bg-border h-7 w-px" aria-hidden />
      <StatSkeleton maxWidth={108.46} />
    </div>
  );
};

export const SyncStats = ({userId}: {userId: string}) => {
  void userId;

  return (
    <div className="border-border mt-4 flex items-center gap-5.5 border-t pt-4">
      <Stat label="Connections" value="8" />
      <div className="bg-border h-7 w-px" aria-hidden />
      <Stat label="Awaiting review" value="12" />
      <div className="bg-border h-7 w-px" aria-hidden />
      <Stat label="Imported" value="1,247" />
      <div className="bg-border h-7 w-px" aria-hidden />
      <Stat label="Issues" value="3" />
    </div>
  );
};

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

function StatSkeleton({maxWidth = 120}: {maxWidth?: number}) {
  return (
    <div className="flex flex-col gap-1" style={{width: maxWidth}}>
      <div className="bg-muted h-4.5 w-full animate-pulse rounded" />
      <div className="bg-muted h-4.5 w-10 animate-pulse rounded" />
    </div>
  );
}
