"use client";

import {useEffect, useState} from "react";
import {SearchIcon} from "lucide-react";
import Spinner from "@/components/ui/app/spinner";
import {Button} from "@/components/ui/coss/button";
import {
  Combobox,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ComboboxPopup,
  ComboboxTrigger,
  ComboboxValue,
} from "@/components/ui/coss/combobox";
import {Select, SelectButton} from "@/components/ui/coss/select";
import {useCollectionPickerQuery} from "./use-collection-picker-query";

type CollectionOption = {
  label: string;
  value: string;
  color: {hex: string; opacity: number} | null;
};

export type CollectionComboboxProps = {
  userId?: string;
  value?: string | null;
  onValueChange: (value: string | null) => void;
  onAddNewCollection?: () => void;
  enabled?: boolean;
  disabled?: boolean;
  placeholder?: string;
  searchPlaceholder?: string;
};

export function CollectionCombobox({
  userId,
  value,
  onValueChange,
  onAddNewCollection,
  enabled = true,
  disabled = false,
  placeholder = "Select a collection",
  searchPlaceholder = "Search collections...",
}: CollectionComboboxProps) {
  const [search, setSearch] = useState("");
  const [scrollRoot, setScrollRoot] = useState<HTMLDivElement | null>(null);
  const [bottomSentinel, setBottomSentinel] = useState<HTMLDivElement | null>(null);
  const collectionPicker = useCollectionPickerQuery({
    userId,
    enabled: enabled && !disabled,
    search,
    selectedCollectionId: value,
  });
  const {fetchNextPage, hasNextPage, isFetchingNextPage} = collectionPicker;

  useEffect(() => {
    const viewport = scrollRoot?.querySelector('[data-slot="scroll-area-viewport"]');

    if (!viewport || !bottomSentinel) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && hasNextPage && !isFetchingNextPage) {
          void fetchNextPage();
        }
      },
      {root: viewport, rootMargin: "120px 0px"},
    );

    observer.observe(bottomSentinel);
    return () => observer.disconnect();
  }, [bottomSentinel, fetchNextPage, hasNextPage, isFetchingNextPage, scrollRoot]);

  const items: CollectionOption[] = collectionPicker.collections.map((collection) => ({
    label: collection.name,
    value: collection.id,
    color: collection.color,
  }));
  const selectedCollection = collectionPicker.selectedCollection;
  const selectedItem =
    items.find((item) => item.value === value) ??
    (selectedCollection && selectedCollection.id === value
      ? {
          label: selectedCollection.name,
          value: selectedCollection.id,
          color: selectedCollection.color,
        }
      : null);

  return (
    <Combobox
      items={items}
      filter={null}
      inputValue={search}
      disabled={disabled}
      isItemEqualToValue={(item, selectedValue) => item.value === selectedValue.value}
      onInputValueChange={(inputValue, eventDetails) => {
        if (
          eventDetails.reason === "input-change" ||
          eventDetails.reason === "input-clear" ||
          eventDetails.reason === "clear-press"
        ) {
          setSearch(inputValue);
        }
      }}
      onOpenChange={(open) => {
        if (!open) setSearch("");
      }}
      value={selectedItem}
      onValueChange={(item) => {
        onValueChange(item?.value ?? null);
        setSearch("");
      }}>
      <Select>
        <ComboboxTrigger render={<SelectButton />}>
          <ComboboxValue placeholder={placeholder}>
            {(item) =>
              item ? (
                <span className="flex items-center gap-2 p-0.5">
                  <span
                    aria-hidden="true"
                    className="ring-border/70 size-2.5 shrink-0 rounded-full ring-2"
                    style={{
                      backgroundColor: item.color?.hex ?? "#38bdf8",
                      opacity: (item.color?.opacity ?? 100) / 100,
                    }}
                  />
                  <span className="min-w-0 truncate">{item.label}</span>
                </span>
              ) : (
                placeholder
              )
            }
          </ComboboxValue>
        </ComboboxTrigger>
      </Select>
      <ComboboxPopup
        aria-label="Select a collection"
        aria-busy={collectionPicker.isLoading || collectionPicker.isFetchingNextPage || undefined}
        className="w-(--anchor-width)">
        <div className="border-b p-1">
          <div className="p-1 pb-0">
            <ComboboxInput
              className="rounded-md before:rounded-[calc(var(--radius-md)-1px)]"
              placeholder={searchPlaceholder}
              showTrigger={false}
              startAddon={<SearchIcon className="size-4" />}
            />
          </div>

          {onAddNewCollection ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="mt-2 w-full justify-start px-4 font-normal"
              onClick={onAddNewCollection}>
              <svg
                width="16"
                height="16"
                viewBox="0 0 16 16"
                fill="none"
                xmlns="http://www.w3.org/2000/svg">
                <path
                  fillRule="evenodd"
                  clipRule="evenodd"
                  d="M8 3C8.30683 3 8.55556 3.24873 8.55556 3.55556V7.44444H12.4444C12.7513 7.44444 13 7.69317 13 8C13 8.30683 12.7513 8.55556 12.4444 8.55556H8.55556V12.4444C8.55556 12.7513 8.30683 13 8 13C7.69317 13 7.44444 12.7513 7.44444 12.4444V8.55556H3.55556C3.24873 8.55556 3 8.30683 3 8C3 7.69317 3.24873 7.44444 3.55556 7.44444H7.44444V3.55556C7.44444 3.24873 7.69317 3 8 3Z"
                  fill="currentColor"
                  stroke="currentColor"
                  strokeWidth="0.5"
                />
              </svg>
              Add new collection
            </Button>
          ) : null}
        </div>
        <ComboboxEmpty className="not-empty:py-6">
          {collectionPicker.isLoading ? (
            <span className="flex items-center justify-center gap-2">
              <Spinner className="size-4 animate-spin" />
              Loading collections...
            </span>
          ) : collectionPicker.isError ? (
            "Could not load collections"
          ) : (
            "No collections found"
          )}
        </ComboboxEmpty>
        <ComboboxList
          scrollAreaRef={setScrollRoot}
          footer={
            <>
              {collectionPicker.isFetchingNextPage ? (
                <div className="text-muted-foreground flex items-center justify-center gap-2 px-3 py-2 pb-4 text-sm">
                  <Spinner className="size-4 animate-spin" />
                  Loading more...
                </div>
              ) : null}
              <div ref={setBottomSentinel} aria-hidden className="h-px" />
            </>
          }>
          {(item) => (
            <ComboboxItem key={item.value} value={item}>
              <span className="flex min-w-0 items-center gap-2 pl-0.5">
                <span
                  aria-hidden="true"
                  className="ring-border/70 size-2.5 shrink-0 rounded-full ring-2"
                  style={{
                    backgroundColor: item.color?.hex ?? "#38bdf8",
                    opacity: (item.color?.opacity ?? 100) / 100,
                  }}
                />
                <span className="min-w-0 truncate">{item.label}</span>
              </span>
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxPopup>
    </Combobox>
  );
}
