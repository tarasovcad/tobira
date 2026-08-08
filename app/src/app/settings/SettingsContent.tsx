"use client";

import {CenteredPageLayout} from "@/components/ui/app/page/CenteredPageLayout";

import GeneralSettings from "./tabs/GeneralSettings";
import PersonalizationSettings from "./tabs/PersonalizationSettings";
import AccountSettings from "./tabs/AccountSettings";
import DataSettings from "./tabs/DataSettings";
import type {ExtensionConnection} from "@/lib/auth/extension-connections";

export function SettingsContent({
  activeTag,
  accountEmail,
  extensionConnections,
}: {
  activeTag: string;
  accountEmail: string;
  extensionConnections: ExtensionConnection[];
}) {
  return (
    <CenteredPageLayout className="px-4">
      {activeTag === "general" && <GeneralSettings />}
      {activeTag === "personalization" && <PersonalizationSettings />}
      {activeTag === "account" && (
        <AccountSettings email={accountEmail} extensionConnections={extensionConnections} />
      )}
      {activeTag === "data" && <DataSettings />}
    </CenteredPageLayout>
  );
}
