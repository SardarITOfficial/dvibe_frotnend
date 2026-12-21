"use client";

import { useState, type FormEvent } from "react";
import { useLocale, useTranslations } from "next-intl";
import { FiPlus } from "react-icons/fi";
import { LuShip } from "react-icons/lu";

import FormField from "@/components/common/FormField";
import PartnerPageHeader from "@/components/common/PartnerPageHeader";
import PartnerPanel from "@/components/common/PartnerPanel";
import SelectField from "@/components/common/SelectField";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { useAsyncResource } from "@/hooks/useAsyncResource";
import {
  createFerrySailing,
  deleteFerrySailing,
  getAdminFerrySailings,
  updateFerrySailing,
} from "@/lib/api/ferry";
import type { FerrySailing, FerrySailingInput } from "@/types/ferry";
import { WEEK_DAYS, formatWeekday } from "@/utils/ferry";

type FormProps = {
  sailing: FerrySailing | null;
  onSaved: () => void;
};

function FerryForm({ sailing, onSaved }: FormProps) {
  const t = useTranslations("Admin");
  const locale = useLocale();
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const data = new FormData(event.currentTarget);
    const read = (name: string) => String(data.get(name) ?? "").trim();
    const input: FerrySailingInput = {
      direction: read("direction") as FerrySailingInput["direction"],
      from: read("from"),
      to: read("to"),
      time: read("time"),
      operator: read("operator"),
      days: data.getAll("days").map(Number),
      status: read("status") as FerrySailingInput["status"],
      isPublished: read("isPublished") === "true",
    };

    if (
      !input.from ||
      !input.to ||
      !input.time ||
      !input.operator ||
      input.days.length === 0
    ) {
      setError(t("ferry.required"));
      return;
    }

    setIsSubmitting(true);

    try {
      if (sailing) await updateFerrySailing(sailing.id, input);
      else await createFerrySailing(input);
      onSaved();
    } catch {
      setError(t("errors.generic"));
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
      <SelectField
        name="direction"
        label={t("ferry.direction")}
        defaultValue={sailing?.direction ?? "DEPARTURE"}
        options={["DEPARTURE", "ARRIVAL"].map((id) => ({
          value: id,
          label: t(`ferry.directions.${id}`),
        }))}
        onChange={() => setError("")}
      />
      {(["from", "to", "time", "operator"] as const).map((name) => (
        <FormField
          key={name}
          name={name}
          type={name === "time" ? "time" : "text"}
          label={t(`ferry.${name}`)}
          defaultValue={sailing?.[name]}
          onChange={() => setError("")}
        />
      ))}
      <fieldset className="flex flex-wrap gap-4">
        <legend className="mb-2 text-sm font-medium text-charcoal">
          {t("ferry.days")}
        </legend>
        {WEEK_DAYS.map((day) => (
          <label key={day} className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              name="days"
              value={day}
              defaultChecked={sailing?.days.includes(day) ?? true}
              className="size-4 accent-accent"
            />
            {formatWeekday(day, locale)}
          </label>
        ))}
      </fieldset>
      <SelectField
        name="status"
        label={t("ferry.sailingStatus")}
        defaultValue={sailing?.status ?? "ON_SCHEDULE"}
        options={["ON_SCHEDULE", "DELAYED", "CANCELLED"].map((id) => ({
          value: id,
          label: t(`ferry.statuses.${id}`),
        }))}
        onChange={() => setError("")}
      />
      <SelectField
        name="isPublished"
        label={t("fields.status")}
        defaultValue={String(sailing?.isPublished ?? true)}
        options={[
          { value: "true", label: t("statuses.PUBLISHED") },
          { value: "false", label: t("statuses.DRAFT") },
        ]}
        onChange={() => setError("")}
      />
      {error && (
        <p role="alert" className="text-sm font-medium text-danger">
          {error}
        </p>
      )}
      <Button type="submit" variant="accent" disabled={isSubmitting}>
        {t("save")}
      </Button>
    </form>
  );
}

export default function AdminFerryManager() {
  const t = useTranslations("Admin");
  const { data, isLoading, hasError, reload } = useAsyncResource(
    getAdminFerrySailings,
  );
  const [editor, setEditor] = useState<{
    sailing: FerrySailing | null;
  } | null>(null);
  const [message, setMessage] = useState("");

  async function handleDelete(id: string) {
    if (!window.confirm(t("ferry.confirmDelete"))) return;

    setMessage("");

    try {
      await deleteFerrySailing(id);
      reload();
    } catch {
      setMessage(t("errors.generic"));
    }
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
        icon={LuShip}
        title={t("ferry.title")}
        description={t("ferry.description")}
        action={
          <Button
            type="button"
            variant="brand"
            onClick={() => setEditor({ sailing: null })}
          >
            <FiPlus size={18} aria-hidden />
            {t("ferry.add")}
          </Button>
        }
      />

      <PartnerPanel>
        {message && (
          <p role="alert" className="text-sm font-medium text-danger">
            {message}
          </p>
        )}
        {data.length === 0 && (
          <p className="text-center text-muted">{t("ferry.empty")}</p>
        )}
        <ul className="flex flex-col gap-3">
          {data.map((sailing) => (
            <li
              key={sailing.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border p-4"
            >
              <div>
                <p className="font-semibold text-ink">
                  {sailing.time} · {sailing.from} → {sailing.to}
                </p>
                <p className="text-sm text-muted">
                  {sailing.operator} ·{" "}
                  {t(`ferry.statuses.${sailing.status}`)} ·{" "}
                  {t(
                    `statuses.${sailing.isPublished ? "PUBLISHED" : "DRAFT"}`,
                  )}
                </p>
              </div>
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="soft"
                  size="sm"
                  onClick={() => setEditor({ sailing })}
                >
                  {t("edit")}
                </Button>
                <Button
                  type="button"
                  variant="danger"
                  size="sm"
                  onClick={() => handleDelete(sailing.id)}
                >
                  {t("delete")}
                </Button>
              </div>
            </li>
          ))}
        </ul>
      </PartnerPanel>

      <Modal
        isOpen={editor !== null}
        title={editor?.sailing ? t("ferry.editTitle") : t("ferry.add")}
        closeLabel={t("close")}
        onClose={() => setEditor(null)}
      >
        {editor && (
          <FerryForm
            sailing={editor.sailing}
            onSaved={() => {
              setEditor(null);
              reload();
            }}
          />
        )}
      </Modal>
    </div>
  );
}