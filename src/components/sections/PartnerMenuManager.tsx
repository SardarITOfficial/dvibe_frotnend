"use client";

import { useState } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";

import PartnerMenuItemForm from "@/components/sections/PartnerMenuItemForm";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { useAsyncResource } from "@/hooks/useAsyncResource";
import { Link } from "@/lib/i18n/navigation";
import {
  deletePartnerItem,
  getPartnerMenu,
  setPartnerItemAvailability,
} from "@/lib/api/partnerMenu";
import type { PartnerMenuItem } from "@/types";

type EditorState = { item: PartnerMenuItem | null } | null;

const LINK_CLASSES =
  "inline-flex items-center justify-center rounded-full bg-accent px-4 py-2 text-xs text-background transition-opacity hover:opacity-80";

export default function PartnerMenuManager() {
  const t = useTranslations("PartnerMenu");
  const { data, setData, isLoading, hasError, reload } =
    useAsyncResource(getPartnerMenu);
  const [editor, setEditor] = useState<EditorState>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [message, setMessage] = useState("");

  async function handleToggle(item: PartnerMenuItem) {
    if (busyId) return;

    setBusyId(item.id);
    setMessage("");

    try {
      const updated = await setPartnerItemAvailability(
        item.id,
        !item.isAvailable,
      );

      setData(
        (current) =>
          current &&
          current.map((category) => ({
            ...category,
            items: category.items.map((entry) =>
              entry.id === item.id
                ? { ...entry, isAvailable: updated.isAvailable }
                : entry,
            ),
          })),
      );
    } catch {
      setMessage(t("generic"));
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(item: PartnerMenuItem) {
    if (busyId || !window.confirm(t("menu.confirmDelete"))) return;

    setBusyId(item.id);
    setMessage("");

    try {
      await deletePartnerItem(item.id);
      reload();
    } catch {
      setMessage(t("generic"));
    } finally {
      setBusyId(null);
    }
  }

  function handleSaved() {
    setEditor(null);
    reload();
  }

  if (isLoading) return <p className="text-muted">{t("loading")}</p>;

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
      <div className="flex flex-col items-start gap-3">
        <p className="text-muted">{t("needProfile")}</p>
        <Link href="/partner/restaurant/profile" className={LINK_CLASSES}>
          {t("goToProfile")}
        </Link>
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div className="flex flex-col items-start gap-3">
        <p className="text-muted">{t("menu.noCategories")}</p>
        <Link href="/partner/restaurant/categories" className={LINK_CLASSES}>
          {t("menu.goToCategories")}
        </Link>
      </div>
    );
  }

  return (
    <div className="flex max-w-4xl flex-col gap-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-bold text-ink">{t("menu.title")}</h1>
          <p className="text-muted">{t("menu.description")}</p>
        </div>
        <Button
          type="button"
          variant="accent"
          size="md"
          onClick={() => setEditor({ item: null })}
        >
          {t("menu.add")}
        </Button>
      </div>

      {message && (
        <p role="alert" className="text-sm font-medium text-danger">
          {message}
        </p>
      )}

      {data.map((category) => (
        <section key={category.id} className="flex flex-col gap-3">
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-subtle">
              {category.name}
            </h2>
            <span className="rounded-full bg-accent-soft px-2 py-0.5 text-xs font-semibold text-accent">
              {category.items.length}
            </span>
          </div>

          {category.items.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-border bg-background p-6 text-center text-sm text-muted">
              {t("menu.empty")}
            </p>
          ) : (
            <ul className="flex flex-col gap-3">
              {category.items.map((item) => (
                <li
                  key={item.id}
                  className="flex flex-wrap items-center gap-4 rounded-2xl border border-border bg-background p-4 shadow-sm transition-shadow hover:shadow-md"
                >
                  {item.image && (
                    <div className="relative size-16 shrink-0 overflow-hidden rounded-xl">
                      <Image
                        src={item.image}
                        alt={item.name}
                        fill
                        unoptimized
                        className="object-cover"
                      />
                    </div>
                  )}
                  <div className="flex min-w-0 flex-1 flex-col gap-1">
                    <p className="truncate font-semibold text-ink">
                      {item.name}
                    </p>
                    <div className="flex flex-wrap items-center gap-2 text-sm">
                      <span className="font-medium text-ink">{item.price}</span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          item.isAvailable
                            ? "bg-success/10 text-success"
                            : "bg-danger/10 text-danger"
                        }`}
                      >
                        {item.isAvailable
                          ? t("menu.available")
                          : t("menu.unavailable")}
                      </span>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      type="button"
                      variant="soft"
                      size="sm"
                      disabled={busyId === item.id}
                      onClick={() => handleToggle(item)}
                    >
                      {item.isAvailable
                        ? t("menu.markUnavailable")
                        : t("menu.markAvailable")}
                    </Button>
                    <Button
                      type="button"
                      variant="soft"
                      size="sm"
                      onClick={() => setEditor({ item })}
                    >
                      {t("menu.edit")}
                    </Button>
                    <Button
                      type="button"
                      variant="danger"
                      size="sm"
                      disabled={busyId === item.id}
                      onClick={() => handleDelete(item)}
                    >
                      {t("menu.delete")}
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      ))}

      <Modal
        isOpen={editor !== null}
        title={editor?.item ? t("menu.editTitle") : t("menu.addTitle")}
        closeLabel={t("close")}
        onClose={() => setEditor(null)}
      >
        {editor && (
          <PartnerMenuItemForm
            item={editor.item}
            categories={data}
            onSaved={handleSaved}
            onCancel={() => setEditor(null)}
          />
        )}
      </Modal>
    </div>
  );
}