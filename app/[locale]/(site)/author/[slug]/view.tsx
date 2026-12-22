import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AuthorSocial, avatarSrc } from "@/components/news/author-social";
import { Breadcrumbs, JsonLd } from "@/components/news/common";
import { PagedList, pagePath } from "@/components/news/paged-list";
import { AlternateLink } from "@/components/site/header-controls";
import { getAuthor } from "@/lib/api";
import { isLocale, otherLocale, SITE_URL } from "@/lib/config";
import { getT } from "@/lib/i18n";
import { pageMetadata } from "@/lib/seo";
import { absolute, decodeSlug, paths } from "@/lib/urls";

async function loadAuthor(rawLocale: string, rawSlug: string) {
  if (!isLocale(rawLocale)) notFound();
  const author = await getAuthor(rawLocale, decodeSlug(rawSlug));
  if (!author?.slug) notFound();
  return { locale: rawLocale, author: { ...author, slug: author.slug } };
}

export async function authorMetadata(rawLocale: string, rawSlug: string, page: number): Promise<Metadata> {
  const { locale, author } = await loadAuthor(rawLocale, rawSlug);
  const t = getT(locale, "list");
  return pageMetadata({
    locale,
    title: page > 1 ? `${author.name} · ${t("page", { page })}` : author.name,
    description: author.bio || t("authorDescription", { name: author.name }),
    // Author slugs are shared across languages.
    path: (l) => pagePath(paths.author(l, author.slug), page),
  });
}

export async function AuthorView({ rawLocale, rawSlug, page }: { rawLocale: string; rawSlug: string; page: number }) {
  const { locale, author } = await loadAuthor(rawLocale, rawSlug);
  const t = getT(locale, "list");
  return (
    <>
      <AlternateLink href={paths.author(otherLocale(locale), author.slug)} />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ProfilePage",
          mainEntity: {
            "@type": "Person",
            name: author.name,
            description: author.bio || undefined,
            image: author.avatarUrl || undefined,
            sameAs: Object.values(author.social ?? {}).filter(Boolean),
            url: absolute(paths.author(locale, author.slug)),
            worksFor: { "@id": `${SITE_URL}/#organization` },
          },
        }}
      />
      <div>
        <Breadcrumbs locale={locale} items={[{ name: author.name }]} />
        {/* The reporter's own introduction comes first, then every story they have published. */}
        <header className="mt-4 flex flex-col gap-4 border-b border-rule pb-6 sm:flex-row sm:items-center sm:gap-6">
          {/* eslint-disable-next-line @next/next/no-img-element -- byline photo from the newsroom's media URL */}
          <img
            src={author.avatarUrl ? avatarSrc(author.avatarUrl, 224) : "/brand/mark.png"}
            alt=""
            width={112}
            height={112}
            className={`h-24 w-24 shrink-0 rounded-full border-2 border-brand/40 bg-surface object-cover sm:h-28 sm:w-28 ${author.avatarUrl ? "" : "p-3"}`}
          />
          <div className="min-w-0">
            <h1 className="headline text-3xl uppercase sm:text-4xl">{author.name}</h1>
            <p className="mt-2 max-w-3xl whitespace-pre-line text-lg text-ink-2">{author.bio || t("authorDescription", { name: author.name })}</p>
            <div className="mt-3">
              <AuthorSocial name={author.name} social={author.social} size="md" />
            </div>
          </div>
        </header>
        <h2 className="mt-6 text-sm font-bold uppercase tracking-wide text-muted">{t("stories")}</h2>
        <PagedList locale={locale} page={page} query={{ author: author.slug }} basePath={paths.author(locale, author.slug)} />
      </div>
    </>
  );
}
