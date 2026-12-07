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

const HEAD_CELL_CLASSES = "px-5 py-3 font-medium";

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
    <div className="flex w-full flex-col gap-8">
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
        <section
          key={category.id}
          className="overflow-hidden rounded-2xl border border-border bg-background shadow-sm"
        >
          <div className="flex items-center gap-3 border-b border-border px-5 py-4">
            <h2 className="font-semibold text-ink">{category.name}</h2>
            <span className="rounded-full bg-accent-soft px-2.5 py-0.5 text-xs font-semibold text-accent">
              {category.items.length}
            </span>
          </div>

          {category.items.length === 0 ? (
            <p className="p-8 text-center text-sm text-muted">
              {t("menu.empty")}
            </p>
          ) : (
            <table className="block w-full text-left md:table md:border-collapse">
              <thead className="hidden bg-card text-xs uppercase tracking-wider text-subtle md:table-header-group">
                <tr>
                  <th className={HEAD_CELL_CLASSES}>
                    {t("menu.columns.item")}
                  </th>
                  <th className={HEAD_CELL_CLASSES}>
                    {t("menu.columns.price")}
                  </th>
                  <th className={HEAD_CELL_CLASSES}>
                    {t("menu.columns.status")}
                  </th>
                  <th className={`${HEAD_CELL_CLASSES} text-right`}>
                    {t("menu.columns.actions")}
                  </th>
                </tr>
              </thead>
              <tbody className="block md:table-row-group">
                {category.items.map((item) => (
                  <tr
                    key={item.id}
                    className="flex flex-wrap items-center gap-3 border-t border-border p-4 first:border-t-0 md:table-row md:p-0 md:hover:bg-card"
                  >
                    <td className="min-w-0 flex-1 md:table-cell md:px-5 md:py-3">
                      <div className="flex items-center gap-3">
                        {item.image ? (
                          <div className="relative size-14 shrink-0 overflow-hidden rounded-xl">
                            <Image
                              src={item.image}
                              alt={item.name}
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
                        <p className="truncate font-semibold text-ink">
                          {item.name}
                        </p>
                      </div>
                    </td>
                    <td className="font-medium text-ink md:table-cell md:px-5 md:py-3">
                      {item.price}
                    </td>
                    <td className="md:table-cell md:px-5 md:py-3">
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
                    </td>
                    <td className="w-full md:table-cell md:w-auto md:px-5 md:py-3">
                      <div className="flex flex-wrap gap-2 md:justify-end">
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
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
      ))}

      <Modal
        size="xl"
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
