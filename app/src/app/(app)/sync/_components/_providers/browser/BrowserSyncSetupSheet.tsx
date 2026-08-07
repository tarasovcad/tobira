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
import {ChromeAboutStep} from "./BrowserAboutStep";
import {BrowserStep} from "./BrowserStep";
import {ChromeConnectStep} from "./BrowserConnectStep";
import {ChromePreferencesStep} from "./BrowserPreferencesStep";
import {ChromeReviewStep} from "./BrowserReviewStep";
import {ChromeSetupStepper, type ChromeSetupStep} from "./BrowserSetupStepper";
import {isChromeBookmarksSource, useChromeSetupStore} from "./use-browser-setup-store";

const BACK_BUTTON_TEXT = ["Cancel", "Back", "Back", "Back", "Back"];
const NEXT_BUTTON_TEXT = ["Connect", "Next", "Next", "Next", "Finish"];
const RESET_DELAY_MS = 350;

export function ChromeSyncSetupSheet({userId}: {userId?: string | null}) {
  const isOpen = useSyncSetupStore((state) => state.isOpen && state.provider?.name === "Chrome");
  const setIsOpen = useSyncSetupStore((state) => state.setIsOpen);
  const resetChromeSetup = useChromeSetupStore((state) => state.reset);
  const connectionStatus = useChromeSetupStore((state) => state.connectionStatus);
  const selectedSource = useChromeSetupStore((state) => state.selectedSource);
  const selectedFolderIds = useChromeSetupStore((state) => state.preferences.selectedFolderIds);
  const folderOrganization = useChromeSetupStore((state) => state.preferences.folderOrganization);
  const defaultCollectionId = useChromeSetupStore((state) => state.preferences.defaultCollectionId);
  const bookmarkFolders = useChromeSetupStore((state) => state.bookmarkFolders);
  const [currentStep, setCurrentStep] = useState<ChromeSetupStep>(1);
  const resetTimeoutRef = useRef<number | null>(null);
  const hasValidFolderSelection = selectedFolderIds.some((id) =>
    bookmarkFolders.some((folder) => folder.id === id && folder.directCount > 0),
  );
  const requiresCollectionSelection =
    isChromeBookmarksSource(selectedSource) && folderOrganization === "single-collection";
  const hasValidCollectionSelection = !requiresCollectionSelection || defaultCollectionId !== null;
  const isNextDisabled =
    (currentStep === 2 && connectionStatus !== "verified") ||
    (currentStep === 4 &&
      isChromeBookmarksSource(selectedSource) &&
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
        resetChromeSetup();
        resetTimeoutRef.current = null;
      }, RESET_DELAY_MS);
    }
  };

  const handleBack = () => {
    if (currentStep === 1) {
      handleOpenChange(false);
      return;
    }

    setCurrentStep((currentStep - 1) as ChromeSetupStep);
  };

  const handleNext = () => {
    if (isNextDisabled) return;

    if (currentStep === 5) {
      handleOpenChange(false);
      return;
    }

    setCurrentStep((currentStep + 1) as ChromeSetupStep);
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
            <ChromeSetupStepper currentStep={currentStep} />
          </div>
          {currentStep === 1 ? <ChromeAboutStep /> : null}
          {currentStep === 2 ? <BrowserStep userId={userId} /> : null}
          {currentStep === 3 ? <ChromeConnectStep /> : null}
          {currentStep === 4 ? <ChromePreferencesStep userId={userId} /> : null}
          {currentStep === 5 ? <ChromeReviewStep userId={userId} /> : null}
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
