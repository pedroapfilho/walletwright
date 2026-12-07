"use client";

import { useEffect, useRef, useState } from "react";

type CopyButtonProps = {
  label: string;
  value: string;
};

const RESET_DELAY_MS = 2000;

const ICON_PROPS = {
  "aria-hidden": true,
  fill: "none",
  stroke: "currentColor",
  strokeLinecap: "round",
  strokeLinejoin: "round",
  strokeWidth: 2,
  viewBox: "0 0 24 24",
  xmlns: "http://www.w3.org/2000/svg",
} as const;

const CopyButton = ({ label, value }: CopyButtonProps) => {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(
    () => () => {
      clearTimeout(timerRef.current);
    },
    [],
  );

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => {
        setCopied(false);
      }, RESET_DELAY_MS);
    } catch {
      // Clipboard unavailable (insecure context or denied permission); do nothing.
    }
  };

  return (
    <>
      <button
        aria-label={label}
        className="group focus-visible:outline-ring relative inline-flex size-7 shrink-0 items-center justify-center rounded-sm transition-transform duration-150 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 active:scale-95"
        data-copied={copied}
        onClick={() => {
          void handleCopy();
        }}
        type="button"
      >
        <svg
          {...ICON_PROPS}
          className="absolute size-4 scale-50 opacity-0 blur-xs transition duration-200 ease-out group-data-[copied=true]:scale-100 group-data-[copied=true]:opacity-100 group-data-[copied=true]:blur-none"
        >
          <path d="m5 13 4 4L19 7" />
        </svg>
        <svg
          {...ICON_PROPS}
          className="absolute size-4 transition duration-200 ease-out group-data-[copied=true]:scale-50 group-data-[copied=true]:opacity-0 group-data-[copied=true]:blur-xs"
        >
          <rect height="13" rx="2" ry="2" width="13" x="9" y="9" />
          <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
        </svg>
        <span
          aria-hidden="true"
          className="size-touch-target absolute top-1/2 left-1/2 -translate-1/2 pointer-fine:hidden"
        />
      </button>
      {/*
        A swapped icon plus a mutated aria-label is not reliably announced on the
        focused element, so success needs its own live region.
      */}
      <span aria-live="polite" className="sr-only">
        {copied ? "Copied" : ""}
      </span>
    </>
  );
};

export { CopyButton };
