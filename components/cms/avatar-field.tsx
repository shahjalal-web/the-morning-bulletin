"use client";

/* eslint-disable @next/next/no-img-element -- byline photos come from arbitrary media URLs */
import { useTranslations } from "next-intl";
import { useState } from "react";
import { avatarSrc } from "@/components/news/author-social";
import { MediaPicker } from "./media-picker";
import { btn } from "./shell";
import { uploadImage } from "./upload";

/** A round photo or logo (byline photo, section logo): upload one, pick one from the media library, or remove it. */
export function AvatarField({ value, onChange, help }: { value: string; onChange: (url: string) => void; help?: string }) {
  const t = useTranslations("cms");
  const [picker, setPicker] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  return (
    <div className="flex flex-wrap items-center gap-3 text-sm">
      <img
        src={value ? avatarSrc(value, 128) : "/brand/mark.png"}
        alt=""
        width={64}
        height={64}
        className={`h-16 w-16 shrink-0 rounded-full border-2 border-brand/40 bg-paper object-cover ${value ? "" : "p-2 opacity-60"}`}
      />
      <div className="flex flex-wrap items-center gap-2">
        <label className={`${btn} cursor-pointer`}>
          {busy ? t("common.loading") : t("users.photoUpload")}
          <input
            type="file"
            accept="image/*"
            className="sr-only"
            disabled={busy}
            onChange={async (e) => {
              const file = e.target.files?.[0];
              e.target.value = "";
              if (!file) return;
              setBusy(true);
              setError(false);
              try {
                onChange((await uploadImage(file)).url);
              } catch {
                setError(true);
              } finally {
                setBusy(false);
              }
            }}
          />
        </label>
        <button type="button" className={btn} onClick={() => setPicker(true)}>
          {t("users.photoLibrary")}
        </button>
        {value && (
          <button type="button" className="text-sm text-breaking underline" onClick={() => onChange("")}>
            {t("users.photoRemove")}
          </button>
        )}
      </div>
      <p className="w-full text-xs text-muted">{error ? <span className="text-breaking">{t("editor.uploadFailed")}</span> : (help ?? t("users.photoHelp"))}</p>
      <MediaPicker open={picker} onClose={() => setPicker(false)} onSelect={(m) => onChange(m.url)} />
    </div>
  );
}
