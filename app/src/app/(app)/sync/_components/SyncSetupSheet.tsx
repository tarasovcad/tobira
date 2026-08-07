"use client";

import {BrowserSyncSetupSheet} from "./_providers/browser/BrowserSyncSetupSheet";
import {XSyncSetupSheet} from "./_providers/x/XSyncSetupSheet";

export default function SyncSetupSheet({userId}: {userId?: string | null}) {
  return (
    <>
      <XSyncSetupSheet userId={userId} />
      <BrowserSyncSetupSheet userId={userId} />
    </>
  );
}
