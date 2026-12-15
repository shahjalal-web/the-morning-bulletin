import Link from "next/link";
import type { ReactNode } from "react";
import type { Locale } from "@/lib/config";
import { formatDateTime, formatTime, formatDate, dhakaDay } from "@/lib/format";
import { getT } from "@/lib/i18n";
import type { ArticleCard } from "@/lib/types";
import { AuthorSocial, avatarSrc } from "./author-social";
import { paths } from "@/lib/urls";

/** Absolute, time-zone fixed timestamps: no fake "x minutes ago" freshness. */
export function StoryTime({ locale, iso, mode = "auto" }: { locale: Locale; iso: string; mode?: "auto" | "full" | "date" }) {
  const text = mode === "full" ? formatDateTime(locale, iso) : mode === "date" ? formatDate(locale, iso, "medium") : formatShort(locale, iso);
  return <time dateTime={iso}>{text}</time>;
}

function formatShort(locale: Locale, iso: string) {
  return `${formatDate(locale, iso, "medium")} · ${formatTime(locale, iso)}`;
}

export function StoryMeta({ locale, story, showAuthors = false }: { locale: Locale; story: ArticleCard; showAuthors?: boolean }) {
  const t = getT(locale, "common");
  return (
    <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-[0.8125rem] text-muted">
      {showAuthors && story.authors.length > 0 && <span>{story.authors.map((a) => a.name).join(", ")}</span>}
      {story.publishedAt && <StoryTime locale={locale} iso={story.publishedAt} />}
      <span aria-hidden="true">·</span>
      <span>{t("minutesRead", { count: story.readingMinutes })}</span>
    </p>
  );
}

/**
 * The story's byline box: the reporter's photo (or the masthead mark for the
 * news desk), their linked name, and below it when the story was published.
 * The reading and sharing tools sit in the box's lower row.
 */
export function BylineCard({ locale, story, children }: { locale: Locale; story: ArticleCard; children?: ReactNode }) {
  const t = getT(locale, "common");
  const photos = story.authors.filter((a) => a.avatarUrl).slice(0, 3);
  return (
    <div className="mt-4 rounded-xl border border-rule border-t-[3px] border-t-brand/50 bg-surface p-3 sm:p-4">
      <div className="flex items-center gap-3">
        <div className="flex shrink-0 -space-x-3">
          {/* eslint-disable @next/next/no-img-element -- small byline photos from the newsroom's own media URLs */}
          {photos.length > 0 ? (
            photos.map((a) => (
              <img key={a.id} src={avatarSrc(a.avatarUrl!, 112)} alt="" width={56} height={56} loading="lazy" className="h-12 w-12 rounded-full border-2 border-brand/40 bg-paper object-cover ring-2 ring-surface sm:h-14 sm:w-14" />
            ))
          ) : (
            <img src="/brand/mark.svg" alt="" width={56} height={56} className="h-12 w-12 rounded-full border-2 border-brand/40 bg-paper p-1.5 sm:h-14 sm:w-14" />
          )}
          {/* eslint-enable @next/next/no-img-element */}
        </div>
        <div className="min-w-0">
          <p className="text-base font-bold leading-snug text-brand sm:text-lg">
            {story.authors.length === 0
              ? t("newsDesk")
              : story.authors.map((a, i) => (
                  <span key={a.id}>
                    {i > 0 && ", "}
                    {a.slug ? (
                      <Link href={paths.author(locale, a.slug)} className="underline decoration-brand/40 underline-offset-4 hover:decoration-brand">
                        {a.name}
                      </Link>
                    ) : (
                      a.name
                    )}
                  </span>
                ))}
          </p>
          {story.publishedAt && (
            <p className="mt-0.5 text-sm text-muted">
              {t("publishedAt")}:{" "}
              <Link href={paths.archiveDay(locale, dhakaDay(story.publishedAt))} className="hover:underline">
                <StoryTime locale={locale} iso={story.publishedAt} mode="full" />
              </Link>
            </p>
          )}
          {story.updatedAt && (
            <p className="text-xs text-muted">
              {t("updated")}: <StoryTime locale={locale} iso={story.updatedAt} mode="full" />
            </p>
          )}
        </div>
      </div>
      {/* The reporter's own profile links (for a single byline; several reporters link from their pages). */}
      {story.authors.length === 1 && story.authors[0]!.social && Object.keys(story.authors[0]!.social).length > 0 && (
        <div className="mt-2 pl-[3.75rem] sm:pl-[4.25rem]">
          <AuthorSocial name={story.authors[0]!.name} social={story.authors[0]!.social} />
        </div>
      )}
      {children && <div className="no-print mt-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-rule pt-3">{children}</div>}
    </div>
  );
}
