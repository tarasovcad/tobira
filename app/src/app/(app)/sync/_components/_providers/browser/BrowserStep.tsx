"use client";

import {Button} from "@/components/ui/coss/button";
import Spinner from "@/components/ui/app/spinner";
import {cn} from "@/lib/utils";
import {useChromeSetupStore} from "./use-browser-setup-store";

const VERIFICATION_STEPS = [
  "Install the Tobira extension in this browser",
  "Connect the extension to your Tobira account",
  "Verify this browser before choosing content",
];

export function BrowserStep({userId}: {userId?: string | null}) {
  const connectionStatus = useChromeSetupStore((state) => state.connectionStatus);
  const connectionMessage = useChromeSetupStore((state) => state.connectionMessage);
  const verifyConnection = useChromeSetupStore((state) => state.verifyConnection);
  const isVerified = connectionStatus === "verified";

  return (
    <>
      <p className="text-secondary px-6 text-sm leading-relaxed">
        Tobira will confirm the extension and account connected to this browser. No browser content
        is accessed during verification.
      </p>
      <div className="border-border border-t" />

      <div className="px-6 pb-6">
        <ol className="mb-3">
          {VERIFICATION_STEPS.map((step, index) => (
            <li key={step} className="flex items-start gap-4">
              <div className="flex flex-col items-center self-stretch">
                <div className="bg-highlight flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] leading-none font-semibold text-white">
                  {index + 1}
                </div>
                {index < VERIFICATION_STEPS.length - 1 ? (
                  <div className="bg-border my-0.5 min-h-3 w-px flex-1" />
                ) : null}
              </div>
              <p
                className={cn(
                  "text-secondary -mt-0.5 text-sm",
                  index < VERIFICATION_STEPS.length - 1 && "pb-2",
                )}>
                {step}
              </p>
            </li>
          ))}
        </ol>

        <Button
          type="button"
          className="mt-2 w-full"
          disabled={connectionStatus === "checking" || isVerified}
          onClick={() => void verifyConnection(userId)}>
          {connectionStatus === "checking" ? <Spinner className="size-4" /> : null}
          {connectionStatus === "idle" ? "Verify connection" : null}
          {connectionStatus === "error" ? "Try again" : null}
          {connectionStatus === "checking" ? "Checking..." : null}
          {isVerified ? "Verified" : null}
        </Button>

        {isVerified ? (
          <div className="border-border mt-3 flex items-center gap-3 rounded-[10px] border px-3.5 py-3">
            <div className="bg-muted text-foreground flex size-9 shrink-0 items-center justify-center rounded-lg">
              <svg
                className="size-4.5"
                viewBox="0 0 20 20"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true">
                <path
                  d="M3.333 7.083h13.334M6.25 4.583h.008M8.75 4.583h.008M5 2.917h10A1.667 1.667 0 0 1 16.667 4.583v10.834A1.667 1.667 0 0 1 15 17.083H5a1.667 1.667 0 0 1-1.667-1.666V4.583A1.667 1.667 0 0 1 5 2.917Z"
                  stroke="currentColor"
                  strokeWidth="1.35"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-foreground truncate text-sm font-[550]">This browser</p>
              <p className="text-secondary truncate text-[13px]">
                {connectionMessage ?? "Connected to Tobira"}
              </p>
            </div>
            <button
              type="button"
              onClick={() => void verifyConnection(userId)}
              className="text-muted-foreground shrink-0 cursor-pointer text-[13px] transition-opacity hover:opacity-70">
              Re-verify
            </button>
          </div>
        ) : null}

        {connectionStatus === "error" && connectionMessage ? (
          <p className="text-destructive mt-3 text-center text-sm" role="alert">
            {connectionMessage}
          </p>
        ) : null}

        {!isVerified ? (
          <p className="text-muted-foreground mt-3 text-center text-sm">
            Don&apos;t have the extension?{" "}
            <Button
              type="button"
              size="sm"
              variant="link"
              className="text-foreground px-0 underline underline-offset-2 transition-opacity hover:opacity-70">
              Download it here
            </Button>
          </p>
        ) : null}
      </div>
    </>
  );
}
