import { ArrowUpRight } from "lucide-react";
import { handleCheck, handleErrors } from "@/content/site";
import { cleanHandle, handleFromLink, handleProblem, instagramUrl, isHandle } from "@/lib/forms";
import { cn } from "@/lib/utils";

/**
 * Run on every input of an Instagram handle field (the hero boxes and both
 * concept forms):
 * - drops a typed or pasted "@" (it's already shown before the box) and
 *   swaps a pasted profile link for the handle in it;
 * - marks the field invalid with the message for the rule it breaks
 *   (handleErrors), which the error under the field shows on submit.
 * Returns the cleaned value.
 */
export function tidyHandleInput(input: HTMLInputElement): string {
  const value = input.value;
  if (value.trimStart().startsWith("@") || handleFromLink(value)) {
    input.value = cleanHandle(value);
  }
  const handle = cleanHandle(input.value);
  const problem = handle ? handleProblem(handle) : null;
  input.setCustomValidity(problem ? handleErrors[problem] : "");
  return handle;
}

/**
 * "Check it’s you: instagram.com/bombay.creamery ↗" under a handle field,
 * once the handle is valid: one tap to see it's the right account.
 * tone: the section it sits on (ivory forms, the ink hero).
 */
export function HandleCheck({
  handle,
  tone = "ivory",
  className,
}: {
  handle: string;
  tone?: "ivory" | "ink";
  className?: string;
}) {
  if (!isHandle(handle)) return null;
  return (
    <p className={cn("text-sm", tone === "ink" ? "text-ivory/75" : "text-ink/70", className)}>
      {handleCheck.label}{" "}
      <a
        href={instagramUrl(handle)}
        target="_blank"
        rel="noopener noreferrer"
        className={cn(
          "font-semibold [overflow-wrap:anywhere] underline underline-offset-4 transition-colors duration-300",
          "focus-visible:outline-2 focus-visible:outline-offset-2",
          tone === "ink"
            ? "text-ivory decoration-ivory/40 hover:text-wine-light hover:decoration-wine-light focus-visible:outline-ivory"
            : "text-wine decoration-wine/40 hover:decoration-wine focus-visible:outline-wine",
        )}
      >
        {/* Breaks after the "/" if the line is full, not mid-handle. */}
        instagram.com/<wbr />
        {handle.slice(0, -1)}
        {/* The arrow stays with the last letter, never alone on a line. */}
        <span className="whitespace-nowrap">
          {handle.slice(-1)}
          <ArrowUpRight aria-hidden="true" className="ml-0.5 inline size-3.5 align-[-0.125em]" />
        </span>
        <span className="sr-only"> {handleCheck.newTab}</span>
      </a>
    </p>
  );
}
