import type { LucideIcon } from "lucide-react";
import { Stagger } from "@/components/motion";

export type FeatureCardItem = {
  id: string;
  title: string;
  body: string;
  icon: LucideIcon;
  /** A small label on the card, e.g. the package it comes with. */
  badge?: string;
};

/** The "What you get" cards (home and /creators): icon, title, a line each, staggered in. */
export function FeatureCards({ items }: { items: FeatureCardItem[] }) {
  return (
    <Stagger as="ul" variant="card" className="grid gap-4 sm:grid-cols-2 md:gap-5">
      {items.map(({ id, title, body, icon: Icon, badge }) => (
        <li key={id} className="flex flex-col gap-4 rounded-3xl bg-ink/[0.04] p-6 md:p-8">
          <div className="flex items-start justify-between gap-4">
            <Icon aria-hidden="true" strokeWidth={1.5} className="size-7 text-wine" />
            {badge && (
              <span className="rounded-full border border-ink/15 px-2.5 py-1 text-xs font-semibold text-ink/70">
                {badge}
              </span>
            )}
          </div>
          <h3 className="text-xl md:text-2xl">{title}</h3>
          <p className="text-ink/75">{body}</p>
        </li>
      ))}
    </Stagger>
  );
}
