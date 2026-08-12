export type ReviewBookmarkStatus = "ready" | "existing" | "unavailable";

export type ReviewBookmark = {
  id: string;
  title: string;
  url: string;
  favicon: {
    key: string;
    status: "ready";
    fetchedAt?: string;
  };
  folderId: string;
  folder: string;
  status: ReviewBookmarkStatus;
  reason?: string;
};

export type ReviewFolder = {
  id: string;
  label: string;
  parentId: string | null;
};

export type ReviewFolderNode = ReviewFolder & {
  bookmarks: ReviewBookmark[];
  children: ReviewFolderNode[];
  itemCount: number;
  selectableBookmarkIds: string[];
};

export const reviewFolders: ReviewFolder[] = [
  {id: "bookmarks-bar", label: "Bookmarks bar", parentId: null},
  {id: "work", label: "Work", parentId: "bookmarks-bar"},
  {id: "design", label: "Design", parentId: "work"},
  {id: "development", label: "Development", parentId: "work"},
  {id: "other-bookmarks", label: "Other bookmarks", parentId: null},
  {id: "read-later", label: "Read later", parentId: "other-bookmarks"},
  {id: "archive", label: "Archive", parentId: "other-bookmarks"},
];

export const reviewBookmarks: ReviewBookmark[] = [
  {
    id: "02a90bf6-91fc-42e1-82eb-7e8aa25c4a8e",
    title: "Axiom — Observability, re-invented.",
    url: "https://axiom.co/",
    favicon: {key: "media/kQGrGNejL6yfojB", status: "ready"},
    folderId: "bookmarks-bar",
    folder: "Bookmarks bar",
    status: "ready",
  },
  {
    id: "047b75cc-451c-449b-8329-015808200463",
    title: "Superset - Run 10+ parallel coding agents on your machine",
    url: "https://superset.sh/",
    favicon: {key: "media/kwxCupK3-UyFa5Nt6PCCPmPx2UIGoPMVM-9yirY55AU", status: "ready"},
    folderId: "work",
    folder: "Work",
    status: "ready",
  },
  {
    id: "0091a082-f042-4dfc-bd89-cf41fc8f7ca6",
    title: "The best way to design and develop your home in the country – Huts",
    url: "https://huts.com/?ref=siteinspire",
    favicon: {
      key: "media/ChFpbC0ARGFjR4cja1af_Js9hWeTCO7tWR2KGHw8a1Y",
      status: "ready",
      fetchedAt: "2026-08-05T17:45:40.050Z",
    },
    folderId: "design",
    folder: "Design",
    status: "ready",
  },
  {
    id: "0d12c0f3-939e-4e18-b717-f0bc3495e55f",
    title: "Deck.gallery · Beautifully designed decks, curated",
    url: "https://deck.gallery/",
    favicon: {
      key: "media/KlAJ-bp8BQGQJkTkk2g75n1pqdQvpBgqJphg_Bgr9ms",
      status: "ready",
      fetchedAt: "2026-07-25T01:20:38.668Z",
    },
    folderId: "design",
    folder: "Design",
    status: "ready",
  },
  {
    id: "00fa391d-b022-45cf-ab44-1fd89dd13909",
    title: "PGlite",
    url: "https://pglite.dev/",
    favicon: {key: "media/77c0J7ShmBdsRciseBImpU83S-BFRplwjm3-RL9YYu4", status: "ready"},
    folderId: "development",
    folder: "Development",
    status: "ready",
  },
  {
    id: "10bdb99c-a9d6-4165-9c42-e0f670baf80b",
    title: "Dot Grid Spotlight – Chánh Đại",
    url: "https://chanhdai.com/components/dot-grid-spotlight",
    favicon: {key: "media/ynbLF6UwaCHZQmb02bq0b6aL2e7VSWnuVnnCG8WMgHg", status: "ready"},
    folderId: "development",
    folder: "Development",
    status: "ready",
  },
  {
    id: "0bbefafe-02a4-4c2a-97c7-eecb2aaafba0",
    title: "Create personalized web apps with Vercel",
    url: "https://vercel.com/solutions/web-apps",
    favicon: {
      key: "media/6g1E3u4G_i_8hty47JDa3FSiKGHqs8FwAUy7du1h_rQ",
      status: "ready",
      fetchedAt: "2026-08-06T00:08:18.792Z",
    },
    folderId: "read-later",
    folder: "Read later",
    status: "existing",
  },
  {
    id: "16c5b753-c0bb-4f27-bcfe-47289611d1a7",
    title: "Home | Parlant",
    url: "https://www.parlant.io/",
    favicon: {key: "media/NcHodNcLnc9NCUhxsVbyr6q7lBr3jhDXfb1HBu_7HQU", status: "ready"},
    folderId: "read-later",
    folder: "Read later",
    status: "existing",
  },
  {
    id: "0def5de6-106f-4aa2-aabf-86ba619112bc",
    title: "VaultShield — Ironclad Password Security",
    url: "https://vaultshield-athrix.lovable.app/",
    favicon: {key: "media/xLpyIdwASK0hJ7_aQf91XZmiZsRTIIpTw4rj-s_CRYE", status: "ready"},
    folderId: "archive",
    folder: "Archive",
    status: "unavailable",
    reason: "Page couldn't be reached",
  },
];

export const readyBookmarkIds = reviewBookmarks
  .filter((bookmark) => bookmark.status === "ready")
  .map((bookmark) => bookmark.id);

export const selectablePreviewBookmarkIds = reviewBookmarks
  .filter((bookmark) => bookmark.status !== "unavailable")
  .map((bookmark) => bookmark.id);

export const unavailableBookmarkCount = reviewBookmarks.filter(
  (bookmark) => bookmark.status === "unavailable",
).length;

export const reviewFolderTree = buildReviewFolderTree(reviewBookmarks);
export const selectableBookmarkIdsByFolderId = indexSelectableBookmarkIds(reviewFolderTree);

export function buildReviewFolderTree(bookmarks: ReviewBookmark[]): ReviewFolderNode[] {
  const foldersByParentId = new Map<string | null, ReviewFolder[]>();
  const bookmarksByFolderId = new Map<string, ReviewBookmark[]>();

  for (const folder of reviewFolders) {
    const siblings = foldersByParentId.get(folder.parentId) ?? [];
    siblings.push(folder);
    foldersByParentId.set(folder.parentId, siblings);
  }

  for (const bookmark of bookmarks) {
    const folderBookmarks = bookmarksByFolderId.get(bookmark.folderId) ?? [];
    folderBookmarks.push(bookmark);
    bookmarksByFolderId.set(bookmark.folderId, folderBookmarks);
  }

  function buildChildren(parentId: string | null): ReviewFolderNode[] {
    return (foldersByParentId.get(parentId) ?? []).flatMap((folder) => {
      const folderBookmarks = bookmarksByFolderId.get(folder.id) ?? [];
      const children = buildChildren(folder.id);
      const itemCount =
        folderBookmarks.length + children.reduce((total, child) => total + child.itemCount, 0);
      const selectableBookmarkIds = [
        ...folderBookmarks
          .filter((bookmark) => bookmark.status !== "unavailable")
          .map((bookmark) => bookmark.id),
        ...children.flatMap((child) => child.selectableBookmarkIds),
      ];

      return itemCount > 0
        ? [{...folder, bookmarks: folderBookmarks, children, itemCount, selectableBookmarkIds}]
        : [];
    });
  }

  return buildChildren(null);
}

function indexSelectableBookmarkIds(folders: ReviewFolderNode[]): Map<string, string[]> {
  const result = new Map<string, string[]>();

  function visit(folder: ReviewFolderNode) {
    result.set(folder.id, folder.selectableBookmarkIds);
    for (const child of folder.children) visit(child);
  }

  for (const folder of folders) visit(folder);
  return result;
}
