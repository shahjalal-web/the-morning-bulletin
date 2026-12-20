"use client";

import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { formatWhen, useApi } from "@/components/cms/hooks";
import { btn, btnPrimary, ErrorNote, field, PageTitle } from "@/components/cms/shell";
import { useAuth } from "@/components/providers";
import { apiFetch, ApiError } from "@/lib/client-api";

interface Reader {
  id: string;
  email?: string;
  displayName?: string;
  role: string;
  disabled: boolean;
  lastLoginAt?: string;
  createdAt?: string;
}

interface RoleOption {
  key: string;
  label: string;
}

/** A site reader: their account can be switched off, removed, or given a newsroom role. */
function ReaderRow({ reader, roles, onSaved }: { reader: Reader; roles: RoleOption[]; onSaved: () => void }) {
  const t = useTranslations("cms");
  const locale = useLocale();
  const [open, setOpen] = useState(false);
  const [role, setRole] = useState("");
  const [error, setError] = useState<string | null>(null);
  const save = async (body: Record<string, unknown>) => {
    setError(null);
    try {
      await apiFetch(`/admin/users/${reader.id}`, { method: "PATCH", body });
      onSaved();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : t("common.error"));
    }
  };
  return (
    <li className="py-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span>
          <span className="font-semibold break-all">{reader.displayName ?? reader.email}</span>
          <span className="ml-2 break-all text-sm text-muted">{reader.email}</span>
        </span>
        <span className="flex flex-wrap items-center gap-3 text-sm">
          {reader.disabled && <span className="text-breaking">{t("users.disabled")}</span>}
          <span className="text-muted">
            {t("readers.joined")}: {formatWhen(locale, reader.createdAt)}
          </span>
          <span className="text-muted">
            {t("users.lastLogin")}: {formatWhen(locale, reader.lastLoginAt)}
          </span>
          <button type="button" className="text-link underline" aria-expanded={open} onClick={() => setOpen(!open)}>
            {open ? t("common.close") : t("readers.manage")}
          </button>
        </span>
      </div>
      {open && (
        <div className="mt-3 grid gap-3 rounded border border-rule p-3 sm:grid-cols-2">
          <form
            className="flex flex-wrap items-end gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              if (role && window.confirm(t("readers.promoteConfirm", { name: reader.displayName ?? reader.email ?? "", role: roles.find((r) => r.key === role)?.label ?? role }))) void save({ role });
            }}
          >
            <label className="min-w-0 flex-1 text-sm">
              {t("readers.promote")}
              <select value={role} onChange={(e) => setRole(e.target.value)} className={field}>
                <option value="">{t("common.none")}</option>
                {roles.map((r) => (
                  <option key={r.key} value={r.key}>
                    {r.label}
                  </option>
                ))}
              </select>
            </label>
            <button type="submit" className={btnPrimary} disabled={!role}>
              {t("common.save")}
            </button>
          </form>
          <div className="flex flex-wrap items-end gap-2 sm:justify-end">
            <button type="button" className={btn} onClick={() => void save({ disabled: !reader.disabled })}>
              {reader.disabled ? t("readers.enable") : t("readers.disable")}
            </button>
            <button
              type="button"
              className="inline-flex min-h-11 items-center rounded border border-breaking px-4 text-sm font-semibold text-breaking hover:bg-breaking hover:text-breaking-ink"
              onClick={async () => {
                if (!window.confirm(t("readers.removeConfirm", { name: reader.displayName ?? reader.email ?? "" }))) return;
                setError(null);
                try {
                  await apiFetch(`/admin/users/${reader.id}`, { method: "DELETE" });
                  onSaved();
                } catch (err) {
                  setError(err instanceof ApiError ? err.message : t("common.error"));
                }
              }}
            >
              {t("users.remove")}
            </button>
          </div>
          <div className="sm:col-span-2">
            <ErrorNote message={error} />
          </div>
        </div>
      )}
    </li>
  );
}

export default function ReadersPage() {
  const t = useTranslations("cms");
  const locale = useLocale() as "bn" | "en";
  const { me } = useAuth();
  const roleList = useApi<{ data: { roles: { key: string; builtin: boolean; name: { bn?: string; en?: string }; permissions: string[] }[] } }>("/admin/roles");
  // Only newsroom roles the signed-in person may hand out.
  const roles: RoleOption[] = (roleList.data?.data.roles ?? [])
    .filter((r) => r.key !== "reader" && (me?.role === "admin" || !r.permissions.includes("users:manage")))
    .map((r) => ({ key: r.key, label: r.builtin ? t(`users.roles.${r.key}`) : r.name[locale] || r.name.bn || r.name.en || r.key }));
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const params = new URLSearchParams({ kind: "readers", page: String(page), limit: "25" });
  if (q) params.set("q", q);
  const { data, error, reload } = useApi<{ data: Reader[]; meta: { totalPages: number } }>(`/admin/users?${params}`);
  const list = data?.data ?? [];
  return (
    <div>
      <PageTitle>{t("nav.readers")}</PageTitle>
      <p className="mb-4 text-sm text-muted">{t("readers.intro")}</p>
      <label className="mb-4 block text-sm">
        {t("common.search")}
        <input type="search" value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} className={field} placeholder={t("readers.searchPlaceholder")} />
      </label>
      <ErrorNote message={error ? t("common.error") : null} />
      {data && list.length === 0 ? (
        <p className="text-muted">{t("common.empty")}</p>
      ) : (
        <ul className="divide-y divide-rule rounded-lg border border-rule bg-surface px-4">
          {list.map((r) => (
            <ReaderRow key={r.id} reader={r} roles={roles} onSaved={() => void reload()} />
          ))}
        </ul>
      )}
      {data && data.meta.totalPages > 1 && (
        <div className="mt-4 flex justify-between">
          <button type="button" className={btn} disabled={page <= 1} onClick={() => setPage(page - 1)}>
            ←
          </button>
          <button type="button" className={btn} disabled={page >= data.meta.totalPages} onClick={() => setPage(page + 1)}>
            →
          </button>
        </div>
      )}
    </div>
  );
}
