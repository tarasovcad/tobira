"use client";

import {Button} from "@/components/ui/coss/button";
import Spinner from "@/components/ui/app/spinner";
import {cn} from "@/lib/utils";
import {useBrowserSetupStore} from "./use-browser-setup-store";

const VERIFICATION_STEPS = [
  "Install the Tobira extension in this browser",
  "Connect the extension to your Tobira account",
  "Verify this browser before choosing content",
];

export function BrowserConnectStep({userId}: {userId?: string | null}) {
  const connectionStatus = useBrowserSetupStore((state) => state.connectionStatus);
  const connectionMessage = useBrowserSetupStore((state) => state.connectionMessage);
  const verifyConnection = useBrowserSetupStore((state) => state.verifyConnection);

  const isVerified = connectionStatus === "verified";
  const isChecking = connectionStatus === "checking";

  return (
    <>
      <p className="text-secondary px-6 text-sm leading-relaxed">
        Tobira only checks your extension and account connection. Your browser data is not accessed
        yet.
      </p>
      <div className="border-border border-t" />

      <div className="px-6 pb-6">
        <VerificationSteps />

        <VerifyButton
          status={connectionStatus}
          disabled={isChecking || isVerified}
          onClick={() => void verifyConnection(userId)}
        />

        {isVerified ? (
          <VerifiedBrowserCard
            message={connectionMessage ?? "Connected to Tobira"}
            onVerify={() => void verifyConnection(userId)}
          />
        ) : null}

        {connectionStatus === "error" && connectionMessage ? (
          <p className="text-destructive mt-3 text-center text-sm" role="alert">
            {connectionMessage}
          </p>
        ) : null}

        {!isVerified ? <DownloadExtensionLink /> : null}
      </div>
    </>
  );
}

function VerificationSteps() {
  return (
    <ol className="mb-3">
      {VERIFICATION_STEPS.map((step, index) => {
        const isLast = index === VERIFICATION_STEPS.length - 1;

        return (
          <li key={step} className="flex items-start gap-4">
            <div className="flex flex-col items-center self-stretch">
              <div className="bg-highlight flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] leading-none font-semibold text-white">
                {index + 1}
              </div>
              {!isLast ? <div className="bg-border my-0.5 min-h-3 w-px flex-1" /> : null}
            </div>
            <p className={cn("text-secondary -mt-0.5 text-sm", !isLast && "pb-2")}>{step}</p>
          </li>
        );
      })}
    </ol>
  );
}

function VerifyButton({
  status,
  disabled,
  onClick,
}: {
  status: "idle" | "checking" | "verified" | "error";
  disabled: boolean;
  onClick: () => void;
}) {
  const label =
    status === "verified"
      ? "Verified"
      : status === "checking"
        ? "Checking..."
        : status === "error"
          ? "Try again"
          : "Verify connection";

  return (
    <Button type="button" className="mt-2 w-full" disabled={disabled} onClick={onClick}>
      {status === "checking" ? <Spinner className="size-4" /> : null}
      {label}
    </Button>
  );
}

function DownloadExtensionLink() {
  return (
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
  );
}

function VerifiedBrowserCard({message, onVerify}: {message: string; onVerify: () => void}) {
  return (
    <div className="border-border mt-3 flex flex-col items-center rounded-xl border px-2 py-6 text-center">
      <VerifiedIcon />

      <p className="text-foreground mt-3 text-[15px] font-[600]">This browser is verified</p>
      <p className="text-secondary mt-0.5 text-[13px] leading-relaxed break-words">{message}</p>
      <button
        type="button"
        onClick={onVerify}
        className="text-muted-foreground hover:text-foreground mt-3 cursor-pointer text-xs font-medium underline decoration-dotted underline-offset-4 transition-colors">
        Verify once more
      </button>
    </div>
  );
}

function VerifiedIcon() {
  return (
    <span className="text-success">
      <svg
        width="32"
        height="32"
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg">
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M16.0003 2.66667C23.3641 2.66667 29.3337 8.6362 29.3337 16C29.3337 23.3637 23.3641 29.3333 16.0003 29.3333C8.63653 29.3333 2.66699 23.3637 2.66699 16C2.66699 8.6362 8.63653 2.66667 16.0003 2.66667ZM20.8897 10.8359C20.4307 10.5288 19.8102 10.6519 19.503 11.1107L13.9313 19.4297L11.042 16.526C10.6525 16.1345 10.0194 16.1327 9.62793 16.5221C9.23677 16.9117 9.23593 17.5448 9.62533 17.9361L13.3753 21.7057C13.5866 21.9179 13.8819 22.0236 14.1801 21.9948C14.4782 21.9659 14.7477 21.8049 14.9143 21.556L21.1643 12.2227C21.4715 11.7638 21.3485 11.1432 20.8897 10.8359Z"
          fill="currentColor"
        />
      </svg>
    </span>
  );
}
