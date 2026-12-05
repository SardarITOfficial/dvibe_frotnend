"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";

import AdminSunsetSpotForm from "@/components/sections/AdminSunsetSpotForm";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { ADMIN_STATUS_CLASSES } from "@/constants/admin";
import { useAsyncResource } from "@/hooks/useAsyncResource";
import {
  deleteAdminSunsetSpot,
  getAdminSunsetSpots,
} from "@/lib/api/adminSunsetSpots";
import type { AdminSunsetSpot } from "@/types";

type EditorState = { spot: AdminSunsetSpot | null } | null;

export default function AdminSunsetSpotsManager() {
  const t = useTranslations("Admin");
  const { data, isLoading, hasError, reload } = useAsyncResource(
    getAdminSunsetSpots,
  );
  const [editor, setEditor] = useState<EditorState>(null);
  const [message, setMessage] = useState("");

  async function handleDelete(spot: AdminSunsetSpot) {
    if (!window.confirm(t("sunsetSpots.confirmDelete"))) return;

    setMessage("");

    try {
      await deleteAdminSunsetSpot(spot.id);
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
          <h1 className="text-2xl font-bold text-ink">
            {t("sunsetSpots.title")}
          </h1>
          <p className="text-muted">{t("sunsetSpots.description")}</p>
        </div>
        <Button
          type="button"
          variant="accent"
          size="md"
          onClick={() => setEditor({ spot: null })}
        >
          {t("sunsetSpots.add")}
        </Button>
      </div>

      {message && (
        <p role="alert" className="text-sm font-medium text-danger">
          {message}
        </p>
      )}

      {data.length === 0 ? (
        <p className="text-muted">{t("sunsetSpots.empty")}</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {data.map((spot) => (
            <li
              key={spot.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-background p-4 shadow-md"
            >
              <div className="flex min-w-0 flex-col gap-1">
                <p className="truncate font-semibold text-ink">{spot.name}</p>
                <p className="text-sm text-muted">
                  {spot.location}
                  {" · "}
                  {spot.bestTime}
                </p>
                <p
                  className={`text-xs font-semibold ${ADMIN_STATUS_CLASSES[spot.status]}`}
                >
                  {t(`statuses.${spot.status}`)}
                </p>
              </div>
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="soft"
                  size="sm"
                  onClick={() => setEditor({ spot })}
                >
                  {t("edit")}
                </Button>
                <Button
                  type="button"
                  variant="danger"
                  size="sm"
                  onClick={() => handleDelete(spot)}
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
        title={
          editor?.spot ? t("sunsetSpots.editTitle") : t("sunsetSpots.addTitle")
        }
        closeLabel={t("close")}
        onClose={() => setEditor(null)}
      >
        {editor && (
          <AdminSunsetSpotForm
            spot={editor.spot}
            onSaved={handleSaved}
            onCancel={() => setEditor(null)}
          />
        )}
      </Modal>
    </div>
  );
}