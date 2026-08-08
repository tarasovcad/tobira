"use client";

import type {ComponentProps, ReactNode} from "react";
import {ScrollArea} from "@/components/ui/coss/scroll-area";
import {cn} from "@/lib/utils";

type CenteredPageLayoutProps = {
  children: ReactNode;
  maxWidth?: number | string;
  spacing?: string;
  className?: string;
  scrollClassName?: string;
  viewportProps?: ComponentProps<typeof ScrollArea>["viewportProps"];
};

export function CenteredPageLayout({
  children,
  maxWidth = 840,
  spacing = "space-y-10",
  className,
  scrollClassName,
  viewportProps,
}: CenteredPageLayoutProps) {
  return (
    <div className="flex h-full min-h-0 w-full">
      <ScrollArea className={cn("min-h-0 flex-1", scrollClassName)} viewportProps={viewportProps}>
        <div
          className={cn("mx-auto my-12 w-full", spacing, className)}
          style={{maxWidth: typeof maxWidth === "number" ? `${maxWidth}px` : maxWidth}}>
          {children}
        </div>
      </ScrollArea>
    </div>
  );
}
