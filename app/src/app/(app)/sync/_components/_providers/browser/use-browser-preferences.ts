"use client";

import {useEffect, useMemo, useState} from "react";

import {useCollectionsQuery} from "@/features/home/hooks/use-home-metadata-query";
import {
  isBrowserAutoSyncSource,
  isBrowserBookmarksSource,
  useBrowserSetupStore,
  type BrowserBookmarkFolder,
} from "./use-browser-setup-store";

const EXTENSION_GET_BOOKMARK_FOLDERS = "TOBIRA_EXTENSION_GET_BOOKMARK_FOLDERS";
const EXTENSION_BOOKMARK_FOLDERS_RESULT = "TOBIRA_EXTENSION_BOOKMARK_FOLDERS_RESULT";
const EXTENSION_RESPONSE_TIMEOUT_MS = 8_000;

export function useBrowserPreferences(userId?: string | null) {
  const selectedSource = useBrowserSetupStore((state) => state.selectedSource);
  const preferences = useBrowserSetupStore((state) => state.preferences);
  const setPreference = useBrowserSetupStore((state) => state.setPreference);
  const toggleFolder = useBrowserSetupStore((state) => state.toggleFolder);
  const bookmarkFolders = useBrowserSetupStore((state) => state.bookmarkFolders);
  const setBookmarkFolders = useBrowserSetupStore((state) => state.setBookmarkFolders);

  const [folderLoadAttempt, setFolderLoadAttempt] = useState(0);
  const [folderLoadState, setFolderLoadState] = useState<"loading" | "success" | "error">(
    "loading",
  );
  const [folderError, setFolderError] = useState<string | null>(null);

  const isBookmarks = isBrowserBookmarksSource(selectedSource);
  const isAutoSync = isBrowserAutoSyncSource(selectedSource);
  const showCollectionPicker =
    !isBookmarks || preferences.folderOrganization === "single-collection";

  const {data: collections = []} = useCollectionsQuery({userId, enabled: !!userId});

  const collectionItems = useMemo(
    () => collections.map((c) => ({label: c.name, value: c.id})),
    [collections],
  );

  const selectedCollection = useMemo(
    () => collectionItems.find((ci) => ci.value === preferences.defaultCollectionId) ?? null,
    [collectionItems, preferences.defaultCollectionId],
  );

  useEffect(() => {
    if (!isBookmarks || bookmarkFolders.length > 0) return;

    let isCurrent = true;

    void requestBrowserBookmarkFolders()
      .then((folders) => {
        if (!isCurrent) return;

        setBookmarkFolders(folders);
        setFolderLoadState("success");
      })
      .catch((error) => {
        if (!isCurrent) return;
        setFolderLoadState("error");
        setFolderError(
          error instanceof Error ? error.message : "Could not load browser bookmark folders.",
        );
      });

    return () => {
      isCurrent = false;
    };
  }, [bookmarkFolders.length, folderLoadAttempt, isBookmarks, setBookmarkFolders]);

  const isLoadingFolders = folderLoadState === "loading" && bookmarkFolders.length === 0;

  const retryFolderLoad = () => {
    setFolderLoadState("loading");
    setFolderError(null);
    setFolderLoadAttempt((attempt) => attempt + 1);
  };

  return {
    isBookmarks,
    isAutoSync,
    showCollectionPicker,
    preferences,
    setPreference,
    toggleFolder,
    bookmarkFolders,
    collectionItems,
    selectedCollection,
    isLoadingFolders,
    folderLoadState,
    folderError,
    retryFolderLoad,
  };
}

function requestBrowserBookmarkFolders(): Promise<BrowserBookmarkFolder[]> {
  return new Promise((resolve, reject) => {
    const requestId = crypto.randomUUID();
    let timeoutId: number | null = null;

    const finish = (result: {folders?: BrowserBookmarkFolder[]; error?: string}) => {
      window.removeEventListener("message", handleMessage);
      if (timeoutId !== null) window.clearTimeout(timeoutId);

      if (result.folders) resolve(result.folders);
      else reject(new Error(result.error ?? "Could not load browser bookmark folders."));
    };

    const handleMessage = (event: MessageEvent<unknown>) => {
      if (
        event.source !== window ||
        event.origin !== window.location.origin ||
        !isRecord(event.data) ||
        event.data.type !== EXTENSION_BOOKMARK_FOLDERS_RESULT ||
        event.data.requestId !== requestId
      ) {
        return;
      }

      const payload = event.data.payload;
      if (!isRecord(payload) || payload.ok !== true || !Array.isArray(payload.folders)) {
        finish({
          error:
            isRecord(payload) && typeof payload.error === "string"
              ? payload.error
              : "The extension returned an invalid bookmark folder response.",
        });
        return;
      }

      const folders = payload.folders.filter(isBrowserBookmarkFolder);
      if (folders.length !== payload.folders.length) {
        finish({error: "The extension returned invalid bookmark folder data."});
        return;
      }

      finish({folders});
    };

    window.addEventListener("message", handleMessage);
    timeoutId = window.setTimeout(
      () => finish({error: "The Tobira extension did not respond. Reload it and try again."}),
      EXTENSION_RESPONSE_TIMEOUT_MS,
    );
    window.postMessage({type: EXTENSION_GET_BOOKMARK_FOLDERS, requestId}, window.location.origin);
  });
}

function isBrowserBookmarkFolder(value: unknown): value is BrowserBookmarkFolder {
  return (
    isRecord(value) &&
    typeof value.id === "string" &&
    typeof value.label === "string" &&
    typeof value.count === "number" &&
    typeof value.directCount === "number" &&
    typeof value.depth === "number"
  );
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}
