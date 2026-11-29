"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";

/**
 * The section bar on large screens: one line only. Sections that do not fit are hidden
 * (they are all in the "All sections" menu beside the bar). Until this runs the row clips
 * its overflow; afterwards it is visible again so the subsection dropdowns can open.
 * Small screens keep the sideways-scrolling row.
 */
export function FitRow({ className, children }: { className: string; children: ReactNode }) {
  const ref = useRef<HTMLUListElement>(null);

  useLayoutEffect(() => {
    const row = ref.current;
    if (!row) return;
    const large = window.matchMedia("(min-width: 1024px)");
    const fit = () => {
      const items = Array.from(row.children) as HTMLElement[];
      for (const li of items) li.hidden = false;
      if (!large.matches) {
        row.style.overflow = "";
        return;
      }
      const right = row.getBoundingClientRect().right;
      let full = false;
      for (const li of items) {
        if (!full && li.getBoundingClientRect().right > right + 0.5) full = true;
        li.hidden = full;
      }
      row.style.overflow = "visible";
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(row);
    large.addEventListener("change", fit);
    // Web fonts change the width of every label.
    void document.fonts?.ready.then(fit);
    return () => {
      observer.disconnect();
      large.removeEventListener("change", fit);
    };
  }, []);

  return (
    <ul ref={ref} className={className}>
      {children}
    </ul>
  );
}
