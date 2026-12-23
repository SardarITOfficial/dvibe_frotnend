"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { FiList, FiPlus } from "react-icons/fi";

import PartnerPageHeader from "@/components/common/PartnerPageHeader";
import PartnerPanel from "@/components/common/PartnerPanel";
import PartnerCategoryForm from "@/components/sections/PartnerCategoryForm";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { toast } from "@/components/ui/Toaster";
import { useAsyncResource } from "@/hooks/useAsyncResource";
import { Link } from "@/lib/i18n/navigation";
import { ApiError } from "@/lib/api/partnerClient";
import { deletePartnerCategory, getPartnerMenu } from "@/lib/api/partnerMenu";
import type { PartnerMenuCategory } from "@/types";
import { isCategoryVisible } from "@/utils/partnerMenu";
import PartnerListSkeleton from "@/components/sections/PartnerListSkeleton";
type EditorState = { category: PartnerMenuCategory | null } | null;

const HEAD_CELL_CLASSES = "px-5 py-3 font-medium";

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
    toast.success(t("categories.saved"));
    reload();
  }
  if (isLoading) return <PartnerListSkeleton label={t("loading")} />;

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
    <div className="flex w-full flex-col gap-6">
      <PartnerPageHeader
        icon={FiList}
        title={t("categories.title")}
        description={t("categories.description")}
        action={
          <Button
            type="button"
            variant="brand"
            onClick={() => setEditor({ category: null })}
          >
            <FiPlus size={18} aria-hidden />
            {t("categories.add")}
          </Button>
        }
      />

      <PartnerPanel title={`${t("categories.title")} (${data.length})`}>
        {message && (
          <p role="alert" className="text-sm font-medium text-danger">
            {message}
          </p>
        )}

        {data.length === 0 ? (
          <p className="rounded-xl border border-dashed border-border p-8 text-center text-muted">
            {t("categories.empty")}
          </p>
        ) : (
          <div className="overflow-hidden rounded-xl">
            <table className="block w-full text-left md:table md:border-collapse">
              <thead className="hidden bg-card text-xs uppercase tracking-wider text-subtle md:table-header-group">
                <tr>
                  <th className={HEAD_CELL_CLASSES}>
                    {t("categories.columns.name")}
                  </th>
                  <th className={HEAD_CELL_CLASSES}>
                    {t("categories.columns.items")}
                  </th>
                  <th className={HEAD_CELL_CLASSES}>
                    {t("categories.columns.status")}
                  </th>
                  <th className={`${HEAD_CELL_CLASSES} text-right`}>
                    {t("categories.columns.actions")}
                  </th>
                </tr>
              </thead>
              <tbody className="block md:table-row-group">
                {data.map((category) => (
                  <tr
                    key={category.id}
                    className="flex flex-wrap items-center gap-3 border-t border-border p-4 first:border-t-0 md:table-row md:p-0 md:hover:bg-card"
                  >
                    <td className="min-w-0 flex-1 md:table-cell md:px-5 md:py-4">
                      <p className="truncate font-semibold text-ink">
                        {category.name}
                      </p>
                    </td>
                    <td className="text-sm text-muted md:table-cell md:px-5 md:py-4">
                      {t("categories.items", { count: category.items.length })}
                    </td>
                    <td className="md:table-cell md:px-5 md:py-4">
                      <div className="flex flex-wrap items-center gap-2">
                        <StatusBadge
                          label={
                            category.isActive
                              ? t("categories.active")
                              : t("categories.inactive")
                          }
                          tone={category.isActive ? "success" : "danger"}
                        />
                        {!isCategoryVisible(category) && (
                          <StatusBadge
                            label={t("categories.hidden")}
                            tone="warning"
                          />
                        )}
                      </div>
                    </td>
                    <td className="w-full md:table-cell md:w-auto md:px-5 md:py-4">
                      <div className="flex gap-2 md:justify-end">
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