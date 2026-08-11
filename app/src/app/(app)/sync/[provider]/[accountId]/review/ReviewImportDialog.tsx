"use client";

import {useRef, type FormEvent} from "react";
import {zodResolver} from "@hookform/resolvers/zod";
import {useQuery} from "@tanstack/react-query";
import {Controller, useForm} from "react-hook-form";
import {z} from "zod";
import {getCollections, type Collection} from "@/app/actions/collections";
import {CollectionCombobox} from "@/components/library/CollectionCombobox";
import {Button} from "@/components/ui/coss/button";
import {
  Dialog,
  DialogClose,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogPanel,
  DialogPopup,
  DialogTitle,
} from "@/components/ui/coss/dialog";
import {Label} from "@/components/ui/coss/label";
import {Skeleton} from "@/components/ui/coss/skeleton";
import {reviewBookmarks, reviewFolders, type ReviewFolder} from "./review-data";

const NO_COLLECTION_VALUE = "none";
const BROWSER_ROOT_FOLDER_LABELS = new Set([
  "bookmarks bar",
  "bookmarks toolbar",
  "mobile bookmarks",
  "other bookmarks",
]);

const importMappingSchema = z.object({
  mappings: z.array(
    z.object({
      folderId: z.string(),
      destination: z.string().min(1),
    }),
  ),
});

type ImportMappingValues = z.infer<typeof importMappingSchema>;

type ImportFolderRow = {
  id: string;
  label: string;
  path: string;
  isBrowserRoot: boolean;
};

type ReviewImportDialogProps = {
  open: boolean;
  selectedIds: Set<string>;
  userId?: string;
  onOpenChange: (open: boolean) => void;
};

export function ReviewImportDialog({
  open,
  selectedIds,
  userId,
  onOpenChange,
}: ReviewImportDialogProps) {
  const folderRows = getImportFolderRows(selectedIds);
  const resetTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const collectionsQuery = useQuery({
    queryKey: ["review-import-collections", userId ?? null],
    queryFn: () => getCollections(userId),
    enabled: open,
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
  });
  const collections = collectionsQuery.data ?? [];
  const mappingValues = {
    mappings: folderRows.map((folder) => ({
      folderId: folder.id,
      destination: getDefaultDestination(folder, collections),
    })),
  };
  const {control, handleSubmit, reset} = useForm<ImportMappingValues>({
    resolver: zodResolver(importMappingSchema),
    defaultValues: mappingValues,
    values: collectionsQuery.data ? mappingValues : undefined,
    resetOptions: {keepDirtyValues: true},
  });

  function handleDialogOpenChange(nextOpen: boolean) {
    if (resetTimeoutRef.current) clearTimeout(resetTimeoutRef.current);
    onOpenChange(nextOpen);

    if (!nextOpen) {
      resetTimeoutRef.current = setTimeout(() => {
        reset({
          mappings: folderRows.map((folder) => ({
            folderId: folder.id,
            destination: getDefaultDestination(folder, collections),
          })),
        });
        resetTimeoutRef.current = null;
      }, 250);
    }
  }

  function submitMappings(event: FormEvent<HTMLFormElement>) {
    void handleSubmit(() => handleDialogOpenChange(false))(event);
  }

  return (
    <Dialog open={open} onOpenChange={handleDialogOpenChange}>
      <DialogPopup className="">
        <form className="contents" onSubmit={submitMappings}>
          <DialogHeader>
            <DialogTitle>Choose collections</DialogTitle>
            <DialogDescription>
              Choose a destination for each folder, or leave it without a collection.
            </DialogDescription>
          </DialogHeader>

          <DialogPanel className="grid grid-cols-[minmax(0,max-content)_minmax(2rem,0.35fr)_minmax(12rem,1.65fr)] gap-x-2 gap-y-3">
            {folderRows.map((folder, index) => (
              <div
                key={folder.id}
                className="col-span-3 grid min-w-0 grid-cols-subgrid items-center">
                <Label
                  htmlFor={`folder-destination-${folder.id}`}
                  className="min-w-0 truncate"
                  title={folder.path}>
                  {folder.label}
                </Label>

                <span className="text-muted-foreground flex justify-center" aria-hidden="true">
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 20 20"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg">
                    <path
                      d="M15 6.66666L18.3333 9.99999L15 13.3333"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M1.66699 10H18.3337"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </span>

                <Controller
                  name={`mappings.${index}.destination`}
                  control={control}
                  render={({field}) => (
                    <div className="min-w-0">
                      {collectionsQuery.isPending ? (
                        <Skeleton className="h-9 rounded-lg sm:h-8" />
                      ) : (
                        <CollectionCombobox
                          id={`folder-destination-${folder.id}`}
                          ariaLabel={`Choose a collection for ${folder.path}`}
                          userId={userId}
                          value={field.value}
                          selectedCollection={findMatchingCollection(folder, collections)}
                          onValueChange={(value) => field.onChange(value ?? NO_COLLECTION_VALUE)}
                          placeholder="Choose a collection"
                          addNewCollectionLabel={`Create "${folder.label}"`}
                          addNewCollectionValue={
                            findMatchingCollection(folder, collections)
                              ? undefined
                              : getCreateDestinationValue(folder.id)
                          }
                          noCollectionOption={{value: NO_COLLECTION_VALUE}}
                        />
                      )}
                    </div>
                  )}
                />
              </div>
            ))}
          </DialogPanel>

          <DialogFooter>
            <DialogClose render={<Button type="button" variant="ghost" />}>Cancel</DialogClose>
            <Button type="submit" disabled={collectionsQuery.isPending}>
              Import bookmarks
            </Button>
          </DialogFooter>
        </form>
      </DialogPopup>
    </Dialog>
  );
}

function getImportFolderRows(selectedIds: Set<string>): ImportFolderRow[] {
  const foldersById = new Map(reviewFolders.map((folder) => [folder.id, folder]));
  const selectedCountByFolderId = new Map<string, number>();

  for (const bookmark of reviewBookmarks) {
    if (!selectedIds.has(bookmark.id)) continue;
    selectedCountByFolderId.set(
      bookmark.folderId,
      (selectedCountByFolderId.get(bookmark.folderId) ?? 0) + 1,
    );
  }

  return reviewFolders.flatMap((folder) => {
    const selectedCount = selectedCountByFolderId.get(folder.id) ?? 0;
    if (selectedCount === 0) return [];

    return [
      {
        id: folder.id,
        label: folder.label,
        path: getFolderPath(folder, foldersById),
        isBrowserRoot:
          folder.parentId === null && BROWSER_ROOT_FOLDER_LABELS.has(folder.label.toLowerCase()),
      },
    ];
  });
}

function getFolderPath(folder: ReviewFolder, foldersById: Map<string, ReviewFolder>): string {
  const labels = [folder.label];
  let parentId = folder.parentId;

  while (parentId) {
    const parent = foldersById.get(parentId);
    if (!parent) break;
    labels.unshift(parent.label);
    parentId = parent.parentId;
  }

  return labels.join(" / ");
}

function getDefaultDestination(folder: ImportFolderRow, collections: Collection[]): string {
  if (folder.isBrowserRoot) return NO_COLLECTION_VALUE;

  const matchingCollection = findMatchingCollection(folder, collections);

  return matchingCollection ? matchingCollection.id : getCreateDestinationValue(folder.id);
}

function findMatchingCollection(folder: ImportFolderRow, collections: Collection[]) {
  return collections.find(
    (collection) => collection.name.trim().toLowerCase() === folder.label.trim().toLowerCase(),
  );
}

function getCreateDestinationValue(folderId: string): string {
  return `create:${folderId}`;
}
