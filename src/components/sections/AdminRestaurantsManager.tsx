"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useTranslations } from "next-intl";
import { FiSearch, FiShoppingBag } from "react-icons/fi";
import AdminRestaurantDetails, {
  Thumbnail,
} from "@/components/sections/AdminRestaurantDetails";
import PartnerPageHeader from "@/components/common/PartnerPageHeader";
import PartnerPanel from "@/components/common/PartnerPanel";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { Select } from "@/components/ui/Select";
import {
  getAdminRestaurants,
  updateAdminRestaurantStatus,
} from "@/lib/api/adminRestaurants";
import type {
  AdminRestaurant,
  AdminRestaurantList,
} from "@/types/adminRestaurant";
import type { PartnerRestaurantStatus } from "@/types/partnerRestaurant";

const PAGE_SIZE = 20;
const STATUSES: readonly PartnerRestaurantStatus[] = [
  "OPEN",
  "CLOSED",
  "INACTIVE",
];

type Result = { key: string; list: AdminRestaurantList | null };

export default function AdminRestaurantsManager() {
  const t = useTranslations("Admin");
  const [draft, setDraft] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<PartnerRestaurantStatus | "">("");
  const [page, setPage] = useState(1);
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<Result | null>(null);
  const [selected, setSelected] = useState<AdminRestaurant | null>(null);
  const [message, setMessage] = useState("");

  const key = `${search}|${status}|${page}|${attempt}`;

  useEffect(() => {
    let isActive = true;

    getAdminRestaurants({
      search: search || undefined,
      status: status || undefined,
      limit: PAGE_SIZE,
      offset: (page - 1) * PAGE_SIZE,
    })
      .then((list) => isActive && setResult({ key, list }))
      .catch(() => isActive && setResult({ key, list: null }));

    return () => {
      isActive = false;
    };
  }, [key, search, status, page]);

  const statusOptions = STATUSES.map((id) => ({
    value: id,
    label: t(`restaurants.statuses.${id}`),
  }));

  const parseStatus = (value: string) => STATUSES.find((id) => id === value);

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSearch(draft.trim());
    setPage(1);
  }

  async function handleStatusChange(id: string, value: string) {
    const next = parseStatus(value);
    if (!next) return;

    setMessage("");

    try {
      await updateAdminRestaurantStatus(id, next);
      setAttempt((previous) => previous + 1);
    } catch {
      setMessage(t("errors.generic"));
    }
  }

  const isLoading = result?.key !== key;
  const list = result?.list ?? null;
  const totalPages = list ? Math.max(1, Math.ceil(list.total / PAGE_SIZE)) : 1;

  return (
    <div className="flex w-full flex-col gap-6">
      <PartnerPageHeader
        icon={FiShoppingBag}
        title={t("restaurants.title")}
        description={t("restaurants.description")}
      />

      <div className="flex flex-wrap items-center gap-3">
        <form
          onSubmit={handleSearch}
          className="flex min-w-0 flex-1 basis-72 items-center gap-3"
        >
          <Input
            variant="bare"
            icon={<FiSearch size={16} strokeWidth={1.5} />}
            wrapperClassName="h-12 min-w-0 flex-1 rounded-full border border-border bg-background px-4 focus-within:border-accent"
            value={draft}
            placeholder={t("restaurants.searchPlaceholder")}
            aria-label={t("restaurants.searchPlaceholder")}
            onChange={(event) => setDraft(event.target.value)}
          />
          <Button type="submit" variant="accent" size="md">
            {t("restaurants.search")}
          </Button>
        </form>

        <Select
          variant="field"
          wrapperClassName="sm:w-56"
          aria-label={t("fields.status")}
          value={status}
          options={[
            { value: "", label: t("restaurants.allStatuses") },
            ...statusOptions,
          ]}
          onChange={(value) => {
            setStatus(parseStatus(value) ?? "");
            setPage(1);
          }}
        />
      </div>

      {message && (
        <p role="alert" className="text-sm font-medium text-danger">
          {message}
        </p>
      )}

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
        <PartnerPanel title={t("restaurants.total", { count: list.total })}>
          {list.restaurants.length === 0 && (
            <p className="p-8 text-center text-sm text-muted">
              {t("restaurants.empty")}
            </p>
          )}
          <ul className="flex flex-col gap-3">
            {list.restaurants.map((restaurant) => (
              <li
                key={restaurant.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border p-4"
              >
                <Thumbnail
                  src={restaurant.logo}
                  className="size-14 rounded-xl"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold text-ink">
                    {restaurant.name}
                  </p>
                  <p className="truncate text-sm text-muted">
                    {restaurant.address}
                  </p>
                  <p className="truncate text-sm text-muted">
                    {restaurant.owner.name} · {restaurant.owner.email}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Select
                    variant="field"
                    wrapperClassName="w-40"
                    aria-label={`${t("fields.status")}: ${restaurant.name}`}
                    value={restaurant.status}
                    options={statusOptions}
                    onChange={(value) =>
                      handleStatusChange(restaurant.id, value)
                    }
                  />
                  <Button
                    type="button"
                    variant="soft"
                    size="sm"
                    onClick={() => setSelected(restaurant)}
                  >
                    {t("restaurants.view")}
                  </Button>
                </div>
              </li>
            ))}
          </ul>

          {totalPages > 1 && (
            <div className="flex flex-wrap items-center justify-between gap-3 pt-4">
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
        </PartnerPanel>
      )}

      <Modal
        size="xl"
        isOpen={selected !== null}
        title={selected?.name ?? ""}
        closeLabel={t("close")}
        onClose={() => setSelected(null)}
      >
        {selected && (
          <AdminRestaurantDetails
            key={selected.id}
            id={selected.id}
            onUpdated={(restaurant) => {
              setSelected(restaurant);
              setAttempt((previous) => previous + 1);
            }}
          />
        )}
      </Modal>
    </div>
  );
}
