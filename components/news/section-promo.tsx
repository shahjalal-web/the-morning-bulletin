import Link from "next/link";
import { getCategories } from "@/lib/api";
import type { Locale } from "@/lib/config";
import type { Category } from "@/lib/types";
import { paths } from "@/lib/urls";

/** English slug of The Climate Post section; its card always shows in the sidebar. */
const CLIMATE_SLUG_EN = "the-climate-news";

const CLIMATE_BANNER = "/climate-post-logo.gif";

const CLIMATE_LABEL: Record<Locale, string> = {
  bn: "The Climate Post: জলবায়ু পাতাটি দেখুন",
  en: "The Climate Post: visit the section",
};

/**
 * Sidebar cards for promoted sections, between the sidebar ad and "Most read".
 * The Climate Post always gets the client's banner (public/climate-post-logo.gif); other sections appear when the
 * newsroom turns on "sidebar promo" for them in Taxonomy.
 */
export async function SectionPromos({ locale }: { locale: Locale }) {
  const categories = await getCategories(locale);
  const climate = categories.find((c) => c.alternates?.en === CLIMATE_SLUG_EN && !c.parentId);
  const others = categories.filter((c) => c.sidebarPromo && c.id !== climate?.id).slice(0, climate ? 2 : 3);
  if (!climate && others.length === 0) return null;
  return (
    <div className="space-y-3">
      {climate && <ClimatePostBanner locale={locale} category={climate} />}
      {others.map((c) => (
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

function ClimatePostBanner({ locale, category }: { locale: Locale; category: Category }) {
  // A logo uploaded in Taxonomy replaces the client's default banner.
  const src = category.logoUrl || CLIMATE_BANNER;
  return (
    <Link
      href={paths.category(locale, category.slug)}
      aria-label={CLIMATE_LABEL[locale]}
      className="mx-auto block max-w-[336px] overflow-hidden rounded-lg border border-rule transition-shadow hover:shadow-md"
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- animated GIF banner; served as-is so it keeps animating */}
      <img src={src} alt="The Climate Post" width={300} height={250} loading="lazy" className="block h-auto w-full" />
    </Link>
  );
}
