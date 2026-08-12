"use client";

import {useEffect, useState} from "react";
import {useInfiniteQuery, useQuery} from "@tanstack/react-query";
import {getCollectionById, getCollectionsPage} from "@/app/actions/collections";

const COLLECTION_PICKER_PAGE_SIZE = 30;
const COLLECTION_SEARCH_DEBOUNCE_MS = 250;
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export const collectionPickerKeys = {
  pagesRoot: ["collection-picker", "pages"] as const,
  pages: (userId?: string | null, query = "") =>
    ["collection-picker", "pages", userId ?? null, COLLECTION_PICKER_PAGE_SIZE, query] as const,
  selected: (userId?: string | null, collectionId?: string | null) =>
    ["collection-picker", "selected", userId ?? null, collectionId ?? null] as const,
};

export function useCollectionPickerQuery({
  userId,
  enabled,
  search,
  selectedCollectionId,
}: {
  userId?: string;
  enabled: boolean;
  search: string;
  selectedCollectionId?: string | null;
}) {
  const normalizedSearch = search.trim();
  const [debouncedSearch, setDebouncedSearch] = useState(normalizedSearch);
  const canFetch = enabled && !!userId;

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setDebouncedSearch(normalizedSearch);
    }, COLLECTION_SEARCH_DEBOUNCE_MS);

    return () => window.clearTimeout(timeout);
  }, [normalizedSearch]);

  const collectionsQuery = useInfiniteQuery({
    queryKey: collectionPickerKeys.pages(userId, debouncedSearch),
    enabled: canFetch,
    initialPageParam: 0,
    queryFn: ({pageParam}) =>
      getCollectionsPage({
        userId,
        query: debouncedSearch,
        offset: pageParam,
        limit: COLLECTION_PICKER_PAGE_SIZE,
      }),
    getNextPageParam: (lastPage) => lastPage.nextOffset ?? undefined,
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
  });

  const isSearchSettled = normalizedSearch === debouncedSearch;
  const collections = isSearchSettled
    ? (collectionsQuery.data?.pages.flatMap((page) => page.items) ?? [])
    : [];
  const loadedSelectedCollection = collections.find(({id}) => id === selectedCollectionId);
  const hasSelectedCollectionId = UUID_PATTERN.test(selectedCollectionId ?? "");

  const selectedCollectionQuery = useQuery({
    queryKey: collectionPickerKeys.selected(userId, selectedCollectionId),
    enabled: canFetch && hasSelectedCollectionId && loadedSelectedCollection === undefined,
    queryFn: () => {
      if (!selectedCollectionId) return null;
      return getCollectionById(selectedCollectionId, userId);
    },
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
  });

  return {
    collections,
    selectedCollection: loadedSelectedCollection ?? selectedCollectionQuery.data ?? null,
    fetchNextPage: collectionsQuery.fetchNextPage,
    hasNextPage: isSearchSettled && (collectionsQuery.hasNextPage ?? false),
    isFetchingNextPage: collectionsQuery.isFetchingNextPage,
    isLoading: canFetch && (!isSearchSettled || collectionsQuery.isPending),
    isError: isSearchSettled && collectionsQuery.isError,
  };
}
