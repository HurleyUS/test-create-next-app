/**
 * Components Marketing Live Chat public module surface.
 */
"use client";

import dynamic from "next/dynamic";
import * as React from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const LiveChatPanel = dynamic(() => import("./live-chat-panel"), {
  ssr: false,
});

/** Renders a lightweight floating trigger and lazy-loads the AI chat panel on first click. */
export default function LiveChat({
  className,
  apiConfigured = true,
}: {
  className?: string;
  apiConfigured?: boolean;
}) {
  const [activated, setActivated] = React.useState(false);

  if (activated) {
    return <LiveChatPanel className={className} apiConfigured={apiConfigured} defaultOpen />;
  }

  return (
    <div className={cn("fixed right-6 bottom-6 z-50", className)}>
      <Button
        type="button"
        size="icon-lg"
        className="size-12 rounded-full shadow-lg"
        aria-label="Open accessibility assistant chat"
        onClick={() => setActivated(true)}
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden
        >
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
        </svg>
      </Button>
    </div>
  );
}
