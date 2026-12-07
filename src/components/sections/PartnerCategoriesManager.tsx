"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";

import PartnerCategoryForm from "@/components/sections/PartnerCategoryForm";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { useAsyncResource } from "@/hooks/useAsyncResource";
import { Link } from "@/lib/i18n/navigation";
import { ApiError } from "@/lib/api/partnerClient";
import { deletePartnerCategory, getPartnerMenu } from "@/lib/api/partnerMenu";
import type { PartnerMenuCategory } from "@/types";
import { isCategoryVisible } from "@/utils/partnerMenu";

type EditorState = { category: PartnerMenuCategory | null } | null;

export default function PartnerCategoriesManager() {
  const t = useTranslations("PartnerMenu");
  const { data, isLoading, hasError, reload } =
    useAsyncResource(getPartnerMenu);
  const [editor, setEditor] = useState<EditorState>(null);
  const [message, setMessage] = useState("");

  async function handleDelete(category: PartnerMenuCategory) {
    if (!window.confirm(t("categories.confirmDelete"))) return;

    setMessage("");

    try {
      await deletePartnerCategory(category.id);
      reload();
    } catch (error) {
      const isBlocked = error instanceof ApiError && error.status === 409;

      setMessage(t(isBlocked ? "categories.deleteBlocked" : "generic"));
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
        <Link
          href="/partner/restaurant/profile"
          className="inline-flex items-center justify-center rounded-full bg-accent px-4 py-2 text-xs text-background transition-opacity hover:opacity-80"
        >
          {t("goToProfile")}
        </Link>
      </div>
    );
  }

  return (
    <div className="flex max-w-4xl flex-col gap-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-bold text-ink">
            {t("categories.title")}
          </h1>
          <p className="text-muted">{t("categories.description")}</p>
        </div>
        <Button
          type="button"
          variant="accent"
          size="md"
          onClick={() => setEditor({ category: null })}
        >
          {t("categories.add")}
        </Button>
      </div>

      {message && (
        <p role="alert" className="text-sm font-medium text-danger">
          {message}
        </p>
      )}

      {data.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-border bg-background p-8 text-center text-muted">
          {t("categories.empty")}
        </p>
      ) : (
        <ul className="flex flex-col gap-3">
          {data.map((category) => (
            <li
              key={category.id}
              className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border bg-background p-4 shadow-sm transition-shadow hover:shadow-md"
            >
              <div className="flex min-w-0 flex-col gap-2">
                <p className="truncate font-semibold text-ink">
                  {category.name}
                </p>
                <div className="flex flex-wrap items-center gap-2 text-sm">
                  <span className="text-muted">
                    {t("categories.items", { count: category.items.length })}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      category.isActive
                        ? "bg-success/10 text-success"
                        : "bg-danger/10 text-danger"
                    }`}
                  >
                    {category.isActive
                      ? t("categories.active")
                      : t("categories.inactive")}
                  </span>
                  {!isCategoryVisible(category) && (
                    <span className="rounded-full bg-warning/10 px-2.5 py-0.5 text-xs font-semibold text-warning">
                      {t("categories.hidden")}
                    </span>
                  )}
                </div>
              </div>
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="soft"
                  size="sm"
                  onClick={() => setEditor({ category })}
                >
                  {t("categories.edit")}
                </Button>
                <Button
                  type="button"
                  variant="danger"
                  size="sm"
                  onClick={() => handleDelete(category)}
                >
                  {t("categories.delete")}
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <Modal
        isOpen={editor !== null}
        title={
          editor?.category
            ? t("categories.editTitle")
            : t("categories.addTitle")
        }
        closeLabel={t("close")}
        onClose={() => setEditor(null)}
      >
        {editor && (
          <PartnerCategoryForm
            category={editor.category}
            onSaved={handleSaved}
            onCancel={() => setEditor(null)}
          />
        )}
      </Modal>
    </div>
  );
}