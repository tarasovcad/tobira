import NumberFlow from "@number-flow/react";

export function ReviewStats({
  selectedCount,
  totalCount,
  unavailableCount,
}: {
  selectedCount: number;
  totalCount: number;
  unavailableCount: number;
}) {
  const notImportingCount = Math.max(totalCount - unavailableCount - selectedCount, 0);

  return (
    <section className="border-border mt-4 border-t pt-4" aria-label="Bookmark import summary">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-muted-foreground text-xs font-medium tracking-wide uppercase">
            WILL BE IMPORTED INTO TOBIRA
          </p>
          <p className="text-foreground/95 text-[22px] font-[550] tracking-tight tabular-nums">
            <NumberFlow value={selectedCount} /> {selectedCount === 1 ? "bookmark" : "bookmarks"}
          </p>
        </div>
        <Legend
          selectedCount={selectedCount}
          notImportingCount={notImportingCount}
          unavailableCount={unavailableCount}
        />
      </div>
      <SelectionBar
        selectedCount={selectedCount}
        notImportingCount={notImportingCount}
        unavailableCount={unavailableCount}
        totalCount={totalCount}
      />
    </section>
  );
}

function SelectionBar({
  selectedCount,
  notImportingCount,
  unavailableCount,
  totalCount,
}: {
  selectedCount: number;
  notImportingCount: number;
  unavailableCount: number;
  totalCount: number;
}) {
  const barTotal = Math.max(totalCount, 1);

  return (
    <div
      className="bg-muted mt-3 flex h-2.5 w-full overflow-hidden rounded-full"
      role="img"
      aria-label={`${selectedCount} selected, ${notImportingCount} not importing, and ${unavailableCount} can't be imported`}>
      <div
        className="bg-highlight h-full transition-[width] duration-300 ease-out"
        style={{width: `${(selectedCount / barTotal) * 100}%`}}
        aria-hidden
      />
      <div
        className="bg-muted-foreground/35 h-full transition-[width] duration-300 ease-out"
        style={{width: `${(notImportingCount / barTotal) * 100}%`}}
        aria-hidden
      />
      <div
        className="bg-destructive/75 h-full transition-[width] duration-300 ease-out"
        style={{width: `${(unavailableCount / barTotal) * 100}%`}}
        aria-hidden
      />
    </div>
  );
}

function Legend({
  selectedCount,
  notImportingCount,
  unavailableCount,
}: {
  selectedCount: number;
  notImportingCount: number;
  unavailableCount: number;
}) {
  return (
    <div className="flex flex-wrap justify-end gap-x-4 gap-y-2 tabular-nums">
      <div className="flex items-center gap-2 text-[13px]">
        <span className="bg-highlight size-2" aria-hidden />
        <span className="text-muted-foreground">
          <NumberFlow value={selectedCount} /> selected
        </span>
      </div>
      <div className="flex items-center gap-2 text-[13px]">
        <span className="bg-muted-foreground/35 size-2" aria-hidden />
        <span className="text-muted-foreground">
          <NumberFlow value={notImportingCount} /> not importing
        </span>
      </div>
      <div className="flex items-center gap-2 text-[13px]">
        <span className="bg-destructive/75 size-2" aria-hidden />
        <span className="text-muted-foreground">
          <NumberFlow value={unavailableCount} /> can&apos;t be imported
        </span>
      </div>
    </div>
  );
}
