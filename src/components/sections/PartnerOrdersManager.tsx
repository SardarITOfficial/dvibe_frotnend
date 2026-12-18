"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { FiRefreshCw, FiShoppingBag } from "react-icons/fi";
import PartnerFilterChips from "@/components/common/PartnerFilterChips";
import PartnerPageHeader from "@/components/common/PartnerPageHeader";
import PartnerPager from "@/components/common/PartnerPager";
import PartnerPanel from "@/components/common/PartnerPanel";
import PartnerStatusActions from "@/components/common/PartnerStatusActions";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { StatusBadge } from "@/components/ui/StatusBadge";
import {
  ORDER_STATUSES,
  ORDER_TRANSITIONS,
  PAGE_SIZE,
  STATUS_TONES,
} from "@/constants/partnerBookings";
import { useKeyedResource } from "@/hooks/useKeyedResource";
import { ApiError } from "@/lib/api/partnerClient";
import {
  listPartnerOrders,
  updatePartnerOrderStatus,
} from "@/lib/api/partnerOrders";
import { Link } from "@/lib/i18n/navigation";
import type { PartnerOrder, PartnerOrderStatus } from "@/types";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { toast } from "@/components/ui/Toaster";
type StatusFilter = PartnerOrderStatus | "";
const HEAD_CELL_CLASSES = "px-5 py-3 font-medium";
export default function PartnerOrdersManager() {
  const t = useTranslations("Partner");
  const locale = useLocale();
  const [status, setStatus] = useState<StatusFilter>("");
  const [page, setPage] = useState(1);
  const [reloadToken, setReloadToken] = useState(0);
  const [selected, setSelected] = useState<PartnerOrder | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [pending, setPending] = useState<{
    order: PartnerOrder;
    next: PartnerOrderStatus;
  } | null>(null);

  const { data, isLoading, hasError } = useKeyedResource(
    `${status}|${page}|${reloadToken}`,
    () =>
      listPartnerOrders({
        status: status || undefined,
        page,
        limit: PAGE_SIZE,
      }),
  );

  const filterOptions: { value: StatusFilter; label: string }[] = [
    { value: "", label: t("list.all") },
    ...ORDER_STATUSES.map((value) => ({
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

  function formatDate(iso: string) {
    return new Intl.DateTimeFormat(locale, {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(iso));
  }

  function requestTransition(order: PartnerOrder, next: PartnerOrderStatus) {
    setSelected(null);
    setPending({ order, next });
  }

  async function handleTransition() {
    if (!pending || busyId) return;

    setBusyId(pending.order.id);

    try {
      await updatePartnerOrderStatus(pending.order.id, pending.next);
      toast.success(t("list.statusUpdated"));
      reload();
    } catch (error) {
      const isInvalid = error instanceof ApiError && error.status === 409;

      toast.error(t(isInvalid ? "list.invalidTransition" : "list.generic"));
    } finally {
      setBusyId(null);
      setPending(null);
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
      <PartnerPageHeader
        icon={FiShoppingBag}
        title={t("orders.title")}
        description={t("orders.description")}
        action={
          <Button type="button" variant="soft" size="sm" onClick={reload}>
            <FiRefreshCw size={14} aria-hidden />
            {t("list.refresh")}
          </Button>
        }
      />

      <PartnerPanel
        title={`${t("orders.title")} (${data.pagination.total})`}
        action={
          <PartnerFilterChips
            options={filterOptions}
            value={status}
            onChange={handleFilter}
          />
        }
      >
        <ConfirmModal
          isOpen={pending !== null}
          title={t("list.confirmTitle")}
          message={
            pending
              ? t("list.confirmStatus", {
                  order: pending.order.orderNumber,
                  status: t(`status.${pending.next}`),
                })
              : ""
          }
          confirmLabel={t("list.confirm")}
          cancelLabel={t("list.cancel")}
          isBusy={busyId !== null}
          onConfirm={handleTransition}
          onClose={() => setPending(null)}
        />

        {data.orders.length === 0 ? (
          <p className="rounded-xl border border-dashed border-border p-8 text-center text-muted">
            {t("orders.empty")}
          </p>
        ) : (
          <div className="overflow-hidden rounded-xl">
            <table className="block w-full text-left md:table md:border-collapse">
              <thead className="hidden bg-card text-xs uppercase tracking-wider text-subtle md:table-header-group">
                <tr>
                  <th className={HEAD_CELL_CLASSES}>{t("orders.order")}</th>
                  <th className={HEAD_CELL_CLASSES}>{t("list.customer")}</th>
                  <th className={HEAD_CELL_CLASSES}>{t("list.total")}</th>
                  <th className={HEAD_CELL_CLASSES}>{t("list.status")}</th>
                  <th className={HEAD_CELL_CLASSES}>{t("orders.placed")}</th>
                  <th className={`${HEAD_CELL_CLASSES} text-right`}>
                    {t("list.actions")}
                  </th>
                </tr>
              </thead>
              <tbody className="block md:table-row-group">
                {data.orders.map((order) => (
                  <tr
                    key={order.id}
                    className="flex flex-wrap items-center gap-3 border-t border-border p-4 first:border-t-0 md:table-row md:p-0 md:hover:bg-card"
                  >
                    <td className="md:table-cell md:px-5 md:py-4">
                      <p className="font-semibold text-ink">
                        {order.orderNumber}
                      </p>
                      <p className="text-xs text-muted">
                        {order.items.length} {t("list.items")}
                      </p>
                    </td>
                    <td className="min-w-0 flex-1 md:table-cell md:px-5 md:py-4">
                      <p className="truncate font-medium text-ink">
                        {order.customerName}
                      </p>
                      <p className="text-sm text-muted">
                        {order.customerPhone}
                      </p>
                    </td>
                    <td className="font-semibold text-ink md:table-cell md:px-5 md:py-4">
                      {order.total}
                    </td>
                    <td className="md:table-cell md:px-5 md:py-4">
                      <StatusBadge
                        label={t(`status.${order.status}`)}
                        tone={STATUS_TONES[order.status]}
                      />
                    </td>
                    <td className="text-sm text-muted md:table-cell md:px-5 md:py-4">
                      {formatDate(order.createdAt)}
                    </td>
                    <td className="w-full md:table-cell md:w-auto md:px-5 md:py-4">
                      <div className="flex flex-wrap gap-2 md:justify-end">
                        <Button
                          type="button"
                          variant="soft"
                          size="sm"
                          onClick={() => setSelected(order)}
                        >
                          {t("list.view")}
                        </Button>
                        <PartnerStatusActions
                          statuses={ORDER_TRANSITIONS[order.status]}
                          disabled={busyId === order.id}
                          onSelect={(next) => requestTransition(order, next)}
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
      </PartnerPanel>

      <Modal
        isOpen={selected !== null}
        title={selected ? `${t("orders.order")} ${selected.orderNumber}` : ""}
        closeLabel={t("list.close")}
        onClose={() => setSelected(null)}
      >
        {selected && (
          <div className="flex flex-col gap-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <StatusBadge
                label={t(`status.${selected.status}`)}
                tone={STATUS_TONES[selected.status]}
              />
              <span className="text-sm text-muted">
                {formatDate(selected.createdAt)}
              </span>
            </div>

            <dl className="grid gap-4 sm:grid-cols-2">
              <div>
                <dt className="text-xs font-medium uppercase tracking-wider text-subtle">
                  {t("list.customer")}
                </dt>
                <dd className="font-semibold text-ink">
                  {selected.customerName}
                </dd>
              </div>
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
                  {t("orders.typeLabel")}
                </dt>
                <dd className="font-semibold text-ink">
                  {t(`orders.type.${selected.orderType}`)}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium uppercase tracking-wider text-subtle">
                  {t("orders.paymentLabel")}
                </dt>
                <dd className="text-ink">
                  {t(`orders.payment.${selected.paymentMethod}`)}
                </dd>
              </div>
              {selected.deliveryAddress && (
                <div className="sm:col-span-2">
                  <dt className="text-xs font-medium uppercase tracking-wider text-subtle">
                    {t("orders.addressLabel")}
                  </dt>
                  <dd className="text-ink">{selected.deliveryAddress}</dd>
                </div>
              )}
              {selected.notes && (
                <div className="sm:col-span-2">
                  <dt className="text-xs font-medium uppercase tracking-wider text-subtle">
                    {t("list.notes")}
                  </dt>
                  <dd className="text-ink">{selected.notes}</dd>
                </div>
              )}
            </dl>

            <div className="flex flex-col gap-2">
              <p className="text-xs font-medium uppercase tracking-wider text-subtle">
                {t("orders.itemsTitle")}
              </p>
              <ul className="divide-y divide-border rounded-xl border border-border">
                {selected.items.map((item) => (
                  <li
                    key={item.id}
                    className="flex items-center justify-between gap-3 px-4 py-3 text-sm"
                  >
                    <span className="text-ink">
                      {item.quantity} × {item.itemName}
                    </span>
                    <span className="font-medium text-ink">
                      {item.totalPrice}
                    </span>
                  </li>
                ))}
              </ul>
              <p className="flex justify-between px-1 font-semibold text-ink">
                <span>{t("list.total")}</span>
                <span>{selected.total}</span>
              </p>
            </div>

            <div className="flex flex-wrap justify-end gap-2">
              <PartnerStatusActions
                statuses={ORDER_TRANSITIONS[selected.status]}
                disabled={busyId === selected.id}
                onSelect={(next) => requestTransition(selected, next)}
              />
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
