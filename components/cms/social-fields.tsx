"use client";

import { useTranslations } from "next-intl";
import { AUTHOR_NETWORKS } from "@/components/news/author-social";
import type { AuthorSocialKey } from "@/lib/types";
import { field } from "./shell";

export type SocialDraft = Partial<Record<AuthorSocialKey, string | null>>;

const PLACEHOLDER: Record<AuthorSocialKey, string> = {
  facebook: "https://www.facebook.com/…",
  x: "https://x.com/…",
  instagram: "https://www.instagram.com/…",
  linkedin: "https://www.linkedin.com/in/…",
  youtube: "https://www.youtube.com/@…",
  website: "https://…",
};

/** A reporter's profile links. Empty fields are not shown on the site. */
export function SocialFields({ value, onChange }: { value: SocialDraft; onChange: (v: SocialDraft) => void }) {
  const t = useTranslations("cms");
  return (
    <fieldset className="grid gap-3 sm:grid-cols-2">
      <legend className="mb-1 text-sm font-semibold">{t("users.social")}</legend>
      <p className="-mt-1 text-xs text-muted sm:col-span-2">{t("users.socialHelp")}</p>
      {AUTHOR_NETWORKS.map((n) => (
        <label key={n.key} className="text-sm">
          {n.label}
          <input
            type="url"
            inputMode="url"
            value={value[n.key] ?? ""}
            placeholder={PLACEHOLDER[n.key]}
            maxLength={300}
            onChange={(e) => onChange({ ...value, [n.key]: e.target.value.trim() })}
            className={field}
          />
        </label>
      ))}
    </fieldset>
  );
}

/** Every network, empty ones as "" so a cleared link is removed when saved. */
export const socialBody = (v: SocialDraft) => Object.fromEntries(AUTHOR_NETWORKS.map((n) => [n.key, v[n.key] ?? ""]));
