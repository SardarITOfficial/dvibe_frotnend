"use client";

import { useState } from "react";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { FiCalendar, FiPlus, FiSearch } from "react-icons/fi";

import PartnerPageHeader from "@/components/common/PartnerPageHeader";

import AdminEventForm from "@/components/sections/AdminEventForm";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { Select } from "@/components/ui/Select";
import {
  ADMIN_STATUS_CLASSES,
  EVENT_CATEGORY_IDS,
  EVENT_STATUS_IDS,
} from "@/constants/admin";
import { useAsyncResource } from "@/hooks/useAsyncResource";
import { deleteAdminEvent, getAdminEvents } from "@/lib/api/adminEvents";
import type { AdminEvent } from "@/types";
import { isImageReference } from "@/utils/admin";

type EditorState = { adminEvent: AdminEvent | null } | null;

const HEAD_CELL_CLASSES = "px-5 py-3 font-medium";

function formatDate(date: string, locale: string) {
  return new Intl.DateTimeFormat(locale, {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(`${date}T00:00:00`));
}

export default function AdminEventsManager() {
  const t = useTranslations("Admin");
  const locale = useLocale();
  const { data, isLoading, hasError, reload } =
    useAsyncResource(getAdminEvents);
  const [editor, setEditor] = useState<EditorState>(null);
  const [message, setMessage] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [category, setCategory] = useState("");

  async function handleDelete(adminEvent: AdminEvent) {
    if (!window.confirm(t("events.confirmDelete"))) return;

    setMessage("");

    try {
      await deleteAdminEvent(adminEvent.id);
      reload();
    } catch {
      setMessage(t("errors.generic"));
    }
  }

  function handleSaved() {
    setEditor(null);
    reload();
  }

  if (isLoading) return <p className="text-muted">{t("loading")}</p>;

  if (hasError || !data) {
    return (
      <div className="flex flex-col items-start gap-3">
        <p className="text-danger">{t("loadFailed")}</p>
        <Button type="button" variant="soft" size="sm" onClick={reload}>
          {t("retry")}
        </Button>
      </div>
    );
  }

  const query = search.trim().toLowerCase();
  const events = data.filter(
    (adminEvent) =>
      (!status || adminEvent.status === status) &&
      (!category || adminEvent.category === category) &&
      (!query ||
        adminEvent.title.toLowerCase().includes(query) ||
        adminEvent.location.toLowerCase().includes(query)),
  );

  return (
    <div className="flex w-full flex-col gap-6">
      <PartnerPageHeader
        icon={FiCalendar}
        title={t("events.title")}
        description={t("events.description")}
        action={
          <Button
            type="button"
            variant="brand"
            onClick={() => setEditor({ adminEvent: null })}
          >
            <FiPlus size={18} aria-hidden />
            {t("events.add")}
          </Button>
        }
      />

      {message && (
        <p role="alert" className="text-sm font-medium text-danger">
          {message}
        </p>
      )}

      {data.length === 0 ? (
        <p className="text-muted">{t("events.empty")}</p>
      ) : (
        <>
          <div className="flex flex-wrap items-center gap-3">
            <Input
              variant="bare"
              icon={<FiSearch size={16} strokeWidth={1.5} />}
              wrapperClassName="h-12 min-w-0 flex-1 basis-72 rounded-full border border-border bg-background px-4 transition-colors focus-within:border-accent"
              value={search}
              placeholder={t("events.searchPlaceholder")}
              aria-label={t("events.searchPlaceholder")}
              onChange={(event) => setSearch(event.target.value)}
            />
            <Select
              variant="field"
              wrapperClassName="sm:w-52"
              aria-label={t("fields.status")}
              value={status}
              options={[
                { value: "", label: t("events.allStatuses") },
                ...EVENT_STATUS_IDS.map((id) => ({
                  value: id,
                  label: t(`statuses.${id}`),
                })),
              ]}
              onChange={setStatus}
            />
            <Select
              variant="field"
              wrapperClassName="sm:w-52"
              aria-label={t("fields.category")}
              value={category}
              options={[
                { value: "", label: t("events.allCategories") },
                ...EVENT_CATEGORY_IDS.map((id) => ({
                  value: id,
                  label: t(`categories.${id}`),
                })),
              ]}
              onChange={setCategory}
            />
          </div>

          <section className="overflow-hidden rounded-2xl border border-border bg-background shadow-sm">
            <div className="flex items-center gap-3 border-b border-border px-5 py-4">
              <h2 className="font-semibold text-ink">
                {t("events.count", { count: events.length })}
              </h2>
            </div>

            {events.length === 0 ? (
              <p className="p-8 text-center text-sm text-muted">
                {t("events.noResults")}
              </p>
            ) : (
              <table className="block w-full text-left md:table md:border-collapse">
                <thead className="hidden bg-card text-xs uppercase tracking-wider text-subtle md:table-header-group">
                  <tr>
                    <th className={HEAD_CELL_CLASSES}>
                      {t("events.columns.event")}
                    </th>
                    <th className={HEAD_CELL_CLASSES}>
                      {t("events.columns.dateTime")}
                    </th>
                    <th className={HEAD_CELL_CLASSES}>
                      {t("events.columns.category")}
                    </th>
                    <th className={HEAD_CELL_CLASSES}>
                      {t("events.columns.status")}
                    </th>
                    <th className={`${HEAD_CELL_CLASSES} text-right`}>
                      {t("events.columns.actions")}
                    </th>
                  </tr>
                </thead>
                <tbody className="block md:table-row-group">
                  {events.map((adminEvent) => (
                    <tr
                      key={adminEvent.id}
                      className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-border p-4 first:border-t-0 md:table-row md:p-0 md:hover:bg-card"
                    >
                      <td className="w-full min-w-0 md:table-cell md:w-auto md:px-5 md:py-3">
                        <div className="flex items-center gap-3">
                          {isImageReference(adminEvent.image ?? "") &&
                          adminEvent.image ? (
                            <div className="relative size-14 shrink-0 overflow-hidden rounded-xl">
                              <Image
                                src={adminEvent.image}
                                alt=""
                                fill
                                unoptimized
                                className="object-cover"
                              />
                            </div>
                          ) : (
                            <div
                              aria-hidden
                              className="size-14 shrink-0 rounded-xl bg-accent-soft"
                            />
                          )}
                          <div className="min-w-0">
                            <p className="truncate font-semibold text-ink">
                              {adminEvent.title}
                            </p>
                            <p className="truncate text-sm text-muted">
                              {adminEvent.location}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="text-sm text-ink md:table-cell md:px-5 md:py-3">
                        <p className="font-medium">
                          {formatDate(adminEvent.eventDate, locale)}
                          {adminEvent.endDate
                            ? ` – ${formatDate(adminEvent.endDate, locale)}`
                            : ""}
                        </p>
                        <p className="text-muted">
                          {adminEvent.endTime
                            ? `${adminEvent.startTime} – ${adminEvent.endTime}`
                            : adminEvent.startTime}
                        </p>
                      </td>
                      <td className="text-sm text-muted md:table-cell md:px-5 md:py-3">
                        {t(`categories.${adminEvent.category}`)}
                      </td>
                      <td className="md:table-cell md:px-5 md:py-3">
                        <span
                          className={`rounded-full bg-card px-2.5 py-0.5 text-xs font-semibold ${ADMIN_STATUS_CLASSES[adminEvent.status]}`}
                        >
                          {t(`statuses.${adminEvent.status}`)}
                        </span>
                      </td>
                      <td className="w-full md:table-cell md:w-auto md:px-5 md:py-3">
                        <div className="flex gap-2 md:justify-end">
                          <Button
                            type="button"
                            variant="soft"
                            size="sm"
                            onClick={() => setEditor({ adminEvent })}
                          >
                            {t("edit")}
                          </Button>
                          <Button
                            type="button"
                            variant="danger"
                            size="sm"
                            onClick={() => handleDelete(adminEvent)}
                          >
                            {t("delete")}
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </section>
        </>
      )}

      <Modal
        size="xl"
        isOpen={editor !== null}
        title={
          editor?.adminEvent ? t("events.editTitle") : t("events.addTitle")
        }
        closeLabel={t("close")}
        onClose={() => setEditor(null)}
      >
        {editor && (
          <AdminEventForm
            adminEvent={editor.adminEvent}
            onSaved={handleSaved}
            onCancel={() => setEditor(null)}
          />
        )}
      </Modal>
    </div>
  );
}
