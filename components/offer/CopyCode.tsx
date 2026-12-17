"use client";

import { Check, Copy } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/Button";
import { offer } from "@/content/site";
import { cn } from "@/lib/utils";

/** How long the button says "Copied". */
const COPIED_MS = 2000;

/**
 * Copies the code. If the clipboard isn't allowed, it selects the code's
 * text (`targetId`) instead, so it can be copied by hand.
 */
export function CopyCode({ code, targetId, className }: { code: string; targetId: string; className?: string }) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), COPIED_MS);
    return () => window.clearTimeout(timer);
  }, [copied]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
    } catch {
      const target = document.getElementById(targetId);
      const selection = window.getSelection();
      if (!target || !selection) return;
      const range = document.createRange();
      range.selectNodeContents(target);
      selection.removeAllRanges();
      selection.addRange(range);
    }
  };

  return (
    <Button
      variant="secondary"
      size="sm"
      onClick={copy}
      // 44px: a touch target. "Copy the code" names it; the change to "Copied" is announced.
      className={cn("h-11 shrink-0 px-4", className)}
      aria-label={copied ? undefined : offer.copy.label}
    >
      {copied ? <Check aria-hidden="true" className="size-4" /> : <Copy aria-hidden="true" className="size-4" />}
      <span aria-live="polite">{copied ? offer.copy.done : offer.copy.idle}</span>
    </Button>
  );
}
