"use client";

import { useState } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { FiPlus, FiUmbrella } from "react-icons/fi";

import PartnerPageHeader from "@/components/common/PartnerPageHeader";
import PartnerPanel from "@/components/common/PartnerPanel";
import AdminBeachForm from "@/components/sections/AdminBeachForm";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { ADMIN_STATUS_CLASSES } from "@/constants/admin";
import { useAsyncResource } from "@/hooks/useAsyncResource";
import { deleteAdminBeach, getAdminBeaches } from "@/lib/api/adminBeaches";
import type { AdminBeach } from "@/types/beach";
import { isImageReference } from "@/utils/admin";

type EditorState = { beach: AdminBeach | null } | null;

export default function AdminBeachesManager() {
  const t = useTranslations("Admin");
  const { data, isLoading, hasError, reload } =
    useAsyncResource(getAdminBeaches);
  const [editor, setEditor] = useState<EditorState>(null);
  const [message, setMessage] = useState("");

  async function handleDelete(beach: AdminBeach) {
    if (!window.confirm(t("beaches.confirmDelete"))) return;

    setMessage("");

    try {
      await deleteAdminBeach(beach.id);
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
    <div className="flex w-full flex-col gap-6">
      <PartnerPageHeader
        icon={FiUmbrella}
        title={t("beaches.title")}
        description={t("beaches.description")}
        action={
          <Button
            type="button"
            variant="brand"
            onClick={() => setEditor({ beach: null })}
          >
            <FiPlus size={18} aria-hidden />
            {t("beaches.add")}
          </Button>
        }
      />

      <PartnerPanel>
        {message && (
          <p role="alert" className="text-sm font-medium text-danger">
            {message}
          </p>
        )}

        {data.length === 0 ? (
          <p className="rounded-xl border border-dashed border-border p-8 text-center text-muted">
            {t("beaches.empty")}
          </p>
        ) : (
          <ul className="flex flex-col gap-3">
            {data.map((beach) => (
              <li
                key={beach.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border p-4"
              >
                <div className="flex min-w-0 items-center gap-3">
                  {isImageReference(beach.image) ? (
                    <div className="relative size-14 shrink-0 overflow-hidden rounded-xl">
                      <Image
                        src={beach.image}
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
                  <div className="flex min-w-0 flex-col gap-1">
                    <p className="truncate font-semibold text-ink">
                      {beach.name}
                    </p>
                    <p className="text-sm text-muted">
                      {beach.location}
                      {" · "}
                      {t(`highlights.${beach.highlight}`)}
                    </p>
                    <p
                      className={`text-xs font-semibold ${ADMIN_STATUS_CLASSES[beach.status]}`}
                    >
                      {t(`statuses.${beach.status}`)}
                    </p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="soft"
                    size="sm"
                    onClick={() => setEditor({ beach })}
                  >
                    {t("edit")}
                  </Button>
                  <Button
                    type="button"
                    variant="danger"
                    size="sm"
                    onClick={() => handleDelete(beach)}
                  >
                    {t("delete")}
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </PartnerPanel>

      <Modal
        isOpen={editor !== null}
        title={
          editor?.beach ? t("beaches.editTitle") : t("beaches.addTitle")
        }
        closeLabel={t("close")}
        onClose={() => setEditor(null)}
      >
        {editor && (
          <AdminBeachForm
            beach={editor.beach}
            onSaved={handleSaved}
            onCancel={() => setEditor(null)}
          />
        )}
      </Modal>
    </div>
  );
}