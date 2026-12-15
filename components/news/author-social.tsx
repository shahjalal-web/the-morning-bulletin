import { SOCIAL_LABEL, SocialIcon } from "@/components/site/social-icons";
import type { AuthorSocialKey, AuthorSocialLinks } from "@/lib/types";

/** Order and labels of the networks a reporter may link to. */
export const AUTHOR_NETWORKS: { key: AuthorSocialKey; label: string }[] = [
  ...(["facebook", "x", "instagram", "linkedin", "youtube"] as const).map((key) => ({ key, label: SOCIAL_LABEL[key] })),
  { key: "website", label: "Website" },
];

function NetworkIcon({ name }: { name: AuthorSocialKey }) {
  if (name !== "website") return <SocialIcon name={name} />;
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3c2.5 2.4 3.8 5.4 3.8 9s-1.3 6.6-3.8 9c-2.5-2.4-3.8-5.4-3.8-9S9.5 5.4 12 3Z" />
    </svg>
  );
}

/** A reporter's social profile links as round icon buttons. Renders nothing when none are set. */
export function AuthorSocial({ name, social, size = "sm" }: { name: string; social?: AuthorSocialLinks; size?: "sm" | "md" }) {
  const links = AUTHOR_NETWORKS.filter((n) => social?.[n.key]);
  if (links.length === 0) return null;
  const box = size === "md" ? "h-10 w-10 [&_svg]:h-5 [&_svg]:w-5" : "h-8 w-8 [&_svg]:h-4 [&_svg]:w-4";
  return (
    <ul className="flex flex-wrap items-center gap-1.5">
      {links.map((n) => (
        <li key={n.key}>
          <a
            href={social![n.key]}
            target="_blank"
            rel="noopener noreferrer nofollow me"
            aria-label={`${name}: ${n.label}`}
            title={n.label}
            className={`inline-flex ${box} items-center justify-center rounded-full border border-rule text-ink-2 transition-colors hover:border-brand hover:bg-brand hover:text-brand-ink`}
          >
            <NetworkIcon name={n.key} />
          </a>
        </li>
      ))}
    </ul>
  );
}

/**
 * A square, face-centred version of a reporter photo for the round byline frame.
 * Cloudinary photos are cropped on the fly; other addresses are used as they are.
 */
export function avatarSrc(url: string, px: number) {
  const m = url.match(/^(https:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\/)(.+)$/);
  return m ? `${m[1]}c_fill,g_face,w_${px},h_${px},f_auto,q_auto/${m[2]}` : url;
}
