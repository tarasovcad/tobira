export type Provider = {
  name: string;
  image: string[];
  description: string;
  invertOnDark?: boolean;
  aliases?: string[];
  types: string[];
  color: string;
  category: "social" | "browsers" | "media" | "reading" | "coming-soon";
};

export const PROVIDERS = [
  {
    name: "X",
    image: ["/socials/x.svg"],
    invertOnDark: true,
    description: "Import saved posts, links, and media you want to keep organized in Tobira.",
    types: ["Social", "Bookmarks", "Media"],
    category: "social",
    color: "#000000",
  },
  {
    name: "Browser",
    image: [
      "/socials/chrome.svg",
      "/socials/arc.svg",
      "/socials/dia.png",
      "/socials/firefox.svg",
      "/socials/safari.svg",
    ],
    aliases: ["Chrome", "Arc", "Dia", "Firefox", "Safari"],
    description: "Import bookmarks, tabs, and reading lists from your favorite browser.",
    types: ["Browsers", "Bookmarks", "Tabs", "Reading"],
    category: "browsers",
    color: "#4285F4",
  },
  {
    name: "Reddit",
    image: ["/socials/reddit.svg"],
    description: "Bring in saved posts, image threads, and useful links from your account.",
    types: ["Social", "Bookmarks", "Media"],
    category: "social",
    color: "#FF4500",
  },
  {
    name: "Dribbble",
    image: ["/socials/dribbble.svg"],
    description: "Import liked or saved shots into your media and inspiration collections.",
    types: ["Media", "Design", "Inspiration"],
    category: "social",
    color: "#EA4C89",
  },
  {
    name: "Pinterest",
    image: ["/socials/pinterest.svg"],
    description: "Sync boards and saved pins into media-first collections inside Tobira.",
    types: ["Media", "Inspiration", "Social"],
    category: "social",
    color: "#E60023",
  },
  {
    name: "YouTube",
    image: ["/socials/youtube.svg"],
    description: "Import watch-later videos, playlists, and saved references.",
    types: ["Media", "Video", "Bookmarks"],
    category: "media",
    color: "#FF0000",
  },
] satisfies Provider[];

export function getProviderByName(name: string): Provider | null {
  const normalizedName = name.trim().toLowerCase();

  return (
    PROVIDERS.find((provider) =>
      [provider.name, ...(provider.aliases ?? [])].some(
        (candidate) => candidate.toLowerCase() === normalizedName,
      ),
    ) ?? null
  );
}

export function getProviderSlug(name: string): string {
  const normalizedName = name.trim().toLowerCase();
  const provider = getProviderByName(name);
  const alias = provider?.aliases?.find((candidate) => candidate.toLowerCase() === normalizedName);

  return (alias ?? provider?.name ?? name).trim().toLowerCase().replace(/\s+/g, "-");
}

export function getProviderImage(provider: Provider, name?: string): string | null {
  const normalizedName = name?.trim().toLowerCase();
  const aliasIndex = normalizedName
    ? provider.aliases?.findIndex((alias) => alias.toLowerCase() === normalizedName)
    : -1;

  return provider.image[aliasIndex !== undefined && aliasIndex >= 0 ? aliasIndex : 0] ?? null;
}
