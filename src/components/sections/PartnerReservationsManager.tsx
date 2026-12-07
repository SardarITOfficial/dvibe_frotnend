"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { FiRefreshCw } from "react-icons/fi";

import PartnerFilterChips from "@/components/common/PartnerFilterChips";
import PartnerPager from "@/components/common/PartnerPager";
import PartnerStatusActions from "@/components/common/PartnerStatusActions";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { StatusBadge } from "@/components/ui/StatusBadge";
import {
  PAGE_SIZE,
  RESERVATION_STATUSES,
  RESERVATION_TRANSITIONS,
  STATUS_TONES,
} from "@/constants/partnerBookings";
import { useKeyedResource } from "@/hooks/useKeyedResource";
import { ApiError } from "@/lib/api/partnerClient";
import {
  listPartnerReservations,
  updatePartnerReservationStatus,
} from "@/lib/api/partnerReservations";
import { Link } from "@/lib/i18n/navigation";
import type { PartnerReservation, PartnerReservationStatus } from "@/types";

type StatusFilter = PartnerReservationStatus | "";

const HEAD_CELL_CLASSES = "px-5 py-3 font-medium";

export default function PartnerReservationsManager() {
  const t = useTranslations("Partner");
  const [status, setStatus] = useState<StatusFilter>("");
  const [date, setDate] = useState("");
  const [page, setPage] = useState(1);
  const [reloadToken, setReloadToken] = useState(0);
  const [selected, setSelected] = useState<PartnerReservation | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [message, setMessage] = useState("");

  const { data, isLoading, hasError } = useKeyedResource(
    `${status}|${date}|${page}|${reloadToken}`,
    () =>
      listPartnerReservations({
        status: status || undefined,
        date: date || undefined,
        page,
        limit: PAGE_SIZE,
      }),
  );

  const filterOptions: { value: StatusFilter; label: string }[] = [
    { value: "", label: t("list.all") },
    ...RESERVATION_STATUSES.map((value) => ({
      value,
      label: t(`status.${value}`),
    })),
  ];

  function reload() {
    setReloadToken((previous) => previous + 1);
  }

  function handleFilter(value: StatusFilter) {
    setStatus(value);
    setPage(1);
  }

  function handleDate(value: string) {
    setDate(value);
    setPage(1);
  }

  async function handleTransition(
    reservation: PartnerReservation,
    next: PartnerReservationStatus,
  ) {
    if (busyId) return;

    setBusyId(reservation.id);
    setMessage("");

    try {
      const updated = await updatePartnerReservationStatus(
        reservation.id,
        next,
      );

      setSelected((current) => (current?.id === updated.id ? updated : current));
      reload();
    } catch (error) {
      const isInvalid = error instanceof ApiError && error.status === 409;

      setMessage(t(isInvalid ? "list.invalidTransition" : "list.generic"));
    } finally {
      setBusyId(null);
    }
  }

  if (isLoading && !data) {
    return <p className="text-muted">{t("dashboard.loading")}</p>;
  }

  if (hasError) {
    return (
      <div className="flex flex-col items-start gap-3">
        <p className="text-danger">{t("dashboard.loadFailed")}</p>
        <Button type="button" variant="soft" size="sm" onClick={reload}>
          {t("dashboard.retry")}
        </Button>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="flex flex-col items-start gap-3">
        <p className="text-muted">{t("dashboard.needProfile")}</p>
        <Link
          href="/partner/restaurant/profile"
          className="inline-flex items-center justify-center rounded-full bg-accent px-4 py-2 text-xs text-background transition-opacity hover:opacity-80"
        >
          {t("dashboard.goToProfile")}
        </Link>
      </div>
    );
  }

  return (
    <div className="flex w-full flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-bold text-ink">
            {t("reservations.title")}
          </h1>
          <p className="text-muted">{t("reservations.description")}</p>
        </div>
        <Button type="button" variant="soft" size="sm" onClick={reload}>
          <FiRefreshCw size={14} aria-hidden />
          {t("list.refresh")}
        </Button>
      </div>

      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <PartnerFilterChips
          options={filterOptions}
          value={status}
          onChange={handleFilter}
        />
        <div className="flex items-center gap-2">
          <Input
            type="date"
            value={date}
            aria-label={t("reservations.dateFilter")}
            className="h-10 rounded-xl border border-border bg-background px-3 text-sm text-ink focus:border-accent"
            onChange={(event) => handleDate(event.target.value)}
          />
          {date && (
            <Button
              type="button"
              variant="soft"
              size="sm"
              onClick={() => handleDate("")}
            >
              {t("reservations.clearDate")}
            </Button>
          )}
        </div>
      </div>

      {message && (
        <p role="alert" className="text-sm font-medium text-danger">
          {message}
        </p>
      )}

      {data.reservations.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-border bg-background p-8 text-center text-muted">
          {t("reservations.empty")}
        </p>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border bg-background shadow-sm">
          <table className="block w-full text-left md:table md:border-collapse">
            <thead className="hidden bg-card text-xs uppercase tracking-wider text-subtle md:table-header-group">
              <tr>
                <th className={HEAD_CELL_CLASSES}>{t("list.customer")}</th>
                <th className={HEAD_CELL_CLASSES}>{t("reservations.when")}</th>
                <th className={HEAD_CELL_CLASSES}>{t("reservations.guests")}</th>
                <th className={HEAD_CELL_CLASSES}>{t("list.status")}</th>
                <th className={`${HEAD_CELL_CLASSES} text-right`}>
                  {t("list.actions")}
                </th>
              </tr>
            </thead>
            <tbody className="block md:table-row-group">
              {data.reservations.map((reservation) => (
                <tr
                  key={reservation.id}
                  className="flex flex-wrap items-center gap-3 border-t border-border p-4 first:border-t-0 md:table-row md:p-0 md:hover:bg-card"
                >
                  <td className="min-w-0 flex-1 md:table-cell md:px-5 md:py-4">
                    <p className="truncate font-semibold text-ink">
                      {reservation.customerName}
                    </p>
                    <p className="text-sm text-muted">
                      {reservation.customerPhone}
                    </p>
                  </td>
                  <td className="font-medium text-ink md:table-cell md:px-5 md:py-4">
                    {reservation.reservationDate} · {reservation.reservationTime}
                  </td>
                  <td className="text-sm text-ink md:table-cell md:px-5 md:py-4">
                    {reservation.guestCount}
                  </td>
                  <td className="md:table-cell md:px-5 md:py-4">
                    <StatusBadge
                      label={t(`status.${reservation.status}`)}
                      tone={STATUS_TONES[reservation.status]}
                    />
                  </td>
                  <td className="w-full md:table-cell md:w-auto md:px-5 md:py-4">
                    <div className="flex flex-wrap gap-2 md:justify-end">
                      <Button
                        type="button"
                        variant="soft"
                        size="sm"
                        onClick={() => setSelected(reservation)}
                      >
                        {t("list.view")}
                      </Button>
                      <PartnerStatusActions
                        statuses={RESERVATION_TRANSITIONS[reservation.status]}
                        disabled={busyId === reservation.id}
                        onSelect={(next) =>
                          handleTransition(reservation, next)
                        }
                      />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <PartnerPager
        page={data.pagination.page}
        totalPages={data.pagination.totalPages}
        onChange={setPage}
      />

      <Modal
        isOpen={selected !== null}
        title={selected?.customerName ?? ""}
        closeLabel={t("list.close")}
        onClose={() => setSelected(null)}
      >
        {selected && (
          <div className="flex flex-col gap-5">
            <StatusBadge
              label={t(`status.${selected.status}`)}
              tone={STATUS_TONES[selected.status]}
            />

            <dl className="grid gap-4 sm:grid-cols-2">
              <div>
                <dt className="text-xs font-medium uppercase tracking-wider text-subtle">
                  {t("list.phone")}
                </dt>
                <dd>
                  <a
                    href={`tel:${selected.customerPhone}`}
                    className="font-semibold text-accent"
                  >
                    {selected.customerPhone}
                  </a>
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium uppercase tracking-wider text-subtle">
                  {t("reservations.when")}
                </dt>
                <dd className="font-semibold text-ink">
                  {selected.reservationDate} · {selected.reservationTime}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium uppercase tracking-wider text-subtle">
                  {t("reservations.guests")}
                </dt>
                <dd className="font-semibold text-ink">
                  {selected.guestCount}
                </dd>
              </div>
              {selected.specialRequest && (
                <div className="sm:col-span-2">
                  <dt className="text-xs font-medium uppercase tracking-wider text-subtle">
                    {t("reservations.request")}
                  </dt>
                  <dd className="text-ink">{selected.specialRequest}</dd>
                </div>
              )}
            </dl>

            {message && (
              <p role="alert" className="text-sm font-medium text-danger">
                {message}
              </p>
            )}

            <div className="flex flex-wrap justify-end gap-2">
              <PartnerStatusActions
                statuses={RESERVATION_TRANSITIONS[selected.status]}
                disabled={busyId === selected.id}
                onSelect={(next) => handleTransition(selected, next)}
              />
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}