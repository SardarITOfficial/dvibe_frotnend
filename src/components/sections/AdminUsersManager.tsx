"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useTranslations } from "next-intl";
import { FiSearch, FiUsers } from "react-icons/fi";

import PartnerPageHeader from "@/components/common/PartnerPageHeader";
import AdminUserDetails from "@/components/sections/AdminUserDetails";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { Select } from "@/components/ui/Select";
import { ADMIN_ROLE_CLASSES, USER_ROLE_IDS } from "@/constants/admin";
import { getAdminUsers } from "@/lib/api/adminUsers";
import type { AdminUser, AdminUserList, AdminUserRole } from "@/types";

const PAGE_SIZE = 20;
const HEAD_CELL_CLASSES = "px-5 py-3 font-medium";
const COUNT_LABEL_CLASSES = "mr-1 text-xs text-muted md:hidden";

type Result = { key: string; list: AdminUserList | null };

export default function AdminUsersManager() {
  const t = useTranslations("Admin");
  const [draft, setDraft] = useState("");
  const [search, setSearch] = useState("");
  const [role, setRole] = useState<AdminUserRole | "">("");
  const [page, setPage] = useState(1);
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<Result | null>(null);
  const [selected, setSelected] = useState<AdminUser | null>(null);

  const key = `${search}|${role}|${page}|${attempt}`;

  useEffect(() => {
    let isActive = true;

    getAdminUsers({
      search: search || undefined,
      role: role || undefined,
      limit: PAGE_SIZE,
      offset: (page - 1) * PAGE_SIZE,
    })
      .then((list) => isActive && setResult({ key, list }))
      .catch(() => isActive && setResult({ key, list: null }));

    return () => {
      isActive = false;
    };
  }, [key, search, role, page]);

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSearch(draft.trim());
    setPage(1);
  }

  function handleRoleChange(value: string) {
    setRole(USER_ROLE_IDS.find((id) => id === value) ?? "");
    setPage(1);
  }

  const isLoading = result?.key !== key;
  const list = result?.list ?? null;
  const totalPages = list ? Math.max(1, Math.ceil(list.total / PAGE_SIZE)) : 1;

  return (
    <div className="flex w-full flex-col gap-6">
      <PartnerPageHeader
        icon={FiUsers}
        title={t("users.title")}
        description={t("users.description")}
      />

      <div className="flex flex-wrap items-center gap-3">
        <form
          onSubmit={handleSearch}
          className="flex min-w-0 flex-1 basis-72 items-center gap-3"
        >
          <Input
            variant="bare"
            icon={<FiSearch size={16} strokeWidth={1.5} />}
            wrapperClassName="h-12 min-w-0 flex-1 rounded-full border border-border bg-background px-4 transition-colors focus-within:border-accent"
            value={draft}
            placeholder={t("users.searchPlaceholder")}
            aria-label={t("users.searchPlaceholder")}
            onChange={(event) => setDraft(event.target.value)}
          />
          <Button type="submit" variant="accent" size="md">
            {t("users.search")}
          </Button>
        </form>

        <Select
          variant="field"
          wrapperClassName="sm:w-56"
          aria-label={t("users.columns.role")}
          value={role}
          options={[
            { value: "", label: t("users.allRoles") },
            ...USER_ROLE_IDS.map((id) => ({
              value: id,
              label: t(`users.roles.${id}`),
            })),
          ]}
          onChange={handleRoleChange}
        />
      </div>

      {isLoading && <p className="text-muted">{t("loading")}</p>}

      {!isLoading && !list && (
        <div className="flex flex-col items-start gap-3">
          <p className="text-danger">{t("loadFailed")}</p>
          <Button
            type="button"
            variant="soft"
            size="sm"
            onClick={() => setAttempt((previous) => previous + 1)}
          >
            {t("retry")}
          </Button>
        </div>
      )}

      {!isLoading && list && (
        <section className="overflow-hidden rounded-2xl border border-border bg-background shadow-sm">
          <div className="flex items-center gap-3 border-b border-border px-5 py-4">
            <h2 className="font-semibold text-ink">
              {t("users.total", { count: list.total })}
            </h2>
          </div>

          {list.users.length === 0 ? (
            <p className="p-8 text-center text-sm text-muted">
              {t("users.empty")}
            </p>
          ) : (
            <table className="block w-full text-left md:table md:border-collapse">
              <thead className="hidden bg-card text-xs uppercase tracking-wider text-subtle md:table-header-group">
                <tr>
                  <th className={HEAD_CELL_CLASSES}>
                    {t("users.columns.user")}
                  </th>
                  <th className={HEAD_CELL_CLASSES}>
                    {t("users.columns.role")}
                  </th>
                  <th className={HEAD_CELL_CLASSES}>
                    {t("users.columns.orders")}
                  </th>
                  <th className={HEAD_CELL_CLASSES}>
                    {t("users.columns.reservations")}
                  </th>
                  <th className={HEAD_CELL_CLASSES}>
                    {t("users.columns.taxiRequests")}
                  </th>
                  <th className={HEAD_CELL_CLASSES}>
                    <span className="sr-only">{t("users.view")}</span>
                  </th>
                </tr>
              </thead>
              <tbody className="block md:table-row-group">
                {list.users.map((user) => (
                  <tr
                    key={user.id}
                    className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-border p-4 first:border-t-0 md:table-row md:p-0 md:hover:bg-card"
                  >
                    <td className="w-full min-w-0 md:table-cell md:w-auto md:px-5 md:py-3">
                      <p className="truncate font-semibold text-ink">
                        {user.name}
                      </p>
                      <p className="truncate text-sm text-muted">
                        {user.email}
                      </p>
                    </td>
                    <td className="md:table-cell md:px-5 md:py-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${ADMIN_ROLE_CLASSES[user.role]}`}
                      >
                        {t(`users.roles.${user.role}`)}
                      </span>
                      {user.isBlocked && (
                        <span className="ml-2 text-xs font-semibold text-danger">
                          {t("users.blocked")}
                        </span>
                      )}
                    </td>
                    <td className="text-sm text-ink md:table-cell md:px-5 md:py-3">
                      <span className={COUNT_LABEL_CLASSES}>
                        {t("users.columns.orders")}
                      </span>
                      {user.orders}
                    </td>
                    <td className="text-sm text-ink md:table-cell md:px-5 md:py-3">
                      <span className={COUNT_LABEL_CLASSES}>
                        {t("users.columns.reservations")}
                      </span>
                      {user.reservations}
                    </td>
                    <td className="text-sm text-ink md:table-cell md:px-5 md:py-3">
                      <span className={COUNT_LABEL_CLASSES}>
                        {t("users.columns.taxiRequests")}
                      </span>
                      {user.taxiRequests}
                    </td>
                    <td className="ml-auto md:table-cell md:px-5 md:py-3 md:text-right">
                      <Button
                        type="button"
                        variant="soft"
                        size="sm"
                        onClick={() => setSelected(user)}
                      >
                        {t("users.view")}
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {totalPages > 1 && (
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-5 py-3">
              <p className="text-sm text-muted">
                {t("users.pagination.page", { page, totalPages })}
              </p>
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="soft"
                  size="sm"
                  disabled={page <= 1}
                  onClick={() => setPage((previous) => previous - 1)}
                >
                  {t("users.pagination.previous")}
                </Button>
                <Button
                  type="button"
                  variant="soft"
                  size="sm"
                  disabled={page >= totalPages}
                  onClick={() => setPage((previous) => previous + 1)}
                >
                  {t("users.pagination.next")}
                </Button>
              </div>
            </div>
          )}
        </section>
      )}

      <Modal
        isOpen={selected !== null}
        title={selected?.name ?? ""}
        closeLabel={t("close")}
        onClose={() => setSelected(null)}
      >
        {selected && (
          <AdminUserDetails
            key={selected.id}
            id={selected.id}
            onUpdated={() => setAttempt((previous) => previous + 1)}
          />
        )}
      </Modal>
    </div>
  );
}