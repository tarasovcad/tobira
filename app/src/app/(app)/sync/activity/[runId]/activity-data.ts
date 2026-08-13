export type ActivityBookmarkOutcome = "ready" | "failed";

export type ActivityBookmark = {
  id: string;
  title: string;
  url: string;
  folder: string;
  time: string;
  outcome: ActivityBookmarkOutcome;
  detail: string;
  favicon?: {
    key: string;
    fetchedAt?: string;
  };
};

export type ActivityRun = {
  id: string;
  provider: string;
  providerImage: string;
  account: string;
  source: string;
  trigger: string;
  startedAt: string;
  destination: string;
  total: number;
  initialProcessed: number;
  bookmarks: ActivityBookmark[];
};

const activityDataNow = Date.now();
const minutesAgo = (minutes: number) => new Date(activityDataNow - minutes * 60_000).toISOString();

const curatedBookmarks: Omit<ActivityBookmark, "time">[] = [
  {
    id: "activity-01",
    title: "Axiom — Observability, re-invented.",
    url: "https://axiom.co/",
    folder: "Bookmarks bar",
    outcome: "ready",
    detail: "Ready in Tobira",
    favicon: {key: "media/kQGrGNejL6yfojB"},
  },
  {
    id: "activity-02",
    title: "Superset — Run parallel coding agents on your machine",
    url: "https://superset.sh/",
    folder: "Work",
    outcome: "ready",
    detail: "Ready in Tobira",
    favicon: {key: "media/kwxCupK3-UyFa5Nt6PCCPmPx2UIGoPMVM-9yirY55AU"},
  },
  {
    id: "activity-03",
    title: "Create personalized web apps with Vercel",
    url: "https://vercel.com/solutions/web-apps",
    folder: "Read later",
    outcome: "ready",
    detail: "Ready in Tobira",
    favicon: {
      key: "media/6g1E3u4G_i_8hty47JDa3FSiKGHqs8FwAUy7du1h_rQ",
      fetchedAt: "2026-08-06T00:08:18.792Z",
    },
  },
  {
    id: "activity-04",
    title: "The best way to design and develop your home in the country",
    url: "https://huts.com/",
    folder: "Design",
    outcome: "ready",
    detail: "Ready in Tobira",
    favicon: {
      key: "media/ChFpbC0ARGFjR4cja1af_Js9hWeTCO7tWR2KGHw8a1Y",
      fetchedAt: "2026-08-05T17:45:40.050Z",
    },
  },
  {
    id: "activity-05",
    title: "Deck.gallery · Beautifully designed decks, curated",
    url: "https://deck.gallery/",
    folder: "Design",
    outcome: "ready",
    detail: "Ready in Tobira",
    favicon: {
      key: "media/KlAJ-bp8BQGQJkTkk2g75n1pqdQvpBgqJphg_Bgr9ms",
      fetchedAt: "2026-07-25T01:20:38.668Z",
    },
  },
  {
    id: "activity-06",
    title: "PGlite",
    url: "https://pglite.dev/",
    folder: "Development",
    outcome: "ready",
    detail: "Ready in Tobira",
    favicon: {key: "media/77c0J7ShmBdsRciseBImpU83S-BFRplwjm3-RL9YYu4"},
  },
  {
    id: "activity-07",
    title: "VaultShield — Ironclad Password Security",
    url: "https://vaultshield-athrix.lovable.app/",
    folder: "Archive",
    outcome: "failed",
    detail: "Page could not be reached",
    favicon: {key: "media/xLpyIdwASK0hJ7_aQf91XZmiZsRTIIpTw4rj-s_CRYE"},
  },
  {
    id: "activity-08",
    title: "Dot Grid Spotlight — Chánh Đại",
    url: "https://chanhdai.com/components/dot-grid-spotlight",
    folder: "Development",
    outcome: "ready",
    detail: "Ready in Tobira",
    favicon: {key: "media/ynbLF6UwaCHZQmb02bq0b6aL2e7VSWnuVnnCG8WMgHg"},
  },
  {
    id: "activity-09",
    title: "Home | Parlant",
    url: "https://www.parlant.io/",
    folder: "Read later",
    outcome: "ready",
    detail: "Ready in Tobira",
    favicon: {key: "media/NcHodNcLnc9NCUhxsVbyr6q7lBr3jhDXfb1HBu_7HQU"},
  },
  {
    id: "activity-10",
    title: "Myna UI — Beautiful UI components",
    url: "https://mynaui.com/",
    folder: "Design",
    outcome: "ready",
    detail: "Ready in Tobira",
  },
  {
    id: "activity-11",
    title: "Base UI — Unstyled UI components for React",
    url: "https://base-ui.com/",
    folder: "Development",
    outcome: "ready",
    detail: "Ready in Tobira",
  },
  {
    id: "activity-12",
    title: "Rive — Build interactive motion graphics",
    url: "https://rive.app/",
    folder: "Design",
    outcome: "ready",
    detail: "Ready in Tobira",
  },
  {
    id: "activity-13",
    title: "React — The library for web and native user interfaces",
    url: "https://react.dev/",
    folder: "Development",
    outcome: "ready",
    detail: "Ready in Tobira",
  },
  {
    id: "activity-14",
    title: "Rauno Freiberg — Craft",
    url: "https://rauno.me/craft",
    folder: "Design",
    outcome: "ready",
    detail: "Ready in Tobira",
  },
  {
    id: "activity-15",
    title: "Linear — Plan and build products",
    url: "https://linear.app/",
    folder: "Work",
    outcome: "ready",
    detail: "Ready in Tobira",
  },
];

const timedCuratedBookmarks: ActivityBookmark[] = curatedBookmarks.map((bookmark, index) => ({
  ...bookmark,
  time: minutesAgo(Math.max(1, 34 - index)),
}));

const generatedSites = [
  ["The Browser Company", "https://thebrowser.company/", "Read later"],
  ["Tailwind CSS", "https://tailwindcss.com/", "Development"],
  ["Layers — Design resources", "https://layers.to/", "Design"],
  ["Are.na", "https://www.are.na/", "Inspiration"],
  ["Raycast", "https://www.raycast.com/", "Tools"],
  ["Typewolf", "https://www.typewolf.com/", "Typography"],
  ["Mobbin", "https://mobbin.com/", "Design"],
  ["Vercel", "https://vercel.com/", "Development"],
] as const;

function createGeneratedBookmark(index: number): ActivityBookmark {
  const [title, url, folder] = generatedSites[index % generatedSites.length]!;
  const sequenceNumber = index + curatedBookmarks.length + 1;
  const outcome: ActivityBookmarkOutcome = sequenceNumber % 29 === 0 ? "failed" : "ready";

  return {
    id: `activity-${sequenceNumber.toString().padStart(2, "0")}`,
    title: `${title}`,
    url,
    folder,
    time: minutesAgo(Math.max(1, 19 - index)),
    outcome,
    detail: outcome === "ready" ? "Ready in Tobira" : "Page could not be reached",
  };
}

const totalBookmarks = 103;
const generatedBookmarks = Array.from(
  {length: totalBookmarks - curatedBookmarks.length},
  (_, index) => createGeneratedBookmark(index),
);

export const fakeActivityRun: ActivityRun = {
  id: "fake_sync_1",
  provider: "Chrome",
  providerImage: "/socials/chrome.svg",
  account: "Bookmarks",
  source: "Bookmarks bar and folders",
  trigger: "Manual sync",
  startedAt: "Aug 12, 2026 at 2:14 PM",
  destination: "Tobira library",
  total: totalBookmarks,
  initialProcessed: 0,
  bookmarks: [...timedCuratedBookmarks, ...generatedBookmarks],
};
