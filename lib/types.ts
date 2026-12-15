import type { Locale } from "./config";

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  parentId: string | null;
  /** False when the newsroom hid it from the menu bar (its page still works). */
  inMenu?: boolean;
  /** Section logo, shown on its sidebar card when `sidebarPromo` is on. */
  logoUrl?: string | null;
  sidebarPromo?: boolean;
  alternates: Record<Locale, string | null>;
}

export interface CategoryDetail extends Category {
  parent: Category | null;
  children: Category[];
}

export interface Tag {
  id: string;
  name: string;
  slug: string | null;
  alternates: Record<Locale, string | null>;
  count?: number;
}

/** Profile networks a reporter's byline may link to. */
export type AuthorSocialKey = "facebook" | "x" | "instagram" | "linkedin" | "youtube" | "website";
export type AuthorSocialLinks = Partial<Record<AuthorSocialKey, string>>;

export interface AuthorRef {
  id: string;
  name: string;
  slug: string | null;
  avatarUrl: string | null;
  /** Only the reporter's filled-in profile links. */
  social?: AuthorSocialLinks;
}

export interface Author extends AuthorRef {
  bio: string;
}

export interface Image {
  id: string;
  provider: "cloudinary" | "static";
  url: string;
  width: number;
  height: number;
  alt: string;
  caption: string;
  credit: string;
  focalX: number;
  focalY: number;
}

export type ArticleFormat = "standard" | "explainer" | "opinion" | "photo" | "video" | "gallery";

export interface ArticleCard {
  id: string;
  translationGroup: string;
  locale: Locale;
  slug: string;
  title: string;
  summary: string;
  format: ArticleFormat;
  category: Category | null;
  image: Image | null;
  authors: AuthorRef[];
  readingMinutes: number;
  publishedAt: string | null;
  updatedAt: string | null;
  isBreaking: boolean;
  views?: number;
}

export interface ArticleDetail extends ArticleCard {
  body: string;
  tags: Tag[];
  videoUrl: string | null;
  /** Photo gallery stories: photos in order, each with its own caption and credit. */
  gallery?: Image[];
  seo: { title: string; description: string; canonicalUrl: string; socialImage: Image | null };
  translations: { locale: Locale; slug: string }[];
}

export interface PageMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface Homepage {
  breaking: ArticleCard[];
  lead: ArticleCard | null;
  top: ArticleCard[];
  latest: ArticleCard[];
  editorsPicks: ArticleCard[];
  explainers: ArticleCard[];
  visual: ArticleCard[];
  opinion: ArticleCard[];
  sections: HomeBlock[];
}

export type HomeVariant = "feature" | "side" | "center" | "trio" | "grid" | "list" | "mosaic";
export type HomeWidth = 12 | 9 | 8 | 6 | 4 | 3 | 2;
/** One homepage block, in the order and width the editors chose (12 columns per row). */
export type HomeBlock =
  | { kind: "section"; category: Category; variant: HomeVariant; width: HomeWidth; items: ArticleCard[] }
  | { kind: "ad"; width: HomeWidth };

export type SocialKey = "facebook" | "x" | "youtube" | "instagram" | "linkedin" | "tiktok" | "whatsapp" | "telegram";

export interface AdPlacement {
  key: string;
  slotId: string;
  format: "auto" | "rectangle" | "horizontal" | "fluid";
  minHeight: number;
}

export interface EditorialPage {
  key: string;
  locale: Locale;
  title: string;
  body: string;
  updatedAt: string;
}
