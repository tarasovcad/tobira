export const reviewTotals = {
  found: 342,
  importing: 304,
  existing: 31,
  unavailable: 7,
};

const segments = [
  {
    label: "Will import",
    value: reviewTotals.importing,
    color: "bg-highlight",
    dotColor: "bg-highlight",
  },
  {
    label: "Already in Tobira",
    value: reviewTotals.existing,
    color: "bg-muted-foreground/35",
    dotColor: "bg-muted-foreground/50",
  },
  {
    label: "Can't import",
    value: reviewTotals.unavailable,
    color: "bg-destructive/75",
    dotColor: "bg-destructive/75",
  },
];

export function ReviewStats() {
  return (
    <section className="border-border mt-4 border-t pt-4" aria-label="Bookmark import summary">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-muted-foreground text-xs font-medium tracking-wide uppercase">
            WILL BE IMPORTED INTO TOBIRA
          </p>
          <p className="text-foreground/95 text-[22px] font-[550] tracking-tight">
            {reviewTotals.importing.toLocaleString()} bookmarks
          </p>
        </div>
        <Legend className="justify-end" />
      </div>
      <SegmentedBar />
    </section>
  );
}

function SegmentedBar() {
  return (
    <div
      className="bg-muted mt-3 flex h-2.5 w-full overflow-hidden rounded-full"
      role="img"
      aria-label={`${reviewTotals.importing} will import, ${reviewTotals.existing} already in Tobira, and ${reviewTotals.unavailable} can't import`}>
      {segments.map((segment) => (
        <div
          key={segment.label}
          className={segment.color}
          style={{width: `${(segment.value / reviewTotals.found) * 100}%`}}
          aria-hidden
        />
      ))}
    </div>
  );
}

function Legend({className = ""}: {className?: string}) {
  return (
    <div className={`flex flex-wrap gap-x-4 gap-y-2 ${className}`}>
      {segments.map((segment) => (
        <div key={segment.label} className="flex items-center gap-2 text-[13px]">
          <span className={`size-2 ${segment.dotColor}`} aria-hidden />
          <span className="text-muted-foreground">{segment.label}</span>
        </div>
      ))}
    </div>
  );
}
