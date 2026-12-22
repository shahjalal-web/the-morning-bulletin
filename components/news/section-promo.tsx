import Link from "next/link";
import { getCategories } from "@/lib/api";
import type { Locale } from "@/lib/config";
import type { Category } from "@/lib/types";
import { paths } from "@/lib/urls";

/** English slug of The Climate Post section; its card always shows in the sidebar. */
const CLIMATE_SLUG_EN = "the-climate-news";

const CLIMATE_COPY: Record<Locale, { kicker: string; tagline: string; cta: string }> = {
  bn: { kicker: "বিশেষ পাতা", tagline: "জলবায়ু, পরিবেশ ও আমাদের পৃথিবীর খবর", cta: "পাতাটি দেখুন" },
  en: { kicker: "Special section", tagline: "Climate, environment and the planet we share", cta: "Visit the section" },
};

/**
 * Sidebar cards for promoted sections, between the sidebar ad and "Most read".
 * The Climate Post always gets a designed banner; other sections appear when the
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
  const copy = CLIMATE_COPY[locale];
  const href = paths.category(locale, category.slug);
  // A logo uploaded in Taxonomy replaces the built-in design.
  if (category.logoUrl) {
    return (
      <Link href={href} aria-label={`The Climate Post: ${copy.cta}`} className="block overflow-hidden rounded-lg border border-rule">
        {/* eslint-disable-next-line @next/next/no-img-element -- section logo from the newsroom's media URL */}
        <img src={category.logoUrl} alt="The Climate Post" loading="lazy" className="h-auto w-full" />
      </Link>
    );
  }
  return (
    <Link
      href={href}
      aria-label={`The Climate Post: ${copy.cta}`}
      className="group relative block overflow-hidden rounded-lg bg-[#0b3d2e] text-white shadow-sm ring-1 ring-black/5 transition-shadow hover:shadow-md"
    >
      <ClimateArt />
      <div className="relative flex min-h-40 flex-col justify-between p-4">
        <div>
          <p className={locale === "en" ? "text-[11px] font-semibold uppercase tracking-[0.18em] text-emerald-200" : "text-xs font-semibold text-emerald-200"}>{copy.kicker}</p>
          <p className="mt-1 font-serif text-[1.65rem] font-bold leading-none tracking-tight">
            <span className="block text-sm font-semibold italic text-emerald-100">The</span>
            Climate Post
          </p>
          <p className="mt-2 max-w-[58%] text-xs leading-snug text-emerald-50/90">{copy.tagline}</p>
        </div>
        <span className="mt-3 inline-flex w-fit items-center gap-1 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-[#0b3d2e] transition-transform group-hover:translate-x-0.5">
          {copy.cta} <span aria-hidden>→</span>
        </span>
      </div>
    </Link>
  );
}

/** Decorative globe-and-leaf artwork drawn behind the banner text. */
function ClimateArt() {
  return (
    <svg aria-hidden viewBox="0 0 320 180" preserveAspectRatio="xMaxYMid slice" className="absolute inset-0 h-full w-full">
      <defs>
        <linearGradient id="cp-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#0b3d2e" />
          <stop offset="0.6" stopColor="#0f5a43" />
          <stop offset="1" stopColor="#1b7a5a" />
        </linearGradient>
        <radialGradient id="cp-globe" cx="0.38" cy="0.35" r="0.75">
          <stop offset="0" stopColor="#5fd3a7" />
          <stop offset="0.55" stopColor="#1f9a73" />
          <stop offset="1" stopColor="#0d5c44" />
        </radialGradient>
        <linearGradient id="cp-leaf" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" stopColor="#a3e635" />
          <stop offset="1" stopColor="#d9f99d" />
        </linearGradient>
      </defs>
      <rect width="320" height="180" fill="url(#cp-bg)" />
      {/* Sun glow */}
      <circle cx="292" cy="22" r="40" fill="#fde68a" opacity="0.18" />
      <circle cx="292" cy="22" r="18" fill="#fde68a" opacity="0.35" />
      {/* Globe */}
      <g transform="translate(250 112)">
        <circle r="62" fill="url(#cp-globe)" />
        <g fill="#0b3d2e" opacity="0.35">
          <path d="M-38-30c10-8 24-6 30 2 5 7-2 12 4 19 6 6 14 2 16 10 2 9-9 15-19 12-12-4-10-15-20-18-9-3-18-2-19-10-1-6 3-11 8-15z" />
          <path d="M14-50c9 1 18 6 22 14 3 7-4 10-10 8-7-2-9-9-15-11-5-2-6-12 3-11z" />
          <path d="M20 8c10-4 24 0 28 10 4 11-4 24-16 27-9 2-14-6-13-14 1-7-8-10-7-15 0-4 3-6 8-8z" />
        </g>
        {/* Latitude and longitude lines */}
        <g fill="none" stroke="#d1fae5" strokeOpacity="0.28" strokeWidth="1.2">
          <ellipse rx="62" ry="22" />
          <ellipse rx="26" ry="62" />
          <path d="M-62 0h124" />
        </g>
        <circle r="62" fill="none" stroke="#d1fae5" strokeOpacity="0.45" strokeWidth="1.5" />
      </g>
      {/* Leaf growing over the globe */}
      <g transform="translate(212 62) rotate(-28)">
        <path d="M0 0C14-30 52-38 74-30 66-6 38 18 0 0z" fill="url(#cp-leaf)" />
        <path d="M0 0C22-12 44-22 70-29" fill="none" stroke="#3f6212" strokeWidth="1.6" strokeLinecap="round" />
        <path d="M0 0c-6 6-9 14-9 22" fill="none" stroke="#a3e635" strokeWidth="2.2" strokeLinecap="round" />
      </g>
      {/* Waves along the bottom */}
      <path d="M0 160c30-10 55 10 85 0s55 10 85 0 55 10 85 0 45 8 65 0v20H0z" fill="#38bdf8" opacity="0.22" />
      <path d="M0 170c30-8 55 8 85 0s55 8 85 0 55 8 85 0 45 6 65 0v10H0z" fill="#38bdf8" opacity="0.3" />
      {/* Darken the left so the text stays readable */}
      <rect width="200" height="180" fill="url(#cp-bg)" opacity="0.55" />
    </svg>
  );
}
