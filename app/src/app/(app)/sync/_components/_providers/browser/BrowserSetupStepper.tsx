"use client";

import {Fragment, type ComponentType} from "react";

import {cn} from "@/lib/utils";

export type BrowserSetupStep = 1 | 2 | 3 | 4 | 5;

const BROWSER_STEPS: {
  id: BrowserSetupStep;
  label: string;
  icon: ComponentType<{className?: string}>;
}[] = [
  {
    id: 1,
    label: "About",
    icon: ({className}) => (
      <svg className={className} viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path
          d="M5.83301 6.08334H6.83365V11.0833"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M6.83251 2.33333C6.41805 2.33333 6.08203 2.66912 6.08203 3.08333C6.08203 3.49754 6.41805 3.83333 6.83251 3.83333C7.24698 3.83333 7.58299 3.49754 7.58299 3.08333C7.58299 2.66912 7.24698 2.33333 6.83251 2.33333Z"
          fill="currentColor"
          stroke="currentColor"
          strokeWidth="0.8"
        />
      </svg>
    ),
  },
  {
    id: 2,
    label: "Browser",
    icon: ({className}) => (
      <svg
        className={className}
        width="14"
        height="14"
        viewBox="0 0 14 14"
        fill="none"
        xmlns="http://www.w3.org/2000/svg">
        <path
          d="M12.25 7C12.25 9.89952 9.89952 12.25 7 12.25C4.10051 12.25 1.75 9.89952 1.75 7C1.75 4.10051 4.10051 1.75 7 1.75C9.89952 1.75 12.25 4.10051 12.25 7Z"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeLinecap="square"
        />
        <path
          d="M7.00016 12.25C5.87258 12.25 4.9585 9.89952 4.9585 7C4.9585 4.10051 5.87258 1.75 7.00016 1.75C8.12775 1.75 9.04183 4.10051 9.04183 7C9.04183 9.89952 8.12775 12.25 7.00016 12.25Z"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeLinecap="square"
        />
        <path d="M12.25 7H1.75" stroke="currentColor" strokeWidth="1.2" strokeLinecap="square" />
      </svg>
    ),
  },
  {
    id: 3,
    label: "Content",
    icon: ({className}) => (
      <svg
        className={className}
        width="14"
        height="14"
        viewBox="0 0 14 14"
        fill="none"
        xmlns="http://www.w3.org/2000/svg">
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M10.2085 1.16666C11.0139 1.16666 11.6668 1.81958 11.6668 2.62499V11.6667C11.6668 12.311 11.1445 12.8333 10.5002 12.8333H3.93766C3.05171 12.8333 2.3335 12.1151 2.3335 11.2292V3.49999C2.3335 2.21132 3.37816 1.16666 4.66683 1.16666H10.2085ZM3.93766 10.7917C3.69604 10.7917 3.50016 10.9875 3.50016 11.2292C3.50016 11.4708 3.69604 11.6667 3.93766 11.6667H10.5002V10.7917H3.93766ZM3.93766 8.74999C3.69604 8.74999 3.50016 8.94587 3.50016 9.18749C3.50016 9.42911 3.69604 9.62499 3.93766 9.62499H10.5002V8.74999H3.93766ZM5.25016 3.49999C4.928 3.49999 4.66683 3.76116 4.66683 4.08332C4.66683 4.40549 4.928 4.66666 5.25016 4.66666H8.75016C9.07234 4.66666 9.3335 4.40549 9.3335 4.08332C9.3335 3.76116 9.07234 3.49999 8.75016 3.49999H5.25016Z"
          fill="currentColor"
        />
      </svg>
    ),
  },
  {
    id: 4,
    label: "Preferences",
    icon: ({className}) => (
      <svg className={className} viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path
          d="M10.4997 7.65677C11.5063 7.91572 12.2497 8.82904 12.2497 9.91667C12.2497 11.2057 11.2054 12.25 9.91634 12.25C8.62729 12.25 7.58301 11.2057 7.58301 9.91667C7.58301 8.82904 8.32641 7.91572 9.33301 7.65677V2.33333C9.33301 2.01116 9.59417 1.75 9.91634 1.75C10.2385 1.75 10.4997 2.01116 10.4997 2.33333V7.65677Z"
          fill="currentColor"
        />
        <path
          d="M4.08333 12.25C3.76117 12.25 3.5 11.9888 3.5 11.6667V7.50989C2.49341 7.25095 1.75 6.33762 1.75 5.25C1.75 4.1624 2.49341 3.24903 3.5 2.99012V2.33333C3.5 2.01117 3.76117 1.75 4.08333 1.75C4.4055 1.75 4.66667 2.01117 4.66667 2.33333V2.99012C5.67325 3.24903 6.41667 4.1624 6.41667 5.25C6.41667 6.33762 5.67325 7.25095 4.66667 7.50989V11.6667C4.66667 11.9888 4.4055 12.25 4.08333 12.25Z"
          fill="currentColor"
        />
      </svg>
    ),
  },
  {
    id: 5,
    label: "Review",
    icon: ({className}) => (
      <svg className={className} viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M7.0002 2.33334C9.21903 2.33333 11.3793 3.56226 12.8727 5.89973C13.3008 6.56963 13.3008 7.43033 12.8727 8.10023C11.3793 10.4377 9.21903 11.6667 7.0002 11.6667C4.78137 11.6667 2.62113 10.4378 1.12766 8.10029C0.699634 7.43039 0.699634 6.56969 1.12766 5.89979C2.62113 3.56232 4.78136 2.33336 7.0002 2.33334ZM4.95854 7.00001C4.95854 5.87243 5.87262 4.95834 7.0002 4.95834C8.12778 4.95834 9.04187 5.87243 9.04187 7.00001C9.04187 8.12759 8.12778 9.04168 7.0002 9.04168C5.87262 9.04168 4.95854 8.12759 4.95854 7.00001Z"
          fill="currentColor"
        />
      </svg>
    ),
  },
];

export function BrowserSetupStepper({currentStep}: {currentStep: BrowserSetupStep}) {
  return (
    <div className="flex w-full items-center px-4 py-4 sm:px-6">
      {BROWSER_STEPS.map((step, index) => {
        const isCompleted = step.id < currentStep;
        const isActive = step.id === currentStep;
        const isUpcoming = step.id > currentStep;
        const isLast = index === BROWSER_STEPS.length - 1;
        const Icon = step.icon;

        return (
          <Fragment key={step.id}>
            <div className="flex flex-col items-center gap-1.5">
              <div
                className={cn(
                  "flex size-6.5 items-center justify-center rounded-full transition-all duration-200",
                  isCompleted && "bg-foreground/95 text-primary-foreground ring-primary/20 ring-1",
                  isActive && "bg-foreground/95 text-primary-foreground ring-primary/25 ring-[1px]",
                  isUpcoming && "bg-background text-muted-foreground ring-border ring-1",
                )}>
                {isCompleted ? (
                  <svg
                    className="size-3.5"
                    viewBox="0 0 14 14"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    aria-hidden="true">
                    <path
                      d="M2.91699 7.4375L5.83366 11.0833L11.0837 2.91667"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                ) : (
                  <Icon
                    className={cn("size-3.5", isActive ? "opacity-100" : "opacity-60")}
                    aria-hidden="true"
                  />
                )}
              </div>
              <span
                className={cn(
                  "text-xs font-medium whitespace-nowrap transition-colors",
                  isActive || isCompleted ? "text-foreground" : "text-muted-foreground",
                )}>
                {step.label}
              </span>
            </div>
            {!isLast && (
              <div className="relative mx-1.5 mb-5 h-px flex-1 sm:mx-2.5">
                <div className="bg-border absolute inset-0 rounded-full" />
                <div
                  className={cn(
                    "bg-primary absolute inset-0 rounded-full transition-all duration-300",
                    isCompleted ? "w-full" : "w-0",
                  )}
                />
              </div>
            )}
          </Fragment>
        );
      })}
    </div>
  );
}
