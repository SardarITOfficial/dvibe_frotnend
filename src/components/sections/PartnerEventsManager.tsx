"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { FiMusic, FiPlus } from "react-icons/fi";

import PartnerPageHeader from "@/components/common/PartnerPageHeader";
import PartnerEmptyState from "@/components/common/PartnerEmptyState";
import PartnerPanel from "@/components/common/PartnerPanel";
import PartnerEventForm from "@/components/sections/PartnerEventForm";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { useAsyncResource } from "@/hooks/useAsyncResource";
import { Link } from "@/lib/i18n/navigation";
import {
  deletePartnerEvent,
  getPartnerEvents,
  updatePartnerEvent,
} from "@/lib/api/partnerEvents";
import type { PartnerEvent } from "@/types";
import { VIBE_DATE_FORMAT, isPastVibeDate, parseVibeDate } from "@/utils/vibe";
import { getPartnerRestaurant } from "@/lib/api/partnerRestaurant";
type EditorState = {
  partnerEvent: PartnerEvent | null;
  isRepost?: boolean;
} | null;

const HEAD_CELL_CLASSES = "px-5 py-3 font-medium";

export default function PartnerEventsManager() {
  const t = useTranslations("PartnerEvents");
  const locale = useLocale();
  const { data, isLoading, hasError, reload } =
    useAsyncResource(getPartnerEvents);
  const { data: restaurant, isLoading: isRestaurantLoading } =
    useAsyncResource(getPartnerRestaurant);
  const [editor, setEditor] = useState<EditorState>(null);
  const [message, setMessage] = useState("");

  const formatWhen = ({ eventDate, startTime, endTime }: PartnerEvent) => {
    const date = new Intl.DateTimeFormat(locale, VIBE_DATE_FORMAT).format(
      parseVibeDate(eventDate),
    );

    return `${date} · ${endTime ? `${startTime}–${endTime}` : startTime}`;
  };

  async function handleDelete(partnerEvent: PartnerEvent) {
    if (!window.confirm(t("confirmDelete"))) return;

    setMessage("");

    try {
      await deletePartnerEvent(partnerEvent.id);
      reload();
    } catch {
      setMessage(t("generic"));
    }
  }

  async function handleTogglePublish(partnerEvent: PartnerEvent) {
    setMessage("");

    try {
      await updatePartnerEvent(partnerEvent.id, {
        status: partnerEvent.status === "PUBLISHED" ? "DRAFT" : "PUBLISHED",
      });
      reload();
    } catch {
      setMessage(t("generic"));
    }
  }

  function handleSaved() {
    setEditor(null);
    reload();
  }

  if (isLoading || isRestaurantLoading) {
    return <p className="text-muted">{t("loading")}</p>;
  }

  if (hasError) {
    return (
      <div className="flex flex-col items-start gap-3">
        <p className="text-danger">{t("loadFailed")}</p>
        <Button type="button" variant="soft" size="sm" onClick={reload}>
          {t("retry")}
        </Button>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="flex w-full flex-col gap-6">
        <PartnerPageHeader
          icon={FiMusic}
          title={t("title")}
          description={t("description")}
        />

        <PartnerPanel>
          <PartnerEmptyState
            message={t("needProfile")}
            action={
              <Link
                href="/partner/restaurant/profile"
                className="inline-flex items-center justify-center rounded-xl bg-accent px-5 py-3 text-sm font-semibold text-background shadow-sm transition-opacity hover:opacity-80"
              >
                {t("goToProfile")}
              </Link>
            }
          />
        </PartnerPanel>
      </div>
    );
  }

  return (
    <div className="flex w-full flex-col gap-6">
      <PartnerPageHeader
        icon={FiMusic}
        title={t("title")}
        description={t("description")}
        action={
          <Button
            type="button"
            variant="brand"
            onClick={() => setEditor({ partnerEvent: null })}
          >
            <FiPlus size={18} aria-hidden />
            {t("add")}
          </Button>
        }
      />

      <PartnerPanel title={`${t("title")} (${data.length})`}>
        {message && (
          <p role="alert" className="text-sm font-medium text-danger">
            {message}
          </p>
        )}

        {data.length === 0 ? (
          <p className="rounded-xl border border-dashed border-border p-8 text-center text-muted">
            {t("empty")}
          </p>
        ) : (
          <div className="overflow-hidden rounded-xl">
            <table className="block w-full text-left md:table md:border-collapse">
              <thead className="hidden bg-card text-xs uppercase tracking-wider text-subtle md:table-header-group">
                <tr>
                  <th className={HEAD_CELL_CLASSES}>{t("columns.title")}</th>
                  <th className={HEAD_CELL_CLASSES}>{t("columns.when")}</th>
                  <th className={HEAD_CELL_CLASSES}>{t("columns.capacity")}</th>
                  <th className={HEAD_CELL_CLASSES}>{t("columns.status")}</th>
                  <th className={`${HEAD_CELL_CLASSES} text-right`}>
                    {t("columns.actions")}
                  </th>
                </tr>
              </thead>
              <tbody className="block md:table-row-group">
                {data.map((partnerEvent) => (
                  <tr
                    key={partnerEvent.id}
                    className="flex flex-wrap items-center gap-3 border-t border-border p-4 first:border-t-0 md:table-row md:p-0 md:hover:bg-card"
                  >
                    <td className="min-w-0 flex-1 md:table-cell md:px-5 md:py-4">
                      <p className="truncate font-semibold text-ink">
                        {partnerEvent.title}
                      </p>
                    </td>
                    <td className="text-sm text-muted md:table-cell md:px-5 md:py-4">
                      {formatWhen(partnerEvent)}
                    </td>
                    <td className="text-sm text-muted md:table-cell md:px-5 md:py-4">
                      {partnerEvent.capacity ?? t("noLimit")}
                    </td>
                    <td className="md:table-cell md:px-5 md:py-4">
                      <StatusBadge
                        label={t(`statuses.${partnerEvent.status}`)}
                        tone={
                          partnerEvent.status === "PUBLISHED"
                            ? "success"
                            : "warning"
                        }
                      />
                    </td>
                    <td className="w-full md:table-cell md:w-auto md:px-5 md:py-4">
                      <div className="flex flex-wrap gap-2 md:justify-end">
                        {partnerEvent.status !== "PUBLISHED" &&
                        isPastVibeDate(partnerEvent.eventDate) ? (
                          <Button
                            type="button"
                            variant="accent"
                            size="sm"
                            onClick={() =>
                              setEditor({ partnerEvent, isRepost: true })
                            }
                          >
                            {t("repost")}
                          </Button>
                        ) : (
                          <Button
                            type="button"
                            variant={
                              partnerEvent.status === "PUBLISHED"
                                ? "soft"
                                : "accent"
                            }
                            size="sm"
                            onClick={() => handleTogglePublish(partnerEvent)}
                          >
                            {t(
                              partnerEvent.status === "PUBLISHED"
                                ? "unpublish"
                                : "publish",
                            )}
                          </Button>
                        )}
                        <Button
                          type="button"
                          variant="soft"
                          size="sm"
                          onClick={() => setEditor({ partnerEvent })}
                        >
                          {t("edit")}
                        </Button>
                        <Button
                          type="button"
                          variant="danger"
                          size="sm"
                          onClick={() => handleDelete(partnerEvent)}
                        >
                          {t("delete")}
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </PartnerPanel>

      <Modal
        size="xl"
        isOpen={editor !== null}
        title={
          editor?.partnerEvent && !editor.isRepost
            ? t("editTitle")
            : t("addTitle")
        }
        closeLabel={t("close")}
        onClose={() => setEditor(null)}
      >
        {editor && (
          <PartnerEventForm
            partnerEvent={editor.partnerEvent}
            isRepost={editor.isRepost ?? false}
            onSaved={handleSaved}
            onCancel={() => setEditor(null)}
            restaurant={restaurant}
          />
        )}
      </Modal>
    </div>
  );
}
