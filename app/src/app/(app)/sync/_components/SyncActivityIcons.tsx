import type {SVGProps} from "react";

export function CircularSpinnerIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 16 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}>
      <path
        d="M13.6668 8C13.6668 11.1296 11.1298 13.6667 8.00016 13.6667C4.87055 13.6667 2.3335 11.1296 2.3335 8C2.3335 4.87039 4.87055 2.33334 8.00016 2.33334C11.1298 2.33334 13.6668 4.87039 13.6668 8Z"
        stroke="currentColor"
        strokeOpacity="0.3"
        strokeWidth="3"
      />
      <path
        d="M13.5787 9C13.1642 11.3281 11.3281 13.1642 9 13.5787"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}
