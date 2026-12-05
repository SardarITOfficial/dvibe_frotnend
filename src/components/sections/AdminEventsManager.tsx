"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";

import AdminEventForm from "@/components/sections/AdminEventForm";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { ADMIN_STATUS_CLASSES } from "@/constants/admin";
import { useAsyncResource } from "@/hooks/useAsyncResource";
import { deleteAdminEvent, getAdminEvents } from "@/lib/api/adminEvents";
import type { AdminEvent } from "@/types";

type EditorState = { adminEvent: AdminEvent | null } | null;

export default function AdminEventsManager() {
  const t = useTranslations("Admin");
  const { data, isLoading, hasError, reload } =
    useAsyncResource(getAdminEvents);
  const [editor, setEditor] = useState<EditorState>(null);
  const [message, setMessage] = useState("");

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

  return (
    <div className="flex max-w-3xl flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-bold text-ink">{t("events.title")}</h1>
          <p className="text-muted">{t("events.description")}</p>
        </div>
        <Button
          type="button"
          variant="accent"
          size="md"
          onClick={() => setEditor({ adminEvent: null })}
        >
          {t("events.add")}
        </Button>
      </div>

      {message && (
        <p role="alert" className="text-sm font-medium text-danger">
          {message}
        </p>
      )}

      {data.length === 0 ? (
        <p className="text-muted">{t("events.empty")}</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {data.map((adminEvent) => (
            <li
              key={adminEvent.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-background p-4 shadow-md"
            >
              <div className="flex min-w-0 flex-col gap-1">
                <p className="truncate font-semibold text-ink">
                  {adminEvent.title}
                </p>
                <p className="text-sm text-muted">
                  {adminEvent.eventDate}
                  {adminEvent.endDate ? ` – ${adminEvent.endDate}` : ""}
                  {" · "}
                  {adminEvent.startTime}
                  {" · "}
                  {adminEvent.location}
                </p>
                <p className="text-xs font-semibold">
                  <span className="text-muted">
                    {t(`categories.${adminEvent.category}`)}
                    {" · "}
                  </span>
                  <span className={ADMIN_STATUS_CLASSES[adminEvent.status]}>
                    {t(`statuses.${adminEvent.status}`)}
                  </span>
                </p>
              </div>
              <div className="flex gap-2">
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
            </li>
          ))}
        </ul>
      )}

      <Modal
        isOpen={editor !== null}
        title={editor?.adminEvent ? t("events.editTitle") : t("events.addTitle")}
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