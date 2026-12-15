import Link from "next/link";
import { getCategories } from "@/lib/api";
import type { Locale } from "@/lib/config";
import { paths } from "@/lib/urls";

/**
 * Small logo cards for the sections the newsroom promotes in the sidebar
 * (for example The Climate Post). Sits between the sidebar ad and "Most read".
 */
export async function SectionPromos({ locale }: { locale: Locale }) {
  const promoted = (await getCategories(locale)).filter((c) => c.sidebarPromo).slice(0, 3);
  if (promoted.length === 0) return null;
  return (
    <div className="space-y-3">
      {promoted.map((c) => (
        <Link
          key={c.id}
          href={paths.category(locale, c.slug)}
          className="group flex items-center gap-3 rounded-lg border border-rule bg-surface p-3 transition-colors hover:border-brand/50"
        >
          {c.logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element -- section logo from the newsroom's media URL
            <img src={c.logoUrl} alt="" width={160} height={64} loading="lazy" className="h-14 w-auto max-w-[45%] shrink-0 object-contain" />
          ) : null}
          <span className="min-w-0">
            <span className="block font-bold leading-snug group-hover:text-brand">{c.name}</span>
            {c.description && <span className="mt-0.5 line-clamp-2 block text-xs text-muted">{c.description}</span>}
          </span>
        </Link>
      ))}
    </div>
  );
}
