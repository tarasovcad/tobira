import type {ConnectedAccount} from "../_components/ConnectedAccountsSection";

export const FAKE_CONNECTED_ACCOUNTS: ConnectedAccount[] = [
  {
    id: "acc_1",
    provider: "X",
    account: "@alex_design",
    mode: "automatic",
    lastSync: "12m ago",
    itemsImported: 1247,
  },
  {
    id: "acc_2",
    provider: "YouTube",
    account: "Tech & Manga Library",
    mode: "automatic",
    lastSync: "Just now",
    itemsImported: 384,
  },
  {
    id: "acc_3",
    provider: "Reddit",
    account: "u/curious_reader",
    mode: "automatic",
    lastSync: "3d ago",
    itemsImported: 92,
    needsAttention: true,
  },
  {
    id: "acc_4",
    provider: "Chrome",
    account: "",
    mode: "automatic",
    lastSync: "12m ago",
    itemsImported: 3412,
  },
  {
    id: "acc_5",
    provider: "Arc",
    account: "",
    mode: "once",
    lastSync: "4h ago",
    itemsImported: 890,
  },
  {
    id: "acc_6",
    provider: "Dribbble",
    account: "sarah_illustrations",
    mode: "once",
    lastSync: "5h ago",
    itemsImported: 320,
  },
  {
    id: "acc_7",
    provider: "Pinterest",
    account: "@ui_design_inspiration",
    mode: "automatic",
    lastSync: "5d ago",
    itemsImported: 2105,
  },
  {
    id: "acc_8",
    provider: "Firefox",
    account: "",
    mode: "automatic",
    lastSync: "Yesterday",
    itemsImported: 1540,
  },
  {
    id: "acc_9",
    provider: "Dia",
    account: "",
    mode: "once",
    lastSync: "2d ago",
    itemsImported: 145,
  },
  {
    id: "acc_10",
    provider: "Safari",
    account: "",
    mode: "automatic",
    lastSync: "6d ago",
    itemsImported: 620,
  },
];

export function getFakeConnectedAccount(connectionId: string) {
  return FAKE_CONNECTED_ACCOUNTS.find((connection) => connection.id === connectionId) ?? null;
}
