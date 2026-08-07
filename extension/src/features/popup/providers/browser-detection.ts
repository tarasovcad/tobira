export const BROWSER_PROVIDER_IDS = [
  "chrome",
  "arc",
  "dia",
  "firefox",
  "safari",
] as const;

export type BrowserProviderId = (typeof BROWSER_PROVIDER_IDS)[number];

export function isBrowserProviderId(id: string): id is BrowserProviderId {
  return BROWSER_PROVIDER_IDS.some((browserId) => browserId === id);
}

export function detectBrowserProviderId(): BrowserProviderId {
  const targetBrowser: string = import.meta.env.BROWSER;
  if (targetBrowser === "firefox") return "firefox";
  if (targetBrowser === "safari") return "safari";

  const userAgentData = (
    navigator as Navigator & {
      userAgentData?: { brands?: readonly { brand: string }[] };
    }
  ).userAgentData;
  const browserSignature = [
    navigator.userAgent,
    navigator.vendor,
    ...(userAgentData?.brands?.map(({ brand }) => brand) ?? []),
  ]
    .join(" ")
    .toLowerCase();

  if (/\bdia\b/.test(browserSignature)) return "dia";
  if (/\barc\b/.test(browserSignature) || hasArcPalette()) return "arc";
  if (/firefox|fxios/.test(browserSignature)) return "firefox";
  if (
    /safari/.test(browserSignature) &&
    !/chrome|chromium|crios/.test(browserSignature)
  ) {
    return "safari";
  }

  return "chrome";
}

function hasArcPalette(): boolean {
  return getComputedStyle(document.documentElement)
    .getPropertyValue("--arc-palette-title")
    .trim().length > 0;
}
