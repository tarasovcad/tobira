"use client";

import {useRef, useState} from "react";

import {Button} from "@/components/ui/coss/button";
import {
  Sheet,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetPanel,
  SheetPopup,
  SheetTitle,
} from "@/components/ui/coss/sheet";
import {useSyncSetupStore} from "@/store/use-sync-setup-store";
import {BrowserAboutStep} from "./BrowserAboutStep";
import {BrowserConnectStep} from "./BrowserConnectStep";
import {BrowserContentStep} from "./BrowserContentStep";
import {BrowserPreferencesStep} from "./BrowserPreferencesStep";
import {BrowserReviewStep} from "./BrowserReviewStep";
import {BrowserSetupStepper, type BrowserSetupStep} from "./BrowserSetupStepper";
import {isBrowserBookmarksSource, useBrowserSetupStore} from "./use-browser-setup-store";

const BACK_BUTTON_TEXT = ["Cancel", "Back", "Back", "Back", "Back"];
const NEXT_BUTTON_TEXT = ["Connect", "Next", "Next", "Next", "Finish"];
const RESET_DELAY_MS = 350;

export function BrowserSyncSetupSheet({userId}: {userId?: string | null}) {
  const isOpen = useSyncSetupStore((state) => state.isOpen && state.provider?.name === "Browser");
  const setIsOpen = useSyncSetupStore((state) => state.setIsOpen);
  const resetBrowserSetup = useBrowserSetupStore((state) => state.reset);
  const connectionStatus = useBrowserSetupStore((state) => state.connectionStatus);
  const selectedSource = useBrowserSetupStore((state) => state.selectedSource);
  const selectedFolderIds = useBrowserSetupStore((state) => state.preferences.selectedFolderIds);
  const folderOrganization = useBrowserSetupStore((state) => state.preferences.folderOrganization);
  const defaultCollectionId = useBrowserSetupStore(
    (state) => state.preferences.defaultCollectionId,
  );
  const bookmarkFolders = useBrowserSetupStore((state) => state.bookmarkFolders);
  const [currentStep, setCurrentStep] = useState<BrowserSetupStep>(3);
  const resetTimeoutRef = useRef<number | null>(null);
  const hasValidFolderSelection = selectedFolderIds.some((id) =>
    bookmarkFolders.some((folder) => folder.id === id && folder.directCount > 0),
  );
  const requiresCollectionSelection =
    isBrowserBookmarksSource(selectedSource) && folderOrganization === "single-collection";
  const hasValidCollectionSelection = !requiresCollectionSelection || defaultCollectionId !== null;
  const isNextDisabled =
    (currentStep === 2 && connectionStatus !== "verified") ||
    (currentStep === 4 &&
      isBrowserBookmarksSource(selectedSource) &&
      (!hasValidFolderSelection || !hasValidCollectionSelection));

  const handleOpenChange = (open: boolean) => {
    if (resetTimeoutRef.current !== null) {
      window.clearTimeout(resetTimeoutRef.current);
      resetTimeoutRef.current = null;
    }

    setIsOpen(open);
    if (!open) {
      resetTimeoutRef.current = window.setTimeout(() => {
        setCurrentStep(1);
        resetBrowserSetup();
        resetTimeoutRef.current = null;
      }, RESET_DELAY_MS);
    }
  };

  const handleBack = () => {
    if (currentStep === 1) {
      handleOpenChange(false);
      return;
    }

    setCurrentStep((currentStep - 1) as BrowserSetupStep);
  };

  const handleNext = () => {
    if (isNextDisabled) return;

    if (currentStep === 5) {
      handleOpenChange(false);
      return;
    }

    setCurrentStep((currentStep + 1) as BrowserSetupStep);
  };

  return (
    <Sheet open={isOpen} onOpenChange={handleOpenChange}>
      <SheetPopup>
        <SheetHeader className="border-border border-b">
          <SheetTitle>Browser setup</SheetTitle>
          <SheetDescription>Step {currentStep} of 5</SheetDescription>
        </SheetHeader>
        <SheetPanel className="flex flex-col gap-6 p-0">
          <div className="border-border border-b">
            <BrowserSetupStepper currentStep={currentStep} />
          </div>
          {currentStep === 1 ? <BrowserAboutStep /> : null}
          {currentStep === 2 ? <BrowserConnectStep userId={userId} /> : null}
          {currentStep === 3 ? <BrowserContentStep /> : null}
          {currentStep === 4 ? <BrowserPreferencesStep userId={userId} /> : null}
          {currentStep === 5 ? <BrowserReviewStep userId={userId} /> : null}
        </SheetPanel>
        <SheetFooter>
          <Button type="button" variant="ghost" onClick={handleBack}>
            {BACK_BUTTON_TEXT[currentStep - 1]}
          </Button>
          <Button type="button" disabled={isNextDisabled} onClick={handleNext}>
            {NEXT_BUTTON_TEXT[currentStep - 1]}
          </Button>
        </SheetFooter>
      </SheetPopup>
    </Sheet>
  );
}
