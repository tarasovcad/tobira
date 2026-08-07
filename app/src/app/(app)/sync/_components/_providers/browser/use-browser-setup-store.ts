import {create} from "zustand";

export type BrowserSourceId =
  | "import-bookmarks"
  | "import-open-tabs"
  | "import-tab-groups"
  | "import-reading-list"
  | "import-pinned-tabs"
  | "sync-bookmarks"
  | "sync-reading-list";

export type FolderOrganization = "preserve" | "single-collection";
export type DeletedItemBehavior = "keep" | "remove";
type BrowserConnectionStatus = "idle" | "checking" | "verified" | "error";

export interface BrowserBookmarkFolder {
  id: string;
  label: string;
  count: number;
  directCount: number;
  depth: number;
}

export interface BrowserPreferencesState {
  selectedFolderIds: string[];
  folderOrganization: FolderOrganization;
  defaultCollectionId: string | null;
  deletedItemBehavior: DeletedItemBehavior;
}

export const DEFAULT_BROWSER_PREFERENCES: BrowserPreferencesState = {
  selectedFolderIds: [],
  folderOrganization: "preserve",
  defaultCollectionId: null,
  deletedItemBehavior: "keep",
};

const DEFAULT_SOURCE: BrowserSourceId = "import-bookmarks";
const EXTENSION_VERIFY_CONNECTION = "TOBIRA_EXTENSION_VERIFY_CONNECTION";
const EXTENSION_CONNECTION_RESULT = "TOBIRA_EXTENSION_CONNECTION_RESULT";
const EXTENSION_RESPONSE_TIMEOUT_MS = 4_000;

let connectionVerificationAttempt = 0;

interface BrowserSetupStore {
  selectedSource: BrowserSourceId;
  preferences: BrowserPreferencesState;
  connectionStatus: BrowserConnectionStatus;
  connectionMessage: string | null;
  bookmarkFolders: BrowserBookmarkFolder[];
  setSelectedSource: (sourceId: BrowserSourceId) => void;
  setPreference: <K extends keyof BrowserPreferencesState>(
    key: K,
    value: BrowserPreferencesState[K],
  ) => void;
  toggleFolder: (folderId: string) => void;
  setBookmarkFolders: (folders: BrowserBookmarkFolder[]) => void;
  verifyConnection: (userId?: string | null) => Promise<void>;
  reset: () => void;
}

export function isBrowserBookmarksSource(sourceId: BrowserSourceId): boolean {
  return sourceId === "import-bookmarks" || sourceId === "sync-bookmarks";
}

export function isBrowserAutoSyncSource(sourceId: BrowserSourceId): boolean {
  return sourceId === "sync-bookmarks" || sourceId === "sync-reading-list";
}

export const useBrowserSetupStore = create<BrowserSetupStore>((set) => ({
  selectedSource: DEFAULT_SOURCE,
  preferences: DEFAULT_BROWSER_PREFERENCES,
  connectionStatus: "idle",
  connectionMessage: null,
  bookmarkFolders: [],

  setSelectedSource: (sourceId) => set({selectedSource: sourceId}),

  setPreference: (key, value) =>
    set((state) => ({
      preferences: {
        ...state.preferences,
        [key]: value,
      },
    })),

  toggleFolder: (folderId) =>
    set((state) => {
      const selected = state.preferences.selectedFolderIds;
      const next = selected.includes(folderId)
        ? selected.filter((id) => id !== folderId)
        : [...selected, folderId];

      return {
        preferences: {
          ...state.preferences,
          selectedFolderIds: next,
        },
      };
    }),

  setBookmarkFolders: (bookmarkFolders) => set({bookmarkFolders}),

  verifyConnection: async (userId) => {
    const attempt = ++connectionVerificationAttempt;
    set({connectionStatus: "checking", connectionMessage: null});

    const result = userId
      ? await requestExtensionConnectionState(userId)
      : {
          status: "error" as const,
          message: "Sign in to Tobira before verifying the extension.",
        };

    if (attempt !== connectionVerificationAttempt) return;

    set({
      connectionStatus: result.status,
      connectionMessage: result.message,
    });
  },

  reset: () => {
    connectionVerificationAttempt += 1;
    set({
      selectedSource: DEFAULT_SOURCE,
      preferences: DEFAULT_BROWSER_PREFERENCES,
      connectionStatus: "idle",
      connectionMessage: null,
      bookmarkFolders: [],
    });
  },
}));

type ConnectionVerificationResult = {
  status: "verified" | "error";
  message: string;
};

async function requestExtensionConnectionState(
  userId: string,
): Promise<ConnectionVerificationResult> {
  const payload = await requestExtensionConnectionPayload();

  if (!isRecord(payload) || !isRecord(payload.state)) {
    return {
      status: "error",
      message: "Could not verify the extension. Reload it and try again.",
    };
  }

  if (typeof payload.notice === "string") {
    return {status: "error", message: payload.notice};
  }

  const state = payload.state;
  if (state.kind === "disconnected") {
    return {
      status: "error",
      message: "Open the Tobira extension and connect your account, then try again.",
    };
  }

  if (state.kind === "pairing") {
    return {
      status: "error",
      message: "Finish connecting your account in the Tobira extension, then try again.",
    };
  }

  if (
    state.kind !== "connected" ||
    !isRecord(state.user) ||
    typeof state.user.id !== "string" ||
    typeof state.user.email !== "string" ||
    typeof state.confirmationPending !== "boolean"
  ) {
    return {
      status: "error",
      message: "The extension returned an invalid connection. Reload it and try again.",
    };
  }

  if (state.confirmationPending) {
    return {
      status: "error",
      message: "Confirm the connection in the Tobira extension, then try again.",
    };
  }

  if (state.user.id !== userId) {
    return {
      status: "error",
      message: "The extension is connected to a different Tobira account.",
    };
  }

  if (payload.browserAccess === false) {
    return {
      status: "error",
      message:
        "Grant browser access in the Tobira extension until it says Connected, then try again.",
    };
  }

  return {
    status: "verified",
    message: `Connected to Tobira as ${state.user.email}.`,
  };
}

function requestExtensionConnectionPayload(): Promise<unknown> {
  return new Promise((resolve) => {
    const requestId = crypto.randomUUID();
    let timeoutId: number | null = null;

    const finish = (payload: unknown) => {
      window.removeEventListener("message", handleMessage);
      if (timeoutId !== null) window.clearTimeout(timeoutId);
      resolve(payload);
    };

    const handleMessage = (event: MessageEvent<unknown>) => {
      if (
        event.source !== window ||
        event.origin !== window.location.origin ||
        !isRecord(event.data) ||
        event.data.type !== EXTENSION_CONNECTION_RESULT ||
        event.data.requestId !== requestId
      ) {
        return;
      }

      finish(event.data.payload);
    };

    window.addEventListener("message", handleMessage);
    timeoutId = window.setTimeout(() => finish(null), EXTENSION_RESPONSE_TIMEOUT_MS);
    window.postMessage({type: EXTENSION_VERIFY_CONNECTION, requestId}, window.location.origin);
  });
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}
